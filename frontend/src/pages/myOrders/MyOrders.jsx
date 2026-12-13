import { useCallback, useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { ArrowRight, Bike, ChefHat, CircleAlert, PackageCheck, PackageOpen, RotateCw } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import EmptyState from '../../components/ui/EmptyState'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import { formatOrderDate, formatPrice, orderRef } from '../../utils/format'
import './myOrders.scss'

const STAGES = [
  { status: 'Food Processing', label: 'Preparing', icon: ChefHat },
  { status: 'Out for Delivery', label: 'On the way', icon: Bike },
  { status: 'Delivered', label: 'Delivered', icon: PackageCheck },
]

const Tracker = ({ status }) => {
  const found = STAGES.findIndex((stage) => stage.status === status)
  const current = found === -1 ? 0 : found
  return (
    <ol className="tracker" aria-label={`Order status: ${status}`}>
      {STAGES.map((stage, index) => (
        <li
          key={stage.status}
          className={`tracker__step ${index < current ? 'is-done' : ''} ${index === current ? 'is-current' : ''}`}
          aria-current={index === current ? 'step' : undefined}
        >
          <span className="tracker__icon">
            <stage.icon size={18} />
          </span>
          <span className="tracker__label">{stage.label}</span>
        </li>
      ))}
    </ol>
  )
}

const OrderSkeleton = () => (
  <li className="order card order--skeleton" aria-hidden="true">
    <span className="skeleton order__sk order__sk--title" />
    <span className="skeleton order__sk" />
    <span className="skeleton order__sk order__sk--bar" />
  </li>
)

const MyOrders = () => {
  const { url, token, setShowLogin } = useContext(StoreContext)
  const [orders, setOrders] = useState(null) // null = still loading
  const [failed, setFailed] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  useDocumentTitle('My orders')

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await axios.post(`${url}/api/order/userorders`, {}, { headers: { token } })
      if (!data.success) throw new Error('Request failed')
      // Newest first. ObjectIds sort chronologically.
      setOrders([...data.data].sort((a, b) => b._id.localeCompare(a._id)))
      setFailed(false)
    } catch {
      setFailed(true)
      setOrders((current) => current ?? [])
    }
  }, [url, token])

  useEffect(() => {
    if (token) void fetchOrders()
  }, [token, fetchOrders])

  const refresh = async () => {
    setRefreshing(true)
    await fetchOrders()
    setRefreshing(false)
  }

  let content
  if (!token) {
    content = (
      <EmptyState
        icon={PackageOpen}
        title="Sign in to see your orders"
        action={
          <button type="button" className="btn btn--primary" onClick={() => setShowLogin(true)}>
            Sign in
          </button>
        }
      >
        Your past and current orders will show up here.
      </EmptyState>
    )
  } else if (orders === null) {
    content = (
      <ul className="orders__list" aria-label="Loading orders">
        <OrderSkeleton />
        <OrderSkeleton />
      </ul>
    )
  } else if (failed && orders.length === 0) {
    content = (
      <EmptyState
        icon={CircleAlert}
        tone="sun"
        title="Couldn't load your orders"
        action={
          <button type="button" className="btn btn--primary" onClick={refresh}>
            <RotateCw size={18} /> Try again
          </button>
        }
      >
        Check your connection and try again.
      </EmptyState>
    )
  } else if (orders.length === 0) {
    content = (
      <EmptyState
        icon={PackageOpen}
        title="No orders yet"
        action={
          <Link to="/#menu" className="btn btn--primary">
            Order something tasty <ArrowRight size={18} />
          </Link>
        }
      >
        When you place an order, you can follow it here from kitchen to doorstep.
      </EmptyState>
    )
  } else {
    content = (
      <ul className="orders__list">
        {orders.map((order) => (
          <li key={order._id} className="order card">
            <header className="order__head">
              <div className="order__title">
                <span className="order__icon" aria-hidden="true">
                  <PackageCheck size={22} />
                </span>
                <div>
                  <h2>Order #{orderRef(order._id)}</h2>
                  <p>{formatOrderDate(order._id)}</p>
                </div>
              </div>
              <div className="order__meta">
                <strong>{formatPrice(order.amount)}</strong>
                <span className={`chip ${order.payment ? 'chip--leaf' : 'chip--sun'}`}>
                  {order.payment ? 'Paid' : 'Payment pending'}
                </span>
              </div>
            </header>

            <ul className="order__items" aria-label="Items">
              {order.items.map((item) => (
                <li key={item._id ?? item.name} className="chip">
                  {item.name} &times; {item.quantity}
                </li>
              ))}
            </ul>

            {order.payment ? (
              <Tracker status={order.status} />
            ) : (
              <p className="order__note">This order is waiting for payment, so the kitchen hasn&rsquo;t started on it.</p>
            )}

            {order.payment && (
              <footer className="order__foot">
                <button type="button" className="btn btn--ghost btn--sm" onClick={refresh} disabled={refreshing}>
                  <RotateCw size={16} className={refreshing ? 'is-spinning' : undefined} />
                  {refreshing ? 'Updating…' : 'Refresh status'}
                </button>
              </footer>
            )}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section className="page orders">
      <div className="container">
        <header className="page-head">
          <h1>My orders</h1>
        </header>
        {content}
      </div>
    </section>
  )
}

export default MyOrders
