import { useMemo, useState } from 'react'
import { ArrowUpRight, BatteryCharging, Download, Gauge, Leaf, Sun, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import GenerationChart from '../components/GenerationChart'
import MetricCard from '../components/MetricCard'
import PageIntro from '../components/PageIntro'
import useLocalStorage from '../hooks/useLocalStorage'
import { GRID_EMISSIONS_TONNES_PER_KWH } from '../utils/solarCalculations'

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const energy = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const periods = ['daily', 'monthly', 'yearly']

function formatMoney(value) {
  return `₹${money.format(Math.round(value))}`
}

function toCsvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

function createReport(estimate, metrics) {
  const rows = [
    ['SolarSmart calculation report'],
    ['Generated', new Date().toLocaleString('en-IN')],
    ['Location', `${estimate.city || 'Not specified'}, ${estimate.state || 'Not specified'}`],
    ['System type', estimate.systemType || 'On-grid'],
    ['Recommended capacity (kW)', metrics.systemSizeKw],
    ['Estimated panel count', estimate.panelCount ?? 'Not recorded'],
    ['Panel rating assumption (W)', estimate.panelWattage ?? 'Not recorded'],
    ['Monthly consumption (kWh)', estimate.monthlyConsumption ?? 'Not available'],
    ['Peak sun hours/day', estimate.peakSunHours ?? 'Not available'],
    ['Performance ratio', estimate.performanceRatio ?? 'Not available'],
    ['Daily solar generation (kWh)', metrics.dailyGeneration],
    ['Monthly solar generation (kWh)', metrics.monthlyGeneration],
    ['Annual solar generation (kWh)', metrics.annualGeneration],
    ['Calculated monthly bill (INR)', estimate.currentMonthlyBill ?? 'Not available'],
    ['Daily savings (INR)', metrics.dailySavings ?? 'Not applicable for off-grid'],
    ['Monthly savings (INR)', metrics.monthlySavings ?? 'Not applicable for off-grid'],
    ['Annual savings (INR)', metrics.annualSavings ?? 'Not applicable for off-grid'],
    ['Installation cost (INR)', metrics.installationCost],
    ['Simple payback (years)', metrics.paybackYears ?? 'Not available'],
    ['Estimated CO2 reduction (tonnes/year)', metrics.co2Reduction],
    ['Rooftop suitability', estimate.rooftopStatus || 'Not available'],
    ['Rooftop area required (sq. ft.)', estimate.requiredRoofArea ?? 'Not available'],
    ['Battery capacity estimate (kWh)', estimate.batteryCapacityKwh ?? 'Not applicable'],
    ['Disclaimer', 'Planning estimate only; not an engineering design or formal quotation.'],
  ]
  return rows.map((row) => row.map(toCsvCell).join(',')).join('\r\n')
}

function normalizeEstimate(estimate) {
  if (!estimate || typeof estimate !== 'object') return null
  const annualGeneration = Number(estimate.annualGeneration)
  const systemSizeKw = Number(estimate.systemSizeKw ?? estimate.systemSize)
  if (!Number.isFinite(annualGeneration) || annualGeneration < 0 || !Number.isFinite(systemSizeKw) || systemSizeKw < 0) {
    return null
  }
  const annualSavings = estimate.annualSavings === null || estimate.annualSavings === undefined
    ? null
    : Number.isFinite(Number(estimate.annualSavings)) ? Number(estimate.annualSavings) : null
  const monthlySavings = estimate.monthlySavings === null || estimate.monthlySavings === undefined
    ? annualSavings === null ? null : annualSavings / 12
    : Number.isFinite(Number(estimate.monthlySavings)) ? Number(estimate.monthlySavings) : null
  const monthlyGeneration = Number.isFinite(Number(estimate.monthlyGeneration))
    ? Number(estimate.monthlyGeneration)
    : annualGeneration / 12
  return {
    ...estimate,
    annualGeneration,
    monthlyGeneration,
    monthlySavings,
    annualSavings,
    systemSizeKw,
    systemType: estimate.systemType || 'on-grid',
  }
}

function getChartData(period, metrics) {
  if (period === 'daily') {
    return Array.from({ length: 7 }, (_, index) => ({
      month: `Day ${index + 1}`,
      generation: Math.round(metrics.dailyGeneration),
    }))
  }
  if (period === 'yearly') {
    return Array.from({ length: 5 }, (_, index) => ({
      month: `Year ${index + 1}`,
      generation: Math.round(metrics.annualGeneration),
    }))
  }
  return months.map((month) => ({
    month,
    generation: Math.round(metrics.monthlyGeneration),
  }))
}

export default function Dashboard() {
  const [storedEstimate] = useLocalStorage('solarsmart-saved-estimate', null)
  const [period, setPeriod] = useState('monthly')
  const estimate = useMemo(() => normalizeEstimate(storedEstimate), [storedEstimate])
  const metrics = useMemo(() => {
    if (!estimate) return null
    const dailyGeneration = estimate.monthlyGeneration / 30
    const dailySavings = estimate.monthlySavings === null ? null : estimate.monthlySavings / 30
    const installationCost = Number(estimate.installationCost ?? estimate.systemCost) || 0
    const annualSavings = estimate.annualSavings
    return {
      dailyGeneration,
      monthlyGeneration: estimate.monthlyGeneration,
      annualGeneration: estimate.annualGeneration,
      dailySavings,
      monthlySavings: estimate.monthlySavings,
      annualSavings,
      installationCost,
      paybackYears: annualSavings > 0 ? installationCost / annualSavings : null,
      co2Reduction: estimate.annualGeneration * GRID_EMISSIONS_TONNES_PER_KWH,
      systemSizeKw: estimate.systemSizeKw,
    }
  }, [estimate])
  const chartData = useMemo(() => (metrics ? getChartData(period, metrics) : []), [period, metrics])

  function downloadReport() {
    if (!estimate || !metrics) return
    const blob = new Blob([`\uFEFF${createReport(estimate, metrics)}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'solarsmart-calculation-report.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <>
      <PageIntro
        eyebrow="YOUR SOLAR DASHBOARD"
        title={<>A clearer view of<br className="desktop-break" /> your solar journey.</>}
        description={estimate
          ? `Results are connected to your saved ${estimate.systemType} estimate for ${estimate.city || 'your location'}.`
          : 'Save your estimate from the advanced calculator to see personalized energy, savings and performance analytics.'}
        action={estimate ? 'Update estimate' : 'Create my estimate'}
        to="/calculator"
      />
      <section className="container dashboard-content section-block section-top">
        {!estimate || !metrics ? (
          <div className="dashboard-empty-state">
            <span className="content-card-icon"><Sun size={21} /></span>
            <span className="eyebrow">YOUR RESULTS WILL APPEAR HERE</span>
            <h2>Start with your own solar estimate.</h2>
            <p>The dashboard uses the latest estimate saved in this browser. It will not fill in sample savings or generation when there is no saved calculation.</p>
            <Link className="button" to="/calculator">Open the advanced calculator <ArrowUpRight size={15} /></Link>
          </div>
        ) : (
          <>
            <div className="dashboard-welcome">
              <div>
                <span className="eyebrow">ESTIMATE FOR {estimate.city || 'YOUR LOCATION'}</span>
                <h2>Your results at a glance</h2>
                <p>{estimate.savedAt ? `Saved ${new Date(estimate.savedAt).toLocaleDateString('en-IN')}` : 'Based on the saved calculator inputs'} · {estimate.systemType} system</p>
              </div>
              <div className="dashboard-actions">
                <button className="button button-outline" onClick={downloadReport} type="button"><Download size={15} /> Download report</button>
                <Link className="text-link" to="/calculator">Edit estimate <ArrowUpRight size={16} /></Link>
              </div>
            </div>

            <div className="dashboard-metrics dashboard-phase6-metrics">
              <MetricCard icon={Sun} label="Estimated daily generation" value={`${energy.format(metrics.dailyGeneration)} kWh`} note="Average from the calculator estimate." tone="mint" />
              <MetricCard icon={Sun} label="Estimated monthly generation" value={`${energy.format(metrics.monthlyGeneration)} kWh`} note="Based on a 30-day planning month." tone="mint" />
              <MetricCard icon={Sun} label="Estimated yearly generation" value={`${energy.format(metrics.annualGeneration)} kWh`} note="Twelve calculated planning months." tone="mint" />
              <MetricCard icon={Zap} label="Estimated daily savings" value={metrics.dailySavings === null ? 'Not estimated' : formatMoney(metrics.dailySavings)} note={metrics.dailySavings === null ? 'Not represented as grid-bill savings.' : 'Monthly savings divided by 30 days.'} tone="cream" />
              <MetricCard icon={Zap} label="Estimated monthly savings" value={metrics.monthlySavings === null ? 'Not estimated' : formatMoney(metrics.monthlySavings)} note={metrics.monthlySavings === null ? 'Off-grid system.' : 'Self-use plus entered export credit.'} tone="cream" />
              <MetricCard icon={Leaf} label="Estimated yearly savings" value={metrics.annualSavings === null ? 'Not estimated' : formatMoney(metrics.annualSavings)} note={metrics.annualSavings === null ? 'Off-grid value depends on system economics.' : 'Monthly estimate multiplied by 12.'} />
            </div>

            <div className="dashboard-secondary-metrics">
              <div><span>Recommended system</span><strong>{metrics.systemSizeKw.toFixed(1)} kW</strong></div>
              <div><span>Installation cost</span><strong>{formatMoney(metrics.installationCost)}</strong></div>
              <div><span>Estimated payback</span><strong>{metrics.paybackYears === null ? 'Not available' : `${metrics.paybackYears.toFixed(1)} years`}</strong></div>
              <div><span>System performance ratio</span><strong>{estimate.performanceRatio === undefined ? 'Not recorded' : `${(Number(estimate.performanceRatio) * 100).toFixed(0)}%`}</strong></div>
              <div><span>Estimated CO₂ reduction</span><strong>{metrics.co2Reduction.toFixed(1)} tonnes / year</strong></div>
              <div><span>Panel/module efficiency</span><strong>See module datasheet</strong></div>
            </div>

            <div className="dashboard-chart-grid dashboard-analytics-grid">
              <div>
                <div className="dashboard-chart-toolbar">
                  <div><span className="eyebrow">ENERGY PRODUCTION</span><h2>Explore your estimate over time.</h2></div>
                  <div aria-label="Chart time period" className="dashboard-period-tabs" role="group">
                    {periods.map((option) => (
                      <button
                        aria-pressed={period === option}
                        className={period === option ? 'is-selected' : ''}
                        key={option}
                        onClick={() => setPeriod(option)}
                        type="button"
                      >
                        {option[0].toUpperCase() + option.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <GenerationChart
                  data={chartData}
                  title={`${period[0].toUpperCase() + period.slice(1)} solar generation`}
                />
              </div>
              <aside className="dashboard-side-card dashboard-performance-card">
                <span className="side-icon">{estimate.systemType === 'off-grid' ? <BatteryCharging size={20} /> : <Gauge size={20} />}</span>
                <span className="eyebrow">SYSTEM PERFORMANCE</span>
                <h3>{estimate.rooftopStatus || 'Review your rooftop'}</h3>
                <p>
                  {estimate.systemType === 'off-grid'
                    ? `Indicative battery size: ${Number(estimate.batteryCapacityKwh || 0).toFixed(1)} kWh. Storage and backup loads need a site-specific design.`
                    : `Performance ratio: ${estimate.performanceRatio === undefined ? 'not recorded' : `${(Number(estimate.performanceRatio) * 100).toFixed(0)}%`}. This is a system-level estimate, not module efficiency. Panel count: ${estimate.panelCount ?? 'not recorded'}${estimate.panelWattage ? ` × ${estimate.panelWattage} W assumption` : ''}.`}
                </p>
                {estimate.shading && estimate.shading !== 'Low' && <p className="dashboard-shading-note">Shading is set to {estimate.shading.toLowerCase()}; actual production may be lower. Include a shade review in the site survey.</p>}
                <Link className="button button-outline" to="/locations">Review location estimate <ArrowUpRight size={15} /></Link>
              </aside>
            </div>
            <p className="data-note">Chart values are averages derived from your saved calculator estimate. This tool does not model actual daily weather, seasonal variation, panel degradation, or measured utility bills. CO₂ is estimated using a planning factor of {(GRID_EMISSIONS_TONNES_PER_KWH * 1000).toFixed(2)} kg per generated kWh.</p>
          </>
        )}
      </section>
    </>
  )
}
