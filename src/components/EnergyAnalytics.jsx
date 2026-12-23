import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const energy = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })

const trends = [
  { key: 'electricityKwh', title: 'Average monthly electricity use', unit: 'kWh', color: '#54E1C1', format: (value) => `${energy.format(value)} kWh` },
  { key: 'electricityCost', title: 'Average estimated electricity cost', unit: '₹', color: '#C47A50', format: (value) => `₹${money.format(value)}` },
  { key: 'solarGeneration', title: 'Average estimated solar generation', unit: 'kWh', color: '#A3B86A', format: (value) => `${energy.format(value)} kWh` },
  { key: 'solarSavings', title: 'Average estimated monthly solar savings', unit: '₹', color: '#168B83', format: (value) => `₹${money.format(value)}` },
]

function TrendChart({ trend, monthlyTrends }) {
  const data = monthlyTrends.filter((item) => item[trend.key] !== null && item[trend.key] !== undefined)
  const isAnimationActive = !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <article className="energy-trend-card">
      <h3>{trend.title}</h3>
      {data.length ? (
        <div className="energy-trend-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#31565A" strokeDasharray="4 5" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#B9CDC7', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#B9CDC7', fontSize: 10 }} width={52} />
              <Tooltip
                contentStyle={{ border: '1px solid #31565A', borderRadius: 10, backgroundColor: '#123B40', color: '#F4FAF7', boxShadow: '0 12px 30px #071E2240' }}
                formatter={(value) => [trend.format(value), trend.unit]}
              />
              <Line
                animationDuration={700}
                dataKey={trend.key}
                dot={{ fill: trend.color, r: 3 }}
                isAnimationActive={isAnimationActive}
                stroke={trend.color}
                strokeWidth={2.5}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="energy-trend-empty">Not enough saved {trend.key.startsWith('electricity') ? 'electricity' : 'solar'} calculations to show a trend.</p>
      )}
    </article>
  )
}

export default function EnergyAnalytics({ analytics, showTotals = true }) {
  const totals = analytics?.totals || { electricity: 0, solar: 0 }
  const monthlyTrends = analytics?.monthlyTrends || []

  return (
    <section className="energy-analytics" aria-labelledby="energy-analytics-title">
      <div className="energy-analytics-heading">
        <div><span className="eyebrow">PERSONALISED ANALYTICS</span><h2 id="energy-analytics-title">Your saved energy trends</h2></div>
        <p>Trends use saved calculations from the last 12 months. Averages reflect estimates saved in each month, not measured meter data.</p>
      </div>
      {showTotals && (
        <div className="energy-total-cards">
          <div><span>Saved electricity calculations</span><strong>{totals.electricity}</strong></div>
          <div><span>Saved solar calculations</span><strong>{totals.solar}</strong></div>
        </div>
      )}
      <div className="energy-trends-grid">
        {trends.map((trend) => <TrendChart key={trend.key} trend={trend} monthlyTrends={monthlyTrends} />)}
      </div>
    </section>
  )
}
