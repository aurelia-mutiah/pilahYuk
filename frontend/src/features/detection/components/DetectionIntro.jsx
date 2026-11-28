import phoneArt from '../../../assets/illustrations/phone.webp'

export default function DetectionIntro() {
  return (
    <div className="detect-card detect-intro">
      <img className="context-art" src={phoneArt} alt="Ilustrasi pemindaian sampah" />
      <h2>Unggah atau ambil foto sampahmu, <span className="accent">PilahYuk</span> akan mengenalinya.</h2>
      <p>Pastikan sampah terlihat jelas, pencahayaan cukup, dan objek fokus.</p>
      <div className="detect-notice info">
        <p>Tips foto: satu jenis sampah per foto, ambil dari dekat, dengan latar yang tidak terlalu ramai.</p>
      </div>
    </div>
  )
}
