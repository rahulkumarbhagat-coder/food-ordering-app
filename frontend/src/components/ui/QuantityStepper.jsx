import { Minus, Plus, Trash2 } from 'lucide-react'
import './quantityStepper.scss'

/**
 * − 2 +  control. With `trashAtOne` the minus turns into a bin at quantity 1,
 * which is how the cart removes a line.
 */
const QuantityStepper = ({ qty, onAdd, onRemove, name, size = 'md', trashAtOne = false }) => (
  <div className={`stepper stepper--${size}`} role="group" aria-label={`Quantity of ${name}`}>
    <button type="button" className="stepper__btn" onClick={onRemove} aria-label={`Remove one ${name}`}>
      {trashAtOne && qty === 1 ? <Trash2 size={16} /> : <Minus size={16} />}
    </button>
    <span className="stepper__qty" aria-live="polite">
      {qty}
    </span>
    <button type="button" className="stepper__btn" onClick={onAdd} aria-label={`Add one ${name}`}>
      <Plus size={16} />
    </button>
  </div>
)

export default QuantityStepper
