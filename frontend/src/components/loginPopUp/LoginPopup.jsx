import { useContext, useEffect, useId, useRef, useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Eye, EyeOff, X } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import Logo from '../ui/Logo'
import useLockBodyScroll from '../../hooks/useLockBodyScroll'
import useToast from '../../hooks/useToast'
import './loginPopup.scss'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

const COPY = {
  login: { title: 'Welcome back', sub: 'Sign in to see your cart and track your orders.', cta: 'Sign in' },
  signup: { title: 'Create your account', sub: 'Join to order your favourites in a few taps.', cta: 'Create account' },
}

const LoginPopup = ({ onClose }) => {
  const { url, login } = useContext(StoreContext)
  const toast = useToast()
  const titleId = useId()
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)

  const [mode, setMode] = useState('login')
  const [credentials, setCredentials] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useLockBodyScroll(true)

  useEffect(() => {
    closeRef.current = onClose
  })

  // Focus the first field, keep Tab inside the dialog, close on Escape, and
  // hand focus back to whatever opened it.
  useEffect(() => {
    const panel = panelRef.current
    const previous = document.activeElement
    panel.querySelector('input')?.focus({ preventScroll: true })

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...panel.querySelectorAll(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previous?.focus?.({ preventScroll: true })
    }
  }, [])

  const handleChange = (event) => {
    setCredentials((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const switchMode = (next) => {
    setMode(next)
    setError('')
    setShowPassword(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')

    const isLogin = mode === 'login'
    const payload = isLogin
      ? { email: credentials.email, password: credentials.password }
      : { name: credentials.name, email: credentials.email, password: credentials.password }

    try {
      const { data } = await axios.post(`${url}/api/user/${isLogin ? 'login' : 'signup'}`, payload, {
        timeout: 70000,
      })
      if (data.success) {
        // Signs in immediately; carrying a guest cart over to the account continues in the background.
        void login(data.token)
        toast.success(isLogin ? 'Welcome back!' : 'Account created. Welcome aboard!')
        onClose()
      } else {
        setError(data.message || 'Something went wrong. Please try again.')
      }
    } catch {
      setError("We couldn't reach the server. Please try again in a moment.")
    } finally {
      setLoading(false)
    }
  }

  const copy = COPY[mode]
  const isSignup = mode === 'signup'

  return (
    <motion.div
      className="auth"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={panelRef}
        className="auth__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ opacity: 0, y: 48, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 48, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="icon-btn auth__close" onClick={onClose} aria-label="Close">
          <X size={22} />
        </button>

        <div className="auth__head">
          <Logo />
          <h2 id={titleId}>{copy.title}</h2>
          <p>{copy.sub}</p>
        </div>

        <div className="auth__tabs">
          <button type="button" aria-pressed={!isSignup} onClick={() => switchMode('login')}>
            Sign in
          </button>
          <button type="button" aria-pressed={isSignup} onClick={() => switchMode('signup')}>
            Sign up
          </button>
        </div>

        <form className="auth__form" onSubmit={submit}>
          {isSignup && (
            <label className="field">
              <span className="field__label">Your name</span>
              <input
                className="input"
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Sanji Vinsmoke"
                required
                value={credentials.name}
                onChange={handleChange}
              />
            </label>
          )}

          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              required
              value={credentials.email}
              onChange={handleChange}
            />
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <span className="auth__password">
              <input
                className="input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                required
                minLength={isSignup ? 8 : undefined}
                value={credentials.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="auth__reveal"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>

          {isSignup && (
            <label className="auth__terms">
              <input type="checkbox" required />
              <span>By continuing, I agree to the terms of use &amp; privacy policy.</span>
            </label>
          )}

          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
            {loading ? <span className="spinner" aria-hidden="true" /> : null}
            {loading ? 'Please wait…' : copy.cta}
          </button>
        </form>

        <p className="auth__switch">
          {isSignup ? 'Already have an account?' : 'New here?'}{' '}
          <button type="button" onClick={() => switchMode(isSignup ? 'login' : 'signup')}>
            {isSignup ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </motion.div>
    </motion.div>
  )
}

export default LoginPopup
