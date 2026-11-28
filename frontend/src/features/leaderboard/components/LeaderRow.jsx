export default function LeaderRow({ ranking, mine }) {
  return (
    <li className={`leader-row${mine ? ' mine' : ''}`}>
      <span className="rank">{ranking.rank}</span>
      <div>
        <b>{ranking.squadName}</b>
        <div className="leader-sub">{mine && 'Squad kamu · '}Bersama menjaga bumi</div>
      </div>
      <b className="leader-score">{ranking.score.toLocaleString('id-ID')} poin</b>
    </li>
  )
}
