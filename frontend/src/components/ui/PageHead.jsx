import Pill from './Pill'
import './PageHead.css'

export default function PageHead({ pill, title, description, action }) {
  return (
    <div className="page-head">
      <div>
        <Pill>{pill}</Pill>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}
