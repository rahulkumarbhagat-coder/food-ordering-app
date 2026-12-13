import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import CheckoutSteps from '../../components/ui/CheckoutSteps'
import EmptyState from '../../components/ui/EmptyState'
import PriceBreakdown from '../../components/ui/PriceBreakdown'
import QuantityStepper from '../../components/ui/QuantityStepper'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useToast from '../../hooks/useToast'
import { formatPrice } from '../../utils/format'
import './cart.scss'

const CartSkeleton = () => (
  <ul className="cart__items" aria-hidden="true">
    {[0, 1, 2].map((key) => (
      <li key={key} className="cart-row cart-row--skeleton">
        <span className="skeleton cart-row__img" />
        <span className="skeleton cart-row__sk" />
      </li>
    ))}
  </ul>
)

const Cart = () => {
  const { cartLines, cartCount, cartTotal, addToCart, removeFromCart, url, token, setShowLogin, foodStatus } =
    useContext(StoreContext)
  const navigate = useNavigate()
  const toast = useToast()
  const [promo, setPromo] = useState('')
  useDocumentTitle('Your cart')

  const checkout = () => {
    if (!token) {
      setShowLogin(true)
      return
    }
    void navigate('/order')
  }

  const applyPromo = (event) => {
    event.preventDefault()
    if (!promo.trim()) return
    toast.info("Promo codes aren't available yet. Check back soon!")
  }

  const loading = foodStatus === 'loading' && cartLines.length === 0
  const empty = !loading && cartLines.length === 0

  return (
    <section className="page cart">
      <div className="container">
        <header className="page-head">
          <CheckoutSteps current={0} />
          <h1>
            Your cart
            {cartCount > 0 && (
              <span className="count">
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </span>
            )}
          </h1>
        </header>

        {loading && <CartSkeleton />}

        {empty && (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            action={
              <Link to="/#menu" className="btn btn--primary">
                Browse the menu <ArrowRight size={18} />
              </Link>
            }
          >
            Looks like you haven&rsquo;t added anything yet. Your next favourite dish is waiting.
          </EmptyState>
        )}

        {cartLines.length > 0 && (
          <div className="cart__layout">
            <div className="cart__main">
              <ul className="cart__items">
                {cartLines.map(({ food, qty }) => (
                  <li key={food._id} className="cart-row">
                    <img
                      className="cart-row__img"
                      src={`${url}/images/${food.image}`}
                      alt={food.name}
                      width="96"
                      height="96"
                      loading="lazy"
                    />
                    <div className="cart-row__info">
                      <h3>{food.name}</h3>
                      <p>{formatPrice(food.price)} each</p>
                    </div>
                    <div className="cart-row__qty">
                      <QuantityStepper
                        qty={qty}
                        name={food.name}
                        trashAtOne
                        onAdd={() => addToCart(food._id)}
                        onRemove={() => removeFromCart(food._id)}
                      />
                    </div>
                    <p className="cart-row__total">{formatPrice(food.price * qty)}</p>
                  </li>
                ))}
              </ul>

              <Link to="/#menu" className="cart__back">
                <ArrowLeft size={18} /> Continue shopping
              </Link>
            </div>

            <aside className="cart__summary card" aria-label="Order summary">
              <h2>Order summary</h2>
              <PriceBreakdown subtotal={cartTotal} />

              <button type="button" className="btn btn--primary btn--lg btn--block" onClick={checkout}>
                {token ? 'Proceed to checkout' : 'Sign in to checkout'} <ArrowRight size={20} />
              </button>

              <form className="cart__promo" onSubmit={applyPromo}>
                <label className="field">
                  <span className="field__label">Have a promo code?</span>
                  <span className="cart__promo-row">
                    <input
                      className="input"
                      type="text"
                      value={promo}
                      onChange={(event) => setPromo(event.target.value)}
                      placeholder="Enter code"
                      autoComplete="off"
                    />
                    <button type="submit" className="btn btn--ghost">
                      Apply
                    </button>
                  </span>
                </label>
              </form>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}

export default Cart
