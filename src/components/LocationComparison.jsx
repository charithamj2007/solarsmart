import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowLeftRight, ChartColumnIncreasing } from 'lucide-react'
import { locationData } from '../data/locationData'
import { estimateAnnualGeneration } from '../utils/solarCalculations'

const numberFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export default function LocationComparison({ selectedLocation }) {
  const [firstId, setFirstId] = useState(selectedLocation.id)
  const [secondId, setSecondId] = useState(locationData.find((location) => location.id !== selectedLocation.id)?.id || locationData[0].id)
  const [systemSize, setSystemSize] = useState(3)

  const locations = useMemo(() => {
    const allLocations = selectedLocation.isCustom
      ? [selectedLocation, ...locationData.filter(({ id }) => id !== selectedLocation.id)]
      : locationData
    const first = allLocations.find(({ id }) => id === firstId) || selectedLocation
    const second = allLocations.find(({ id }) => id === secondId) || allLocations.find(({ id }) => id !== first.id) || first
    return [first, second]
  }, [firstId, secondId, selectedLocation])

  useEffect(() => {
    setFirstId(selectedLocation.id)
  }, [selectedLocation.id])

  useEffect(() => {
    if (firstId === secondId) {
      const alternative = locationData.find(({ id }) => id !== firstId)
      if (alternative) setSecondId(alternative.id)
    }
  }, [firstId, secondId])

  const chartData = locations.map((location) => ({
    city: location.city,
    annualGeneration: estimateAnnualGeneration(systemSize, location.peakSunHours),
  }))

  return (
    <section className="comparison-card">
      <div className="location-section-heading">
        <span className="location-section-icon"><ChartColumnIncreasing size={18} /></span>
        <div><span className="eyebrow">LOCATION COMPARISON</span><h2>Compare two city estimates.</h2></div>
      </div>
      <p className="rooftop-intro">Both cities use the same illustrative system size and performance assumption for a consistent comparison.</p>
      <div className="comparison-controls">
        <label htmlFor="compare-city-one">First city
          <select id="compare-city-one" onChange={(event) => setFirstId(event.target.value)} value={firstId}>
            {selectedLocation.isCustom && <option value={selectedLocation.id}>{selectedLocation.city} (manual)</option>}
            {locationData.map((location) => <option key={location.id} value={location.id}>{location.city}, {location.state}</option>)}
          </select>
        </label>
        <span className="comparison-swap"><ArrowLeftRight size={17} /></span>
        <label htmlFor="compare-city-two">Second city
          <select id="compare-city-two" onChange={(event) => setSecondId(event.target.value)} value={secondId}>
            {selectedLocation.isCustom && <option value={selectedLocation.id}>{selectedLocation.city} (manual)</option>}
            {locationData.map((location) => <option key={location.id} value={location.id}>{location.city}, {location.state}</option>)}
          </select>
        </label>
        <label className="comparison-size" htmlFor="comparison-system-size">System size
          <div><input id="comparison-system-size" max="20" min="0.5" onChange={(event) => setSystemSize(event.target.value)} step="0.5" type="number" value={systemSize} /><span>kW</span></div>
        </label>
      </div>
      <div className="comparison-summary">
        {locations.map((location, index) => (
          <div className={`comparison-city comparison-city-${index + 1}`} key={`${location.id}-${index}`}>
            <span>{location.city}, {location.state}</span>
            <strong>{Number(location.peakSunHours).toFixed(1)} <small>sun hours / day</small></strong>
            <p>{numberFormat.format(chartData[index]?.annualGeneration || 0)} kWh illustrative annual generation</p>
          </div>
        ))}
      </div>
      <div aria-label="Estimated annual generation by city" className="comparison-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 14, left: -12, bottom: 5 }}>
            <CartesianGrid stroke="#e9eee8" strokeDasharray="4 5" vertical={false} />
            <XAxis axisLine={false} dataKey="city" tickLine={false} tick={{ fill: '#77847a', fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a958c', fontSize: 10 }} />
            <Tooltip formatter={(value) => [`${numberFormat.format(value)} kWh`, 'Estimated generation']} />
            <Bar dataKey="annualGeneration" fill="#438d5d" maxBarSize={60} radius={[7, 7, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="data-note">Comparison only. Uses SolarSmart's shared planning factor of 0.78 and a 30-day estimate month; real generation varies by season and site.</p>
    </section>
  )
}
