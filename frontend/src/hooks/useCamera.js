import { useCallback, useEffect, useRef, useState } from 'react'

const CAPTURE_TYPE = 'image/jpeg'
const CAPTURE_QUALITY = 0.92

const ERROR_MESSAGES = {
  NotAllowedError: 'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser, atau pilih foto dari galeri.',
  SecurityError: 'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser, atau pilih foto dari galeri.',
  NotFoundError: 'Kamera tidak ditemukan di perangkat ini. Pilih foto dari galeri atau gunakan tombol Foto Sampah.',
  OverconstrainedError: 'Kamera tidak ditemukan di perangkat ini. Pilih foto dari galeri atau gunakan tombol Foto Sampah.',
  NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi, atau pilih foto dari galeri.',
}
const FALLBACK_ERROR = 'Kamera tidak bisa dibuka. Pilih foto dari galeri atau gunakan tombol Foto Sampah.'

export function isCameraSupported() {
  return typeof navigator !== 'undefined' && window.isSecureContext && Boolean(navigator.mediaDevices?.getUserMedia)
}

function stopStream(stream) {
  stream?.getTracks().forEach((track) => track.stop())
}

async function openStream(facingMode) {
  try {
    return await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facingMode } }, audio: false })
  } catch (failure) {
    if (failure.name === 'NotAllowedError' || failure.name === 'NotReadableError') throw failure
    return navigator.mediaDevices.getUserMedia({ video: true, audio: false })
  }
}

export default function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const requestId = useRef(0)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [facing, setFacing] = useState('environment')
  const [canSwitch, setCanSwitch] = useState(false)
  const [ready, setReady] = useState(false)

  const stop = useCallback(() => {
    requestId.current += 1
    stopStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setReady(false)
    setStatus('idle')
  }, [])

  const start = useCallback(async (facingMode = 'environment') => {
    stopStream(streamRef.current)
    streamRef.current = null
    const id = ++requestId.current
    setError(null)
    setReady(false)
    setStatus('starting')
    try {
      const stream = await openStream(facingMode)
      if (id !== requestId.current) {
        stopStream(stream)
        return
      }
      streamRef.current = stream
      setFacing(facingMode)
      const video = videoRef.current
      video.srcObject = stream
      await video.play().catch(() => {})
      const devices = await navigator.mediaDevices.enumerateDevices().catch(() => [])
      if (id !== requestId.current) return
      setCanSwitch(devices.filter((device) => device.kind === 'videoinput').length > 1)
      setStatus('active')
    } catch (failure) {
      if (id !== requestId.current) return
      stopStream(streamRef.current)
      streamRef.current = null
      setError(ERROR_MESSAGES[failure.name] ?? FALLBACK_ERROR)
      setStatus('error')
    }
  }, [])

  const switchCamera = useCallback(() => start(facing === 'environment' ? 'user' : 'environment'), [start, facing])

  const capture = useCallback(() => {
    const video = videoRef.current
    if (!video?.videoWidth) return Promise.resolve(null)
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob && new File([blob], 'capture.jpg', { type: CAPTURE_TYPE })),
        CAPTURE_TYPE,
        CAPTURE_QUALITY,
      )
    })
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    const markReady = () => setReady(video.videoWidth > 0)
    video.addEventListener('loadedmetadata', markReady)
    video.addEventListener('resize', markReady)
    video.addEventListener('playing', markReady)
    return () => {
      video.removeEventListener('loadedmetadata', markReady)
      video.removeEventListener('resize', markReady)
      video.removeEventListener('playing', markReady)
    }
  }, [])

  useEffect(() => {
    const onHidden = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', onHidden)
    return () => {
      document.removeEventListener('visibilitychange', onHidden)
      requestId.current += 1
      stopStream(streamRef.current)
      streamRef.current = null
    }
  }, [stop])

  return { videoRef, status, error, ready, canSwitch, start, stop, switchCamera, capture }
}
