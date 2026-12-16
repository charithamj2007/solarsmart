import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { SolarLocationProvider } from './context/SolarLocationContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SolarLocationProvider>
      <App />
    </SolarLocationProvider>
  </StrictMode>,
)
