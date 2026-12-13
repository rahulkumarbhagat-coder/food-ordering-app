import { useEffect } from 'react'

/**
 * Stops the page behind a modal / full-screen menu from scrolling while it is
 * open. Pads the body by the scrollbar width so the layout doesn't jump.
 */
const useLockBodyScroll = (locked = true) => {
  useEffect(() => {
    if (!locked) return undefined
    const { body, documentElement } = document
    const scrollbar = window.innerWidth - documentElement.clientWidth
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    return () => {
      body.style.overflow = previous.overflow
      body.style.paddingRight = previous.paddingRight
    }
  }, [locked])
}

export default useLockBodyScroll
