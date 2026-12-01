import { useCallback } from 'react'
import useToast from '../../hooks/useToast'

export default function useCopyInviteCode(inviteCode) {
  const toast = useToast()

  return useCallback(async () => {
    try {
      await navigator.clipboard.writeText(inviteCode)
      toast('Kode undangan disalin.')
    } catch {
      // Clipboard API tidak ada di konteks non-HTTPS atau bila izin ditolak; tampilkan kode agar bisa disalin manual.
      toast(`Kode: ${inviteCode}`)
    }
  }, [inviteCode, toast])
}
