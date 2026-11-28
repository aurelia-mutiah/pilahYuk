import Icon from '../../../components/icons/Icon'
import Card from '../../../components/ui/Card'
import IllustrationSlot from '../../../components/ui/IllustrationSlot'
import PageHead from '../../../components/ui/PageHead'
import { createSquad, joinSquad } from '../../../services/squad.service'
import { SQUAD_NAME_MAX_LENGTH, validateInviteCode, validateSquadName } from '../../../utils/validation'
import '../../auth/auth.css'
import '../squad.css'
import SquadForm from './SquadForm'

function SquadChoice({ art, artLabel, icon, iconClass, title, description, children }) {
  return (
    <Card className="squad-choice">
      <div className="squad-art">
        <IllustrationSlot name={art} label={artLabel} />
      </div>
      <div className={`round-icon ${iconClass}`}><Icon name={icon} /></div>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </Card>
  )
}

export default function SquadChoices() {
  return (
    <>
      <PageHead
        pill="Bersama, Dampak Lebih Besar"
        title={<>Bergabung dalam <span className="accent">Squad PilahYuk</span></>}
        description="Ajak teman dan keluargamu memilah sampah bersama, kumpulkan poin dan ciptakan lingkungan yang lebih bersih."
      />
      <div className="squad-choices">
        <SquadChoice
          art="auth-art" artLabel="Ilustrasi kerja sama memilah sampah"
          icon="plus" iconClass="dark" title="Buat Squad Baru"
          description="Mulai Squad sendiri dan ajak teman untuk bergabung."
        >
          <SquadForm
            label="Nama Squad" name="squadName" placeholder="Mis. EcoWarriors" maxLength={SQUAD_NAME_MAX_LENGTH}
            submitLabel="Buat Squad Baru" validate={validateSquadName} request={createSquad}
            successMessage="Squad berhasil dibuat."
          />
        </SquadChoice>
        <SquadChoice
          art="history-art" icon="squad" iconClass="" title="Gabung dengan Kode"
          description="Punya kode undangan dari teman? Masukkan kode untuk bergabung."
        >
          <SquadForm
            label="Kode undangan" name="inviteCode" placeholder="Contoh: ECO2026"
            submitLabel="Gabung Squad" validate={validateInviteCode} request={joinSquad}
            successMessage="Berhasil bergabung ke Squad."
          />
        </SquadChoice>
      </div>
    </>
  )
}
