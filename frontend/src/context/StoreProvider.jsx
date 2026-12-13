import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../config/brand'
import useToast from '../hooks/useToast'
import { StoreContext } from './storeContext'

const TOKEN_KEY = 'token'
const GUEST_CART_KEY = 'tomato_guest_cart'
const FOOD_CACHE_KEY = 'tomato_food_cache'

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: not worth failing the UI for */
  }
}

// Keeps only { itemId: positive integer } pairs. The API can answer with a
// string ("Error") on failure, which must never end up in the cart.
const sanitizeCart = (cart) => {
  if (!cart || typeof cart !== 'object' || Array.isArray(cart)) return {}
  return Object.fromEntries(Object.entries(cart).filter(([, qty]) => Number.isInteger(qty) && qty > 0))
}

const increment = (cart, id) => ({ ...cart, [id]: (cart[id] || 0) + 1 })

const decrement = (cart, id) => {
  const next = { ...cart }
  const qty = (next[id] || 0) - 1
  if (qty > 0) next[id] = qty
  else delete next[id]
  return next
}

const readFoodCache = () => {
  const cached = readJSON(FOOD_CACHE_KEY, [])
  return Array.isArray(cached) ? cached : []
}

const StoreProvider = ({ children }) => {
  const toast = useToast()
  const url = API_URL

  // The token is read synchronously so a refresh on /order or /myorders doesn't
  // briefly look "logged out" and bounce the user away.
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [cartItem, setCartItem] = useState(() =>
    localStorage.getItem(TOKEN_KEY) ? {} : sanitizeCart(readJSON(GUEST_CART_KEY, {})),
  )
  // Last known menu is shown instantly while the (possibly sleeping) server wakes up.
  const [foodList, setFoodList] = useState(readFoodCache)
  const [foodStatus, setFoodStatus] = useState(() => (readFoodCache().length ? 'ready' : 'loading'))
  const [showLogin, setShowLogin] = useState(false)

  const cartRef = useRef(cartItem)
  useEffect(() => {
    cartRef.current = cartItem
  })

  // Cart changes are sent to the server one at a time. The API does
  // read-modify-write on the whole cart, so parallel requests would lose updates.
  const queue = useRef(Promise.resolve())
  const cartRequest = useCallback(
    (action, itemId, authToken) => {
      const run = queue.current.then(async () => {
        const { data } = await axios.post(`${url}/api/cart/${action}`, { itemId }, { headers: { token: authToken } })
        if (!data.success) throw new Error(data.message || 'Request failed')
      })
      queue.current = run.catch(() => {})
      return run
    },
    [url],
  )

  const addToCart = useCallback(
    (itemId) => {
      setCartItem((prev) => increment(prev, itemId))
      if (!token) return
      cartRequest('add', itemId, token).catch(() => {
        setCartItem((prev) => decrement(prev, itemId))
        toast.error("Couldn't update your cart. Check your connection and try again.")
      })
    },
    [token, cartRequest, toast],
  )

  const removeFromCart = useCallback(
    (itemId) => {
      setCartItem((prev) => decrement(prev, itemId))
      if (!token) return
      cartRequest('remove', itemId, token).catch(() => {
        setCartItem((prev) => increment(prev, itemId))
        toast.error("Couldn't update your cart. Check your connection and try again.")
      })
    },
    [token, cartRequest, toast],
  )

  const loadCartData = useCallback(
    async (authToken) => {
      try {
        const { data } = await axios.post(`${url}/api/cart/get`, {}, { headers: { token: authToken } })
        if (data.success && data.message && typeof data.message === 'object') {
          setCartItem(sanitizeCart(data.message))
        } else if (!data.success) {
          // The server rejected the token (expired / tampered): sign out locally.
          localStorage.removeItem(TOKEN_KEY)
          setToken('')
          toast.info('Your session has expired. Please sign in again.')
        }
      } catch {
        /* offline or server asleep: keep whatever is on screen */
      }
    },
    [url, toast],
  )

  const fetchFoodList = useCallback(async () => {
    try {
      // Hosted free-tier servers can take ~a minute to wake up.
      const { data } = await axios.get(`${url}/api/food/list`, { timeout: 70000 })
      if (!data.success || !Array.isArray(data.data)) throw new Error('Unexpected response')
      setFoodList(data.data)
      setFoodStatus('ready')
      writeJSON(FOOD_CACHE_KEY, data.data)
    } catch {
      // With a cached menu on screen, stay quiet; otherwise surface the error.
      setFoodStatus((status) => (status === 'ready' ? status : 'error'))
    }
  }, [url])

  const reloadFood = useCallback(() => {
    setFoodStatus('loading')
    void fetchFoodList()
  }, [fetchFoodList])

  useEffect(() => {
    void fetchFoodList()
    const saved = localStorage.getItem(TOKEN_KEY)
    if (saved) void loadCartData(saved)
  }, [fetchFoodList, loadCartData])

  // Guests keep their cart across refreshes.
  useEffect(() => {
    if (!token) writeJSON(GUEST_CART_KEY, cartItem)
  }, [cartItem, token])

  const login = useCallback(
    async (newToken) => {
      localStorage.setItem(TOKEN_KEY, newToken)
      setToken(newToken)

      // Carry anything added while browsing as a guest over to the account.
      const guestEntries = Object.entries(cartRef.current)
      for (const [itemId, qty] of guestEntries) {
        for (let i = 0; i < qty; i += 1) {
          try {
            await cartRequest('add', itemId, newToken)
          } catch {
            break
          }
        }
      }
      localStorage.removeItem(GUEST_CART_KEY)
      await loadCartData(newToken)
    },
    [cartRequest, loadCartData],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(GUEST_CART_KEY)
    setToken('')
    setCartItem({})
  }, [])

  // After a successful payment the server has already emptied the cart.
  const clearCart = useCallback(() => setCartItem({}), [])

  // Only dishes that still exist on the menu count (admins can delete items).
  const cartLines = useMemo(
    () => foodList.filter((food) => cartItem[food._id] > 0).map((food) => ({ food, qty: cartItem[food._id] })),
    [foodList, cartItem],
  )
  const cartCount = useMemo(() => cartLines.reduce((count, line) => count + line.qty, 0), [cartLines])
  const cartTotal = useMemo(() => cartLines.reduce((sum, line) => sum + line.food.price * line.qty, 0), [cartLines])
  const getTotalCartAmount = useCallback(() => cartTotal, [cartTotal])

  const contextValue = useMemo(
    () => ({
      url,
      token,
      login,
      logout,
      showLogin,
      setShowLogin,
      food_list: foodList,
      foodStatus,
      reloadFood,
      cartItem,
      cartLines,
      cartCount,
      cartTotal,
      getTotalCartAmount,
      addToCart,
      removeFromCart,
      clearCart,
    }),
    [
      url,
      token,
      login,
      logout,
      showLogin,
      foodList,
      foodStatus,
      reloadFood,
      cartItem,
      cartLines,
      cartCount,
      cartTotal,
      getTotalCartAmount,
      addToCart,
      removeFromCart,
      clearCart,
    ],
  )

  return <StoreContext.Provider value={contextValue}>{children}</StoreContext.Provider>
}

export default StoreProvider
