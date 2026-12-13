import { useEffect, useState } from 'react'
import axios from 'axios'
import { Check, Copy, FlaskConical } from 'lucide-react'
import './testPaymentNote.scss'

const TEST_CARD = '4100 2800 0000 1007'

/**
 * Shows demo-payment instructions, but only while the backend is running on
 * Razorpay TEST keys (key id starts with "rzp_test_"). Switch to live keys and
 * it disappears on its own.
 */
const TestPaymentNote = ({ apiUrl }) => {
  const [isTest, setIsTest] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let alive = true
    axios
      .get(`${apiUrl}/api/getkey`)
      .then(({ data }) => alive && setIsTest(String(data?.key ?? '').startsWith('rzp_test_')))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [apiUrl])

  if (!isTest) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TEST_CARD.replaceAll(' ', ''))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the number is on screen anyway */
    }
  }

  return (
    <aside className="test-note" aria-label="Test payment instructions">
      <p className="test-note__title">
        <FlaskConical size={16} aria-hidden="true" /> Demo store: no real money is charged
      </p>
      <p className="test-note__text">Pay with Razorpay&apos;s test details:</p>
      <dl className="test-note__list">
        <div>
          <dt>Card</dt>
          <dd>
            <code>{TEST_CARD}</code>
            <button type="button" className="test-note__copy" onClick={copy} aria-label="Copy test card number">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </dd>
        </div>
        <div>
          <dt>Expiry / CVV</dt>
          <dd>Any future date · any 3 digits</dd>
        </div>
        <div>
          <dt>OTP</dt>
          <dd>Any value, then choose &quot;Success&quot;</dd>
        </div>
        <div>
          <dt>UPI</dt>
          <dd>
            <code>success@razorpay</code>
          </dd>
        </div>
      </dl>
    </aside>
  )
}

export default TestPaymentNote
