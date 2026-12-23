import { useMemo, useRef, useState } from 'react'
import { Activity, CircleDollarSign, Clock3, Plus, RotateCcw, Trash2, Zap } from 'lucide-react'
import PageIntro from '../components/PageIntro'
import { ELECTRICITY_RESULT_STORAGE_KEY } from '../utils/energyModules'
import { useAuth } from '../context/AuthContext'
import { accountRequest } from '../utils/accountApi'
import '../styles/electricity-calculator.css'

const createAppliance = (id) => ({
  id,
  name: '',
  wattage: '',
  quantity: '1',
  hoursPerDay: '',
  daysPerMonth: '30',
})

const initialAppliances = [createAppliance(1)]
const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const energy = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

function validateAppliance(appliance) {
  const errors = {}
  const values = {}

  if (!appliance.name.trim()) errors.name = 'Enter an appliance name.'

  const numericFields = [
    { field: 'wattage', label: 'Wattage', min: 0.1, max: 100000 },
    { field: 'quantity', label: 'Quantity', min: 1, max: 1000, integer: true },
    { field: 'hoursPerDay', label: 'Usage hours', min: 0.1, max: 24 },
    { field: 'daysPerMonth', label: 'Usage days', min: 1, max: 31, integer: true },
  ]

  for (const { field, label, min, max, integer } of numericFields) {
    const value = Number(appliance[field])
    if (appliance[field] === '' || !Number.isFinite(value)) {
      errors[field] = `Enter ${label.toLowerCase()}.`
    } else if (value < min || value > max) {
      errors[field] = `${label} must be between ${min} and ${max}${field === 'hoursPerDay' ? ' hours' : ''}.`
    } else if (integer && !Number.isInteger(value)) {
      errors[field] = `${label} must be a whole number.`
    } else {
      values[field] = value
    }
  }

  return { errors, values, valid: Object.keys(errors).length === 0 }
}

function validateTariff(tariff) {
  const value = Number(tariff)
  if (tariff === '' || !Number.isFinite(value)) return 'Enter your electricity tariff per unit.'
  if (value <= 0 || value > 1000) return 'Tariff must be greater than ₹0 and no more than ₹1,000 per unit.'
  return ''
}

function formatEnergy(value) {
  return `${energy.format(value)} kWh`
}

function formatMoney(value) {
  return `₹${money.format(value)}`
}

export default function ElectricityCalculator() {
  const { user } = useAuth()
  const [appliances, setAppliances] = useState(initialAppliances)
  const [tariff, setTariff] = useState('8')
  const [submitted, setSubmitted] = useState(false)
  const [accountSaveMessage, setAccountSaveMessage] = useState('')
  const [calculationRecord, setCalculationRecord] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const nextId = useRef(2)
  const saving = useRef(false)
  const activeRequestId = useRef('')

  const applianceResults = useMemo(
    () => appliances.map((appliance) => ({
      appliance,
      ...validateAppliance(appliance),
    })),
    [appliances],
  )
  const tariffError = validateTariff(tariff)
  const isValid = !tariffError && applianceResults.every(({ valid }) => valid)
  const totalDailyKwh = isValid
    ? applianceResults.reduce((total, { values }) => total + (values.wattage * values.quantity * values.hoursPerDay) / 1000, 0)
    : 0
  const totalMonthlyKwh = isValid
    ? applianceResults.reduce((total, { values }) => total + (values.wattage * values.quantity * values.hoursPerDay * values.daysPerMonth) / 1000, 0)
    : 0
  const monthlyBill = totalMonthlyKwh * Number(tariff)

  function updateAppliance(id, field, value) {
    activeRequestId.current = ''
    setCalculationRecord(null)
    setAccountSaveMessage('')
    setAppliances((current) => current.map((appliance) => (
      appliance.id === id ? { ...appliance, [field]: value } : appliance
    )))
  }

  function addAppliance() {
    activeRequestId.current = ''
    setCalculationRecord(null)
    setAccountSaveMessage('')
    setAppliances((current) => [...current, createAppliance(nextId.current++)])
  }

  function removeAppliance(id) {
    activeRequestId.current = ''
    setCalculationRecord(null)
    setAccountSaveMessage('')
    setAppliances((current) => current.length > 1
      ? current.filter((appliance) => appliance.id !== id)
      : current)
  }

  function resetCalculator() {
    activeRequestId.current = ''
    setCalculationRecord(null)
    setAccountSaveMessage('')
    setAppliances([createAppliance(nextId.current++)])
    setTariff('8')
    setSubmitted(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setAccountSaveMessage('')
    activeRequestId.current = ''
    setCalculationRecord(null)
    if (isValid) {
      const savedAppliances = applianceResults.map(({ appliance, values }) => ({
        name: appliance.name.trim(),
        wattage: values.wattage,
        quantity: values.quantity,
        hoursPerDay: values.hoursPerDay,
        daysPerMonth: values.daysPerMonth,
        monthlyKwh: (values.wattage * values.quantity * values.hoursPerDay * values.daysPerMonth) / 1000,
      }))
      const result = {
          dailyConsumptionKwh: totalDailyKwh,
          monthlyConsumptionKwh: totalMonthlyKwh,
          tariffPerKwh: Number(tariff),
          monthlyBill: totalMonthlyKwh * Number(tariff),
          appliances: savedAppliances,
          calculatedAt: new Date().toISOString(),
      }
      try {
        window.localStorage.setItem(ELECTRICITY_RESULT_STORAGE_KEY, JSON.stringify(result))
      } catch (error) {
        console.error('Unable to save electricity calculator results.', error)
      }
      const requestId = crypto.randomUUID()
      activeRequestId.current = requestId
      setCalculationRecord({ data: result, requestId, saved: false })
    }
  }

  async function saveCalculation() {
    if (!user || !calculationRecord || calculationRecord.saved || saving.current) return
    saving.current = true
    setIsSaving(true)
    setAccountSaveMessage('')
    try {
      await accountRequest('/calculations', {
        method: 'POST',
        body: JSON.stringify({
          type: 'electricity',
          data: calculationRecord.data,
          requestId: calculationRecord.requestId,
        }),
      })
      if (activeRequestId.current === calculationRecord.requestId) {
        setCalculationRecord((current) => current?.requestId === calculationRecord.requestId
          ? { ...current, saved: true }
          : current)
        setAccountSaveMessage('This calculation was saved to your account history.')
      }
    } catch (error) {
      if (activeRequestId.current === calculationRecord.requestId) {
        setAccountSaveMessage(`Unable to save this calculation: ${error.message}`)
      }
    } finally {
      saving.current = false
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="ELECTRICITY ENERGY CALCULATOR"
        title={<>Understand your<br className="desktop-break" /> everyday energy use.</>}
        description="Estimate appliance-level electricity consumption and your monthly bill using your own usage and tariff details."
      />
      <section className="container electricity-dashboard section-block section-top">
        <form className="electricity-input-panel" noValidate onSubmit={handleSubmit}>
          <div className="electricity-panel-heading">
            <span className="electricity-heading-icon"><Zap size={20} /></span>
            <div>
              <span className="eyebrow">YOUR USAGE DETAILS</span>
              <h2>Appliances and tariff</h2>
              <p>Add the appliances you want to include in your estimate.</p>
            </div>
          </div>

          <div className="electricity-tariff-field">
            <label htmlFor="electricity-tariff">Electricity tariff per unit</label>
            <div className="electricity-input-wrap">
              <span aria-hidden="true">₹</span>
              <input
                aria-describedby={submitted && tariffError ? 'electricity-tariff-error' : undefined}
                aria-invalid={submitted && Boolean(tariffError)}
                id="electricity-tariff"
                max="1000"
                min="0.01"
                onChange={(event) => {
                  activeRequestId.current = ''
                  setCalculationRecord(null)
                  setAccountSaveMessage('')
                  setTariff(event.target.value)
                }}
                step="0.01"
                type="number"
                value={tariff}
              />
              <span className="electricity-input-unit">per kWh</span>
            </div>
            {submitted && tariffError && <p className="electricity-field-error" id="electricity-tariff-error">{tariffError}</p>}
            <p className="electricity-field-hint">Enter the rate shown on your electricity bill.</p>
          </div>

          <div className="electricity-appliance-list">
            {applianceResults.map(({ appliance, errors }) => (
              <fieldset className="electricity-appliance-card" key={appliance.id}>
                <div className="electricity-appliance-heading">
                  <legend>Appliance {applianceResults.findIndex((item) => item.appliance.id === appliance.id) + 1}</legend>
                  {appliances.length > 1 && (
                    <button
                      aria-label={`Remove ${appliance.name || `appliance ${applianceResults.findIndex((item) => item.appliance.id === appliance.id) + 1}`}`}
                      className="electricity-remove-button"
                      onClick={() => removeAppliance(appliance.id)}
                      type="button"
                    >
                      <Trash2 size={15} /> Remove
                    </button>
                  )}
                </div>

                <div className="electricity-field">
                  <label htmlFor={`appliance-name-${appliance.id}`}>Appliance name</label>
                  <input
                    aria-describedby={submitted && errors.name ? `appliance-name-error-${appliance.id}` : undefined}
                    aria-invalid={submitted && Boolean(errors.name)}
                    id={`appliance-name-${appliance.id}`}
                    onChange={(event) => updateAppliance(appliance.id, 'name', event.target.value)}
                    placeholder="e.g. Ceiling fan"
                    type="text"
                    value={appliance.name}
                  />
                  {submitted && errors.name && <span className="electricity-field-error" id={`appliance-name-error-${appliance.id}`}>{errors.name}</span>}
                </div>

                <div className="electricity-field-grid">
                  {[
                    { field: 'wattage', label: 'Wattage', unit: 'W', placeholder: 'e.g. 75' },
                    { field: 'quantity', label: 'Number of appliances', unit: 'units', placeholder: 'e.g. 2' },
                    { field: 'hoursPerDay', label: 'Usage per day', unit: 'hours', placeholder: 'e.g. 8' },
                    { field: 'daysPerMonth', label: 'Usage days per month', unit: 'days', placeholder: 'e.g. 30' },
                  ].map(({ field, label, unit, placeholder }) => (
                    <div className="electricity-field" key={field}>
                      <label htmlFor={`appliance-${field}-${appliance.id}`}>{label}</label>
                      <div className="electricity-input-wrap">
                        <input
                          aria-describedby={submitted && errors[field] ? `appliance-${field}-error-${appliance.id}` : undefined}
                          aria-invalid={submitted && Boolean(errors[field])}
                          id={`appliance-${field}-${appliance.id}`}
                          max={field === 'hoursPerDay' ? 24 : field === 'daysPerMonth' ? 31 : field === 'quantity' ? 1000 : 100000}
                          min={field === 'wattage' || field === 'hoursPerDay' ? 0.1 : 1}
                          onChange={(event) => updateAppliance(appliance.id, field, event.target.value)}
                          placeholder={placeholder}
                          step={field === 'quantity' || field === 'daysPerMonth' ? 1 : 'any'}
                          type="number"
                          value={appliance[field]}
                        />
                        <span className="electricity-input-unit">{unit}</span>
                      </div>
                      {submitted && errors[field] && <span className="electricity-field-error" id={`appliance-${field}-error-${appliance.id}`}>{errors[field]}</span>}
                    </div>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          {submitted && !isValid && (
            <p className="electricity-validation-summary" role="alert">
              Check the highlighted fields to calculate your electricity use.
            </p>
          )}
          {accountSaveMessage && <p className={`electricity-validation-summary${calculationRecord?.saved ? ' is-success' : ''}`} role="status">{accountSaveMessage}</p>}

          <div className="electricity-form-actions">
            <button className="electricity-add-button" onClick={addAppliance} type="button">
              <Plus size={16} /> Add another appliance
            </button>
            <div className="electricity-primary-actions">
              <button className="button" type="submit">Calculate consumption <Activity size={16} /></button>
              {user && calculationRecord && (
                <button
                  className="button button-outline electricity-save-button"
                  disabled={isSaving || calculationRecord.saved}
                  onClick={saveCalculation}
                  type="button"
                >
                  {isSaving ? 'Saving…' : calculationRecord.saved ? 'Saved to history' : 'Save result'}
                </button>
              )}
              <button aria-label="Reset calculator" className="electricity-reset-button" onClick={resetCalculator} type="button">
                <RotateCcw size={15} /> Reset
              </button>
            </div>
          </div>
        </form>

        <aside aria-live="polite" className="electricity-results-panel">
          <div className="electricity-results-heading">
            <div>
              <span className="eyebrow eyebrow-light">YOUR ENERGY SNAPSHOT</span>
              <h2>Monthly overview</h2>
            </div>
            <span className="electricity-results-icon"><Zap size={20} /></span>
          </div>

          <div className="electricity-stat-grid">
            <article className="electricity-stat-card">
              <span className="electricity-stat-icon"><Clock3 size={17} /></span>
              <span>Daily consumption</span>
              <strong>{formatEnergy(totalDailyKwh)}</strong>
            </article>
            <article className="electricity-stat-card electricity-stat-highlight">
              <span className="electricity-stat-icon"><Activity size={17} /></span>
              <span>Monthly consumption</span>
              <strong>{formatEnergy(totalMonthlyKwh)}</strong>
            </article>
            <article className="electricity-stat-card electricity-stat-highlight">
              <span className="electricity-stat-icon"><CircleDollarSign size={17} /></span>
              <span>Estimated monthly bill</span>
              <strong>{formatMoney(monthlyBill)}</strong>
            </article>
            <article className="electricity-stat-card">
              <span className="electricity-stat-icon"><Zap size={17} /></span>
              <span>Appliances included</span>
              <strong>{appliances.length}</strong>
            </article>
          </div>

          <div className="electricity-breakdown">
            <div className="electricity-breakdown-heading">
              <h3>Appliance breakdown</h3>
              <span>{formatMoney(Number(tariff))} / kWh</span>
            </div>
            {isValid ? (
              <ul>
                {applianceResults.map(({ appliance, values }) => {
                  const monthlyKwh = (values.wattage * values.quantity * values.hoursPerDay * values.daysPerMonth) / 1000
                  return (
                    <li key={appliance.id}>
                      <span>
                        <strong>{appliance.name.trim()}</strong>
                        <small>{appliance.quantity} × {appliance.wattage} W · {appliance.hoursPerDay} hrs/day</small>
                      </span>
                      <strong>{formatEnergy(monthlyKwh)}</strong>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="electricity-empty-state">
                Add appliance details to see your daily and monthly usage estimates here.
              </p>
            )}
          </div>

          <p className="electricity-formula-note">
            Monthly energy = (wattage × quantity × hours/day × usage days) ÷ 1,000
          </p>
        </aside>
      </section>
    </>
  )
}
