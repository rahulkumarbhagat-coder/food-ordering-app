import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ClipboardList, CloudOff, CookingPot, Hourglass, IndianRupee, PackageCheck, RefreshCw, Inbox } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import EmptyState from '../../components/ui/EmptyState'
import OrderCard from './OrderCard'
import useToast from '../../hooks/useToast'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useVisibleInterval from '../../hooks/useVisibleInterval'
import { fetchOrders, setOrderStatus } from '../../api/client'
import { ORDER_STATUSES, POLL_MS } from '../../config'
import { formatClock, formatPrice, orderRef } from '../../utils/format'
import './orders.scss'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Food Processing', label: 'Preparing' },
  { id: 'Out for Delivery', label: 'On the way' },
  { id: 'Delivered', label: 'Delivered' },
  { id: 'unpaid', label: 'Unpaid' },
]

/** Unpaid orders get their own bucket so they never look like work to do. */
const bucketOf = (order) => (order.payment ? order.status : 'unpaid')

const Stat = ({ icon: Icon, label, value, tone }) => (
  <div className={`stat card stat--${tone}`}>
    <span className="stat__icon" aria-hidden="true">
      <Icon size={20} />
    </span>
    <div>
      <p className="stat__label">{label}</p>
      <p className="stat__value">{value}</p>
    </div>
  </div>
)

const Orders = () => {
  useDocumentTitle('Orders')
  const toast = useToast()

  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [refreshing, setRefreshing] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(null)
  const [slow, setSlow] = useState(false)
  const [filter, setFilter] = useState('all')

  // Status changes in flight, so a background refresh can't flip them back.
  const overrides = useRef(new Map())
  const requestId = useRef(0)

  const load = useCallback(
    async (mode = 'initial') => {
      const id = ++requestId.current
      if (mode === 'initial') setStatus('loading')
      if (mode === 'manual') setRefreshing(true)
      try {
        const list = await fetchOrders()
        if (id !== requestId.current) return // a newer request owns the screen
        setOrders(list.map((o) => (overrides.current.has(o._id) ? { ...o, status: overrides.current.get(o._id) } : o)))
        setStatus('ready')
        setUpdatedAt(new Date())
      } catch (error) {
        if (id !== requestId.current) return
        if (mode === 'initial') setStatus('error')
        if (mode !== 'poll') toast.error(error.message)
      } finally {
        if (id === requestId.current) setRefreshing(false)
      }
    },
    [toast],
  )

  useEffect(() => {
    void load('initial')
  }, [load])

  useEffect(() => {
    if (status !== 'loading') {
      setSlow(false)
      return undefined
    }
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [status])

  // New orders arrive while the admin is watching: refresh quietly.
  useVisibleInterval(() => load('poll'), status === 'ready' ? POLL_MS : null)

  const changeStatus = useCallback(
    async (order, next) => {
      const previous = order.status
      if (previous === next) return
      const patch = (value) => setOrders((list) => list.map((o) => (o._id === order._id ? { ...o, status: value } : o)))

      overrides.current.set(order._id, next)
      patch(next)
      try {
        await setOrderStatus(order._id, next)
        const label = ORDER_STATUSES.find((s) => s.value === next)?.label ?? next
        toast.success(`Order #${orderRef(order._id)} is now ${label.toLowerCase()}.`)
      } catch (error) {
        // Only roll back if no newer change has superseded this one.
        if (overrides.current.get(order._id) === next) patch(previous)
        toast.error(error.message)
      } finally {
        if (overrides.current.get(order._id) === next) overrides.current.delete(order._id)
      }
    },
    [toast],
  )

  // Newest first. ObjectIds sort by creation time.
  const sorted = useMemo(() => [...orders].sort((a, b) => String(b._id).localeCompare(String(a._id))), [orders])

  const counts = useMemo(() => {
    const map = { all: orders.length, 'Food Processing': 0, 'Out for Delivery': 0, Delivered: 0, unpaid: 0 }
    orders.forEach((o) => {
      const bucket = bucketOf(o)
      map[bucket] = (map[bucket] ?? 0) + 1
    })
    return map
  }, [orders])

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.payment)
    return {
      revenue: paid.reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
      active: paid.filter((o) => o.status !== 'Delivered').length,
      delivered: paid.filter((o) => o.status === 'Delivered').length,
      unpaid: orders.length - paid.length,
    }
  }, [orders])

  const visible = filter === 'all' ? sorted : sorted.filter((o) => bucketOf(o) === filter)

  return (
    <div className="page">
      <PageHeader
        eyebrow="Kitchen"
        title="Orders"
        count={status === 'ready' ? `${orders.length} total` : null}
        actions={
          <>
            {updatedAt && (
              <span className="orders__updated" role="status">
                Updated {formatClock(updatedAt)}
              </span>
            )}
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => load('manual')}
              disabled={status === 'loading' || refreshing}
            >
              <RefreshCw size={16} className={refreshing ? 'is-spinning' : ''} aria-hidden="true" />
              Refresh
            </button>
          </>
        }
      >
        Track every order from kitchen to doorstep. This page checks for new orders every 30 seconds.
      </PageHeader>

      {status === 'error' && (
        <EmptyState
          icon={CloudOff}
          title="Couldn't load orders"
          action={
            <button type="button" className="btn btn--primary" onClick={() => load('initial')}>
              <RefreshCw size={18} aria-hidden="true" /> Try again
            </button>
          }
        >
          The server didn&apos;t answer. It may be waking up, so give it a few seconds and retry.
        </EmptyState>
      )}

      {status === 'loading' && (
        <>
          <div className="stats" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton stats__skel" />
            ))}
          </div>
          <ul className="orders__grid" aria-busy="true" aria-label="Loading orders">
            {[0, 1, 2].map((i) => (
              <li key={i} className="skeleton orders__skel" aria-hidden="true" />
            ))}
          </ul>
          {slow && (
            <p className="orders__hint" role="status">
              <CookingPot size={16} aria-hidden="true" /> The kitchen is warming up. The first load can take up to a minute.
            </p>
          )}
        </>
      )}

      {status === 'ready' && (
        <>
          <section className="stats" aria-label="Summary">
            <Stat icon={IndianRupee} label="Revenue" value={formatPrice(stats.revenue)} tone="brand" />
            <Stat icon={CookingPot} label="Active" value={stats.active} tone="sun" />
            <Stat icon={PackageCheck} label="Delivered" value={stats.delivered} tone="leaf" />
            <Stat icon={Hourglass} label="Unpaid" value={stats.unpaid} tone="sky" />
          </section>

          {orders.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No orders yet">
              New orders show up here the moment a customer pays.
            </EmptyState>
          ) : (
            <>
              <div className="scroller orders__filters" role="group" aria-label="Filter orders">
                {FILTERS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    className="filter-chip"
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {label}
                    <span className="filter-chip__count">{counts[id] ?? 0}</span>
                  </button>
                ))}
              </div>

              {visible.length === 0 ? (
                <EmptyState
                  icon={Inbox}
                  tone="sun"
                  title="Nothing here"
                  action={
                    <button type="button" className="btn btn--ghost" onClick={() => setFilter('all')}>
                      Show all orders
                    </button>
                  }
                >
                  No orders match this filter right now.
                </EmptyState>
              ) : (
                <ul className="orders__grid">
                  <AnimatePresence initial={false} mode="popLayout">
                    {visible.map((order) => (
                      <OrderCard key={order._id} order={order} onStatus={changeStatus} />
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

export default Orders
