import { useEffect } from 'react'
import { BRAND } from '../config/brand'

/** Sets the browser tab title for the current page. */
const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND.name}` : `${BRAND.name} · ${BRAND.tagline}`
  }, [title])
}

export default useDocumentTitle
