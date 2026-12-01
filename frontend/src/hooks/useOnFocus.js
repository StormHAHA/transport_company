import { useEffect, useRef } from 'react'

// вызывает callback, когда пользователь возвращается во вкладку
export function useOnFocus(callback, enabled = true) {
  const ref = useRef(callback)
  useEffect(() => {
    ref.current = callback
  })

  useEffect(() => {
    if (!enabled) return
    let last = 0
    const run = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 1000) return
      last = Date.now()
      ref.current()
    }
    window.addEventListener('focus', run)
    document.addEventListener('visibilitychange', run)
    return () => {
      window.removeEventListener('focus', run)
      document.removeEventListener('visibilitychange', run)
    }
  }, [enabled])
}
