import { useContext, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, Lock } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import { assets } from '../../assets/frontend_assets/assets'
import { BRAND, DELIVERY_FEE } from '../../config/brand'
import CheckoutSteps from '../../components/ui/CheckoutSteps'
import PriceBreakdown from '../../components/ui/PriceBreakdown'
import TestPaymentNote from '../../components/ui/TestPaymentNote'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useToast from '../../hooks/useToast'
import { formatPrice } from '../../utils/format'
import { loadRazorpay } from '../../utils/razorpay'
import './placeOrder.scss'

const TextField = ({ label, name, value, onChange, type = 'text', wide = false, ...rest }) => (
  <label className={`field ${wide ? 'field--wide' : ''}`}>
    <span className="field__label">{label}</span>
    <input className="input" name={name} type={type} value={value} onChange={onChange} required {...rest} />
  </label>
)

const PlaceOrder = () => {
  const { cartLines, cartTotal, token, url, foodStatus, clearCart } = useContext(StoreContext)
  const navigate = useNavigate()
  const toast = useToast()
  const paid = useRef(false)
  useDocumentTitle('Checkout')

  const [submitting, setSubmitting] = useState(false)
  const [data, setData] = useState({
    fname: '',
    lname: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: '',
  })

  const onChange = (event) => {
    setData((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  // Start fetching the payment widget as soon as the page opens.
  useEffect(() => {
    void loadRazorpay()
  }, [])

  // Checkout only makes sense with a signed-in user and something in the cart.
  // Once payment has gone through the cart is emptied on purpose, so stand down.
  useEffect(() => {
    if (foodStatus === 'loading' || paid.current) return
    if (!token || cartTotal === 0) void navigate('/cart', { replace: true })
  }, [foodStatus, token, cartTotal, navigate])

  const placeOrder = async (event) => {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    try {
      if (!(await loadRazorpay())) {
        throw new Error('Razorpay failed to load')
      }

      const orderData = {
        address: data,
        items: cartLines.map(({ food, qty }) => ({ ...food, quantity: qty })),
        amount: cartTotal + DELIVERY_FEE,
      }

      // 1. Create the order on our server (also creates the Razorpay order).
      const { data: placed } = await axios.post(`${url}/api/order/place`, orderData, { headers: { token } })
      if (!placed.success) throw new Error(placed.message || 'Could not place the order')

      // 2. Public Razorpay key for the checkout widget.
      const {
        data: { key },
      } = await axios.get(`${url}/api/getkey`)

      const razor = new window.Razorpay({
        key,
        amount: placed.order.amount,
        currency: 'INR',
        name: BRAND.name,
        description: 'Food order',
        image: assets.logo,
        order_id: placed.order.id,
        prefill: {
          name: `${data.fname} ${data.lname}`.trim(),
          email: data.email,
          contact: data.phone,
        },
        theme: { color: '#d93d17' },
        modal: {
          ondismiss: () => {
            if (paid.current) return
            setSubmitting(false)
            toast.info('Payment cancelled. You can try again whenever you like.')
          },
        },
        handler: async (response) => {
          paid.current = true
          void navigate('/verify', { replace: true })
          try {
            const { data: result } = await axios.post(`${url}/api/order/verify`, {
              paymentData: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              orderId: placed.mongoOrderId,
            })
            if (result.success) {
              clearCart() // the server already emptied the saved cart when the order was placed
              toast.success('Payment received! Your order is with the kitchen.')
              void navigate('/myorders', { replace: true })
            } else {
              toast.error("We couldn't verify that payment, so the order wasn't placed.")
              void navigate('/', { replace: true })
            }
          } catch {
            toast.error("We couldn't confirm your payment. Check My Orders for the latest status.")
            void navigate('/myorders', { replace: true })
          }
        },
      })

      razor.on('payment.failed', (response) => {
        toast.error(response?.error?.description || 'Payment failed. Please try again.')
        setSubmitting(false)
      })
      razor.open()
    } catch {
      toast.error("We couldn't start your payment. Please try again.")
      setSubmitting(false)
    }
  }

  const total = cartTotal + DELIVERY_FEE

  return (
    <section className="page checkout">
      <div className="container">
        <header className="page-head">
          <CheckoutSteps current={1} />
          <h1>Checkout</h1>
        </header>

        <form className="checkout__layout" onSubmit={placeOrder}>
          <div className="checkout__form card">
            <fieldset>
              <legend>Contact</legend>
              <div className="checkout__grid">
                <TextField
                  label="First name"
                  name="fname"
                  value={data.fname}
                  onChange={onChange}
                  autoComplete="given-name"
                />
                <TextField
                  label="Last name"
                  name="lname"
                  value={data.lname}
                  onChange={onChange}
                  autoComplete="family-name"
                />
                <TextField
                  label="Email address"
                  name="email"
                  type="email"
                  value={data.email}
                  onChange={onChange}
                  autoComplete="email"
                  inputMode="email"
                />
                <TextField
                  label="Phone"
                  name="phone"
                  type="tel"
                  value={data.phone}
                  onChange={onChange}
                  autoComplete="tel"
                  inputMode="tel"
                />
              </div>
            </fieldset>

            <fieldset>
              <legend>Delivery address</legend>
              <div className="checkout__grid">
                <TextField
                  label="Street"
                  name="street"
                  value={data.street}
                  onChange={onChange}
                  autoComplete="street-address"
                  wide
                />
                <TextField
                  label="City"
                  name="city"
                  value={data.city}
                  onChange={onChange}
                  autoComplete="address-level2"
                />
                <TextField
                  label="State"
                  name="state"
                  value={data.state}
                  onChange={onChange}
                  autoComplete="address-level1"
                />
                <TextField
                  label="Zip code"
                  name="zipcode"
                  value={data.zipcode}
                  onChange={onChange}
                  autoComplete="postal-code"
                  inputMode="numeric"
                />
                <TextField
                  label="Country"
                  name="country"
                  value={data.country}
                  onChange={onChange}
                  autoComplete="country-name"
                />
              </div>
            </fieldset>

            <Link to="/cart" className="checkout__back">
              <ArrowLeft size={18} /> Back to cart
            </Link>
          </div>

          <aside className="checkout__summary card" aria-label="Order summary">
            <h2>Your order</h2>
            <ul className="checkout__items">
              {cartLines.map(({ food, qty }) => (
                <li key={food._id}>
                  <img src={`${url}/images/${food.image}`} alt="" width="56" height="56" loading="lazy" />
                  <span className="checkout__item-name">
                    {food.name}
                    <small>Qty {qty}</small>
                  </span>
                  <span className="checkout__item-price">{formatPrice(food.price * qty)}</span>
                </li>
              ))}
            </ul>

            <PriceBreakdown subtotal={cartTotal} />

            <TestPaymentNote apiUrl={url} />

            <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={submitting}>
              {submitting ? <span className="spinner" aria-hidden="true" /> : <Lock size={18} />}
              {submitting ? 'Opening payment…' : `Pay ${formatPrice(total)}`}
            </button>
            <p className="checkout__secure">Payments are processed securely by Razorpay.</p>
          </aside>
        </form>
      </div>
    </section>
  )
}

export default PlaceOrder
