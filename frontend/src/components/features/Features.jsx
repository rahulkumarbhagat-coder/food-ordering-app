import { Bike, CreditCard, Salad } from 'lucide-react'
import Reveal from '../ui/Reveal'
import './features.scss'

const STEPS = [
  {
    icon: Salad,
    title: 'Pick your dish',
    text: 'Browse by category or search the menu. Add what you love, adjust quantities, done.',
  },
  {
    icon: CreditCard,
    title: 'Pay securely',
    text: 'Check out in seconds with UPI, cards or netbanking, powered by Razorpay.',
  },
  {
    icon: Bike,
    title: 'Track it live',
    text: 'Follow your order from the kitchen to your doorstep, right from My Orders.',
  },
]

const Features = () => (
  <section className="section features" id="how" aria-labelledby="how-title">
    <div className="container">
      <Reveal className="section-head">
        <span className="eyebrow">How it works</span>
        <h2 id="how-title">From craving to doorstep in three steps</h2>
        <p>No fuss, no waiting around. Here&rsquo;s how simple it is.</p>
      </Reveal>

      <ol className="features__grid">
        {STEPS.map((step, index) => (
          <Reveal as="li" key={step.title} className="features__card" delay={index * 0.1}>
            <span className="features__num" aria-hidden="true">
              0{index + 1}
            </span>
            <span className="features__icon">
              <step.icon size={26} strokeWidth={1.75} />
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </Reveal>
        ))}
      </ol>
    </div>
  </section>
)

export default Features
