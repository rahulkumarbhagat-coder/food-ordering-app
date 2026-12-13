import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * React Router doesn't scroll for us. On every navigation: jump to the top, or
 * (for links like /#menu) smooth-scroll to the target once it has mounted.
 */
const ScrollToHash = () => {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return undefined
    }

    let tries = 0
    let frame
    const seek = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else if (tries++ < 40) {
        frame = requestAnimationFrame(seek)
      }
    }
    seek()
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash, key])

  return null
}

export default ScrollToHash
