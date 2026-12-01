import Pill from '../../../components/ui/Pill'

export default function PhotoPreview({ previewUrl, notice, children }) {
  return (
    <div className="detect-layout">
      <div className="detect-card">
        <img className="photo-preview" src={previewUrl} alt="Pratinjau sampah yang dipilih" />
      </div>
      <div className="detect-card">
        <Pill>Pratinjau Foto</Pill>
        <h2 className="detect-card-title">Foto siap untuk dideteksi</h2>
        <p>Pastikan objek terlihat jelas dan fokus. Setelah siap, mulai proses klasifikasi.</p>
        {notice}
        <div className="detect-actions">{children}</div>
      </div>
    </div>
  )
}
