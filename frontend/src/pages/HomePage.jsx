import Pill from '../components/ui/Pill'
import DetectionFlow from '../features/detection/components/DetectionFlow'
import '../features/detection/detection.css'

export default function HomePage() {
  return (
    <section>
      <div className="detect-head">
        <Pill>Deteksi Sampah dengan AI</Pill>
        <h1>Yuk, Deteksi Sampah Kamu!</h1>
        <p>Ambil foto atau upload gambar untuk mengetahui jenis sampah dan cara membuangnya dengan benar.</p>
      </div>
      <DetectionFlow />
    </section>
  )
}
