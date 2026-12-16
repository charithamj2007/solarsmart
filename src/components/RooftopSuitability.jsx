import { useMemo, useState } from 'react'
import { AlertCircle, Home, Ruler } from 'lucide-react'
import { locationData } from '../data/locationData'
import { useSolarLocation } from '../context/SolarLocationContext'
import { readElectricityResult } from '../utils/energyModules'
import '../styles/energy-modules.css'

const roofFactors = { Flat: 0.65, Sloped: 0.55 }
const shadeFactors = { Low: 1, Medium: 0.8, High: 0.55 }
const PERFORMANCE_RATIO = 0.8
const PANEL_WATTAGE = 550
const AREA_PER_KW = 5.5

export default function RooftopSuitability() {
  const { selectedLocation } = useSolarLocation()
  const initialLocation = locationData.find(({ city }) => city === selectedLocation.city) || locationData[0]
  const [locationId, setLocationId] = useState(initialLocation.id)
  const [area, setArea] = useState(60)
  const [monthlyConsumption, setMonthlyConsumption] = useState(() => {
    const savedResult = readElectricityResult()
    return savedResult ? String(savedResult.monthlyConsumptionKwh) : '300'
  })
  const [roofType, setRoofType] = useState('Flat')
  const [shading, setShading] = useState('Low')
  const location = locationData.find(({ id }) => id === locationId) || locationData[0]
  const areaValue = area === '' ? Number.NaN : Number(area)
  const areaValid = Number.isFinite(areaValue) && areaValue >= 0.1 && areaValue <= 2000
  const consumptionValue = monthlyConsumption === '' ? Number.NaN : Number(monthlyConsumption)
  const consumptionValid = Number.isFinite(consumptionValue) && consumptionValue >= 0 && consumptionValue <= 100000

  const estimate = useMemo(() => {
    if (!areaValid || !consumptionValid) return null
    const usableArea = areaValue * (roofFactors[roofType] || roofFactors.Flat) * (shadeFactors[shading] || 1)
    const roofLimitedCapacityKw = usableArea / AREA_PER_KW
    const consumptionCapacityKw = consumptionValue / (30 * location.peakSunHours * PERFORMANCE_RATIO)
    const capacityKw = Math.floor(Math.min(roofLimitedCapacityKw, consumptionCapacityKw) * 10) / 10
    const panelCount = capacityKw > 0 ? Math.ceil((capacityKw * 1000) / PANEL_WATTAGE) : 0
    const monthlyGeneration = capacityKw * location.peakSunHours * 30 * PERFORMANCE_RATIO
    const label = capacityKw >= 5 && shading !== 'High'
      ? 'Promising starting point'
      : capacityKw >= 2
        ? 'Review roof conditions'
        : capacityKw > 0
          ? 'Needs a closer assessment'
          : 'No system indicated for this usage'
    return {
      capacityKw,
      usableArea: Math.round(usableArea),
      panelCount,
      monthlyGeneration,
      roofLimitedCapacityKw,
      label,
    }
  }, [areaValid, areaValue, consumptionValid, consumptionValue, location, roofType, shading])

  return (
    <section className="rooftop-card">
      <div className="location-section-heading">
        <span className="location-section-icon"><Home size={18} /></span>
        <div><span className="eyebrow">ROOFTOP SUITABILITY</span><h2>Check your roof basics.</h2></div>
      </div>
      <p className="rooftop-intro">A quick planning snapshot based on the details you know today.</p>
      <div className="rooftop-fields">
        <label htmlFor="roof-area-m2">Available rooftop area <span>(m²)</span>
          <div className="roof-input-wrap"><Ruler size={15} /><input aria-describedby={!areaValid ? 'roof-area-error' : undefined} aria-invalid={!areaValid} id="roof-area-m2" max="2000" min="0.1" onChange={(event) => setArea(event.target.value)} step="any" type="number" value={area} /></div>
        </label>
        <label htmlFor="roof-location">Location
          <select id="roof-location" onChange={(event) => setLocationId(event.target.value)} value={locationId}>
            {locationData.map(({ city, id, state }) => <option key={id} value={id}>{city}, {state}</option>)}
          </select>
        </label>
        <label htmlFor="roof-monthly-consumption">Average monthly electricity use <span>(kWh)</span>
          <div className="roof-input-wrap"><input aria-describedby={!consumptionValid ? 'roof-consumption-error' : undefined} aria-invalid={!consumptionValid} id="roof-monthly-consumption" max="100000" min="0" onChange={(event) => setMonthlyConsumption(event.target.value)} step="any" type="number" value={monthlyConsumption} /></div>
        </label>
        <label htmlFor="roof-type">Roof type
          <select id="roof-type" onChange={(event) => setRoofType(event.target.value)} value={roofType}><option>Flat</option><option>Sloped</option></select>
        </label>
        <label htmlFor="roof-shading">Shading condition
          <select id="roof-shading" onChange={(event) => setShading(event.target.value)} value={shading}><option>Low</option><option>Medium</option><option>High</option></select>
        </label>
      </div>
      {!areaValid && <p className="energy-field-error" id="roof-area-error" role="alert">Enter an available roof area from 0.1 to 2,000 m².</p>}
      {!consumptionValid && <p className="energy-field-error" id="roof-consumption-error" role="alert">Enter average monthly electricity use from 0 to 100,000 kWh.</p>}
      {estimate && (
        <div className="rooftop-result">
          <span className="rooftop-result-label">INDICATIVE FIT</span>
          <strong>{estimate.label}</strong>
          <div className="rooftop-capacity">{estimate.capacityKw.toFixed(1)} <span>kW approx.</span></div>
          <p>
            For {location.city}, about {estimate.panelCount} panels at {PANEL_WATTAGE} W each and
            {` ${Math.round(estimate.monthlyGeneration)} kWh/month`} are estimated. The roof could fit up to
            {` ${estimate.roofLimitedCapacityKw.toFixed(1)} kW`} before considering your electricity use.
          </p>
        </div>
      )}
      <div className="rooftop-note"><AlertCircle size={16} /><p>Assumptions: 5.5 m²/kW, {PERFORMANCE_RATIO.toFixed(2)} system performance ratio, {PANEL_WATTAGE} W panels and sample city sunshine values (not live weather). Actual capacity depends on roof structure, orientation, fire access, setbacks, wiring, local approvals and a professional site survey.</p></div>
    </section>
  )
}
