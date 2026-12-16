import { useId } from 'react'
import { Activity, CloudSun, Sun } from 'lucide-react'
import { getPotentialScore } from '../data/locationData'

export default function SolarPotential({ location, onSunlightChange }) {
  const inputId = useId()
  const hours = Number(location.peakSunHours)
  const score = getPotentialScore(hours)
  const suitability = location.isCustom ? 'User estimate' : location.suitability

  return (
    <section className="solar-potential-card">
      <div className="solar-potential-header">
        <span className="potential-card-icon"><Sun size={19} /></span>
        <div><span className="eyebrow">SOLAR POTENTIAL</span><h2>Sunlight at a glance</h2></div>
      </div>
      <div className="potential-meter-copy"><strong>{hours.toFixed(1)} <small>hrs / day</small></strong><span className={`suitability-pill suitability-${suitability.toLowerCase().replace(/\s+/g, '-')}`}>{suitability} suitability</span></div>
      <div
        aria-label={`Estimated sunlight potential ${score} out of 100`}
        aria-valuemax="100"
        aria-valuemin="0"
        aria-valuenow={score}
        className="potential-meter"
        role="meter"
      >
        <span style={{ width: `${score}%` }} />
      </div>
      <p className="potential-explanation">
        {location.isCustom
          ? 'This indicator reflects your own sunlight-hours input, not a local weather or radiation measurement.'
          : `${location.city} is shown as a ${suitability.toLowerCase()} sample planning location. This is a relative estimate, not a live solar-resource reading.`}
      </p>
      <label className="sun-hours-control" htmlFor={inputId}>
        <span><Activity size={15} /> Adjust sunlight assumption</span>
        <div><input id={inputId} max="8" min="1" onChange={(event) => onSunlightChange(event.target.value)} step="0.1" type="number" value={hours} /><span>hours / day</span></div>
      </label>
      <div className="potential-caveat"><CloudSun size={16} /><p>Actual rooftop generation depends on weather, shade, roof direction, panel quality and installation conditions.</p></div>
    </section>
  )
}
