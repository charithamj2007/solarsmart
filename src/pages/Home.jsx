import { useEffect } from 'react'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, CircleDollarSign,
  Compass, Home as HomeIcon, Landmark, Leaf, Search, ShieldCheck, Sun, Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import AnimatedStats from '../components/AnimatedStats'
import ContentCard from '../components/ContentCard'
import SectionHeading from '../components/SectionHeading'
import SolarIllustration from '../components/SolarIllustration'
import '../styles/home-animated.css'

const benefits = [
  {
    icon: CircleDollarSign,
    title: 'Make your energy bill work harder',
    description: 'Explore how generating your own electricity could reduce the amount you buy from the grid.',
  },
  {
    icon: Leaf,
    title: 'Choose a lighter footprint',
    description: 'Solar power can help your home rely more on clean, renewable energy from the sun.',
  },
  {
    icon: ShieldCheck,
    title: 'Feel confident in your next step',
    description: 'Learn the essentials, compare your options and know which questions to ask.',
  },
]

const steps = [
  { number: '01', icon: Zap, title: 'Start with your bill', description: 'Share a few details to get a first look at system size, savings and generation.' },
  { number: '02', icon: Search, title: 'Explore what fits', description: 'Discover local solar potential, solutions and official programme resources.' },
  { number: '03', icon: Compass, title: 'Make your next move', description: 'Use your estimate to ask better questions and plan a professional site visit.' },
]

const solutions = [
  {
    icon: HomeIcon,
    eyebrow: 'FOR YOUR HOME',
    title: 'Rooftop solar',
    description: 'See how a home solar system could fit your electricity needs, roof space and local conditions.',
    to: '/calculator',
  },
  {
    icon: Sun,
    eyebrow: 'FOR YOUR LOCATION',
    title: 'Solar potential',
    description: 'Explore sunshine snapshots across Indian cities and get location-aware starting points.',
    to: '/locations',
  },
  {
    icon: BadgeCheck,
    eyebrow: 'FOR YOUR NEXT STEP',
    title: 'Installer guidance',
    description: 'Compare the details that matter when evaluating solar proposals and service providers.',
    to: '/services',
  },
]

export default function Home() {
  useEffect(() => {
    const revealItems = document.querySelectorAll('[data-home-reveal]')
    if (!revealItems.length) return undefined

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || !('IntersectionObserver' in window)
    ) {
      revealItems.forEach((item) => item.classList.add('home-revealed'))
      return undefined
    }

    revealItems.forEach((item) => item.classList.add('home-reveal-pending'))
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('home-revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' })

    revealItems.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <section className="home-hero">
        <div aria-hidden="true" className="home-energy-particles">
          {Array.from({ length: 10 }, (_, index) => <span key={index} />)}
        </div>
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> A SMARTER WAY TO GO SOLAR</span>
            <h1>Power Your Future.<br /><span>Think Smart. Save Energy.</span></h1>
            <p className="hero-description">
              Discover what rooftop solar could mean for your home. Estimate your savings, explore clean energy solutions and take your next step with confidence.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/calculator">Calculate My Solar Needs <ArrowUpRight size={17} /></Link>
              <Link className="button button-quiet" to="/services">Explore Solar Solutions <ArrowRight size={16} /></Link>
              <Link className="button button-quiet" to="/electricity-calculator"><Zap size={16} /> Electricity Calculator</Link>
            </div>
            <div className="hero-trust"><span className="hero-trust-mark"><ShieldCheck size={16} /></span><p><strong>Independent tools. Clear guidance.</strong><br />Start with insight, choose at your pace.</p></div>
          </div>
          <div className="hero-art-wrap">
            <div className="hero-art-glow" />
            <SolarIllustration />
            <div className="hero-art-note"><span className="hero-art-note-icon"><Sun size={18} /></span><span><small>YOUR ROOFTOP</small><strong>A brighter possibility</strong></span></div>
            <span className="hero-art-spark hero-art-spark-one">✳</span>
            <span className="hero-art-spark hero-art-spark-two">✳</span>
          </div>
        </div>
        <div className="hero-scroll"><span /> A brighter way to begin</div>
      </section>

      <AnimatedStats />

      <section className="section-block container benefits-section" data-home-reveal id="solar-benefits">
        <SectionHeading
          eyebrow="WHY SOLARSMART"
          title="Good energy. Better-informed decisions."
          description="Solar is more than panels on a roof. It is a choice about how your home uses energy—and we're here to make the options easier to understand."
        />
        <div className="benefit-grid">
          {benefits.map(({ icon: Icon, title, description }, index) => (
            <article className="benefit-card" key={title}>
              <div className="benefit-card-top"><span className="benefit-icon"><Icon size={20} /></span><span className="benefit-index">0{index + 1}</span></div>
              <h3>{title}</h3><p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" data-home-reveal>
        <div className="container">
          <div className="how-heading">
            <SectionHeading eyebrow="HOW SOLARSMART WORKS" title="From curious to confident." description="Your solar journey can start right here. Take it one useful step at a time." />
            <Link className="text-link" to="/awareness">Learn the solar basics <ArrowUpRight size={15} /></Link>
          </div>
          <div className="steps-grid">
            {steps.map(({ number, icon: Icon, title, description }, index) => (
              <article className="step-card" key={number}>
                <div className="step-top"><span className="step-icon"><Icon size={19} /></span><span>{number}</span></div>
                <h3>{title}</h3><p>{description}</p>
                {index < steps.length - 1 && <span className="step-connector"><ArrowRight size={15} /></span>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block container solutions-section" data-home-reveal id="solar-solutions">
        <div className="solutions-heading"><SectionHeading eyebrow="EXPLORE SOLAR SOLUTIONS" title="The right place to start is yours." description="A practical estimate, a local sunshine snapshot or a guide to choosing a professional—find the help that fits." /><Link className="text-link" to="/search">Search all resources <ArrowUpRight size={15} /></Link></div>
        <div className="content-grid content-grid-three">
          {solutions.map((solution) => <ContentCard key={solution.title} {...solution} linkLabel="Explore solution" />)}
        </div>
      </section>

      <section className="scheme-feature" data-home-reveal>
        <div className="container scheme-feature-inner">
          <div className="scheme-feature-copy">
            <span className="eyebrow eyebrow-light"><Landmark size={14} /> GOVERNMENT SOLAR SCHEMES</span>
            <h2>Explore support.<br /><span>Verify with the source.</span></h2>
            <p>Discover official portals for residential rooftop solar programmes and national renewable-energy guidance. Eligibility and application details can vary—always check the latest information directly.</p>
            <Link className="button button-white" to="/schemes">Explore government schemes <ArrowUpRight size={16} /></Link>
          </div>
          <div className="scheme-feature-card">
            <span className="scheme-feature-symbol"><Sun size={22} /></span>
            <span className="card-eyebrow">OFFICIAL STARTING POINT</span>
            <h3>PM Surya Ghar:<br />Muft Bijli Yojana</h3>
            <p>Visit the official national portal to review current programme guidance, eligibility and application information.</p>
            <a href="https://pmsuryaghar.gov.in/" rel="noreferrer" target="_blank">Visit official portal <ArrowUpRight size={15} /></a>
            <div className="scheme-card-decoration"><span /><span /><span /></div>
          </div>
          <div className="scheme-feature-orb" />
        </div>
      </section>

      <section className="awareness-feature section-block container" data-home-reveal>
        <div className="awareness-visual">
          <div className="awareness-sun"><Sun size={32} /></div>
          <div className="awareness-horizon" />
          <div className="awareness-leaf"><Leaf size={31} /></div>
          <div className="awareness-quote"><BookOpen size={16} /><span>Know a little more.<br /><strong>Choose with confidence.</strong></span></div>
        </div>
        <div className="awareness-copy">
          <span className="eyebrow">SOLAR AWARENESS</span>
          <h2>Bright ideas start with the right questions.</h2>
          <p>Understand how rooftop solar works, what shapes your savings and what to look for in an installer—before you make a commitment.</p>
          <ul><li><span>✓</span> A simple guide to solar basics</li><li><span>✓</span> Practical questions for your installer</li><li><span>✓</span> Clear context for your estimate</li></ul>
          <Link className="text-link" to="/awareness">Explore the awareness guide <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="home-banner" data-home-reveal>
        <div className="container home-banner-inner">
          <div><span className="eyebrow eyebrow-light">SUNSHINE IS A GREAT PLACE TO START</span><h2>Ready to see what your roof could do?</h2><p>A few details can help you picture your solar potential.</p></div>
          <Link className="button button-white" to="/calculator">Calculate My Solar Needs <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </>
  )
}
