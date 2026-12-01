import { formatConfidence } from '../../utils/format'
import { getCategoryInfo, getSubCategoryInfo } from '../../utils/labels'
import './SubCategoryTag.css'

export default function SubCategoryTag({ subCategory, confidence, dimmed = false, hideLabel = false }) {
  if (!subCategory) return null
  const { label, category } = getSubCategoryInfo(subCategory)
  const { tone } = getCategoryInfo(category)
  const percent = formatConfidence(confidence)
  if (hideLabel && !percent) return null
  return (
    <span className={`sub-category-tag ${tone}${dimmed ? ' dimmed' : ''}`}>
      {hideLabel ? percent : percent ? `${label} · ${percent}` : label}
    </span>
  )
}
