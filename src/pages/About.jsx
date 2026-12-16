import { ArrowUpRight, Compass, Heart, Lightbulb, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import SectionHeading from '../components/SectionHeading'

const values = [
  { icon: Lightbulb, title: 'Make it understandable', description: 'Solar information should feel clear and practical—not like a maze of jargon.' },
  { icon: ShieldCheck, title: 'Put people first', description: 'We keep estimates transparent and encourage verification before you invest.' },
  { icon: Compass, title: 'Help you choose', description: 'Independent tools help you ask better questions and make a decision that fits.' },
]

export default function About() {
  return (
    <>
      <PageIntro eyebrow="ABOUT SOLARSMART" title={<>We believe every<br className="desktop-break" /> bright idea deserves clarity.</>} description="SolarSmart is an independent starting point for people curious about powering their homes with the sun." action="Explore the calculator" />
      <section className="container about-story section-block section-top">
        <div className="about-photo"><img alt="Sun shining over a rooftop solar installation" src="https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1200&q=85" /><span><Heart size={16} /> Better choices, brighter futures</span></div>
        <div className="about-copy"><span className="eyebrow">WHY WE'RE HERE</span><h2>Rooftop solar can feel complex. Getting started shouldn't.</h2><p>There are bills to understand, equipment to compare and local programmes to explore. We bring the early steps together in one friendly place.</p><p>Our tools are designed to offer a helpful first picture—not a promise or a substitute for a professional site assessment. We want you to feel informed enough to decide what comes next.</p><Link className="text-link" to="/awareness">Learn the solar basics <ArrowUpRight size={15} /></Link></div>
      </section>
      <section className="section-soft section-block"><div className="container"><SectionHeading eyebrow="WHAT GUIDES US" title="Clarity, curiosity and care." description="Our approach keeps people—not panels or paperwork—at the center of the journey." /><div className="value-grid">{values.map(({ icon: Icon, title, description }) => <article key={title}><span className="value-icon"><Icon size={20} /></span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>
    </>
  )
}
