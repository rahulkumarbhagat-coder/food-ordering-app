import { useContext } from 'react'
import { ToastContext } from './toastContext'

/** const toast = useToast(); toast.success('Saved'); toast.error('Nope'); */
const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

export default useToast
