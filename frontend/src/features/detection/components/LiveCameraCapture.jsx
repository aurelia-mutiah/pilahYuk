import { useEffect, useRef } from 'react'
import Icon from '../../../components/icons/Icon'
import ErrorBanner from '../../../components/ui/ErrorBanner'
import useCamera from '../../../hooks/useCamera'
import { PhotoInput } from './UploadCard'

export default function LiveCameraCapture({ onCapture, onClose }) {
  const { videoRef, status, error, ready, canSwitch, start, stop, switchCamera, capture } = useCamera()
  const galleryInput = useRef(null)

  useEffect(() => {
    start()
  }, [start])

  const handleCapture = async () => {
    const file = await capture()
    if (!file) return
    stop()
    onCapture(file)
  }

  const handleClose = () => {
    stop()
    onClose()
  }

  const failed = status === 'error'

  return (
    <section className="camera-panel" aria-label="Kamera langsung">
      {failed && (
        <>
          <ErrorBanner message={error} />
          <div className="detect-actions centered">
            <button className="btn" type="button" onClick={() => start()}>Coba lagi</button>
            <button className="btn light" type="button" onClick={() => galleryInput.current.click()}>
              <Icon name="gallery" /> Upload dari Galeri
            </button>
            <button className="btn light" type="button" onClick={handleClose}>Kembali</button>
          </div>
          <PhotoInput inputRef={galleryInput} onSelect={onCapture} />
        </>
      )}
      <div className="camera-stage" hidden={failed}>
        <video ref={videoRef} className="camera-video" playsInline muted autoPlay aria-label="Tampilan kamera" />
        {status === 'starting' && <p className="camera-note" role="status">Membuka kamera…</p>}
      </div>
      {!failed && (
        <div className="camera-controls">
          <button className="btn light" type="button" onClick={handleClose}>
            <Icon name="close" /> Tutup
          </button>
          <button className="btn camera-shutter" type="button" onClick={handleCapture} disabled={!ready}>
            <Icon name="camera" /> Ambil Foto
          </button>
          {canSwitch && (
            <button className="btn light" type="button" onClick={switchCamera} disabled={status === 'starting'}>
              <Icon name="recycle" /> Ganti Kamera
            </button>
          )}
        </div>
      )}
    </section>
  )
}
