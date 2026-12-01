import Icon from '../icons/Icon'
import { getCategoryInfo } from '../../utils/labels'
import './CategoryBadge.css'

export default function CategoryBadge({ category }) {
  const { label, tone, icon } = getCategoryInfo(category)
  return (
    <span className={`category-badge ${tone}`}>
      {icon && <Icon name={icon} size="sm" />} {label}
    </span>
  )
}
