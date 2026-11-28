import SquadChoices from '../features/squad/components/SquadChoices'
import SquadDetail from '../features/squad/components/SquadDetail'
import useAuth from '../hooks/useAuth'

export default function SquadPage() {
  const { user } = useAuth()

  return (
    <section>
      {user.squadId ? <SquadDetail squadId={user.squadId} /> : <SquadChoices />}
    </section>
  )
}
