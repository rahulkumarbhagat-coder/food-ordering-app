import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import Logo from '../ui/Logo'
import { API_URL } from '../../config'
import { NAV_ITEMS } from './navItems'
import './sidebar.scss'

const apiHost = (() => {
  try {
    return new URL(API_URL).host
  } catch {
    return API_URL
  }
})()

/** Desktop navigation (>= 990px). Below that, Topbar + BottomNav take over. */
const Sidebar = () => (
  <aside className="sidebar">
    <div className="sidebar__brand">
      <Logo light />
      <span className="sidebar__badge">Admin</span>
    </div>

    <nav className="sidebar__nav" aria-label="Main">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="sidebar__link">
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="sidebar-active" className="sidebar__active" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
              <Icon size={20} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>

    <div className="sidebar__foot">
      <span className="sidebar__dot" aria-hidden="true" />
      <div>
        <p className="sidebar__foot-title">Connected to</p>
        <p className="sidebar__foot-host" title={apiHost}>
          {apiHost}
        </p>
      </div>
    </div>
  </aside>
)

export default Sidebar
