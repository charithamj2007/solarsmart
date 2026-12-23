import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

export default function GenerationChart({ data, title = 'Your solar outlook' }) {
  const isAnimationActive = !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <div className="chart-card">
      <div className="chart-heading">
        <div>
          <span className="eyebrow">ENERGY SNAPSHOT</span>
          <h3>{title}</h3>
        </div>
        <span className="chart-legend"><i /> Solar generation</span>
      </div>
      <div className="chart-area">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="#e9eee8" strokeDasharray="4 5" vertical={false} />
            <XAxis axisLine={false} dataKey="month" tickLine={false} tick={{ fill: '#8a958c', fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a958c', fontSize: 11 }} />
            <Tooltip
              cursor={{ fill: '#f3f7f2' }}
              contentStyle={{ border: '1px solid #e6ece5', borderRadius: 12, boxShadow: '0 12px 30px #152b1d12' }}
              formatter={(value) => [`${value} kWh`, 'Solar generation']}
            />
            <Bar
              animationDuration={850}
              animationEasing="ease-out"
              dataKey="generation"
              fill="#328252"
              isAnimationActive={isAnimationActive}
              maxBarSize={28}
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
