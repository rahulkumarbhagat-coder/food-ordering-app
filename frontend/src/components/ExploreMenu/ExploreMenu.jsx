import { UtensilsCrossed } from 'lucide-react'
import { menu_list } from '../../assets/frontend_assets/assets'
import Reveal from '../ui/Reveal'
import useMediaQuery from '../../hooks/useMediaQuery'
import './exploreMenu.scss'

const ExploreMenu = ({ category, setCategory }) => {
  const isPhone = useMediaQuery('(max-width: 767px)')

  const choose = (name) => {
    // Tapping the active category again clears the filter.
    setCategory((current) => (current === name ? 'all' : name))
    // On phones the dishes are a long scroll away, so bring them into view.
    if (isPhone) {
      requestAnimationFrame(() => {
        document.getElementById('food-display')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  return (
    <section className="categories" aria-labelledby="categories-title">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Browse by craving</span>
          <h2 id="categories-title">What&rsquo;s on your mind?</h2>
          <p>Pick a category to filter the menu, or tap it again to see everything.</p>
        </Reveal>

        <Reveal className="categories__scroller" delay={0.1}>
          <ul className="categories__list">
            <li>
              <button
                type="button"
                className="categories__item"
                aria-pressed={category === 'all'}
                onClick={() => setCategory('all')}
              >
                <span className="categories__img categories__img--all">
                  <UtensilsCrossed size={30} strokeWidth={1.75} />
                </span>
                <span className="categories__name">All</span>
              </button>
            </li>
            {menu_list.map((item) => (
              <li key={item.menu_name}>
                <button
                  type="button"
                  className="categories__item"
                  aria-pressed={category === item.menu_name}
                  onClick={() => choose(item.menu_name)}
                >
                  <span className="categories__img">
                    <img src={item.menu_image} alt="" width="140" height="140" loading="lazy" />
                  </span>
                  <span className="categories__name">{item.menu_name}</span>
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

export default ExploreMenu
