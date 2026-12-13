// Same backend as the storefront. Override per environment with VITE_API_URL.
export const API_URL = import.meta.env.VITE_API_URL ?? 'https://food-ordering-app-backend-148t.onrender.com'

export const BRAND = { name: 'Tomato' }

// Must match the categories the storefront's menu filter understands.
export const CATEGORIES = ['Salad', 'Rolls', 'Deserts', 'Sandwich', 'Cake', 'Pure Veg', 'Pasta', 'Noodles']

// `value` is what the backend stores; `label` is the short wording used in the UI.
export const ORDER_STATUSES = [
  { value: 'Food Processing', label: 'Preparing', filter: 'Preparing' },
  { value: 'Out for Delivery', label: 'On the way', filter: 'On the way' },
  { value: 'Delivered', label: 'Delivered', filter: 'Delivered' },
]

export const MAX_IMAGE_MB = 5
export const POLL_MS = 30_000
