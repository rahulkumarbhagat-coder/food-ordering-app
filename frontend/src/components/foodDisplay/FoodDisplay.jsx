import { useContext, useEffect, useMemo, useState } from 'react'
import { CloudOff, RotateCw, Search, SearchX, X } from 'lucide-react'
import { StoreContext } from '../../context/storeContext'
import FoodItem, { FoodItemSkeleton } from '../foodItem/FoodItem'
import EmptyState from '../ui/EmptyState'
import Reveal from '../ui/Reveal'
import './foodDisplay.scss'

const SORTS = {
  featured: { label: 'Recommended', compare: null },
  'price-asc': { label: 'Price: low to high', compare: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', compare: (a, b) => b.price - a.price },
  name: { label: 'Name: A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
}

// Free-tier servers sleep; tell people why the first load is slow.
const SlowHint = () => {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <p className={`menu__hint ${slow ? 'is-visible' : ''}`} role="status">
      <span className="spinner" aria-hidden="true" />
      Our kitchen is warming up. The first load can take up to a minute.
    </p>
  )
}

const FoodDisplay = ({ category, setCategory, query, setQuery }) => {
  const { food_list, foodStatus, reloadFood } = useContext(StoreContext)
  const [sort, setSort] = useState('featured')

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const list = food_list.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!needle) return true
      return [item.name, item.description, item.category].some((field) => field?.toLowerCase().includes(needle))
    })
    const { compare } = SORTS[sort]
    return compare ? [...list].sort(compare) : list
  }, [food_list, category, query, sort])

  const filtering = category !== 'all' || query.trim() !== ''
  const clearFilters = () => {
    setCategory('all')
    setQuery('')
  }

  let content
  if (foodStatus === 'loading') {
    content = (
      <>
        <SlowHint />
        <div className="menu__grid">
          {Array.from({ length: 8 }, (_, index) => (
            <FoodItemSkeleton key={index} />
          ))}
        </div>
      </>
    )
  } else if (foodStatus === 'error') {
    content = (
      <EmptyState
        icon={CloudOff}
        title="We can't reach the kitchen"
        action={
          <button type="button" className="btn btn--primary" onClick={reloadFood}>
            <RotateCw size={18} /> Try again
          </button>
        }
      >
        The menu didn&rsquo;t load. Check your connection and try again.
      </EmptyState>
    )
  } else if (visible.length === 0) {
    content = (
      <EmptyState
        icon={SearchX}
        tone="sun"
        title="No dishes found"
        action={
          <button type="button" className="btn btn--ghost" onClick={clearFilters}>
            Clear filters
          </button>
        }
      >
        {query.trim() ? `Nothing matched “${query.trim()}”. ` : ''}Try a different search or category.
      </EmptyState>
    )
  } else {
    content = (
      <div className="menu__grid">
        {visible.map((item, index) => (
          <FoodItem
            key={item._id}
            id={item._id}
            name={item.name}
            image={item.image}
            price={item.price}
            description={item.description}
            category={item.category}
            index={index}
          />
        ))}
      </div>
    )
  }

  return (
    <section className="menu" id="food-display" aria-labelledby="menu-title">
      <div className="container">
        <div className="menu__head">
          <Reveal className="section-head">
            <span className="eyebrow">Fresh from the kitchen</span>
            <h2 id="menu-title">Top dishes near you</h2>
          </Reveal>

          <div className="menu__tools">
            <div className="menu__search">
              <Search size={19} className="menu__search-icon" aria-hidden="true" />
              <label htmlFor="menu-search" className="visually-hidden">
                Search the menu
              </label>
              <input
                id="menu-search"
                type="search"
                className="input"
                placeholder="Search dishes"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
                enterKeyHint="search"
              />
              {query && (
                <button type="button" className="menu__search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="menu__sort">
              <label htmlFor="menu-sort" className="visually-hidden">
                Sort dishes
              </label>
              <select id="menu-sort" className="input" value={sort} onChange={(event) => setSort(event.target.value)}>
                {Object.entries(SORTS).map(([key, { label }]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {foodStatus === 'ready' && (
          <div className="menu__meta" aria-live="polite">
            <span className="menu__count">
              {visible.length} {visible.length === 1 ? 'dish' : 'dishes'}
            </span>
            {category !== 'all' && (
              <button type="button" className="menu__filter" onClick={() => setCategory('all')}>
                {category} <X size={14} />
                <span className="visually-hidden">Remove category filter</span>
              </button>
            )}
            {filtering && (
              <button type="button" className="menu__clear" onClick={clearFilters}>
                Clear all
              </button>
            )}
          </div>
        )}

        {content}
      </div>
    </section>
  )
}

export default FoodDisplay
