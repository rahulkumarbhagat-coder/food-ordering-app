import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { ToastContext } from '../../hooks/toastContext'
import './toast.scss'

const TONES = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
}

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const counter = useRef(0)
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const push = useCallback(
    (type, message, { duration = 4200 } = {}) => {
      if (!message) return
      counter.current += 1
      const id = counter.current
      setToasts((list) => [...list.slice(-2), { id, type, message }])
      if (duration) timers.current.set(id, setTimeout(() => dismiss(id), duration))
    },
    [dismiss],
  )

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const api = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      error: (message, options) => push('error', message, { duration: 6500, ...options }),
      info: (message, options) => push('info', message, options),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toasts" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = TONES[toast.type]
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                role={toast.type === 'error' ? 'alert' : 'status'}
                className={`toast toast--${toast.type}`}
              >
                <span className="toast__icon">
                  <Icon size={18} />
                </span>
                <p className="toast__text">{toast.message}</p>
                <button type="button" className="toast__close" onClick={() => dismiss(toast.id)} aria-label="Dismiss">
                  <X size={16} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider
