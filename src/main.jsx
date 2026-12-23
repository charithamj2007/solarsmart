import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { SolarLocationProvider } from './context/SolarLocationContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <SolarLocationProvider>
        <App />
      </SolarLocationProvider>
    </AuthProvider>
  </StrictMode>,
)
