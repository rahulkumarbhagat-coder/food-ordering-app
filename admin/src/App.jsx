import { MotionConfig } from 'framer-motion'
import { Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import ToastProvider from './components/ui/ToastProvider'
import Add from './pages/add/Add'
import List from './pages/list/List'
import Orders from './pages/orders/Orders'
import NotFound from './pages/notFound/NotFound'

const App = () => (
  <MotionConfig reducedMotion="user">
    <ToastProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Add />} />
          <Route path="list" element={<List />} />
          <Route path="orders" element={<Orders />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ToastProvider>
  </MotionConfig>
)

export default App
