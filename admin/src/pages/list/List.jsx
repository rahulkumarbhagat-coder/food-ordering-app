import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CloudOff, Plus, RefreshCw, Search, SearchX, Trash2, UtensilsCrossed, X } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import EmptyState from '../../components/ui/EmptyState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Thumb from '../../components/ui/Thumb'
import useToast from '../../hooks/useToast'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import { fetchFoods, imageUrl, removeFood } from '../../api/client'
import { CATEGORIES } from '../../config'
import { formatPrice } from '../../utils/format'
import './list.scss'

const SKELETON_ROWS = 6

const List = () => {
  useDocumentTitle('Menu')
  const toast = useToast()

  const [foods, setFoods] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [slow, setSlow] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      setFoods(await fetchFoods())
      setStatus('ready')
    } catch (error) {
      setStatus('error')
      toast.error(error.message)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  // The hosted backend sleeps when idle; tell the admin why it's slow.
  useEffect(() => {
    if (status !== 'loading') {
      setSlow(false)
      return undefined
    }
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [status])

  const counts = useMemo(() => {
    const map = { All: foods.length }
    CATEGORIES.forEach((c) => {
      map[c] = 0
    })
    foods.forEach((f) => {
      map[f.category] = (map[f.category] ?? 0) + 1
    })
    return map
  }, [foods])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return foods.filter(
      (f) =>
        (category === 'All' || f.category === category) &&
        (!q || `${f.name} ${f.category} ${f.description}`.toLowerCase().includes(q)),
    )
  }, [foods, query, category])

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await removeFood(pendingDelete._id)
      setFoods((list) => list.filter((f) => f._id !== pendingDelete._id))
      toast.success(`“${pendingDelete.name}” removed from the menu.`)
      setPendingDelete(null)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setDeleting(false)
    }
  }

  const filtering = query.trim() !== '' || category !== 'All'
  const clearFilters = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Menu"
        title="Menu items"
        count={status === 'ready' ? `${foods.length} ${foods.length === 1 ? 'dish' : 'dishes'}` : null}
        actions={
          <>
            <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={status === 'loading'}>
              <RefreshCw size={16} className={status === 'loading' ? 'is-spinning' : ''} aria-hidden="true" />
              Refresh
            </button>
            <Link to="/" className="btn btn--primary btn--sm">
              <Plus size={18} aria-hidden="true" />
              Add dish
            </Link>
          </>
        }
      >
        Everything customers can order. Remove dishes that are sold out or retired.
      </PageHeader>

      {status === 'error' && (
        <EmptyState
          icon={CloudOff}
          title="Couldn't load the menu"
          action={
            <button type="button" className="btn btn--primary" onClick={load}>
              <RefreshCw size={18} aria-hidden="true" /> Try again
            </button>
          }
        >
          The server didn&apos;t answer. It may be waking up, so give it a few seconds and retry.
        </EmptyState>
      )}

      {status !== 'error' && (
        <>
          <div className="toolbar">
            <label className="toolbar__search">
              <span className="visually-hidden">Search dishes</span>
              <Search size={18} aria-hidden="true" />
              <input
                className="input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes…"
                autoComplete="off"
                enterKeyHint="search"
              />
              {query && (
                <button type="button" className="toolbar__clear icon-btn" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </label>
            <div className="scroller" role="group" aria-label="Filter by category">
              {['All', ...CATEGORIES].map((name) => (
                <button
                  key={name}
                  type="button"
                  className="filter-chip"
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                  {status === 'ready' && <span className="filter-chip__count">{counts[name] ?? 0}</span>}
                </button>
              ))}
            </div>
          </div>

          {status === 'loading' && (
            <>
              <ul className="dishes card" aria-busy="true" aria-label="Loading menu">
                {Array.from({ length: SKELETON_ROWS }, (_, i) => (
                  <li key={i} className="dish dish--skeleton" aria-hidden="true">
                    <div className="skeleton dish__skel-thumb" />
                    <div className="dish__skel-lines">
                      <div className="skeleton" />
                      <div className="skeleton" />
                    </div>
                  </li>
                ))}
              </ul>
              {slow && (
                <p className="list__hint" role="status">
                  <UtensilsCrossed size={16} aria-hidden="true" /> The kitchen is warming up. The first load can take up to a minute.
                </p>
              )}
            </>
          )}

          {status === 'ready' && foods.length === 0 && (
            <EmptyState
              icon={UtensilsCrossed}
              title="The menu is empty"
              action={
                <Link to="/" className="btn btn--primary">
                  <Plus size={18} aria-hidden="true" /> Add the first dish
                </Link>
              }
            >
              Add a dish and it will appear on the storefront immediately.
            </EmptyState>
          )}

          {status === 'ready' && foods.length > 0 && visible.length === 0 && (
            <EmptyState
              icon={SearchX}
              tone="sun"
              title="No dishes match"
              action={
                <button type="button" className="btn btn--ghost" onClick={clearFilters}>
                  Clear filters
                </button>
              }
            >
              Try a different search or category.
            </EmptyState>
          )}

          {status === 'ready' && visible.length > 0 && (
            <>
              {filtering && (
                <p className="list__result" role="status">
                  Showing {visible.length} of {foods.length}
                </p>
              )}
              <ul className="dishes card">
                <AnimatePresence initial={false}>
                  {visible.map((food) => (
                    <motion.li
                      key={food._id}
                      layout="position"
                      className="dish"
                      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
                    >
                      <Thumb key={food.image} src={imageUrl(food.image)} alt={food.name} />
                      <div className="dish__info">
                        <h2 className="dish__name">{food.name}</h2>
                        <p className="dish__desc">{food.description}</p>
                      </div>
                      <span className="chip dish__cat">{food.category}</span>
                      <span className="dish__price">{formatPrice(food.price)}</span>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger dish__delete"
                        onClick={() => setPendingDelete(food)}
                        aria-label={`Delete ${food.name}`}
                      >
                        <Trash2 size={19} />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </>
          )}
        </>
      )}

      <AnimatePresence>
        {pendingDelete && (
          <ConfirmDialog
            title={`Delete “${pendingDelete.name}”?`}
            confirmLabel="Delete dish"
            busy={deleting}
            onConfirm={confirmDelete}
            onCancel={() => setPendingDelete(null)}
          >
            It disappears from the storefront and its photo is removed. This can&apos;t be undone.
          </ConfirmDialog>
        )}
      </AnimatePresence>
    </div>
  )
}

export default List
