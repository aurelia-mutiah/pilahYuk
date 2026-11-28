const MAX_SIDE = 1280
const JPEG_QUALITY = 0.85
const OUTPUT_NAME = 'photo.jpg'
const JPEG_BACKGROUND = '#ffffff'

export const UNSUPPORTED_IMAGE = 'UNSUPPORTED_IMAGE'

function unsupportedImageError() {
  const error = new Error('Format foto tidak didukung')
  error.code = UNSUPPORTED_IMAGE
  return error
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ source: image, width: image.naturalWidth, height: image.naturalHeight, release: () => {} })
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(unsupportedImageError())
    }
    image.src = url
  })
}

async function decodeImage(file) {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() }
  } catch {
    return loadImageElement(file)
  }
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(unsupportedImageError())), 'image/jpeg', JPEG_QUALITY)
  })
}

export async function resizeToJpeg(file, { maxSide = MAX_SIDE } = {}) {
  const { source, width, height, release } = await decodeImage(file)
  try {
    if (!width || !height) throw unsupportedImageError()
    const scale = Math.min(1, maxSide / Math.max(width, height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)

    const context = canvas.getContext('2d')
    // JPEG tidak punya transparansi; tanpa latar putih area transparan PNG/WebP menjadi hitam.
    context.fillStyle = JPEG_BACKGROUND
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source, 0, 0, canvas.width, canvas.height)

    const blob = await canvasToBlob(canvas)
    return new File([blob], OUTPUT_NAME, { type: 'image/jpeg' })
  } finally {
    release()
  }
}
