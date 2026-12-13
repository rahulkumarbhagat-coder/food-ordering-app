import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { TriangleAlert } from 'lucide-react'
import useLockBodyScroll from '../../hooks/useLockBodyScroll'
import './confirmDialog.scss'

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'

/**
 * Modal confirmation for destructive actions. Bottom sheet on phones, centred
 * card from 768px. Esc / backdrop cancel, focus is trapped and then restored
 * to whatever opened it. Mount it conditionally (inside AnimatePresence).
 */
const ConfirmDialog = ({ title, children, confirmLabel = 'Delete', busy = false, onConfirm, onCancel }) => {
  const titleId = useId()
  const descId = useId()
  const panel = useRef(null)
  const cancelBtn = useRef(null)
  useLockBodyScroll(true)

  useEffect(() => {
    const opener = document.activeElement
    cancelBtn.current?.focus()
    return () => {
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus()
    }
  }, [])

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && !busy) {
      event.stopPropagation()
      onCancel()
      return
    }
    if (event.key !== 'Tab') return
    const items = [...panel.current.querySelectorAll(FOCUSABLE)]
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  // Portalled to <body>: any transformed ancestor (e.g. an entrance animation on
  // the page) would otherwise become the containing block for `position: fixed`.
  return createPortal(
    <motion.div
      className="dialog"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onKeyDown={onKeyDown}
    >
      <div className="dialog__backdrop" onPointerDown={busy ? undefined : onCancel} aria-hidden="true" />
      <motion.div
        ref={panel}
        className="dialog__panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        initial={{ opacity: 0, y: 32, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="dialog__icon" aria-hidden="true">
          <TriangleAlert size={26} />
        </span>
        <h2 id={titleId}>{title}</h2>
        <p id={descId}>{children}</p>
        <div className="dialog__actions">
          <button ref={cancelBtn} type="button" className="btn btn--ghost" onClick={onCancel} disabled={busy}>
            Keep it
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

export default ConfirmDialog
