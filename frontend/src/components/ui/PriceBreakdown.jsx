import { DELIVERY_FEE } from '../../config/brand'
import { formatPrice } from '../../utils/format'
import './priceBreakdown.scss'

/** Subtotal / delivery / total rows shared by the cart and checkout summaries. */
const PriceBreakdown = ({ subtotal }) => {
  const delivery = subtotal ? DELIVERY_FEE : 0
  return (
    <dl className="price">
      <div className="price__row">
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="price__row">
        <dt>Delivery fee</dt>
        <dd>{formatPrice(delivery)}</dd>
      </div>
      <div className="price__row price__row--total">
        <dt>Total</dt>
        <dd>{formatPrice(subtotal + delivery)}</dd>
      </div>
    </dl>
  )
}

export default PriceBreakdown
