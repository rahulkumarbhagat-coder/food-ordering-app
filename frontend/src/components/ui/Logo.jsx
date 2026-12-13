import { useId } from 'react'
import { BRAND } from '../../config/brand'
import './logo.scss'

/** Wordmark + tomato mark. Pure SVG/text so it stays crisp at any size. */
const Logo = ({ light = false, className = '' }) => {
  const gradientId = useId()
  return (
    <span className={`logo ${light ? 'logo--light' : ''} ${className}`}>
      <svg className="logo__mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="6" y1="8" x2="26" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ff6a3d" />
            <stop offset="1" stopColor="#d93d17" />
          </linearGradient>
        </defs>
        <path
          d="M16 8.4c-5.9-1.7-12.2 2.4-12.2 9.3 0 5.7 4.9 9.9 12.2 9.9s12.2-4.2 12.2-9.9c0-6.9-6.3-11-12.2-9.3z"
          fill={`url(#${gradientId})`}
        />
        <path
          d="M16 9.4c-2-.4-4.4.5-5.5 2.2 2.2-.3 3.7.2 5.5 2 1.8-1.8 3.3-2.3 5.5-2-1.1-1.7-3.5-2.6-5.5-2.2z"
          fill="#2bb25f"
        />
        <path d="M16 9.4c.2-1.7.9-3.1 2.2-4.2" stroke="#2bb25f" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M8.6 15c.6-1.9 2.1-3.2 4-3.6" stroke="#fff" strokeOpacity=".5" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      </svg>
      <span className="logo__word">
        {BRAND.name}
        <span className="logo__dot">.</span>
      </span>
    </span>
  )
}

export default Logo
