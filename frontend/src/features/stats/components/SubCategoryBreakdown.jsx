import Card from '../../../components/ui/Card'
import ProgressBar from '../../../components/ui/ProgressBar'
import { getCategoryInfo, getSubCategoryInfo } from '../../../utils/labels'

const PROGRESS_TONES = { organic: 'organic', inorganic: 'inorganic', b3: 'hazard' }

export default function SubCategoryBreakdown({ totalBySubCategory = {}, totalByCategory = {} }) {
  const entries = Object.entries(totalBySubCategory)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
  if (entries.length === 0) return null

  const total = Object.values(totalByCategory).reduce((sum, count) => sum + count, 0)

  return (
    <Card>
      <h3>Rincian per Jenis Sampah</h3>
      <ul className="breakdown-list">
        {entries.map(([subCategory, count]) => {
          const { label, category } = getSubCategoryInfo(subCategory)
          const tone = PROGRESS_TONES[getCategoryInfo(category).tone]
          return (
            <li key={subCategory}>
              <div className="breakdown-head">
                <span>{label}</span>
                <strong>{count}</strong>
              </div>
              <ProgressBar value={Math.min(100, Math.round((count / total) * 100))} label={label} tone={tone} />
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
