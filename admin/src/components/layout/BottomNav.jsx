import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { NAV_ITEMS } from './navItems'
import './bottomNav.scss'

/** Thumb-reach tab bar for phones and tablets (< 990px). */
const BottomNav = () => (
  <nav className="bottom-nav" aria-label="Main">
    <ul className="bottom-nav__list">
      {NAV_ITEMS.map(({ to, short, icon: Icon, end }) => (
        <li key={to}>
          <NavLink to={to} end={end} className="bottom-nav__link">
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-active"
                    className="bottom-nav__active"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <Icon size={22} strokeWidth={2} aria-hidden="true" />
                <span>{short}</span>
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
)

export default BottomNav
