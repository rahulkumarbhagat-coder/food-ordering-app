// Single place for brand copy and app-wide constants.

export const BRAND = {
  name: 'Tomato',
  tagline: 'Fresh food, delivered fast',
  phone: '+91 7984242752',
  email: 'tomato@gmail.com',
}

// Backend base URL. Set VITE_API_URL in a .env file to point at a local server,
// otherwise the hosted backend is used.
export const API_URL = import.meta.env.VITE_API_URL ?? 'https://food-ordering-app-backend-148t.onrender.com'

// The backend adds this to every order total, so it has to stay in sync with
// `placeOrder` in backend/controllers/orderController.js.
export const DELIVERY_FEE = 20
