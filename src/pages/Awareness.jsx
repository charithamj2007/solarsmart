import { useState } from 'react'
import {
  Activity, ArrowRight, BadgeCheck, BatteryCharging, BookOpen, Check, CircleDollarSign,
  Grid2X2, Home, Leaf, Lightbulb, Sun, Wrench, Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import SectionHeading from '../components/SectionHeading'
import {
  awarenessTopics,
  farmerSolarTips,
  householdSolarTips,
  renewableEnergyNote,
  solarBenefits,
  solarFaqs,
  solarHowItWorks,
  solarPanelTypes,
  solarSystemTypes,
} from '../data/solarData'

const icons = {
  receipt: CircleDollarSign,
  roof: Sun,
  compare: BadgeCheck,
  sun: Sun,
  activity: Activity,
  home: Home,
  battery: BatteryCharging,
  grid: Grid2X2,
  hybrid: Zap,
  savings: CircleDollarSign,
  leaf: Leaf,
}

const learningCards = [
  {
    id: 'sunlight',
    title: 'Light, not heat, makes the electricity',
    summary: 'Photovoltaic cells respond to light and generate DC electricity.',
    detail: 'Strong heat is not the same as stronger sunlight. System output depends on light reaching the cells, while module temperature and other operating conditions also affect performance.',
    icon: Sun,
  },
  {
    id: 'inverter',
    title: 'The inverter makes power usable',
    summary: 'Household systems convert panel DC output into AC electricity.',
    detail: 'The inverter also monitors and controls the system. Its capabilities and protection settings depend on the model and system design.',
    icon: Activity,
  },
  {
    id: 'storage',
    title: 'A battery is a separate design choice',
    summary: 'Battery storage can make energy available after solar production hours.',
    detail: 'Battery capacity describes stored energy, while battery power describes how quickly it can supply a load. Both must match the backup plan.',
    icon: BatteryCharging,
  },
]

export default function Awareness() {
  const [activeLesson, setActiveLesson] = useState('')

  return (
    <>
      <PageIntro
        eyebrow="SOLAR AWARENESS"
        title={<>A sunny outlook starts<br className="desktop-break" /> with the right questions.</>}
        description="Understand how solar works, compare system choices and learn practical ways to use clean energy thoughtfully."
        action="Estimate my system"
        to="/calculator"
      />

      <section className="container section-block section-top awareness-explainer">
        <SectionHeading
          eyebrow="SOLAR ENERGY, SIMPLY"
          title="Turn daylight into electricity for everyday use."
          description="Solar photovoltaic (PV) cells convert light into direct-current electricity. An inverter changes it to AC electricity for typical home circuits; a battery or grid connection can help balance supply and demand."
        />
        <div className="solar-explainer-card">
          <div className="solar-explainer-illustration" aria-label="Illustration of sunlight reaching a rooftop solar panel and supplying a home" role="img">
            <div className="illustration-sun"><Sun size={32} /></div>
            <div className="illustration-rays" aria-hidden="true"><i /><i /><i /></div>
            <div className="illustration-home"><Home size={52} /><span>HOME</span></div>
            <div className="illustration-roof-panels" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
            <div className="illustration-energy-path"><span /><Zap size={17} /><span /></div>
            <div className="illustration-inverter"><Activity size={17} /><span>INVERTER</span></div>
          </div>
          <div className="solar-explainer-copy">
            <span className="eyebrow">THE SHORT VERSION</span>
            <h3>Sunlight → solar cells → inverter → useful power</h3>
            <p>Solar generation changes through the day and across seasons. Your system design, electricity use, shade and local grid rules determine how much power is used, stored or exported.</p>
            <Link className="text-link" to="/locations">Explore location assumptions <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="section-soft section-block solar-how-section">
        <div className="container">
          <SectionHeading
            eyebrow="HOW A ROOFTOP SYSTEM WORKS"
            title="Four steps from sunlight to home energy."
            description="A simple overview of the main parts. Final equipment and protection requirements depend on the installation and local rules."
          />
          <div className="solar-how-grid">
            {solarHowItWorks.map((item, index) => {
              const Icon = icons[item.iconName] || Sun
              return (
                <article className="solar-how-card" key={item.step}>
                  <div className="solar-how-card-top"><span className="solar-how-icon"><Icon size={20} /></span><span>{item.step}</span></div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {index < solarHowItWorks.length - 1 && <ArrowRight aria-hidden="true" className="solar-how-connector" size={17} />}
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="container section-block" id="solar-panel-types">
        <SectionHeading
          eyebrow="SOLAR PANEL TYPES"
          title="Understand the options—not just the labels."
          description="Panel technology is one part of a complete system. Ask for the exact module datasheet, warranty and a design that fits your roof."
        />
        <div className="panel-type-grid">
          {solarPanelTypes.map((panel) => (
            <article className="panel-type-card" key={panel.slug}>
              <span className="panel-type-icon"><Sun size={18} /></span>
              <h3>{panel.title}</h3>
              <p>{panel.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-soft section-block">
        <div className="container">
          <SectionHeading
            eyebrow="WHY CONSIDER SOLAR"
            title="Potential benefits, with the right expectations."
            description="The value of solar depends on your site, energy use, equipment and utility arrangement. These are possible advantages—not guaranteed outcomes."
          />
          <div className="content-grid content-grid-three solar-benefit-grid">
            {solarBenefits.map((benefit) => {
              const Icon = icons[benefit.iconName] || Leaf
              return (
                <article className="content-card solar-benefit-card" key={benefit.title}>
                  <span className="content-card-icon"><Icon size={20} /></span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="container section-block">
        <SectionHeading
          eyebrow="CHOOSE A SYSTEM TYPE"
          title="Grid connection and storage change how solar works."
          description="Consider your power reliability, backup needs, budget and local utility requirements before choosing a system."
        />
        <div className="content-grid content-grid-three solar-system-grid">
          {solarSystemTypes.map((system) => {
            const Icon = icons[system.iconName] || Zap
            return (
              <article className="solar-system-card" key={system.title}>
                <span className="content-card-icon"><Icon size={20} /></span>
                <span className="card-eyebrow">SOLAR SYSTEM</span>
                <h3>{system.title}</h3>
                <p>{system.description}</p>
                <div><BadgeCheck size={15} /><span>{system.bestFor}</span></div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section-soft section-block">
        <div className="container">
          <SectionHeading
            eyebrow="PRACTICAL ENERGY-SAVING TIPS"
            title="Make your energy use work with the sun."
            description="Small changes can help you use available electricity more thoughtfully. Never perform roof or electrical work without qualified help."
          />
          <div className="solar-tips-grid">
            <article className="solar-tips-card">
              <span className="solar-tips-icon"><Home size={19} /></span>
              <h3>For households</h3>
              <ul>{householdSolarTips.map((tip) => <li key={tip}><CheckIcon />{tip}</li>)}</ul>
            </article>
            <article className="solar-tips-card">
              <span className="solar-tips-icon"><Sun size={19} /></span>
              <h3>For farmers</h3>
              <ul>{farmerSolarTips.map((tip) => <li key={tip}><CheckIcon />{tip}</li>)}</ul>
            </article>
          </div>
        </div>
      </section>

      <section className="container section-block solar-learning-section">
        <SectionHeading
          eyebrow="INTERACTIVE SOLAR LEARNING"
          title="Tap a card to explore a solar idea."
          description="Short lessons explain the parts behind your solar estimate."
        />
        <div className="solar-learning-grid">
          {learningCards.map((lesson) => {
            const Icon = lesson.icon
            const isOpen = activeLesson === lesson.id
            return (
              <article className={`solar-learning-card${isOpen ? ' is-open' : ''}`} key={lesson.id}>
                <span className="solar-learning-icon"><Icon size={20} /></span>
                <h3>{lesson.title}</h3>
                <p>{lesson.summary}</p>
                <button
                  aria-controls={`lesson-${lesson.id}`}
                  aria-expanded={isOpen}
                  className="text-link"
                  onClick={() => setActiveLesson(isOpen ? '' : lesson.id)}
                  type="button"
                >
                  {isOpen ? 'Close lesson' : 'Learn more'} <ArrowRight size={15} />
                </button>
                {isOpen && <p className="solar-learning-detail" id={`lesson-${lesson.id}`}>{lesson.detail}</p>}
              </article>
            )
          })}
        </div>
        <div className="solar-facts-strip">
          <Lightbulb size={19} />
          <p><strong>A quick solar fact:</strong> sunlight takes about 8 minutes and 20 seconds to travel from the Sun to Earth.</p>
        </div>
      </section>

      <section className="section-soft section-block">
        <div className="container awareness-practical">
          <div>
            <SectionHeading
              eyebrow="A PRACTICAL STARTING POINT"
              title="Three things worth knowing before you go solar."
              description="Solar can be a meaningful investment. A little preparation makes it easier to find a system that suits your home."
            />
            <div className="awareness-list">
              {awarenessTopics.map((topic) => {
                const Icon = icons[topic.iconName] || Sun
                return (
                  <article className="awareness-row" key={topic.number}>
                    <span className="awareness-number">{topic.number}</span>
                    <span className="awareness-icon"><Icon size={21} /></span>
                    <div><h3>{topic.title}</h3><p>{topic.description}</p></div>
                  </article>
                )
              })}
            </div>
          </div>
          <aside className="solar-environment-card">
            <span className="solar-environment-icon"><Leaf size={22} /></span>
            <span className="eyebrow">RENEWABLE ENERGY & OUR ENVIRONMENT</span>
            <h2>Cleaner energy works best alongside thoughtful choices.</h2>
            <p>{renewableEnergyNote}</p>
            <Link className="text-link" to="/calculator">Estimate your energy needs <ArrowRight size={15} /></Link>
          </aside>
        </div>
      </section>

      <section className="container section-block">
        <SectionHeading
          eyebrow="YOUR SOLAR CHECKLIST"
          title="Questions that lead to better conversations."
          description="Bring these along when talking with an installer or reviewing a proposal."
        />
        <div className="checklist-grid">
          <div><BookOpen size={19} /><p>What equipment models and warranties are included?</p></div>
          <div><Sun size={19} /><p>How does shade and roof orientation affect my output?</p></div>
          <div><Wrench size={19} /><p>Who handles approvals, maintenance and support?</p></div>
          <div><CircleDollarSign size={19} /><p>What costs, fees or exclusions are not in the quote?</p></div>
        </div>
      </section>

      <section className="section-soft section-block" id="solar-faq">
        <div className="container">
          <SectionHeading
            eyebrow="SOLAR FAQ"
            title="Common questions, clear starting points."
            description="These answers are general guidance. Confirm project details with your installer and the relevant official sources."
          />
          <div className="solar-faq-list">
            {solarFaqs.map((faq) => (
              <details className="solar-faq-item" key={faq.question}>
                <summary>{faq.question}<span>+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="content-card awareness-cta">
          <span className="content-card-icon"><ArrowRight size={20} /></span>
          <span className="card-eyebrow">READY WHEN YOU ARE</span>
          <h3>Build your own first estimate.</h3>
          <p>Use your actual consumption, tariff and location assumptions to understand a planning estimate.</p>
          <Link className="text-link" to="/calculator">Open the solar calculator <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  )
}

function CheckIcon() {
  return <Check aria-hidden="true" className="solar-tip-check" size={14} />
}
