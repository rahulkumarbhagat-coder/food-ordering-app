import Logo from '../ui/Logo'
import './topbar.scss'

/** Sticky header for phones and tablets (< 990px). */
const Topbar = () => (
  <header className="topbar">
    <div className="container topbar__inner">
      <Logo />
      <span className="topbar__badge">
        <span className="topbar__dot" aria-hidden="true" />
        Admin console
      </span>
    </div>
  </header>
)

export default Topbar
