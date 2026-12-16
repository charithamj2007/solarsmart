import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Home from './pages/Home'

const About = lazy(() => import('./pages/About'))
const Awareness = lazy(() => import('./pages/Awareness'))
const Calculator = lazy(() => import('./pages/Calculator'))
const Contact = lazy(() => import('./pages/Contact'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const ElectricityCalculator = lazy(() => import('./pages/ElectricityCalculator'))
const EnergyAssistant = lazy(() => import('./pages/EnergyAssistant'))
const RooftopChecker = lazy(() => import('./pages/RooftopChecker'))
const CarbonCalculator = lazy(() => import('./pages/CarbonCalculator'))
const SolarInvestment = lazy(() => import('./pages/SolarInvestment'))
const EnergyReport = lazy(() => import('./pages/EnergyReport'))
const GovernmentSchemes = lazy(() => import('./pages/GovernmentSchemes'))
const LocationExplorer = lazy(() => import('./pages/LocationExplorer'))
const Services = lazy(() => import('./pages/Services'))
const SmartSearch = lazy(() => import('./pages/SmartSearch'))

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="calculator" element={<Calculator />} />
          <Route path="electricity-calculator" element={<ElectricityCalculator />} />
          <Route path="energy-assistant" element={<EnergyAssistant />} />
          <Route path="rooftop-checker" element={<RooftopChecker />} />
          <Route path="carbon-calculator" element={<CarbonCalculator />} />
          <Route path="solar-investment" element={<SolarInvestment />} />
          <Route path="energy-report" element={<EnergyReport />} />
          <Route path="search" element={<SmartSearch />} />
          <Route path="locations" element={<LocationExplorer />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="awareness" element={<Awareness />} />
          <Route path="schemes" element={<GovernmentSchemes />} />
          <Route path="services" element={<Services />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
