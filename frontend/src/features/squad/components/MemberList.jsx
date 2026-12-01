export default function MemberList({ members }) {
  return (
    <ul className="members">
      {members.map((member, index) => (
        <li key={member.userId} className="member">
          <b>{index + 1}. {member.name}</b>
        </li>
      ))}
    </ul>
  )
}
