import Icon from '../../../components/icons/Icon'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import ErrorBanner from '../../../components/ui/ErrorBanner'
import Loading from '../../../components/ui/Loading'
import PageHead from '../../../components/ui/PageHead'
import { ROUTES } from '../../../constants/routes'
import useRequest from '../../../hooks/useRequest'
import { getSquad } from '../../../services/squad.service'
import { describeLoadError } from '../../../utils/loadErrors'
import '../../stats/stats.css'
import '../squad.css'
import useCopyInviteCode from '../useCopyInviteCode'
import MemberList from './MemberList'
import SquadScoreCard from './SquadScoreCard'

function SquadSummary({ squad }) {
  const copyInviteCode = useCopyInviteCode(squad.inviteCode)

  return (
    <Card>
      <div className="round-icon dark"><Icon name="squad" /></div>
      <h3 className="squad-name">{squad.name}</h3>
      <p>
        {squad.members.length} anggota
        {squad.inviteCode && <> · Kode undangan <b>{squad.inviteCode}</b></>}
      </p>
      {squad.inviteCode && (
        <button className="btn light" type="button" onClick={copyInviteCode}>Bagikan Kode Undangan</button>
      )}
      <h3 className="member-heading">Anggota</h3>
      <MemberList members={squad.members} />
    </Card>
  )
}

export default function SquadDetail({ squadId }) {
  const { loading, data, error, retry } = useRequest(getSquad, squadId)

  if (loading) return <Loading label="Memuat Squad…" />
  if (error) return <ErrorBanner message={describeLoadError(error)} onRetry={retry} />

  return (
    <>
      <PageHead
        pill="Squad PilahYuk"
        title={data.name}
        description="Bersama, kita bisa membuat dampak yang lebih besar untuk lingkungan!"
        action={<Button className="squad-cta" href={ROUTES.LEADERBOARD}>Lihat di Leaderboard <Icon name="arrow" /></Button>}
      />
      <div className="squad-layout">
        <SquadSummary squad={data} />
        <SquadScoreCard score={data.score} />
      </div>
    </>
  )
}
