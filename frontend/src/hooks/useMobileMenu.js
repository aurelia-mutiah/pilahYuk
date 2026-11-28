import { useCallback, useEffect, useRef, useState } from 'react'

export default function useMobileMenu() {
  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
  const menuBtnRef = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((value) => !value), [])

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    const onClick = (e) => {
      if (!navRef.current?.contains(e.target) && !menuBtnRef.current?.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('click', onClick)
    }
  }, [open])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 721px)')
    const onChange = (e) => { if (e.matches) setOpen(false) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return { open, close, toggle, navRef, menuBtnRef }
}
