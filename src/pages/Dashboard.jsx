import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, BatteryCharging, Download, FileText, Gauge, Leaf, Sun, UserRound, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import AnimatedMetricValue from '../components/AnimatedMetricValue'
import GenerationChart from '../components/GenerationChart'
import MetricCard from '../components/MetricCard'
import PageIntro from '../components/PageIntro'
import EnergyAnalytics from '../components/EnergyAnalytics'
import { useAuth } from '../context/AuthContext'
import { accountRequest } from '../utils/accountApi'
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
  const { user } = useAuth()
  const [calculations, setCalculations] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityError, setActivityError] = useState('')
  const [period, setPeriod] = useState('monthly')
  useEffect(() => {
    let active = true
    accountRequest('/calculations?page=1')
      .then(({ records, analytics: accountAnalytics }) => {
        if (active) {
          setCalculations(records)
          setAnalytics(accountAnalytics)
          setActivityError('')
        }
      })
      .catch((error) => {
        if (active) setActivityError(error.message)
      })
      .finally(() => {
        if (active) setActivityLoading(false)
      })
    return () => {
      active = false
    }
  }, [])
  const solarHistory = useMemo(() => calculations.filter((item) => item.type === 'solar'), [calculations])
  const electricityHistory = useMemo(() => calculations.filter((item) => item.type === 'electricity'), [calculations])
  const estimate = useMemo(() => normalizeEstimate(solarHistory[0]?.data), [solarHistory])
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
        description={`Welcome, ${user?.fullName || 'SolarSmart member'}. Your account dashboard brings together your saved calculator results and activity.`}
        action="View profile"
        to="/profile"
      />
      <section className="container dashboard-content section-block section-top">
        <div className="account-dashboard-welcome">
          <div className="account-dashboard-avatar"><UserRound size={20} /></div>
          <div><span className="eyebrow">PERSONAL DASHBOARD</span><h2>Welcome back, {user?.fullName || 'SolarSmart member'}.</h2><p>Your calculations and recent activity are tied to your account.</p></div>
          <Link className="button button-outline" to="/profile">Manage profile <ArrowUpRight size={15} /></Link>
        </div>

        <div className="account-history-grid">
          <article className="account-history-card">
            <span className="account-history-icon"><Zap size={17} /></span>
            <span className="eyebrow">ELECTRICITY CALCULATIONS</span>
            <h2>{analytics?.totals.electricity ? `${analytics.totals.electricity} saved` : 'No calculations yet'}</h2>
            {activityLoading ? <p>Loading your account history…</p> : electricityHistory.length ? (
              <ul>
                {electricityHistory.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <strong>{energy.format(item.data.monthlyConsumptionKwh)} kWh / month</strong>
                    <span>{formatMoney(item.data.monthlyBill)} estimated · {new Date(item.createdAt).toLocaleDateString('en-IN')}</span>
                  </li>
                ))}
              </ul>
            ) : <p>Your saved electricity calculations will appear here.</p>}
            <Link className="text-link" to="/electricity-calculator">Open electricity calculator <ArrowUpRight size={14} /></Link>
          </article>

          <article className="account-history-card">
            <span className="account-history-icon"><Sun size={17} /></span>
            <span className="eyebrow">PREVIOUS SOLAR CALCULATIONS</span>
            <h2>{analytics?.totals.solar ? `${analytics.totals.solar} saved` : 'No calculations yet'}</h2>
            {activityLoading ? <p>Loading your account history…</p> : solarHistory.length ? (
              <ul>
                {solarHistory.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <strong>{item.data.systemSizeKw} kW · {item.data.city || 'Solar estimate'}</strong>
                    <span>{energy.format(item.data.monthlyGeneration)} kWh / month · {new Date(item.createdAt).toLocaleDateString('en-IN')}</span>
                  </li>
                ))}
              </ul>
            ) : <p>Your saved solar estimates will appear here after you save one while signed in.</p>}
            <Link className="text-link" to="/calculator">Open solar calculator <ArrowUpRight size={14} /></Link>
          </article>

          <article className="account-history-card account-report-history">
            <span className="account-history-icon"><FileText size={17} /></span>
            <span className="eyebrow">SAVED ENERGY REPORTS</span>
            <h2>No saved reports</h2>
            <p>Reports are currently downloaded to your device and are not stored in your account.</p>
            <Link className="text-link" to="/energy-report">Create an energy report <ArrowUpRight size={14} /></Link>
          </article>

          <article className="account-history-card account-recent-activity">
            <span className="account-history-icon"><Gauge size={17} /></span>
            <span className="eyebrow">RECENT ACTIVITY</span>
            <h2>{calculations.length ? 'Your latest calculations' : 'Nothing recorded yet'}</h2>
            {activityLoading ? <p>Loading your account activity…</p> : calculations.length ? (
              <ul>
                {calculations.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    <strong>{item.type === 'solar' ? 'Saved a solar estimate' : 'Calculated electricity use'}</strong>
                    <span>{new Date(item.createdAt).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>
            ) : <p>Your account activity will appear here after you save a calculation while signed in.</p>}
          </article>
        </div>
        {activityError && <p className="account-error account-dashboard-error" role="alert">Unable to load account history: {activityError}</p>}
        <EnergyAnalytics analytics={analytics} showTotals={false} />

        {!estimate || !metrics ? (
          <div className="dashboard-empty-state">
            <span className="content-card-icon"><Sun size={21} /></span>
            <span className="eyebrow">YOUR RESULTS WILL APPEAR HERE</span>
            <h2>Start with your own solar estimate.</h2>
            <p>This account does not have a saved solar estimate yet. Save an estimate while signed in to see its generation and savings analytics here.</p>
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
              <MetricCard animateValue icon={Sun} label="Estimated daily generation" value={`${energy.format(metrics.dailyGeneration)} kWh`} note="Average from the calculator estimate." tone="mint" />
              <MetricCard animateValue icon={Sun} label="Estimated monthly generation" value={`${energy.format(metrics.monthlyGeneration)} kWh`} note="Based on a 30-day planning month." tone="mint" />
              <MetricCard animateValue icon={Sun} label="Estimated yearly generation" value={`${energy.format(metrics.annualGeneration)} kWh`} note="Twelve calculated planning months." tone="mint" />
              <MetricCard animateValue icon={Zap} label="Estimated daily savings" value={metrics.dailySavings === null ? 'Not estimated' : formatMoney(metrics.dailySavings)} note={metrics.dailySavings === null ? 'Not represented as grid-bill savings.' : 'Monthly savings divided by 30 days.'} tone="cream" />
              <MetricCard animateValue icon={Zap} label="Estimated monthly savings" value={metrics.monthlySavings === null ? 'Not estimated' : formatMoney(metrics.monthlySavings)} note={metrics.monthlySavings === null ? 'Off-grid system.' : 'Self-use plus entered export credit.'} tone="cream" />
              <MetricCard animateValue icon={Leaf} label="Estimated yearly savings" value={metrics.annualSavings === null ? 'Not estimated' : formatMoney(metrics.annualSavings)} note={metrics.annualSavings === null ? 'Off-grid value depends on system economics.' : 'Monthly estimate multiplied by 12.'} />
            </div>

            <div className="dashboard-secondary-metrics">
              <div><span>Recommended system</span><strong aria-label={`${metrics.systemSizeKw.toFixed(1)} kW`}><AnimatedMetricValue value={`${metrics.systemSizeKw.toFixed(1)} kW`} /></strong></div>
              <div><span>Installation cost</span><strong aria-label={formatMoney(metrics.installationCost)}><AnimatedMetricValue value={formatMoney(metrics.installationCost)} /></strong></div>
              <div><span>Estimated payback</span><strong aria-label={metrics.paybackYears === null ? 'Not available' : `${metrics.paybackYears.toFixed(1)} years`}>{metrics.paybackYears === null ? 'Not available' : <AnimatedMetricValue value={`${metrics.paybackYears.toFixed(1)} years`} />}</strong></div>
              <div><span>System performance ratio</span><strong aria-label={estimate.performanceRatio === undefined ? 'Not recorded' : `${(Number(estimate.performanceRatio) * 100).toFixed(0)}%`}>{estimate.performanceRatio === undefined ? 'Not recorded' : <AnimatedMetricValue value={`${(Number(estimate.performanceRatio) * 100).toFixed(0)}%`} />}</strong></div>
              <div><span>Estimated CO₂ reduction</span><strong aria-label={`${metrics.co2Reduction.toFixed(1)} tonnes / year`}><AnimatedMetricValue value={`${metrics.co2Reduction.toFixed(1)} tonnes / year`} /></strong></div>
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
