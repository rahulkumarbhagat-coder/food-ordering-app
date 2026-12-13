import { Check } from 'lucide-react'
import './checkoutSteps.scss'

const STEPS = ['Cart', 'Details', 'Payment']

/** Cart → Details → Payment progress. `current` is the zero-based active step. */
const CheckoutSteps = ({ current }) => (
  <ol className="steps" aria-label="Checkout progress">
    {STEPS.map((label, index) => {
      const state = index < current ? 'done' : index === current ? 'current' : 'todo'
      return (
        <li key={label} className={`steps__item steps__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
          <span className="steps__dot">{state === 'done' ? <Check size={14} strokeWidth={3} /> : index + 1}</span>
          <span className="steps__label">{label}</span>
        </li>
      )
    })}
  </ol>
)

export default CheckoutSteps
