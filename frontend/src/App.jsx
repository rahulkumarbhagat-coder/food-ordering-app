import { lazy, Suspense, useContext } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { StoreContext } from './context/storeContext'
import Navbar from './components/navbar/Navbar'
import Footer from './components/footer/Footer'
import CartBar from './components/cartBar/CartBar'
import LoginPopup from './components/loginPopUp/LoginPopup'
import ScrollToHash from './components/ui/ScrollToHash'
import Home from './pages/home/Home'

// Everything except the landing page is split out so the first load stays small.
const Cart = lazy(() => import('./pages/cart/Cart'))
const PlaceOrder = lazy(() => import('./pages/placeOrder/PlaceOrder'))
const MyOrders = lazy(() => import('./pages/myOrders/MyOrders'))
const Verify = lazy(() => import('./pages/verify/Verify'))
const NotFound = lazy(() => import('./pages/notFound/NotFound'))

const PageLoader = () => (
  <div className="page-loader" role="status" aria-label="Loading">
    <span className="spinner" />
  </div>
)

const App = () => {
  const { showLogin, setShowLogin } = useContext(StoreContext)

  return (
    // Honour the OS "reduce motion" setting for every framer-motion animation.
    <MotionConfig reducedMotion="user">
      <div className="app">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <ScrollToHash />
        <Navbar />

        <main id="main" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/order" element={<PlaceOrder />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/myorders" element={<MyOrders />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />
        <CartBar />

        <AnimatePresence>{showLogin && <LoginPopup onClose={() => setShowLogin(false)} />}</AnimatePresence>
      </div>
    </MotionConfig>
  )
}

export default App
