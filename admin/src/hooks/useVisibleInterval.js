import { useEffect, useRef } from 'react'

/**
 * Calls `callback` every `delay` ms, but only while the tab is visible, and
 * once straight away when the tab becomes visible again. Pass null to pause.
 */
const useVisibleInterval = (callback, delay) => {
  const saved = useRef(callback)

  useEffect(() => {
    saved.current = callback
  }, [callback])

  useEffect(() => {
    if (delay == null) return undefined
    let timer = null
    const start = () => {
      stop()
      timer = setInterval(() => saved.current(), delay)
    }
    const stop = () => {
      clearInterval(timer)
      timer = null
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        saved.current()
        start()
      } else {
        stop()
      }
    }
    if (document.visibilityState === 'visible') start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [delay])
}

export default useVisibleInterval
