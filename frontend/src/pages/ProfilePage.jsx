import Pill from '../components/ui/Pill'
import ProfileCard from '../features/auth/components/ProfileCard'
import '../features/auth/auth.css'

export default function ProfilePage() {
  return (
    <section>
      <div className="profile-head">
        <div>
          <Pill>Akun Saya</Pill>
          <h1>Profil Saya</h1>
          <p>Kelola akun, lihat statistik dan terus berkontribusi untuk lingkungan yang lebih bersih.</p>
        </div>
      </div>
      <ProfileCard />
    </section>
  )
}
