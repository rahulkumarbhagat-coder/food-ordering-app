import { useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import { formatPrice } from '../../utils/format'
import './cartBar.scss'

const HIDDEN_ON = ['/cart', '/order', '/verify']

/** Floating "View cart" bar: the fastest way back to the cart on phones. */
const CartBar = () => {
  const { cartCount, cartTotal } = useContext(StoreContext)
  const { pathname } = useLocation()
  const visible = cartCount > 0 && !HIDDEN_ON.includes(pathname)

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="cartbar"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        >
          <Link to="/cart" className="cartbar__link">
            <span className="cartbar__info">
              <ShoppingBag size={20} />
              <span>
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </span>
            </span>
            <span className="cartbar__total">{formatPrice(cartTotal)}</span>
            <span className="cartbar__cta">
              View cart <ArrowRight size={18} />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default CartBar
