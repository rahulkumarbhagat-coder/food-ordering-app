import { useState } from 'react'
import Hero from '../../components/hero/Hero'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../components/foodDisplay/FoodDisplay'
import Features from '../../components/features/Features'
import AppDownload from '../../components/appDownload/AppDownload'
import useDocumentTitle from '../../hooks/useDocumentTitle'

const Home = () => {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  useDocumentTitle()

  const handleHeroSearch = (value) => {
    setQuery(value)
    requestAnimationFrame(() => {
      document.getElementById('food-display')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <>
      <Hero onSearch={handleHeroSearch} />
      {/* One wrapper so the "Menu" nav link stays active while scrolling the whole dish grid. */}
      <div id="menu">
        <ExploreMenu category={category} setCategory={setCategory} />
        <FoodDisplay category={category} setCategory={setCategory} query={query} setQuery={setQuery} />
      </div>
      <Features />
      <AppDownload />
    </>
  )
}

export default Home
