import { forwardRef, memo } from 'react'
import { motion } from 'framer-motion'
import { CircleCheck, MapPin, Phone, TriangleAlert, User } from 'lucide-react'
import { ORDER_STATUSES } from '../../config'
import {
  addressLines,
  customerName,
  dateFromObjectId,
  formatOrderDateTime,
  formatPrice,
  orderRef,
  timeAgo,
} from '../../utils/format'

const STATUS_TONE = { 'Food Processing': 'sun', 'Out for Delivery': 'sky', Delivered: 'leaf' }

// forwardRef: AnimatePresence mode="popLayout" measures the exiting element.
const OrderCard = forwardRef(({ order, onStatus }, ref) => {
  const placed = dateFromObjectId(order._id)
  const address = order.address ?? {}
  const lines = addressLines(address)
  const items = Array.isArray(order.items) ? order.items : []
  const units = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  const phone = String(address.phone ?? '').trim()
  const group = `status-${order._id}`

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`order card ${order.payment ? '' : 'order--unpaid'}`}
    >
      <header className="order__head">
        <div className="order__id">
          <span className="order__ref">#{orderRef(order._id)}</span>
          {order.payment ? (
            <span className="chip chip--leaf">
              <CircleCheck size={13} aria-hidden="true" /> Paid
            </span>
          ) : (
            <span className="chip chip--sun">
              <TriangleAlert size={13} aria-hidden="true" /> Unpaid
            </span>
          )}
        </div>
        {placed && (
          <time className="order__time" dateTime={placed.toISOString()} title={formatOrderDateTime(placed)}>
            {timeAgo(placed)}
          </time>
        )}
      </header>

      <ul className="order__items" aria-label={`${units} ${units === 1 ? 'item' : 'items'}`}>
        {items.map((item, i) => (
          <li key={`${item.name}-${i}`}>
            <span className="order__qty">{item.quantity}×</span>
            <span className="order__item-name">{item.name}</span>
          </li>
        ))}
      </ul>

      <div className="order__customer">
        <p>
          <User size={16} aria-hidden="true" />
          <span className="order__name">{customerName(address)}</span>
        </p>
        {phone && (
          <p>
            <Phone size={16} aria-hidden="true" />
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="order__phone">
              {phone}
            </a>
          </p>
        )}
        {lines.length > 0 && (
          <p>
            <MapPin size={16} aria-hidden="true" />
            <span className="order__address">
              {lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </span>
          </p>
        )}
      </div>

      {!order.payment && (
        <p className="order__note" role="note">
          Payment hasn&apos;t gone through. Hold off on preparing this one.
        </p>
      )}

      <footer className="order__foot">
        <div className="order__total">
          <span>Total</span>
          <strong>{formatPrice(order.amount)}</strong>
        </div>

        <fieldset className="seg">
          <legend className="visually-hidden">Status of order {orderRef(order._id)}</legend>
          {ORDER_STATUSES.map(({ value, label }) => (
            <label key={value} className={`seg__option seg__option--${STATUS_TONE[value]}`}>
              <input
                type="radio"
                name={group}
                value={value}
                checked={order.status === value}
                onChange={() => onStatus(order, value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </footer>
    </motion.li>
  )
})

OrderCard.displayName = 'OrderCard'

export default memo(OrderCard)
