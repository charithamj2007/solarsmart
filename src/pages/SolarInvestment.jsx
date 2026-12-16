import { useMemo, useState } from 'react'
import { ArrowUpRight, CircleDollarSign } from 'lucide-react'
import PageIntro from '../components/PageIntro'
import { useSolarLocation } from '../context/SolarLocationContext'
import { readElectricityResult, readSavedSolarEstimate } from '../utils/energyModules'
import '../styles/energy-modules.css'

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })

const fieldRules = {
  monthlyConsumption: { label: 'Monthly electricity use', min: 0, max: 100000, suffix: 'kWh' },
  tariff: { label: 'Electricity tariff', min: 0.01, max: 1000, prefix: '₹', suffix: '/ kWh' },
  systemSize: { label: 'Solar system capacity', min: 0.1, max: 100, suffix: 'kW' },
  peakSunHours: { label: 'Peak sun hours per day', min: 1, max: 8, suffix: 'hours' },
  performanceRatio: { label: 'Performance ratio', min: 0.1, max: 1, step: '0.01' },
  selfConsumption: { label: 'Solar energy used in home', min: 0, max: 100, suffix: '%' },
  installationCost: { label: 'Estimated installation cost', min: 0, max: 1000000000, prefix: '₹' },
  monthlySavingsOverride: { label: 'Monthly electricity savings (optional override)', min: 0, max: 10000000, prefix: '₹' },
}

function createInitialInputs(result, estimate, peakSunHours) {
  return {
    monthlyConsumption: result ? String(result.monthlyConsumptionKwh) : '',
    tariff: result ? String(result.tariffPerKwh) : '8',
    systemSize: estimate && estimate.systemSizeKw > 0 ? String(estimate.systemSizeKw) : '3',
    peakSunHours: String(peakSunHours),
    performanceRatio: '0.8',
    selfConsumption: '70',
    installationCost: estimate && estimate.systemSizeKw > 0
      ? String(estimate.installationCost)
      : String(3 * 62000),
    monthlySavingsOverride: estimate && estimate.monthlySavings !== null
      ? String(estimate.monthlySavings)
      : '',
  }
}

export default function SolarInvestment() {
  const { selectedLocation } = useSolarLocation()
  const [savedElectricity] = useState(readElectricityResult)
  const [savedSolarEstimate] = useState(readSavedSolarEstimate)
  const [inputs, setInputs] = useState(() => createInitialInputs(
    savedElectricity,
    savedSolarEstimate,
    Number(selectedLocation.peakSunHours),
  ))
  const [submitted, setSubmitted] = useState(false)

  const validation = useMemo(() => {
    const errors = {}
    const values = {}
    Object.entries(fieldRules).forEach(([key, rule]) => {
      if (key === 'monthlySavingsOverride' && inputs[key] === '') return
      const value = inputs[key] === '' ? Number.NaN : Number(inputs[key])
      if (!Number.isFinite(value) || value < rule.min || value > rule.max) {
        errors[key] = `Enter ${rule.label.toLowerCase()} from ${rule.min} to ${rule.max}${rule.suffix ? ` ${rule.suffix}` : ''}.`
      } else {
        values[key] = value
      }
    })
    return { errors, values, valid: Object.keys(errors).length === 0 }
  }, [inputs])

  const estimate = validation.valid ? (() => {
    const values = validation.values
    const monthlyGeneration = values.systemSize * values.peakSunHours * 30 * values.performanceRatio
    const selfConsumedKwh = Math.min(
      values.monthlyConsumption,
      monthlyGeneration * values.selfConsumption / 100,
    )
    const monthlySavings = values.monthlySavingsOverride ?? selfConsumedKwh * values.tariff
    const installationCost = values.installationCost
    const annualSavings = monthlySavings * 12
    return {
      monthlyGeneration,
      selfConsumedKwh,
      monthlySavings,
      annualSavings,
      installationCost,
      paybackYears: annualSavings > 0 ? installationCost / annualSavings : null,
    }
  })() : null

  function updateInput(key, value) {
    setInputs((previous) => ({ ...previous, [key]: value }))
  }

  return (
    <>
      <PageIntro
        eyebrow="SOLAR INVESTMENT & PAYBACK CALCULATOR"
        title={<>Explore the numbers<br className="desktop-break" /> behind a solar system.</>}
        description="Estimate installation cost, bill savings and simple payback from your electricity use and editable planning assumptions."
        action="Open advanced solar calculator"
        to="/calculator"
      />
      <section className="container energy-module-layout section-block section-top">
        <form
          className="energy-module-card energy-module-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(true)
          }}
        >
          <div className="energy-module-heading">
            <span className="energy-module-icon"><CircleDollarSign size={20} /></span>
            <div><span className="eyebrow">EDITABLE PLANNING INPUTS</span><h2>Set your assumptions.</h2></div>
          </div>
          {savedElectricity && (
            <p className="energy-module-note">Electricity use and tariff are prefilled from your last saved Electricity Calculator result; edit them if needed.</p>
          )}
          <div className="energy-fields-grid">
          {Object.entries(fieldRules).map(([key, rule]) => (
              <div className="energy-field" key={key}>
                <label className="energy-field-label" htmlFor={`investment-${key}`}>{rule.label}</label>
                <div className="energy-input-wrap">
                  {rule.prefix && <span>{rule.prefix}</span>}
                  <input
                    aria-describedby={submitted && validation.errors[key] ? `investment-${key}-error` : undefined}
                    aria-invalid={submitted && Boolean(validation.errors[key])}
                    id={`investment-${key}`}
                    max={rule.max}
                    min={rule.min}
                    onChange={(event) => updateInput(key, event.target.value)}
                    placeholder={key === 'monthlySavingsOverride' ? 'Auto-estimate from usage' : undefined}
                    step={rule.step || 'any'}
                    type="number"
                    value={inputs[key]}
                  />
                  {rule.suffix && <span className="energy-input-suffix">{rule.suffix}</span>}
                </div>
                {key === 'monthlySavingsOverride' && (
                  <span className="energy-module-note">Leave blank to estimate savings from your electricity use, tariff and solar self-consumption.</span>
                )}
                {submitted && validation.errors[key] && (
                  <p className="energy-field-error" id={`investment-${key}-error`} role="alert">{validation.errors[key]}</p>
                )}
              </div>
            ))}
          </div>
          <button className="button" type="submit">Calculate investment estimate <ArrowUpRight size={16} /></button>
          {!estimate && submitted && <p className="energy-field-error" role="alert">Correct the highlighted values to see an estimate.</p>}

          {estimate ? (
            <div className="investment-results" aria-live="polite">
              <span className="eyebrow">ESTIMATED PROJECT SNAPSHOT</span>
              <div><span>Estimated installation cost</span><strong>₹{money.format(Math.round(estimate.installationCost))}</strong></div>
              <div><span>Estimated monthly solar generation</span><strong>{decimal.format(estimate.monthlyGeneration)} kWh</strong></div>
              <div><span>Estimated monthly bill savings</span><strong>₹{money.format(Math.round(estimate.monthlySavings))}</strong></div>
              <div><span>Estimated annual bill savings</span><strong>₹{money.format(Math.round(estimate.annualSavings))}</strong></div>
              <div><span>Simple payback period</span><strong>{estimate.paybackYears === null ? 'Not available' : `${decimal.format(estimate.paybackYears)} years`}</strong></div>
            </div>
          ) : (
            <div aria-live="polite" className="investment-results investment-results-empty">
              Enter the required values and calculate to see an estimated cost, savings and payback period.
            </div>
          )}
          <p className="energy-module-note">
            Formula: monthly generation = system kW × peak sun hours/day × 30 × performance ratio. Estimated annual savings = monthly savings × 12; simple payback = entered installation cost ÷ annual savings. If you leave the optional monthly savings override blank, savings are estimated from self-consumed solar kWh (capped by usage) × tariff.
          </p>
          <p className="energy-module-note">
            Defaults are assumptions, not a quotation: {selectedLocation.city}'s currently selected {Number(selectedLocation.peakSunHours).toFixed(1)} peak-sun-hour planning value, 0.80 performance ratio, 70% self-consumption and a ₹62,000/kW starting cost assumption. No export credits, maintenance, financing, tariff escalation, degradation, tax or incentives are included. Actual costs and savings vary.
          </p>
        </form>
      </section>
    </>
  )
}
