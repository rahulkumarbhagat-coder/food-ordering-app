import { useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, LogOut, Menu, PackageCheck, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import Logo from '../ui/Logo'
import useMediaQuery from '../../hooks/useMediaQuery'
import useLockBodyScroll from '../../hooks/useLockBodyScroll'
import useScrolled from '../../hooks/useScrolled'
import useScrollSpy from '../../hooks/useScrollSpy'
import useToast from '../../hooks/useToast'
import { BRAND } from '../../config/brand'
import './navbar.scss'

const LINKS = [
  { label: 'Home', to: '/', id: 'top' },
  { label: 'Menu', to: '/#menu', id: 'menu' },
  { label: 'How it works', to: '/#how', id: 'how' },
  { label: 'Mobile app', to: '/#app', id: 'app' },
  { label: 'Contact', to: '/#contact', id: 'contact' },
]
const SECTION_IDS = LINKS.map((link) => link.id)

const Navbar = () => {
  const { token, logout, cartCount, setShowLogin } = useContext(StoreContext)
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()

  const scrolled = useScrolled()
  const isDesktop = useMediaQuery('(min-width: 990px)')
  const onHome = pathname === '/'
  const activeId = useScrollSpy(SECTION_IDS, onHome)

  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useLockBodyScroll(menuOpen)

  // Close everything on navigation, and the mobile menu when the window grows
  // to the desktop layout (where it isn't rendered).
  useEffect(() => {
    setMenuOpen(false)
    setProfileOpen(false)
  }, [pathname, hash])

  useEffect(() => {
    if (isDesktop) setMenuOpen(false)
  }, [isDesktop])

  useEffect(() => {
    if (!profileOpen && !menuOpen) return undefined
    const onPointerDown = (event) => {
      if (profileOpen && profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setProfileOpen(false)
      setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [profileOpen, menuOpen])

  const isActive = (link) => onHome && activeId === link.id
  const itemWord = cartCount === 1 ? 'item' : 'items'
  const cartLabel = cartCount ? `Cart, ${cartCount} ${itemWord}` : 'Cart'

  const openSearch = () => {
    setMenuOpen(false)
    const focusInput = () => {
      const input = document.getElementById('menu-search')
      if (!input) return
      input.scrollIntoView({ behavior: 'smooth', block: 'center' })
      input.focus({ preventScroll: true })
    }
    if (onHome) {
      focusInput()
    } else {
      void navigate('/#menu')
      setTimeout(focusInput, 500)
    }
  }

  const openLogin = () => {
    setMenuOpen(false)
    setShowLogin(true)
  }

  const handleLogout = () => {
    setMenuOpen(false)
    setProfileOpen(false)
    logout()
    toast.success("You've been signed out.")
    void navigate('/')
  }

  const goToOrders = () => {
    setMenuOpen(false)
    setProfileOpen(false)
    void navigate('/myorders')
  }

  return (
    <header className={`navbar ${scrolled || menuOpen ? 'navbar--solid' : ''}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" aria-label={`${BRAND.name} home`}>
          <Logo />
        </Link>

        <nav className="navbar__nav" aria-label="Primary">
          <ul>
            {LINKS.map((link) => (
              <li key={link.id}>
                <Link to={link.to} className="navbar__link" aria-current={isActive(link) ? 'true' : undefined}>
                  {isActive(link) && (
                    <motion.span
                      layoutId="navbar-pill"
                      className="navbar__pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="navbar__label">{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <button type="button" className="icon-btn" onClick={openSearch} aria-label="Search dishes">
            <Search size={21} />
          </button>

          <Link
            to="/cart"
            className="icon-btn navbar__cart"
            aria-label={cartLabel}
          >
            <ShoppingBag size={21} />
            {cartCount > 0 && (
              <span key={cartCount} className="navbar__badge">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          <div className="navbar__auth">
            {token ? (
              <div className="navbar__profile" ref={profileRef}>
                <button
                  type="button"
                  className="navbar__profile-btn"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-label="Account menu"
                >
                  <span className="navbar__avatar">
                    <UserRound size={18} />
                  </span>
                  <ChevronDown size={16} className="navbar__chevron" />
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.ul
                      className="navbar__dropdown"
                      role="menu"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <li role="none">
                        <button type="button" role="menuitem" onClick={goToOrders}>
                          <PackageCheck size={18} /> My orders
                        </button>
                      </li>
                      <li role="none">
                        <button type="button" role="menuitem" onClick={handleLogout}>
                          <LogOut size={18} /> Log out
                        </button>
                      </li>
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button type="button" className="btn btn--dark btn--sm" onClick={openLogin}>
                Sign in
              </button>
            )}
          </div>

          <button
            type="button"
            className="icon-btn navbar__toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="navbar__menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="navbar__menu-links">
              {LINKS.map((link, index) => (
                <motion.li
                  key={link.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + index * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link to={link.to} aria-current={isActive(link) ? 'true' : undefined}>
                    <span className="navbar__menu-index">0{index + 1}</span>
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>

            <div className="navbar__menu-foot">
              {token ? (
                <div className="navbar__menu-account">
                  <button type="button" className="btn btn--ghost btn--lg" onClick={goToOrders}>
                    <PackageCheck size={20} /> My orders
                  </button>
                  <button type="button" className="btn btn--soft btn--lg" onClick={handleLogout}>
                    <LogOut size={20} /> Log out
                  </button>
                </div>
              ) : (
                <button type="button" className="btn btn--primary btn--lg btn--block" onClick={openLogin}>
                  Sign in or create account
                </button>
              )}
              <p className="navbar__menu-contact">
                <a href={`tel:${BRAND.phone.replace(/\s/g, '')}`}>{BRAND.phone}</a>
                <span aria-hidden="true">·</span>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
