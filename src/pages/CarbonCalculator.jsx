import { useState } from 'react'
import { ArrowUpRight, Leaf } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import {
  ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH,
  readElectricityResult,
} from '../utils/energyModules'
import '../styles/energy-modules.css'

const decimal = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })

export default function CarbonCalculator() {
  const [savedResult] = useState(readElectricityResult)
  const [monthlyConsumption, setMonthlyConsumption] = useState(
    savedResult ? String(savedResult.monthlyConsumptionKwh) : '',
  )
  const [submitted, setSubmitted] = useState(false)
  const consumption = Number(monthlyConsumption)
  const isValid = monthlyConsumption !== ''
    && Number.isFinite(consumption)
    && consumption >= 0
    && consumption <= 100000
  const annualEmissionsKg = isValid
    ? consumption * 12 * ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH
    : null
  const monthlyEmissionsKg = isValid
    ? consumption * ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH
    : null

  return (
    <>
      <PageIntro
        eyebrow="CARBON FOOTPRINT CALCULATOR"
        title={<>Understand the carbon<br className="desktop-break" /> behind your electricity.</>}
        description="Estimate emissions associated with your monthly electricity consumption using a clearly stated grid emission factor."
        action="Open electricity calculator"
        to="/electricity-calculator"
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
            <span className="energy-module-icon"><Leaf size={20} /></span>
            <div><span className="eyebrow">ELECTRICITY-RELATED EMISSIONS</span><h2>Enter your monthly use.</h2></div>
          </div>
          {savedResult && (
            <p className="energy-module-note">
              Prefilled from your saved Electricity Calculator result. You can edit this value.
            </p>
          )}
          <label className="energy-field-label" htmlFor="carbon-monthly-consumption">
            Monthly electricity consumption <span>(kWh)</span>
          </label>
          <input
            aria-describedby={submitted && !isValid ? 'carbon-consumption-error' : 'carbon-factor-note'}
            aria-invalid={submitted && !isValid}
            id="carbon-monthly-consumption"
            max="100000"
            min="0"
            onChange={(event) => setMonthlyConsumption(event.target.value)}
            placeholder="e.g. 300"
            step="any"
            type="number"
            value={monthlyConsumption}
          />
          {submitted && !isValid && (
            <p className="energy-field-error" id="carbon-consumption-error" role="alert">
              Enter a value from 0 to 100,000 kWh per month.
            </p>
          )}
          <button className="button" type="submit">Calculate emissions <ArrowUpRight size={16} /></button>

          <div className="carbon-results" aria-live="polite">
            <span className="eyebrow">ESTIMATED EMISSIONS</span>
            {annualEmissionsKg === null ? (
              <p>Enter a valid monthly electricity amount to see your estimate.</p>
            ) : (
              <>
                <div><span>Monthly estimate</span><strong>{decimal.format(monthlyEmissionsKg)} kg CO₂e</strong></div>
                <div><span>Annual estimate</span><strong>{decimal.format(annualEmissionsKg / 1000)} tonnes CO₂e</strong></div>
              </>
            )}
          </div>
          <p className="energy-module-note" id="carbon-factor-note">
            Assumption: {ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH.toFixed(2)} kg CO₂e per kWh (0.00072 tonnes/kWh), using the grid emission factor already configured in SolarSmart. This is an estimate; actual emissions vary by grid mix, location and time.
          </p>
          <p className="energy-module-note">Formula: electricity use (kWh) × 0.72 kg CO₂e/kWh. This estimate covers purchased electricity only; it is not a full household carbon footprint.</p>
        </form>
      </section>
    </>
  )
}
