import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, BatteryCharging, Check, CircleAlert, Info, Leaf, RotateCcw, Sun, Zap } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import CalculatorNumberField from '../components/CalculatorNumberField'
import MetricCard from '../components/MetricCard'
import PageIntro from '../components/PageIntro'
import SolarRecommendations from '../components/SolarRecommendations'
import { locationData } from '../data/locationData'
import { useSolarLocation } from '../context/SolarLocationContext'
import useLocalStorage from '../hooks/useLocalStorage'
import { useAuth } from '../context/AuthContext'
import { accountRequest } from '../utils/accountApi'
import {
  BATTERY_DEPTH_OF_DISCHARGE,
  BATTERY_EFFICIENCY,
  calculateAdvancedSolarEstimate,
  DEFAULT_CALCULATOR_PERFORMANCE_RATIO,
} from '../utils/solarCalculations'

const initialInputs = {
  monthlyConsumption: 560,
  monthlyBill: 4500,
  tariff: 8,
  roofArea: 500,
  roofType: 'Flat',
  shading: 'Low',
  systemType: 'on-grid',
  selfConsumption: 70,
  installationCostPerKw: 62000,
  panelWattage: 550,
  exportCreditPerKwh: 3,
  performanceRatio: DEFAULT_CALCULATOR_PERFORMANCE_RATIO,
  essentialLoad: 40,
  backupHours: 8,
}

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })
const kwh = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

function normalizeInputs(saved) {
  const stored = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  return {
    ...initialInputs,
    ...stored,
    monthlyBill: stored.monthlyBill ?? stored.bill ?? initialInputs.monthlyBill,
    tariff: stored.tariff ?? stored.rate ?? initialInputs.tariff,
    roofArea: stored.roofArea ?? stored.roof ?? initialInputs.roofArea,
  }
}

function formatMoney(value) {
  return `₹${money.format(Math.round(value))}`
}

function formatKwh(value) {
  return `${kwh.format(Math.round(value))} kWh`
}

export default function Calculator() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const { selectedLocation, selectLocation, updateSunlightHours } = useSolarLocation()
  const [storedInputs, setStoredInputs] = useLocalStorage('solarsmart-calculator-inputs', initialInputs)
  const [savedEstimate, setSavedEstimate] = useLocalStorage('solarsmart-saved-estimate', null)
  const [notice, setNotice] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [accountSavedRequestId, setAccountSavedRequestId] = useState('')
  const requestId = useRef(null)
  const saving = useRef(false)
  const inputs = useMemo(() => normalizeInputs(storedInputs), [storedInputs])
  const estimate = useMemo(
    () => calculateAdvancedSolarEstimate(inputs, selectedLocation.peakSunHours),
    [inputs, selectedLocation.peakSunHours],
  )

  useEffect(() => {
    const city = searchParams.get('city')
    const match = city && locationData.find((location) => (
      location.city.toLocaleLowerCase('en-IN') === city.toLocaleLowerCase('en-IN')
    ))
    if (match) selectLocation(match)
  }, [searchParams, selectLocation])

  useEffect(() => {
    requestId.current = null
    setAccountSavedRequestId('')
  }, [inputs, selectedLocation, user?.id])

  function updateInput(name, value) {
    requestId.current = null
    setAccountSavedRequestId('')
    setStoredInputs((previous) => ({ ...normalizeInputs(previous), [name]: value }))
    setNotice('')
  }

  async function saveEstimate() {
    if (saving.current) return
    if (!estimate.valid) {
      setNotice('Review the highlighted inputs before saving your estimate.')
      return
    }

    const saveRequestId = requestId.current || crypto.randomUUID()
    requestId.current = saveRequestId
    const saved = {
      ...estimate,
      ...inputs,
      city: selectedLocation.city,
      state: selectedLocation.state,
      peakSunHours: Number(selectedLocation.peakSunHours),
      savedAt: new Date().toISOString(),
    }
    setSavedEstimate(saved)
    if (!user) {
      setNotice('Your estimate is saved to this browser.')
      return
    }
    if (accountSavedRequestId === saveRequestId) {
      setNotice('This estimate is already saved to your account.')
      return
    }
    saving.current = true
    setIsSaving(true)
    try {
      await accountRequest('/calculations', {
        method: 'POST',
        body: JSON.stringify({ type: 'solar', data: saved, requestId: saveRequestId }),
      })
      if (requestId.current === saveRequestId) {
        setAccountSavedRequestId(saveRequestId)
        setNotice('Your estimate is saved to your account and dashboard.')
      } else {
        setNotice('The previous estimate was saved. Save again to store your current changes.')
      }
    } catch (error) {
      setNotice(`Saved in this browser, but not to your account: ${error.message}`)
    } finally {
      saving.current = false
      setIsSaving(false)
    }
  }

  function resetInputs() {
    requestId.current = null
    setAccountSavedRequestId('')
    setStoredInputs(initialInputs)
    const defaultLocation = locationData.find(({ city }) => city === 'Bengaluru')
    if (defaultLocation) selectLocation(defaultLocation)
    setNotice('')
  }

  const billDifference = estimate.valid
    ? Number(inputs.monthlyBill) - estimate.currentMonthlyBill
    : 0
  const billNeedsReview = estimate.valid && Math.abs(billDifference) > Math.max(100, estimate.currentMonthlyBill * 0.05)

  return (
    <>
      <PageIntro
        eyebrow="ADVANCED SOLAR CALCULATOR"
        title={<>A brighter bill<br className="desktop-break" /> starts with your details.</>}
        description="Build a more useful rooftop estimate with editable energy, roof and system assumptions. Your selected Phase 4 location is carried into every calculation."
      />
      <section className="container calculator-layout advanced-calculator-layout section-block section-top">
        <div className="calculator-form-card advanced-calculator-form">
          <div className="form-card-heading">
            <span className="form-icon"><Zap size={19} /></span>
            <div><h2>Your home and energy</h2><p>Change any assumption to update the estimate.</p></div>
          </div>

          <label className="field-label" htmlFor="city">Your selected city</label>
          <select
            id="city"
            onChange={(event) => {
              const location = locationData.find((item) => item.id === event.target.value)
              if (location) selectLocation(location)
            }}
            value={selectedLocation.id}
          >
            {selectedLocation.isCustom && <option value={selectedLocation.id}>{selectedLocation.city} (manual location)</option>}
            {locationData.map((location) => (
              <option key={location.id} value={location.id}>{location.city}, {location.state}</option>
            ))}
          </select>
          <div className="field-hint">Estimated peak sun hours: {Number(selectedLocation.peakSunHours).toFixed(1)} per day. Change this assumption here or in Location Explorer.</div>
          <div className="calculator-field-grid calculator-field-grid-single">
            <CalculatorNumberField
              id="calculator-peak-sun-hours"
              label="Peak sun hours (planning assumption per day)"
              min="1"
              max="8"
              onChange={updateSunlightHours}
              step="0.1"
              suffix="hrs / day"
              value={selectedLocation.peakSunHours}
            />
          </div>
          <div className="calculator-field-grid">
            <CalculatorNumberField
              id="monthly-consumption"
              label="Monthly electricity consumption"
              min="0"
              max="100000"
              onChange={(value) => updateInput('monthlyConsumption', value)}
              step="1"
              suffix="kWh"
              value={inputs.monthlyConsumption}
            />
            <CalculatorNumberField
              id="monthly-bill"
              label="Monthly electricity bill"
              min="0"
              max="10000000"
              onChange={(value) => updateInput('monthlyBill', value)}
              prefix="₹"
              step="100"
              value={inputs.monthlyBill}
            />
            <CalculatorNumberField
              id="tariff"
              label="Electricity tariff per unit"
              min="0.01"
              max="1000"
              onChange={(value) => updateInput('tariff', value)}
              prefix="₹"
              step="0.1"
              suffix="/ kWh"
              value={inputs.tariff}
            />
            <CalculatorNumberField
              id="roof-area"
              label="Available rooftop area"
              min="1"
              max="100000"
              onChange={(value) => updateInput('roofArea', value)}
              step="10"
              suffix="sq. ft."
              value={inputs.roofArea}
            />
          </div>

          <div className="calculator-field-grid">
            <div>
              <label className="field-label" htmlFor="roof-type">Roof type</label>
              <select id="roof-type" onChange={(event) => updateInput('roofType', event.target.value)} value={inputs.roofType}>
                <option value="Flat">Flat</option>
                <option value="Sloped">Sloped</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="roof-shading">Roof shading</label>
              <select id="roof-shading" onChange={(event) => updateInput('shading', event.target.value)} value={inputs.shading}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="calculator-section-divider">
            <span className="eyebrow">SYSTEM ASSUMPTIONS</span>
          </div>
          <div className="calculator-field-grid">
            <div>
              <label className="field-label" htmlFor="system-type">Solar system</label>
              <select id="system-type" onChange={(event) => updateInput('systemType', event.target.value)} value={inputs.systemType}>
                <option value="on-grid">On-grid</option>
                <option value="off-grid">Off-grid</option>
              </select>
            </div>
            <CalculatorNumberField
              id="performance-ratio"
              label="Performance ratio"
              hint="Default is 0.80; this accounts for expected system losses."
              min="0.1"
              max="1"
              onChange={(value) => updateInput('performanceRatio', value)}
              step="0.01"
              value={inputs.performanceRatio}
            />
            {inputs.systemType === 'on-grid' && (
              <>
                <CalculatorNumberField
                  id="self-consumption"
                  label="Self-consumption"
                  hint="Share of solar generation used directly in your home."
                  min="0"
                  max="100"
                  onChange={(value) => updateInput('selfConsumption', value)}
                  suffix="%"
                  step="1"
                  value={inputs.selfConsumption}
                />
                <CalculatorNumberField
                  id="export-credit"
                  label="Export credit for excess electricity"
                  hint="Set to ₹0 if your plan does not credit exported energy."
                  min="0"
                  max="1000"
                  onChange={(value) => updateInput('exportCreditPerKwh', value)}
                  prefix="₹"
                  step="0.1"
                  suffix="/ kWh"
                  value={inputs.exportCreditPerKwh}
                />
              </>
            )}
            <CalculatorNumberField
              id="installation-cost"
              label="Installation cost per kW"
              min="0"
              max="10000000"
              onChange={(value) => updateInput('installationCostPerKw', value)}
              prefix="₹"
              step="1000"
              suffix="/ kW"
              value={inputs.installationCostPerKw}
            />
            <CalculatorNumberField
              id="panel-wattage"
              label="Panel rating assumption"
              hint="Used only to estimate panel count; confirm the selected module rating from its datasheet."
              min="100"
              max="1000"
              onChange={(value) => updateInput('panelWattage', value)}
              step="10"
              suffix="W"
              value={inputs.panelWattage}
            />
          </div>

          {inputs.systemType === 'off-grid' && (
            <div className="off-grid-input-panel">
              <div className="off-grid-panel-heading"><BatteryCharging size={18} /><div><strong>Battery planning assumptions</strong><span>Off-grid systems need storage for use after sunlight hours.</span></div></div>
              <div className="calculator-field-grid">
                <CalculatorNumberField
                  id="essential-load"
                  label="Essential load"
                  hint="Share of daily usage that needs backup."
                  min="0"
                  max="100"
                  onChange={(value) => updateInput('essentialLoad', value)}
                  suffix="%"
                  step="1"
                  value={inputs.essentialLoad}
                />
                <CalculatorNumberField
                  id="backup-hours"
                  label="Backup duration"
                  min="1"
                  max="72"
                  onChange={(value) => updateInput('backupHours', value)}
                  step="1"
                  suffix="hours"
                  value={inputs.backupHours}
                />
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              className="button"
              disabled={!estimate.valid || isSaving || Boolean(requestId.current && accountSavedRequestId === requestId.current)}
              onClick={saveEstimate}
              type="button"
            >
              {isSaving ? 'Saving…' : accountSavedRequestId ? 'Saved to your account' : 'Save this estimate'} <ArrowRight size={16} />
            </button>
            <button className="reset-button" onClick={resetInputs} type="button"><RotateCcw size={14} /> Reset</button>
          </div>
          {notice && <p className="form-notice" role="status"><Check size={15} /> {notice}</p>}
          {savedEstimate && <p className="saved-note">Last saved {new Date(savedEstimate.savedAt).toLocaleDateString('en-IN')} · <Link to="/dashboard">View dashboard</Link></p>}
        </div>

        <aside aria-live="polite" className="estimate-panel advanced-results-panel">
          <div className="estimate-panel-heading">
            <div><span className="eyebrow eyebrow-light">YOUR SOLAR RESULTS</span><h2>{estimate.valid ? 'A practical first estimate.' : 'Review your assumptions.'}</h2></div>
            <span className="estimate-sun"><Sun size={23} /></span>
          </div>
          {estimate.valid ? (
            <>
              <div className="estimate-primary">
                <span>Recommended solar capacity</span>
                <strong>{decimal.format(estimate.systemSizeKw)} <small>kW</small></strong>
                <p>For {selectedLocation.city} · {Number(selectedLocation.peakSunHours).toFixed(1)} peak sun hours / day</p>
              </div>
              <div className="estimate-stats">
                <div><span>Approximate panel count</span><strong>{estimate.panelCount} <small>× {inputs.panelWattage} W assumption</small></strong></div>
                <div><span>Monthly solar generation</span><strong>{formatKwh(estimate.monthlyGeneration)}</strong></div>
                <div><span>Annual solar generation</span><strong>{formatKwh(estimate.annualGeneration)}</strong></div>
                <div><span>Calculated current bill</span><strong>{formatMoney(estimate.currentMonthlyBill)}<small> / month</small></strong></div>
                <div><span>Indicative installation cost</span><strong>{formatMoney(estimate.installationCost)}</strong></div>
              </div>

              <div className={`calculator-roof-result roof-status-${estimate.rooftopStatus.toLowerCase().replace(/[^a-z]+/g, '-')}`}>
                <div><span>ROOFTOP CHECK</span><strong>{estimate.rooftopStatus}</strong></div>
                <p>Approx. {Math.ceil(estimate.requiredRoofArea).toLocaleString('en-IN')} sq. ft. needed · {Number(inputs.roofArea).toLocaleString('en-IN')} sq. ft. available</p>
              </div>

              {inputs.systemType === 'on-grid' ? (
                <div className="calculator-savings-result">
                  <span className="eyebrow eyebrow-light">ON-GRID BILL ESTIMATE</span>
                  <div className="savings-main"><strong>{formatMoney(estimate.monthlySavings)}</strong><span>potential monthly savings</span></div>
                  <div className="savings-details">
                    <span>Self-used solar <strong>{formatKwh(estimate.selfConsumedKwh)}</strong></span>
                    <span>Possible export credit <strong>{formatMoney(estimate.exportCredit)}</strong></span>
                    <span>Estimated annual savings <strong>{formatMoney(estimate.annualSavings)}</strong></span>
                    <span>Estimated payback <strong>{estimate.paybackYears === null ? 'Not available' : `${decimal.format(estimate.paybackYears)} years`}</strong></span>
                  </div>
                  <p>Estimated remaining bill: {formatMoney(estimate.gridBillAfterSolar)} / month</p>
                </div>
              ) : (
                <div className="calculator-savings-result off-grid-results">
                  <span className="eyebrow eyebrow-light">OFF-GRID BATTERY ESTIMATE</span>
                  <div className="savings-main"><strong>{estimate.batteryCapacityKwh === 0 ? '0' : decimal.format(estimate.batteryCapacityKwh)} kWh</strong><span>approximate battery capacity</span></div>
                  <div className="savings-details">
                    <span>Essential daily load <strong>{formatKwh(estimate.dailyConsumption * Number(inputs.essentialLoad) / 100)}</strong></span>
                    <span>Backup duration <strong>{inputs.backupHours} hours</strong></span>
                  </div>
                  <p>Off-grid savings and payback are not estimated as ordinary grid-bill savings. A battery and system design review are essential.</p>
                </div>
              )}

              <div className="calculator-generation-visual" role="img" aria-label={`Monthly solar generation of ${formatKwh(estimate.monthlyGeneration)} compared with consumption of ${formatKwh(inputs.monthlyConsumption)}`}>
                <div><span>Monthly consumption</span><strong>{formatKwh(inputs.monthlyConsumption)}</strong></div>
                <div className="generation-bar"><span style={{ width: `${Math.min(100, estimate.monthlyGeneration / Math.max(1, Number(inputs.monthlyConsumption)) * 100)}%` }} /></div>
                <div><span>Estimated solar generation</span><strong>{formatKwh(estimate.monthlyGeneration)}</strong></div>
              </div>

              {inputs.shading !== 'Low' && (
                <div className="calculator-warning"><CircleAlert size={16} /><p>{inputs.shading === 'High' ? 'High shading can significantly reduce output. Ask an installer to assess shade through the day before choosing a system.' : 'Some shading may reduce output. Include shade from trees and nearby buildings in a site assessment.'}</p></div>
              )}
              {billNeedsReview && (
                <div className="calculator-warning"><Info size={16} /><p>Your entered bill ({formatMoney(inputs.monthlyBill)}) differs from usage × tariff ({formatMoney(estimate.currentMonthlyBill)}). The estimate uses usage × tariff for the current-bill calculation.</p></div>
              )}
              {inputs.systemType === 'off-grid' && (
                <p className="battery-assumption-note">Battery estimate assumes {Math.round(BATTERY_DEPTH_OF_DISCHARGE * 100)}% usable capacity and {Math.round(BATTERY_EFFICIENCY * 100)}% efficiency. Actual battery selection depends on surge loads, chemistry, temperature and installer design.</p>
              )}
            </>
          ) : (
            <div className="calculator-validation">
              <p>Calculation paused until these assumptions are corrected:</p>
              <ul>{estimate.errors.map((error) => <li key={error}>{error}</li>)}</ul>
            </div>
          )}
          <div className="estimate-disclaimer"><Leaf size={15} /><p>All outputs are planning estimates, not a quotation or engineering design. Actual performance, savings, export compensation and installation costs vary by site, utility policy, equipment and approvals.</p></div>
        </aside>
      </section>
      {estimate.valid && <SolarRecommendations estimate={estimate} inputs={inputs} location={selectedLocation} />}

      <section className="container calculator-next advanced-calculator-next">
        {inputs.systemType === 'on-grid' && estimate.valid ? (
          <>
            <MetricCard icon={Sun} label="Estimated annual savings" value={formatMoney(estimate.annualSavings)} note={estimate.paybackYears === null ? 'Payback unavailable when savings are zero.' : `${decimal.format(estimate.paybackYears)} year simple payback`} tone="mint" />
            <MetricCard icon={Leaf} label="Estimated annual generation" value={formatKwh(estimate.annualGeneration)} note="Based on your selected location and performance ratio." />
          </>
        ) : (
          <>
            <MetricCard icon={BatteryCharging} label="Off-grid storage" value={estimate.valid ? `${decimal.format(estimate.batteryCapacityKwh)} kWh` : 'Check inputs'} note="Battery capacity is an indicative planning estimate." tone="mint" />
            <MetricCard icon={Leaf} label="Estimated solar generation" value={estimate.valid ? formatKwh(estimate.annualGeneration) : 'Check inputs'} note="Off-grid savings are not represented as grid-bill savings." />
          </>
        )}
      </section>
    </>
  )
}
