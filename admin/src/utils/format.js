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
 * the id is the only reliable "placed at" timestamp.
 */
export const dateFromObjectId = (id) => {
  const seconds = parseInt(String(id).slice(0, 8), 16)
  return Number.isFinite(seconds) ? new Date(seconds * 1000) : null
}

/** Short, human-friendly order reference: the last 6 chars of the id. */
export const orderRef = (id) => String(id).slice(-6).toUpperCase()

export const formatOrderDateTime = (date) =>
  date
    ? date.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : ''

export const formatClock = (date) =>
  date ? date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : ''

/** "just now", "12 min ago", "3 h ago", "2 d ago" */
export const timeAgo = (date, now = Date.now()) => {
  if (!date) return ''
  const seconds = Math.max(0, Math.round((now - date.getTime()) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  return `${Math.round(hours / 24)} d ago`
}

export const customerName = (address = {}) =>
  [address.fname, address.lname].filter(Boolean).join(' ').trim() || 'Guest customer'

export const addressLines = (address = {}) =>
  [
    address.street,
    [address.city, address.state].filter(Boolean).join(', '),
    [address.country, address.zipcode].filter(Boolean).join(' '),
  ].filter(Boolean)
