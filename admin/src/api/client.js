import axios from 'axios'
import { API_URL } from '../config'

// The free-tier backend can take ~50s to wake up, so the timeout is generous.
const http = axios.create({ baseURL: API_URL, timeout: 60_000 })

/**
 * The backend answers 200 with { success: false, message } for most failures,
 * so every call is normalised: it either resolves with the payload or throws
 * an Error whose message is safe to show to the admin.
 */
const unwrap = async (request, fallback) => {
  let response
  try {
    response = await request
  } catch (error) {
    if (error.code === 'ECONNABORTED') throw new Error('The server took too long to respond. Try again.')
    throw new Error(
      error.response?.data?.message || (error.response ? fallback : "Can't reach the server. Check your connection."),
    )
  }
  const body = response.data
  if (body && body.success === false) throw new Error(body.message && body.message !== 'Error' ? body.message : fallback)
  return body
}

export const imageUrl = (file) => `${API_URL}/images/${encodeURIComponent(file)}`

export const fetchFoods = async () => {
  const body = await unwrap(http.get('/api/food/list'), "Couldn't load the menu.")
  return Array.isArray(body.data) ? body.data : []
}

export const createFood = (formData) => unwrap(http.post('/api/food/add', formData), "Couldn't add the dish.")

export const removeFood = (id) => unwrap(http.post('/api/food/delete', { id }), "Couldn't delete the dish.")

export const fetchOrders = async () => {
  const body = await unwrap(http.get('/api/order/list'), "Couldn't load orders.")
  return Array.isArray(body.data) ? body.data : []
}

export const setOrderStatus = (orderId, status) =>
  unwrap(http.post('/api/order/status', { orderId, status }), "Couldn't update the order.")
