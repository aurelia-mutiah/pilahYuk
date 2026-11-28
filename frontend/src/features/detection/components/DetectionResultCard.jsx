import { useEffect, useRef } from 'react'
import CategoryBadge from '../../../components/CategoryBadge/CategoryBadge'
import SubCategoryTag from '../../../components/SubCategoryTag/SubCategoryTag'
import Icon from '../../../components/icons/Icon'
import Button from '../../../components/ui/Button'
import Pill from '../../../components/ui/Pill'
import ProgressBar from '../../../components/ui/ProgressBar'
import { ROUTES } from '../../../constants/routes'
import { formatConfidence } from '../../../utils/format'
import { getCategoryInfo, getSubCategoryInfo } from '../../../utils/labels'

const PROGRESS_TONES = { organic: 'organic', inorganic: 'inorganic', b3: 'hazard' }

function getProgressTone(result) {
  if (result.isLowConfidence) return 'warning'
  return PROGRESS_TONES[getCategoryInfo(result.category).tone] ?? 'organic'
}

function sameText(a, b) {
  return String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase()
}

function Notice({ tone, icon, children }) {
  return (
    <div className={`detect-notice ${tone}`}>
      <Icon name={icon} />
      <p>{children}</p>
    </div>
  )
}

function GuidanceList({ instructions }) {
  const steps = String(instructions ?? '').split('\n').map((step) => step.trim()).filter(Boolean)
  return (
    <ul className="guide-list">
      {steps.map((step) => (
        <li key={step}>
          <span className="guide-check"><Icon name="check" size="sm" /></span>
          {step}
        </li>
      ))}
    </ul>
  )
}

export default function DetectionResultCard({ result, photoUrl, onReset }) {
  const { category, confidence, isLowConfidence, subCategory, subConfidence, isSubLowConfidence, guidance } = result
  const headingRef = useRef(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div>
      <div className="result-notices">
        {isLowConfidence && (
          <Notice tone="warning" icon="alert">
            <b>Hasil kurang yakin.</b> Coba foto ulang dengan pencahayaan yang lebih baik.
          </Notice>
        )}
        {guidance.isHazardWarning && (
          <Notice tone="danger" icon="alert">
            <b>Perhatian: Limbah B3 (Bahan Berbahaya dan Beracun).</b> Jangan mencampur sampah ini dengan sampah rumah tangga.
          </Notice>
        )}
      </div>
      <div className="result-layout">
        <img className="main-photo" src={photoUrl} alt="Foto sampah yang dideteksi" />
        <div className="detect-card">
          <Pill>Hasil Deteksi</Pill>
          <h2 className="detect-card-title" ref={headingRef} tabIndex={-1}>{guidance.title}</h2>
          <div className="result-tags">
            <CategoryBadge category={category} />
            <SubCategoryTag
              subCategory={subCategory} confidence={subConfidence} dimmed={isSubLowConfidence}
              hideLabel={sameText(getSubCategoryInfo(subCategory).label, guidance.title)}
            />
          </div>
          {isSubLowConfidence && <p className="result-caption">Jenis spesifik kurang yakin.</p>}
          <p className="result-confidence">Tingkat keyakinan <b>{formatConfidence(confidence)}</b></p>
          <ProgressBar value={Math.round(confidence * 100)} label="Tingkat keyakinan" tone={getProgressTone(result)} />
          <p className="result-summary">
            {isLowConfidence
              ? 'AI belum yakin sepenuhnya terhadap jenis sampah ini.'
              : `Sampah ini teridentifikasi sebagai ${getCategoryInfo(category).label}.`}
          </p>
          <div className={`detect-notice guidance ${guidance.isHazardWarning ? 'danger' : ''}`}>
            <div>
              <h3>Panduan Pembuangan</h3>
              <GuidanceList instructions={guidance.instructions} />
            </div>
          </div>
        </div>
      </div>
      <div className="detect-actions centered">
        <Button variant={isLowConfidence ? 'light' : 'primary'} href={ROUTES.HISTORY}>Lihat Riwayat</Button>
        <button className={`btn${isLowConfidence ? '' : ' light'}`} type="button" onClick={onReset}>
          {isLowConfidence ? 'Foto Ulang' : 'Deteksi Lagi'}
        </button>
      </div>
    </div>
  )
}
