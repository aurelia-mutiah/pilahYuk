import { useCallback, useEffect, useRef, useState } from 'react'
import { detectWaste } from '../../services/detection.service'
import { resizeToJpeg } from '../../utils/image'
import { describeDetectionError } from './detectionErrors'

export default function useDetection() {
  const [status, setStatus] = useState('idle')
  const [photo, setPhoto] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const activeRequest = useRef(null)

  useEffect(() => {
    if (!photo) return undefined
    return () => URL.revokeObjectURL(photo.previewUrl)
  }, [photo])

  const selectFile = useCallback(async (file) => {
    setError(null)
    setStatus('resizing')
    try {
      const resized = await resizeToJpeg(file)
      setPhoto({ file: resized, previewUrl: URL.createObjectURL(resized) })
      setStatus('preview')
    } catch (failure) {
      setError(describeDetectionError(failure))
      setStatus('idle')
    }
  }, [])

  const submit = useCallback(async () => {
    const controller = new AbortController()
    activeRequest.current = controller
    setError(null)
    setStatus('uploading')
    try {
      const detected = await detectWaste(photo.file, { signal: controller.signal })
      if (activeRequest.current !== controller) return
      setResult(detected)
      setStatus('success')
    } catch (failure) {
      // 401 sudah ditangani terpusat (sesi dikosongkan, ProtectedRoute mengarahkan ke /login).
      if (activeRequest.current !== controller || failure.code === 'UNAUTHORIZED') return
      const described = describeDetectionError(failure)
      setError(described)
      setStatus(described.isAiStatus ? 'warming' : 'error')
    }
  }, [photo])

  const cancel = useCallback(() => {
    activeRequest.current?.abort()
    activeRequest.current = null
    setStatus('preview')
  }, [])

  const reset = useCallback(() => {
    activeRequest.current = null
    setPhoto(null)
    setResult(null)
    setError(null)
    setStatus('idle')
  }, [])

  return { status, photo, result, error, selectFile, submit, cancel, reset }
}
