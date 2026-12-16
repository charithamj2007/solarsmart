import { ArrowUpRight, Lightbulb, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import PageIntro from '../components/PageIntro'
import { createEnergyRecommendations, readElectricityResult } from '../utils/energyModules'
import '../styles/energy-modules.css'

const energy = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })
const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export default function EnergyAssistant() {
  const [result] = useState(readElectricityResult)
  const [reductionPercent, setReductionPercent] = useState('10')
  const recommendations = result ? createEnergyRecommendations(result) : []
  const reduction = reductionPercent === '' ? Number.NaN : Number(reductionPercent)
  const reductionValid = Number.isFinite(reduction) && reduction >= 0 && reduction <= 50
  const estimatedMonthlySavingsKwh = result && reductionValid
    ? result.monthlyConsumptionKwh * reduction / 100
    : null
  const estimatedMonthlyBillSavings = estimatedMonthlySavingsKwh === null
    ? null
    : estimatedMonthlySavingsKwh * result.tariffPerKwh

  return (
    <>
      <PageIntro
        eyebrow="AI ENERGY SAVING ASSISTANT"
        title={<>Make your energy use<br className="desktop-break" /> easier to understand.</>}
        description="Review practical suggestions based on the appliance results you calculated with SolarSmart."
        action="Open electricity calculator"
        to="/electricity-calculator"
      />
      <section className="container energy-module-layout section-block section-top">
        {!result ? (
          <div className="energy-module-card energy-module-empty">
            <span className="energy-module-icon"><Zap size={20} /></span>
            <span className="eyebrow">YOUR CALCULATED RESULTS ARE NEEDED</span>
            <h2>Start with your appliance usage.</h2>
            <p>Calculate your electricity consumption first. This assistant uses those locally saved results and does not invent household data.</p>
            <Link className="button" to="/electricity-calculator">Calculate electricity use <ArrowUpRight size={16} /></Link>
          </div>
        ) : (
          <>
            <section className="energy-module-card" aria-labelledby="assistant-results-heading">
              <div className="energy-module-heading">
                <span className="energy-module-icon"><Zap size={20} /></span>
                <div>
                  <span className="eyebrow">YOUR ELECTRICITY CALCULATOR RESULTS</span>
                  <h2 id="assistant-results-heading">A quick read of your usage.</h2>
                </div>
              </div>
              <div className="energy-result-grid">
                <div><span>Monthly consumption</span><strong>{energy.format(result.monthlyConsumptionKwh)} kWh</strong></div>
                <div><span>Estimated monthly bill</span><strong>₹{energy.format(result.monthlyBill)}</strong></div>
                <div><span>Appliances included</span><strong>{result.appliances.length}</strong></div>
              </div>
              <div className="energy-appliance-list">
                <h3>Highest listed energy use</h3>
                {result.appliances
                  .slice()
                  .sort((a, b) => b.monthlyKwh - a.monthlyKwh)
                  .slice(0, 3)
                  .map((appliance, index) => (
                    <div className="energy-appliance-row" key={`${appliance.name}-${index}`}>
                      <span>{appliance.name}</span>
                      <strong>{energy.format(appliance.monthlyKwh)} kWh / month</strong>
                    </div>
                  ))}
              </div>
              <div className="assistant-savings">
                <label className="energy-field-label" htmlFor="assistant-reduction">
                  Potential monthly usage reduction <span>(your scenario, 0–50%)</span>
                </label>
                <div className="energy-input-wrap assistant-reduction-input">
                  <input
                    aria-label="Potential monthly usage reduction percentage"
                    id="assistant-reduction"
                    max="50"
                    min="0"
                    onChange={(event) => setReductionPercent(event.target.value)}
                    step="1"
                    type="number"
                    value={reductionPercent}
                  />
                  <span className="energy-input-suffix">%</span>
                </div>
                {reductionValid ? (
                  <div aria-live="polite" className="energy-result-grid assistant-savings-results">
                    <div><span>Potential monthly energy reduction</span><strong>{energy.format(estimatedMonthlySavingsKwh)} kWh</strong></div>
                    <div><span>Potential monthly bill reduction</span><strong>₹{money.format(Math.round(estimatedMonthlyBillSavings))}</strong></div>
                  </div>
                ) : (
                  <p className="energy-field-error" role="alert">Enter a reduction scenario from 0% to 50%.</p>
                )}
                <p className="energy-module-note">
                  Scenario estimate only: the selected percentage is applied to your calculated monthly use and saved tariff. Actual savings depend on which loads you can reduce and your utility bill.
                </p>
              </div>
            </section>

            <section className="energy-module-card assistant-recommendations" aria-labelledby="assistant-recommendations-heading">
              <div className="energy-module-heading">
                <span className="energy-module-icon"><Lightbulb size={20} /></span>
                <div>
                  <span className="eyebrow">PERSONALIZED ENERGY-SAVING IDEAS</span>
                  <h2 id="assistant-recommendations-heading">Start with the loads you listed.</h2>
                </div>
              </div>
              <ol className="energy-recommendation-list">
                {recommendations.map((recommendation) => <li key={recommendation}>{recommendation}</li>)}
              </ol>
              <p className="energy-module-note">
                These are local, rule-based suggestions derived from your saved appliance estimates—not generated by a live AI model, utility data or connected hardware. Check appliance manuals and your actual bill before making changes.
              </p>
            </section>
          </>
        )}
      </section>
    </>
  )
}
