import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/plus-jakarta-sans'
import './styles/global.scss'
import App from './App.jsx'
import ToastProvider from './components/ui/ToastProvider.jsx'
import StoreProvider from './context/StoreProvider.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ToastProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </ToastProvider>
  </BrowserRouter>
)
