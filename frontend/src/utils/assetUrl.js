import { API_DOMAIN } from '../config/env'

export function assetUrl(path) {
  return path.startsWith('/api/') ? `${API_DOMAIN}${path}` : path
}
