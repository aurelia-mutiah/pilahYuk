import CategoryBadge from '../../../components/CategoryBadge/CategoryBadge'
import Icon from '../../../components/icons/Icon'
import Card from '../../../components/ui/Card'
import IllustrationSlot from '../../../components/ui/IllustrationSlot'

export default function GuideCard({ category, fullName, illustration, illustrationLabel, steps }) {
  return (
    <Card>
      <div className="guide-art">
        <IllustrationSlot name={illustration} label={illustrationLabel} />
      </div>
      <h2 className="guide-title"><CategoryBadge category={category} /> {fullName}</h2>
      <ul className="guide-list">
        {steps.map((step) => (
          <li key={step}>
            <span className="guide-check"><Icon name="check" size="sm" /></span>
            {step}
          </li>
        ))}
      </ul>
    </Card>
  )
}
