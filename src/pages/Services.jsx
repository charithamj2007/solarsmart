import { useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, BatteryCharging, Building2, CheckCircle2, Home,
  Search, ShieldCheck, Sun, Tractor, Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import SectionHeading from '../components/SectionHeading'
import { locationData } from '../data/locationData'
import { serviceTypes } from '../data/solarData'
import { useSolarLocation } from '../context/SolarLocationContext'
import useLocalStorage from '../hooks/useLocalStorage'

const audiences = [
  {
    title: 'Residential rooftop',
    icon: Home,
    description: 'Plan a home system around monthly energy use, roof shape, shade and when appliances run.',
    considerations: ['Household load profile', 'Roof and shade survey', 'Grid connection and export rules'],
  },
  {
    title: 'Commercial solar',
    icon: Building2,
    description: 'Compare rooftop or site systems against business operating hours, tariff structure and future demand.',
    considerations: ['Interval or time-of-use load data', 'Demand charges and approvals', 'Operations and maintenance scope'],
  },
  {
    title: 'Agricultural solar',
    icon: Tractor,
    description: 'Consider solar pumps and agricultural applications with water needs, seasonal use and local scheme conditions in mind.',
    considerations: ['Pump duty and water requirement', 'Seasonal demand and service support', 'Current state programme rules'],
  },
]

const equipmentOptions = [
  {
    title: 'Solar modules',
    icon: Sun,
    description: 'Compare monocrystalline, polycrystalline or thin-film modules by datasheet, warranty, roof fit and tested ratings. No particular brand is endorsed here.',
  },
  {
    title: 'Inverters',
    icon: BatteryCharging,
    description: 'String, microinverter and hybrid-capable designs serve different system layouts. Confirm grid protection, monitoring, compatibility and service terms with a qualified installer.',
  },
  {
    title: 'Maintenance & support',
    icon: Wrench,
    description: 'Ask about safe cleaning guidance, monitoring alerts, inspection intervals, workmanship coverage and how repair requests are handled.',
  },
]

const comparisonRows = [
  ['Typical use', 'Homes and sites with a utility connection', 'Sites designed to operate independently of the grid', 'Grid connection with battery storage'],
  ['Battery', 'Not usually required for basic grid-tied operation', 'Required for energy outside generation hours', 'Included when backup/storage is designed'],
  ['Key checks', 'DISCOM approval, net-metering/export rules', 'Essential loads, autonomy, battery replacement', 'Backup circuits, controls and utility permissions'],
  ['Bill savings', 'Depends on self-use, tariff and export settlement', 'Not calculated as ordinary grid-bill savings', 'Depends on system operation and tariff'],
]

const serviceIcons = [Sun, Wrench, ShieldCheck]

function formatRupees(value) {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(value))}`
}

export default function Services() {
  const { selectedLocation, selectLocation } = useSolarLocation()
  const [query, setQuery] = useState('')
  const [estimate] = useLocalStorage('solarsmart-saved-estimate', null)
  const [draft, setDraft] = useState('')
  const filteredServices = useMemo(() => serviceTypes.filter((service) => (
    `${service.title} ${service.description} ${service.tags.join(' ')}`.toLocaleLowerCase('en-IN').includes(query.trim().toLocaleLowerCase('en-IN'))
  )), [query])
  const installationCost = Number(estimate?.installationCost ?? estimate?.systemCost)
  const systemSize = Number(estimate?.systemSizeKw ?? estimate?.systemSize)
  const hasSavedCost = Number.isFinite(installationCost) && installationCost >= 0

  function prepareEnquiry(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const body = [
      `Name: ${formData.get('name')}`,
      `Reply-to email: ${formData.get('email')}`,
      `Location: ${selectedLocation.city}, ${selectedLocation.state}`,
      `Solution: ${formData.get('solution')}`,
      '',
      String(formData.get('details')),
    ].join('\n')
    setDraft(`mailto:?subject=${encodeURIComponent(`SolarSmart service enquiry: ${formData.get('solution')}`)}&body=${encodeURIComponent(body)}`)
  }

  return (
    <>
      <PageIntro
        eyebrow="SOLAR SERVICES & SOLUTIONS"
        title={<>Find a solution<br className="desktop-break" /> that fits your energy.</>}
        description="Explore residential, commercial and agricultural solar considerations. SolarSmart does not list unverified installers or represent estimates as vendor quotes."
        action="Calculate my system"
        to="/calculator"
      />
      <section className="container services-content section-block section-top">
        <SectionHeading eyebrow="SOLUTIONS BY NEED" title="Start with the way you use power." description="These are planning considerations, not vendor recommendations. A qualified site survey is needed before installation." />
        <div className="service-audience-grid">
          {audiences.map((audience) => {
            const Icon = audience.icon
            return (
              <article className="service-audience-card" key={audience.title}>
                <span className="service-icon"><Icon size={20} /></span>
                <h3>{audience.title}</h3>
                <p>{audience.description}</p>
                <ul>{audience.considerations.map((item) => <li key={item}>{item}</li>)}</ul>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section-soft section-block">
        <div className="container">
          <SectionHeading eyebrow="EQUIPMENT & SUPPORT" title="Compare specifications, not marketing claims." description="Confirm module ratings, inverter compatibility, warranties and maintenance terms in the written proposal." />
          <div className="service-equipment-grid">
            {equipmentOptions.map((option) => {
              const Icon = option.icon
              return <article className="service-equipment-card" key={option.title}><span className="service-icon"><Icon size={20} /></span><h3>{option.title}</h3><p>{option.description}</p></article>
            })}
          </div>
        </div>
      </section>

      <section className="container section-block service-cost-section">
        <div className="service-cost-card">
          <div><span className="eyebrow">YOUR CALCULATOR ESTIMATE</span><h2>Cost planning from your saved inputs.</h2><p>We use the estimate saved from the SolarSmart calculator; this is not a confirmed installer price.</p></div>
          {hasSavedCost ? (
            <div className="service-cost-value"><strong>{formatRupees(installationCost)}</strong><span>illustrative for a {Number.isFinite(systemSize) ? systemSize.toFixed(1) : '—'} kW system</span><small>Based on your saved installation cost assumption, not a quotation.</small></div>
          ) : (
            <div className="service-cost-value"><strong>No estimate saved</strong><span>Enter your energy and roof details first.</span><Link className="text-link" to="/calculator">Open the calculator <ArrowRight size={15} /></Link></div>
          )}
        </div>
        <p className="data-note">Equipment, roof works, site access, approvals, taxes and local labor may change the actual cost. Request a site survey and itemized quote.</p>
      </section>

      <section className="section-soft section-block">
        <div className="container">
          <SectionHeading eyebrow="COMPARE SYSTEM APPROACHES" title="The right system depends on your connection and backup needs." description="Use this as a conversation starter; the installer must design protections and approvals for your location." />
          <div className="service-comparison-wrap">
            <table className="service-comparison-table">
              <thead><tr><th>Consideration</th><th>On-grid</th><th>Off-grid</th><th>Hybrid</th></tr></thead>
              <tbody>{comparisonRows.map(([label, onGrid, offGrid, hybrid]) => <tr key={label}><th scope="row">{label}</th><td>{onGrid}</td><td>{offGrid}</td><td>{hybrid}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="container section-block service-discovery-section">
        <div className="service-discovery-card">
          <span className="service-icon"><Search size={20} /></span>
          <div>
            <span className="eyebrow">LOCATION-BASED SERVICE DISCOVERY</span>
            <h2>Explore verified options near {selectedLocation.city}.</h2>
            <p>No verified provider directory or live availability API is connected to this site, so we do not show provider names, ratings, prices or phone numbers. Use the official national vendor portal or your DISCOM and confirm credentials independently.</p>
            <div className="service-location-controls">
              <label htmlFor="service-city">Planning location
                <select id="service-city" onChange={(event) => {
                  const location = locationData.find((item) => item.id === event.target.value)
                  if (location) selectLocation(location)
                }} value={locationData.some((item) => item.id === selectedLocation.id) ? selectedLocation.id : ''}>
                  {!locationData.some((item) => item.id === selectedLocation.id) && <option value="">Custom: {selectedLocation.city}</option>}
                  {locationData.map((item) => <option key={item.id} value={item.id}>{item.city}, {item.state}</option>)}
                </select>
              </label>
              <Link className="text-link" to="/locations">Explore location assumptions <ArrowUpRight size={15} /></Link>
            </div>
            <a className="button button-outline" href="https://pmsuryaghar.gov.in/" rel="noreferrer" target="_blank">Check official registered-vendor listings <ArrowUpRight size={15} /></a>
          </div>
        </div>
        <div className="service-search"><Search size={18} /><input aria-label="Filter solar services" onChange={(event) => setQuery(event.target.value)} placeholder="Search services, e.g. maintenance" value={query} /></div>
        <div className="service-grid">
          {filteredServices.map((service, index) => {
            const Icon = serviceIcons[index % serviceIcons.length]
            return (
              <article className="service-card" key={service.title}>
                <span className="service-icon"><Icon size={20} /></span>
                <span className="card-eyebrow">SERVICE CHECKLIST</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="tag-row">{service.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <Link to="/contact">Prepare an enquiry <ArrowUpRight size={15} /></Link>
              </article>
            )
          })}
          {!filteredServices.length && <div className="empty-state"><Search size={22} /><h2>No services match that search</h2><p>Try a different keyword.</p></div>}
        </div>
      </section>

      <section className="section-soft section-block service-enquiry-section">
        <div className="container">
          <div className="service-enquiry-heading"><div><span className="eyebrow">SERVICE ENQUIRY</span><h2>Prepare a note for your chosen provider.</h2><p>This static website has no enquiry server. The form creates an email draft only; it does not transmit or store your details.</p></div></div>
          {draft ? (
            <div className="service-enquiry-success" role="status">
              <CheckCircle2 size={26} /><div><strong>Draft prepared; not sent.</strong><p>Review the recipient and contents in your email app before you send.</p></div>
              <a className="button" href={draft}>Open email draft <ArrowUpRight size={15} /></a>
              <button className="reset-button" onClick={() => setDraft('')} type="button">Edit details</button>
            </div>
          ) : (
            <form className="service-enquiry-form" onSubmit={prepareEnquiry}>
              <div className="form-two-col">
                <label className="field-label" htmlFor="service-name">Your name<input autoComplete="name" id="service-name" maxLength="100" name="name" required /></label>
                <label className="field-label" htmlFor="service-email">Email address<input autoComplete="email" id="service-email" maxLength="254" name="email" required type="email" /></label>
              </div>
              <div className="form-two-col">
                <label className="field-label" htmlFor="service-solution">Solution type<select id="service-solution" name="solution"><option>Residential rooftop solar</option><option>Commercial solar</option><option>Agricultural solar pump</option><option>Maintenance and support</option></select></label>
                <label className="field-label" htmlFor="service-location">Location<input id="service-location" maxLength="100" name="location" value={`${selectedLocation.city}, ${selectedLocation.state}`} readOnly /></label>
              </div>
              <label className="field-label" htmlFor="service-details">What would you like to ask?<textarea id="service-details" maxLength="2000" name="details" required rows="4" /></label>
              <button className="button" type="submit">Prepare enquiry email <ArrowRight size={15} /></button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
