import Icon from '../../../components/icons/Icon'
import ErrorBanner from '../../../components/ui/ErrorBanner'
import useDetection from '../useDetection'
import AiStatusBanner from './AiStatusBanner'
import DetectionIntro from './DetectionIntro'
import DetectionResultCard from './DetectionResultCard'
import { PreparingProgress, UploadProgress } from './DetectionProgress'
import PhotoPreview from './PhotoPreview'
import UploadCard from './UploadCard'

function FailureNotice({ status, error, onRetry }) {
  if (status === 'warming') return <AiStatusBanner message={error.message} onRetry={onRetry} />
  return <ErrorBanner message={error.message} onRetry={error.canRetry ? onRetry : undefined} />
}

export default function DetectionFlow() {
  const { status, photo, result, error, selectFile, submit, cancel, reset } = useDetection()

  if (status === 'resizing') return <PreparingProgress />
  if (status === 'uploading') return <UploadProgress onCancel={cancel} />
  if (status === 'success') return <DetectionResultCard result={result} photoUrl={photo.previewUrl} onReset={reset} />

  if (status === 'preview' || status === 'warming' || status === 'error') {
    const failed = status !== 'preview'
    return (
      <PhotoPreview
        previewUrl={photo.previewUrl}
        notice={failed && <FailureNotice status={status} error={error} onRetry={submit} />}
      >
        <button className="btn light" type="button" onClick={reset}>Ambil Ulang</button>
        {!failed && <button className="btn" type="button" onClick={submit}>Gunakan Foto Ini <Icon name="arrow" /></button>}
      </PhotoPreview>
    )
  }

  return (
    <>
      {error && <ErrorBanner message={error.message} />}
      <div className="detect-layout idle-layout">
        <DetectionIntro />
        <UploadCard onSelect={selectFile} />
      </div>
    </>
  )
}
