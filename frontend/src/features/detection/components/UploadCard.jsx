import { useRef } from 'react'
import Icon from '../../../components/icons/Icon'

function PhotoInput({ inputRef, onSelect, capture }) {
  const handleChange = (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (file) onSelect(file)
  }
  return (
    <input
      ref={inputRef} type="file" accept="image/*" capture={capture} hidden
      onChange={handleChange} tabIndex={-1}
    />
  )
}

export default function UploadCard({ onSelect }) {
  const cameraInput = useRef(null)
  const galleryInput = useRef(null)

  return (
    <section className="dropzone" aria-label="Unggah foto sampah">
      <div className="round-icon"><Icon name="camera" /></div>
      <h3>Foto sampahmu di sini</h3>
      <p>Ambil foto atau unggah gambar untuk mengetahui kategorinya.</p>
      <div className="detect-actions">
        <button className="btn full" type="button" onClick={() => cameraInput.current.click()}>
          <Icon name="camera" /> Foto Sampah
        </button>
        <button className="btn light small gallery-action" type="button" onClick={() => galleryInput.current.click()}>
          <Icon name="gallery" /> Upload dari Galeri
        </button>
      </div>
      <small className="dropzone-hint">Foto akan dikecilkan otomatis.</small>
      <PhotoInput inputRef={cameraInput} onSelect={onSelect} capture="environment" />
      <PhotoInput inputRef={galleryInput} onSelect={onSelect} />
    </section>
  )
}
