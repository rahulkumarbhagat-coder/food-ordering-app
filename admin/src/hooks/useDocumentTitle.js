import { useEffect } from 'react'
import { BRAND } from '../config'

/** Sets the browser tab title for the current page. */
const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND.name} Admin` : `${BRAND.name} Admin`
  }, [title])
}

export default useDocumentTitle
