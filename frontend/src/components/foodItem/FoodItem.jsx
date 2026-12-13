import { memo, useContext, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, UtensilsCrossed } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import QuantityStepper from '../ui/QuantityStepper'
import { formatPrice } from '../../utils/format'
import './foodItem.scss'

export const FoodItemSkeleton = () => (
  <div className="food-item food-item--skeleton" aria-hidden="true">
    <div className="food-item__media">
      <div className="food-item__frame skeleton" />
    </div>
    <div className="food-item__body">
      <span className="skeleton food-item__sk food-item__sk--tag" />
      <span className="skeleton food-item__sk food-item__sk--title" />
      <span className="skeleton food-item__sk food-item__sk--line" />
      <span className="skeleton food-item__sk food-item__sk--price" />
    </div>
  </div>
)

const FoodItem = ({ id, name, image, price, description, category, index = 0 }) => {
  const { cartItem, addToCart, removeFromCart, url } = useContext(StoreContext)
  const [loaded, setLoaded] = useState(false)
  const [broken, setBroken] = useState(false)
  const qty = cartItem[id] || 0

  return (
    <article className="food-item" style={{ '--i': Math.min(index, 11) }}>
      <div className="food-item__media">
        <div className="food-item__frame">
          {broken ? (
            <span className="food-item__fallback" aria-hidden="true">
              <UtensilsCrossed size={32} strokeWidth={1.5} />
            </span>
          ) : (
            <img
              className={`food-item__img ${loaded ? 'is-loaded' : ''}`}
              src={`${url}/images/${image}`}
              alt={name}
              width="360"
              height="280"
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setBroken(true)}
            />
          )}
        </div>

        <div className="food-item__action">
          <AnimatePresence mode="wait" initial={false}>
            {qty === 0 ? (
              <motion.button
                key="add"
                type="button"
                className="food-item__add"
                onClick={() => addToCart(id)}
                aria-label={`Add ${name} to cart`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
              >
                <Plus size={18} strokeWidth={2.75} />
                Add
              </motion.button>
            ) : (
              <motion.div
                key="stepper"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
              >
                <QuantityStepper
                  qty={qty}
                  name={name}
                  size="sm"
                  onAdd={() => addToCart(id)}
                  onRemove={() => removeFromCart(id)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="food-item__body">
        <span className="food-item__category">{category}</span>
        <h3 className="food-item__name">{name}</h3>
        <p className="food-item__desc">{description}</p>
        <p className="food-item__price">{formatPrice(price)}</p>
      </div>
    </article>
  )
}

export default memo(FoodItem)
