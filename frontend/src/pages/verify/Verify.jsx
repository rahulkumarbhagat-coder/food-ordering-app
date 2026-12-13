import useDocumentTitle from '../../hooks/useDocumentTitle'
import './verify.scss'

// Payment verification itself happens in PlaceOrder's Razorpay handler; this
// page is what the customer sees while the server confirms the payment.
const Verify = () => {
  useDocumentTitle('Confirming payment')
  return (
    <section className="verify" aria-live="polite">
      <div className="verify__card card">
        <span className="verify__spinner" aria-hidden="true" />
        <h1>Confirming your payment…</h1>
        <p>This only takes a moment. Please don&rsquo;t close or refresh this page.</p>
      </div>
    </section>
  )
}

export default Verify
