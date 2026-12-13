import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, Leaf, PackageCheck, Search, ShieldCheck } from 'lucide-react'
import './hero.scss'

const TRACKING_STEPS = ['Order placed', 'Preparing your food', 'Out for delivery', 'Delivered. Enjoy!']

/** Decorative mini card that loops through the real order states. */
const TrackingCard = () => {
  const [step, setStep] = useState(1)

  useEffect(() => {
    const timer = setInterval(() => setStep((current) => (current + 1) % TRACKING_STEPS.length), 2600)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="hero__float hero__float--status" aria-hidden="true">
      <span className="hero__float-icon">
        <PackageCheck size={20} />
      </span>
      <div className="hero__float-body">
        <span className="hero__float-label">Live order tracking</span>
        <div className="hero__float-text">
          <AnimatePresence mode="wait" initial={false}>
            <motion.strong
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {TRACKING_STEPS[step]}
            </motion.strong>
          </AnimatePresence>
        </div>
        <div className="hero__float-bar">
          {TRACKING_STEPS.map((label, index) => (
            <span key={label} className={index <= step ? 'is-done' : undefined} />
          ))}
        </div>
      </div>
    </div>
  )
}

const Hero = ({ onSearch }) => {
  const [value, setValue] = useState('')

  const submit = (event) => {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__blob hero__blob--a" />
        <span className="hero__blob hero__blob--b" />
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="pill hero__rise" style={{ '--d': '0ms' }}>
            <span className="pill__dot" />
            Now delivering fresh, hot meals
          </span>

          <h1 className="hero__title hero__rise" style={{ '--d': '80ms' }}>
            Delicious food,{' '}
            <span className="hero__accent">
              delivered
              <svg className="hero__squiggle" viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M2 8c18-8 34-8 52 0s34 8 52 0 34-8 52 0 34 8 58 0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>{' '}
            to your door.
          </h1>

          <p className="hero__lead hero__rise" style={{ '--d': '160ms' }}>
            Choose from a diverse menu of delectable dishes made with the finest ingredients. We&rsquo;re here to
            satisfy your cravings, one delicious meal at a time.
          </p>

          <form className="hero__search hero__rise" style={{ '--d': '240ms' }} role="search" onSubmit={submit}>
            <Search className="hero__search-icon" size={20} aria-hidden="true" />
            <label htmlFor="hero-search" className="visually-hidden">
              Search for a dish
            </label>
            <input
              id="hero-search"
              type="search"
              className="hero__search-input"
              placeholder="Search dishes…"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
              enterKeyHint="search"
            />
            <button type="submit" className="btn btn--primary">
              Find food
            </button>
          </form>

          <ul className="hero__trust hero__rise" style={{ '--d': '320ms' }}>
            <li>
              <ShieldCheck size={18} /> Secure checkout
            </li>
            <li>
              <PackageCheck size={18} /> Live order tracking
            </li>
            <li>
              <Leaf size={18} /> Fresh ingredients
            </li>
          </ul>
        </div>

        <div className="hero__visual">
          <div className="hero__photo">
            <img
              src="/hero-1534.webp"
              srcSet="/hero-800.webp 800w, /hero-1534.webp 1534w"
              sizes="(min-width: 990px) 46vw, 92vw"
              width="1534"
              height="650"
              alt="Roasted salmon with broccoli, sweet potato and quinoa on a white plate"
              // React 18 only knows the lowercase attribute (camelCase arrives in React 19).
              // eslint-disable-next-line react/no-unknown-property
              fetchpriority="high"
              decoding="async"
            />
          </div>

          <TrackingCard />

          <div className="hero__float hero__float--secure" aria-hidden="true">
            <span className="hero__float-icon hero__float-icon--leaf">
              <ShieldCheck size={20} />
            </span>
            <div className="hero__float-body">
              <strong>Pay securely</strong>
              <span className="hero__float-label">UPI, cards &amp; netbanking</span>
            </div>
          </div>

          <a href="#menu" className="hero__badge" aria-label="Order now: jump to the menu">
            <svg className="hero__badge-ring" viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path id="hero-ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
              </defs>
              <text>
                <textPath href="#hero-ring" textLength="270" lengthAdjust="spacing">
                  ORDER NOW • FRESH &amp; HOT •
                </textPath>
              </text>
            </svg>
            <span className="hero__badge-core">
              <ArrowDownRight size={26} />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
