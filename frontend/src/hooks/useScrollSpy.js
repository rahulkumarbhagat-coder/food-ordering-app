import { useEffect, useState } from 'react'

/**
 * Returns the id (from `ids`) of the section crossing the middle band of the
 * viewport. Falls back to the first id when scrolled to the very top.
 */
const useScrollSpy = (ids, enabled = true) => {
  const [active, setActive] = useState(ids[0])
  const key = ids.join('|')

  useEffect(() => {
    if (!enabled) return undefined
    const list = key.split('|')
    const visible = new Set()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        })
        // Last visible section in page order wins.
        const current = [...list].reverse().find((id) => visible.has(id))
        setActive(current ?? list[0])
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )

    list.forEach((id) => {
      const node = document.getElementById(id)
      if (node) observer.observe(node)
    })

    return () => observer.disconnect()
  }, [key, enabled])

  return active
}

export default useScrollSpy
