import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import BottomNav from './BottomNav'
import './appShell.scss'

/** Page chrome: sidebar on desktop, top bar + tab bar below 990px. */
const AppShell = () => {
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  const first = useRef(true)

  // New page: back to the top, and move focus so screen-reader users land on it.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Sidebar />
      <div className="shell__body">
        <Topbar />
        <main id="main" ref={mainRef} tabIndex={-1} className="shell__main">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  )
}

export default AppShell
