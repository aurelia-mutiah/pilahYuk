import { useEffect, useState } from 'react'
import '../../../components/ui/Loading.css'
import '../../../components/ui/ui.css'

const RECOGNIZING_DELAY_MS = 2000
const WARMING_HINT_DELAY_MS = 8000

const HEADINGS = {
  sending: 'Mengirim foto…',
  recognizing: 'Mengenali sampah kamu…',
}

function useUploadStage() {
  const [stage, setStage] = useState('sending')
  useEffect(() => {
    const recognizing = setTimeout(() => setStage('recognizing'), RECOGNIZING_DELAY_MS)
    const warming = setTimeout(() => setStage('warming'), WARMING_HINT_DELAY_MS)
    return () => {
      clearTimeout(recognizing)
      clearTimeout(warming)
    }
  }, [])
  return stage
}

function ProgressCard({ heading, hint, onCancel }) {
  return (
    <div className="detect-card detect-status" role="status">
      <div className="spinner" aria-hidden="true" />
      <h2>{heading}</h2>
      <p>Mohon tunggu sebentar.</p>
      {hint && <span className="pill">{hint}</span>}
      {onCancel && (
        <div className="detect-actions centered">
          <button className="btn light small" type="button" onClick={onCancel}>Batal</button>
        </div>
      )}
    </div>
  )
}

export function PreparingProgress() {
  return <ProgressCard heading="Menyiapkan foto…" />
}

export function UploadProgress({ onCancel }) {
  const stage = useUploadStage()
  return (
    <ProgressCard
      heading={HEADINGS[stage] ?? HEADINGS.recognizing}
      hint={stage === 'warming' ? 'Layanan AI sedang dipanaskan, mohon tunggu' : null}
      onCancel={onCancel}
    />
  )
}
