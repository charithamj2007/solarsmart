import { MapPin, ShieldCheck, Sun } from 'lucide-react'

export default function LocationCard({ location }) {
  const source = location.sourceLabel || 'SolarSmart sample planning dataset'

  return (
    <article className="selected-location-card">
      <div className="selected-location-heading">
        <span className="selected-location-icon"><MapPin size={19} /></span>
        <span className="location-sample-tag"><ShieldCheck size={13} /> {location.isCustom ? 'MANUAL LOCATION' : 'SAMPLE ESTIMATE'}</span>
      </div>
      <span className="eyebrow">SELECTED LOCATION</span>
      <h2>{location.city}</h2>
      <p className="selected-location-state">{location.state}, India</p>
      <div className="selected-location-hours"><Sun size={18} /><strong>{Number(location.peakSunHours).toFixed(1)}</strong><span>estimated peak sun hours / day</span></div>
      <p className="selected-location-note">{location.solarNote}</p>
      <div className="location-data-source"><span /> {source}</div>
    </article>
  )
}
