const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** 1234 -> "₹1,234" */
export const formatPrice = (amount) => inr.format(Number(amount) || 0)

/**
 * Mongo ObjectIds start with the creation time (seconds since epoch, hex).
 * The order schema's own `date` default is evaluated once at server start, so
 * the id is the only reliable "placed on" timestamp.
 */
export const dateFromObjectId = (id) => {
  const seconds = parseInt(String(id).slice(0, 8), 16)
  return Number.isFinite(seconds) ? new Date(seconds * 1000) : null
}

export const formatOrderDate = (id) => {
  const date = dateFromObjectId(id)
  if (!date) return ''
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Short, human-friendly order reference: the last 6 chars of the id. */
export const orderRef = (id) => String(id).slice(-6).toUpperCase()
