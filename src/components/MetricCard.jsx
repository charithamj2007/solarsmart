export default function MetricCard({ icon: Icon, label, value, note, tone = 'green' }) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <span className="metric-icon"><Icon size={19} strokeWidth={1.8} /></span>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      {note && <span className="metric-note">{note}</span>}
    </article>
  )
}
