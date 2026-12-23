import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock3, Search, Trash2, Zap } from 'lucide-react'
import PageIntro from '../components/PageIntro'
import EnergyAnalytics from '../components/EnergyAnalytics'
import { accountRequest } from '../utils/accountApi'
import '../styles/energy-history.css'

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const energy = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })

function formatMoney(value) {
  return `₹${money.format(Math.round(Number(value) || 0))}`
}

function formatDate(value) {
  const parsed = new Date(`${String(value).replace(' ', 'T')}Z`)
  return Number.isNaN(parsed.getTime()) ? 'Date unavailable' : parsed.toLocaleString('en-IN')
}

function calculationTitle(record) {
  return record.type === 'electricity'
    ? 'Electricity calculation'
    : `Solar estimate${record.data.city ? ` · ${record.data.city}` : ''}`
}

function CalculationDetails({ record }) {
  const { data } = record
  if (record.type === 'electricity') {
    return (
      <div className="history-details">
        <div className="history-detail-stats">
          <span>Monthly consumption<strong>{energy.format(data.monthlyConsumptionKwh)} kWh</strong></span>
          <span>Estimated monthly cost<strong>{formatMoney(data.monthlyBill)}</strong></span>
          <span>Tariff<strong>{formatMoney(data.tariffPerKwh)} / kWh</strong></span>
        </div>
        <h3>Appliances</h3>
        <div className="history-appliance-list">
          {data.appliances.map((appliance, index) => (
            <div key={`${record.id}-${appliance.name}-${index}`}>
              <strong>{appliance.name}</strong>
              <span>{appliance.quantity} × {appliance.wattage} W · {appliance.hoursPerDay} hrs/day · {appliance.daysPerMonth} days</span>
              <b>{energy.format(appliance.monthlyKwh)} kWh/month</b>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="history-details">
      <div className="history-detail-stats">
        <span>System capacity<strong>{energy.format(data.systemSizeKw)} kW</strong></span>
        <span>Monthly generation<strong>{energy.format(data.monthlyGeneration)} kWh</strong></span>
        <span>Estimated monthly savings<strong>{data.monthlySavings === null || data.monthlySavings === undefined ? 'Not estimated' : formatMoney(data.monthlySavings)}</strong></span>
      </div>
      <h3>Saved inputs</h3>
      <dl className="history-input-list">
        {[
          ['Monthly consumption', data.monthlyConsumption === undefined ? null : `${energy.format(data.monthlyConsumption)} kWh`],
          ['Monthly electricity bill', data.monthlyBill === undefined ? null : formatMoney(data.monthlyBill)],
          ['Location', [data.city, data.state].filter(Boolean).join(', ') || null],
          ['Roof area', data.roofArea === undefined ? null : `${energy.format(data.roofArea)} sq. ft.`],
          ['Roof type', data.roofType],
          ['System type', data.systemType],
          ['Shading', data.shading],
          ['Installed cost estimate', data.installationCost === undefined ? null : formatMoney(data.installationCost)],
        ].filter(([, value]) => value !== null && value !== undefined && value !== '')
          .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </div>
  )
}

export default function EnergyHistory() {
  const [records, setRecords] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [type, setType] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const pageSize = 20
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const accountRecordCount = (analytics?.totals.electricity || 0) + (analytics?.totals.solar || 0)

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ page: String(page) })
      if (type) params.set('type', type)
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      if (search.trim()) params.set('search', search.trim())

      setLoading(true)
      accountRequest(`/calculations?${params}`)
        .then((result) => {
          if (!active) return
          setRecords(result.records)
          setTotal(result.total)
          setAnalytics(result.analytics)
          setError('')
          if (!result.records.some((record) => record.id === selectedId)) setSelectedId(null)
        })
        .catch((requestError) => {
          if (active) setError(requestError.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, search ? 180 : 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [type, from, to, search, page, refreshKey])

  function updateFilter(setter, value) {
    setPage(1)
    setter(value)
  }

  async function deleteCalculation(record) {
    if (!window.confirm(`Delete this ${record.type} calculation from your history? This cannot be undone.`)) return
    try {
      await accountRequest(`/calculations/${record.id}`, { method: 'DELETE' })
      setSelectedId(null)
      setRefreshKey((current) => current + 1)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="YOUR ENERGY HISTORY"
        title={<>Your calculations,<br className="desktop-break" /> kept together.</>}
        description="Review saved electricity and solar estimates, compare trends, and manage your account history."
      />
      <section className="container energy-history-page section-block section-top">
        <EnergyAnalytics analytics={analytics} />

        <section className="history-list-section" aria-labelledby="history-list-title">
          <div className="history-list-heading">
            <div><span className="eyebrow">SAVED RECORDS</span><h2 id="history-list-title">Calculation history</h2></div>
            <span className="history-record-count">{total} {total === 1 ? 'record' : 'records'}</span>
          </div>

          <div className="history-filters">
            <label className="history-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search calculation history</span>
              <input onChange={(event) => updateFilter(setSearch, event.target.value)} placeholder="Search appliances, locations or results" type="search" value={search} />
            </label>
            <label>
              <span>Type</span>
              <select onChange={(event) => updateFilter(setType, event.target.value)} value={type}>
                <option value="">All calculations</option>
                <option value="electricity">Electricity</option>
                <option value="solar">Solar</option>
              </select>
            </label>
            <label>
              <span>From</span>
              <input onChange={(event) => updateFilter(setFrom, event.target.value)} type="date" value={from} />
            </label>
            <label>
              <span>To</span>
              <input onChange={(event) => updateFilter(setTo, event.target.value)} type="date" value={to} />
            </label>
          </div>

          {error && <p className="account-error" role="alert">{error}</p>}
          {loading ? (
            <p className="history-empty-state" role="status">Loading your saved calculations…</p>
          ) : records.length ? (
            <div className="history-record-list">
              {records.map((record) => (
                <article className={`history-record-card${selectedId === record.id ? ' is-expanded' : ''}`} key={record.id}>
                  <div className="history-record-summary">
                    <span className="history-record-icon"><Zap size={17} /></span>
                    <div className="history-record-title">
                      <h3>{calculationTitle(record)}</h3>
                      <span><Clock3 size={13} /> {formatDate(record.createdAt)}</span>
                    </div>
                    <div className="history-record-result">
                      {record.type === 'electricity' ? (
                        <>
                          <strong>{energy.format(record.data.monthlyConsumptionKwh)} kWh/month</strong>
                          <span>{formatMoney(record.data.monthlyBill)} estimated/month</span>
                        </>
                      ) : (
                        <>
                          <strong>{energy.format(record.data.monthlyGeneration)} kWh/month</strong>
                          <span>{record.data.monthlySavings === null || record.data.monthlySavings === undefined ? 'Savings not estimated' : `${formatMoney(record.data.monthlySavings)} estimated/month`}</span>
                        </>
                      )}
                    </div>
                    <div className="history-record-actions">
                      <button aria-expanded={selectedId === record.id} onClick={() => setSelectedId(selectedId === record.id ? null : record.id)} type="button">
                        {selectedId === record.id ? 'Hide details' : 'View details'}
                      </button>
                      <button aria-label={`Delete ${calculationTitle(record)}`} className="history-delete-button" onClick={() => deleteCalculation(record)} type="button"><Trash2 size={15} /> Delete</button>
                    </div>
                  </div>
                  {selectedId === record.id && <CalculationDetails record={record} />}
                </article>
              ))}
            </div>
          ) : (
            <div className="history-empty-state">
              <Zap size={21} />
              <h3>{accountRecordCount ? 'No calculations match these filters' : 'No saved calculations yet'}</h3>
              <p>{accountRecordCount ? 'Try another search or date range.' : 'Save an electricity result or solar estimate while signed in to start your history.'}</p>
            </div>
          )}

          {pageCount > 1 && (
            <nav className="history-pagination" aria-label="Calculation history pages">
              <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button"><ChevronLeft size={16} /> Previous</button>
              <span>Page {page} of {pageCount}</span>
              <button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} type="button">Next <ChevronRight size={16} /></button>
            </nav>
          )}
        </section>
      </section>
    </>
  )
}
