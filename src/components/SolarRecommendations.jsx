import { useState } from 'react'
import { ArrowUpRight, Building2, House, Tractor } from 'lucide-react'
import { Link } from 'react-router-dom'

const audiences = {
  residential: {
    label: 'Residential',
    Icon: House,
    title: 'Make daytime solar work for your home.',
    tips: [
      'Use your actual bill and roof measurements; replace the planning assumptions when you have better information.',
      'Where practical, shift flexible household loads into the hours when your rooftop is producing.',
      'Ask an installer to verify roof structure, shade, protections and the equipment warranties.',
    ],
  },
  commercial: {
    label: 'Commercial',
    Icon: Building2,
    title: 'Match the system to your business load profile.',
    tips: [
      'Use interval or time-of-use billing data where available; monthly totals alone can hide when your business needs energy.',
      'Ask the installer to check demand charges, export settlement rules, operating hours and expansion plans.',
      'Compare an itemized proposal with separate equipment, approvals, maintenance and warranty terms.',
    ],
  },
  agricultural: {
    label: 'Agricultural',
    Icon: Tractor,
    title: 'Plan solar around water, pumps and the season.',
    tips: [
      'Size pump operation against crop water needs and available water; avoid over-pumping.',
      'Include seasonal demand, cloudy periods, storage and service access in the design discussion.',
      'Check current PM-KUSUM availability and state implementation details on the official scheme portal.',
    ],
  },
}

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export default function SolarRecommendations({ estimate, inputs, location }) {
  const [audience, setAudience] = useState('residential')
  const selectedAudience = audiences[audience]
  const AudienceIcon = selectedAudience.Icon
  const personalizedTips = []

  if (estimate.rooftopStatus === 'Insufficient' || estimate.rooftopStatus === 'Limited') {
    personalizedTips.push(`The current ${estimate.systemSizeKw.toFixed(1)} kW recommendation needs about ${Math.ceil(estimate.requiredRoofArea).toLocaleString('en-IN')} sq. ft.; you entered ${Number(inputs.roofArea).toLocaleString('en-IN')} sq. ft. Review a smaller system or an installer-verified roof layout.`)
  }
  if (inputs.shading === 'High') {
    personalizedTips.push('High shading was selected. Get a shade assessment before relying on the generation or savings estimate.')
  } else if (inputs.shading === 'Medium') {
    personalizedTips.push('Some shading was selected. Ask for a site-specific layout and shade check.')
  }
  if (inputs.systemType === 'on-grid' && Number(inputs.selfConsumption) < 70) {
    personalizedTips.push('Your self-consumption assumption is below 70%. Check your usage timing and the export-credit rules with your electricity provider.')
  }
  if (!personalizedTips.length) {
    personalizedTips.push(`The estimate uses ${location.city}'s ${Number(location.peakSunHours).toFixed(1)} peak-sun-hour planning assumption. It is not a live solar-resource reading.`)
  }
  const savings = estimate.monthlySavings === null
    ? 'Not estimated'
    : `₹${money.format(Math.round(estimate.monthlySavings))} / month`

  return (
    <section aria-labelledby="solar-recommendations-title" className="container solar-recommendations">
      <div className="solar-recommendation-heading">
        <div>
          <span className="eyebrow">PERSONALIZED NEXT STEPS</span>
          <h2 id="solar-recommendations-title">Your estimate, made more actionable.</h2>
          <p>These suggestions respond to your selected inputs; they do not replace an on-site system design.</p>
        </div>
        <div className="recommendation-metrics">
          <div><span>Recommended capacity</span><strong>{estimate.systemSizeKw.toFixed(1)} kW</strong></div>
          <div><span>Estimated installation cost</span><strong>₹{money.format(Math.round(estimate.installationCost))}</strong></div>
          <div><span>Potential monthly savings</span><strong>{savings}</strong></div>
        </div>
      </div>
      <div className="recommendation-audience-tabs" aria-label="Recommendations for" role="group">
        {Object.entries(audiences).map(([key, item]) => {
          const Icon = item.Icon
          return (
            <button
              aria-pressed={audience === key}
              className={audience === key ? 'is-selected' : ''}
              key={key}
              onClick={() => setAudience(key)}
              type="button"
            >
              <Icon size={16} /> {item.label}
            </button>
          )
        })}
      </div>
      <div className="recommendation-content">
        <div className="recommendation-personal">
          <span className="recommendation-personal-icon"><AudienceIcon size={18} /></span>
          <div><span className="eyebrow">FOR {selectedAudience.label.toUpperCase()}</span><h3>{selectedAudience.title}</h3></div>
          <ul>{personalizedTips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        </div>
        <div className="recommendation-guide">
          <span className="eyebrow">CHECK BEFORE YOU COMMIT</span>
          <ul>{selectedAudience.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          <Link className="text-link" to={audience === 'agricultural' ? '/schemes' : '/services'}>
            {audience === 'agricultural' ? 'Review official farmer schemes' : 'Review solar services'} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}
