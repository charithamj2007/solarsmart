import { useMemo, useState } from 'react'
import {
  ArrowUpRight, CheckCircle2, ExternalLink, FileText, Search, ShieldCheck, Sun, Tractor,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import SectionHeading from '../components/SectionHeading'

const schemes = [
  {
    id: 'surya-ghar',
    category: 'Residential',
    title: 'PM Surya Ghar: Muft Bijli Yojana',
    summary: 'National support programme for eligible residential rooftop solar consumers connected to the electricity distribution network.',
    subsidy: 'Central financial assistance is capacity- and location-dependent and subject to current programme conditions. Check the live portal for the applicable rate, cap and payment status before purchasing.',
    eligibility: [
      'Applicant is a residential electricity consumer with an eligible grid-connected connection.',
      'The rooftop system must meet current technical and vendor-registration requirements.',
      'The consumer account, application and bank details must match the portal instructions.',
      'The final eligibility and amount are confirmed through the national portal and relevant DISCOM.',
    ],
    href: 'https://pmsuryaghar.gov.in/',
    authority: 'Ministry of New and Renewable Energy (MNRE) / national portal',
  },
  {
    id: 'pm-kusum',
    category: 'Agriculture',
    title: 'PM-KUSUM',
    summary: 'Farmer-focused programme covering decentralized renewable generation and solarization of agricultural pumps or feeders through different components.',
    subsidy: 'Support, applicant contribution, capacity and application windows vary by component, state and implementing agency. Do not buy equipment before checking the current state notice and receiving required approval.',
    eligibility: [
      'Eligible applicants depend on the component and can include farmers, farmer groups or other entities named in the current state guidelines.',
      'Pump type, land, grid access, water source and project size requirements vary by component.',
      'Applications are processed through the relevant state implementing agency or published tender process.',
      'Confirm the currently open component and applicant criteria with the official portal and state agency.',
    ],
    href: 'https://pmkusum.mnre.gov.in/',
    authority: 'MNRE / state implementing agencies',
  },
  {
    id: 'mnre',
    category: 'Guidance',
    title: 'MNRE programme and policy updates',
    summary: 'Use the Ministry of New and Renewable Energy as the official starting point for guidelines, circulars and programme announcements.',
    subsidy: 'Not a separate household subsidy application. Refer to the relevant programme notification for current assistance terms.',
    eligibility: [
      'Eligibility is defined in each programme guideline, notification or state implementation notice.',
      'Check the date and issuing authority on the document before relying on an announcement.',
    ],
    href: 'https://mnre.gov.in/',
    authority: 'Government of India, Ministry of New and Renewable Energy',
  },
]

const categories = ['All', 'Residential', 'Agriculture', 'Guidance']

const applicationSteps = [
  'Identify the scheme and component that match your consumer type, location and project.',
  'Read the live eligibility rules and application window on the national or state authority portal.',
  'Prepare the required consumer, identity, bank and project information listed for that application.',
  'Submit through the official portal or state implementing agency; retain the application reference.',
  'Use only the approved vendor/process where required, then complete inspection and commissioning steps.',
  'Track the application and any subsidy release through the official account; do not rely on third-party promises.',
]

const documentChecklist = [
  'Electricity consumer/account number and recent bill (residential rooftop applications)',
  'Applicant identity and address information requested in the official portal',
  'Bank account details and proof in the applicant’s name, where requested for assistance',
  'System, vendor, land, pump or project documents required by the selected scheme/component',
  'Application acknowledgement, approval and commissioning/inspection records',
]

function OfficialLink({ href, children }) {
  return <a className="text-link" href={href} rel="noreferrer" target="_blank">{children} <ExternalLink size={14} /></a>
}

export default function GovernmentSchemes() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const results = useMemo(() => schemes.filter((scheme) => {
    const matchesCategory = category === 'All' || scheme.category === category
    const haystack = `${scheme.title} ${scheme.category} ${scheme.summary} ${scheme.eligibility.join(' ')}`.toLocaleLowerCase('en-IN')
    return matchesCategory && haystack.includes(query.trim().toLocaleLowerCase('en-IN'))
  }), [category, query])

  return (
    <>
      <PageIntro
        eyebrow="GOVERNMENT SOLAR SCHEMES"
        title={<>Explore support.<br className="desktop-break" /> Confirm at the source.</>}
        description="A practical guide to national solar programmes. Scheme conditions and application windows can change; official portals remain the source of truth."
      />
      <section className="container schemes-content section-block section-top">
        <div className="official-note">
          <span><ShieldCheck size={20} /></span>
          <p><strong>Current-information notice.</strong> This page does not consume a live government data feed, so it avoids quoting a fixed subsidy amount or claiming that applications are open. Check the scheme portal and your DISCOM/state agency before acting.</p>
        </div>

        <SectionHeading eyebrow="FIND A PROGRAMME" title="Search schemes by applicant or topic." description="Filter the programme summaries, then follow the official link for current terms." />
        <div className="scheme-search-controls">
          <label className="scheme-search" htmlFor="scheme-search"><Search size={17} /><span className="sr-only">Search schemes</span><input id="scheme-search" onChange={(event) => setQuery(event.target.value)} placeholder="Search residential, farmer, subsidy..." value={query} /></label>
          <div aria-label="Filter schemes by category" className="scheme-filters" role="group">
            {categories.map((item) => <button aria-pressed={category === item} className={category === item ? 'is-selected' : ''} key={item} onClick={() => setCategory(item)} type="button">{item}</button>)}
          </div>
        </div>
        <div className="scheme-grid">
          {results.map((scheme, index) => (
            <article className="scheme-card scheme-detail-card" key={scheme.id}>
              <div className="scheme-card-top"><span className="scheme-number">0{index + 1}</span><span className="scheme-category">{scheme.category}</span></div>
              <h3>{scheme.title}</h3>
              <p>{scheme.summary}</p>
              <div className="scheme-support"><strong>Support overview</strong><p>{scheme.subsidy}</p></div>
              <div className="scheme-authority"><ShieldCheck size={14} /><span>{scheme.authority}</span></div>
              <OfficialLink href={scheme.href}>Open official source</OfficialLink>
            </article>
          ))}
          {!results.length && <div className="empty-state"><Search size={22} /><h2>No matching scheme</h2><p>Try a shorter search or choose another category.</p></div>}
        </div>

        <section className="scheme-comparison" aria-labelledby="scheme-comparison-title">
          <SectionHeading eyebrow="COMPARE PROGRAMMES" title="Start with the applicant and project type." />
          <div className="scheme-table-wrap">
            <table>
              <thead><tr><th>Programme</th><th>Typical focus</th><th>Where terms are confirmed</th><th>Official source</th></tr></thead>
              <tbody>
                <tr><th scope="row">PM Surya Ghar</th><td>Residential grid-connected rooftop solar</td><td>Current portal, DISCOM and scheme guidelines</td><td><a href="https://pmsuryaghar.gov.in/" rel="noreferrer" target="_blank">National portal <ExternalLink size={12} /></a></td></tr>
                <tr><th scope="row">PM-KUSUM</th><td>Farmer and agricultural solar components</td><td>Current component and state implementing agency notice</td><td><a href="https://pmkusum.mnre.gov.in/" rel="noreferrer" target="_blank">PM-KUSUM portal <ExternalLink size={12} /></a></td></tr>
                <tr><th scope="row">MNRE guidance</th><td>Programme guidelines and national updates</td><td>Latest official guideline or circular</td><td><a href="https://mnre.gov.in/" rel="noreferrer" target="_blank">MNRE <ExternalLink size={12} /></a></td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <div className="scheme-process-grid">
          <section className="scheme-process-card">
            <div className="scheme-process-heading"><span className="scheme-process-icon"><CheckCircle2 size={18} /></span><div><span className="eyebrow">APPLICATION PROCESS</span><h2>Six checks before you apply.</h2></div></div>
            <ol>{applicationSteps.map((step) => <li key={step}>{step}</li>)}</ol>
          </section>
          <section className="scheme-process-card">
            <div className="scheme-process-heading"><span className="scheme-process-icon"><FileText size={18} /></span><div><span className="eyebrow">PREPARE YOUR FILES</span><h2>Common document checklist.</h2></div></div>
            <ul>{documentChecklist.map((item) => <li key={item}>{item}</li>)}</ul>
            <p className="data-note">This is a preparation checklist, not a definitive requirement list. Follow the specific application page and state instructions.</p>
          </section>
        </div>

        <section className="scheme-updates" aria-labelledby="scheme-updates-title">
          <span><Sun size={18} /></span>
          <div><span className="eyebrow">UPDATES & APPLICATION WINDOWS</span><h2 id="scheme-updates-title">Check live notices before making a purchase.</h2><p>SolarSmart has no live feed from MNRE, DISCOMs or state agencies. For current CFA amounts, open calls, approved vendors and document rules, verify the official portals directly.</p></div>
          <div className="scheme-update-links"><OfficialLink href="https://pmsuryaghar.gov.in/">PM Surya Ghar</OfficialLink><OfficialLink href="https://pmkusum.mnre.gov.in/">PM-KUSUM</OfficialLink></div>
        </section>
      </section>
      <section className="schemes-bottom"><div className="container"><div><span className="eyebrow eyebrow-light">PLAN WITH YOUR OWN INPUTS</span><h2>Estimate your rooftop system first.</h2><p>Compare a personal energy estimate with the current official programme rules.</p></div><Link className="button button-white" to="/calculator">Estimate your solar potential <ArrowUpRight size={16} /></Link></div></section>
    </>
  )
}
