import { useState } from 'react'
import CategoryBadge from '../../../components/CategoryBadge/CategoryBadge'
import SubCategoryTag from '../../../components/SubCategoryTag/SubCategoryTag'
import Icon from '../../../components/icons/Icon'
import { assetUrl } from '../../../utils/assetUrl'
import { formatDateTime } from '../../../utils/format'
import { getCategoryInfo } from '../../../utils/labels'

export default function HistoryCard({ item }) {
  const [photoFailed, setPhotoFailed] = useState(false)
  const { tone, icon } = getCategoryInfo(item.category)

  return (
    <li className="history-item">
      {photoFailed ? (
        <div className={`history-placeholder ${tone}`} role="img" aria-label="Foto tidak tersedia">
          <Icon name={icon} />
        </div>
      ) : (
        <img
          className="history-photo"
          src={assetUrl(item.photoUrl)}
          alt="Foto sampah yang dideteksi"
          loading="lazy"
          onError={() => setPhotoFailed(true)}
        />
      )}
      <div>
        <div className="history-tags">
          <CategoryBadge category={item.category} />
          <SubCategoryTag
            subCategory={item.subCategory}
            confidence={item.subConfidence}
            dimmed={item.isSubLowConfidence}
          />
        </div>
        <small className="history-time">{formatDateTime(item.createdAt)}</small>
      </div>
    </li>
  )
}
