import { useEffect, useState } from 'react'
import { ArrowRight, Leaf } from 'lucide-react'
import '../styles/solar-intro.css'

const particles = [
  { left: '12%', top: '21%', delay: '-1.1s', duration: '4.2s', size: 3, tone: 'gold' },
  { left: '20%', top: '72%', delay: '-2.7s', duration: '5.1s', size: 2 },
  { left: '27%', top: '34%', delay: '-3.3s', duration: '4.8s', size: 2 },
  { left: '35%', top: '83%', delay: '-.8s', duration: '5.4s', size: 3 },
  { left: '43%', top: '17%', delay: '-2.1s', duration: '4.5s', size: 2, tone: 'gold' },
  { left: '51%', top: '78%', delay: '-4s', duration: '5.2s', size: 2 },
  { left: '60%', top: '25%', delay: '-1.8s', duration: '4.7s', size: 3 },
  { left: '68%', top: '70%', delay: '-3.7s', duration: '5.5s', size: 2 },
  { left: '76%', top: '38%', delay: '-.5s', duration: '4.4s', size: 2 },
  { left: '84%', top: '82%', delay: '-2.4s', duration: '5.1s', size: 3 },
  { left: '89%', top: '24%', delay: '-3.1s', duration: '4.9s', size: 2 },
  { left: '8%', top: '55%', delay: '-4.3s', duration: '5.3s', size: 2 },
]

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function SolarIntro() {
  const [isVisible, setIsVisible] = useState(() => !prefersReducedMotion())
  const [isClosing, setIsClosing] = useState(false)

  useEffect(() => {
    if (!isVisible) return undefined

    const timer = window.setTimeout(() => setIsClosing(true), 1800)
    return () => window.clearTimeout(timer)
  }, [isVisible])

  useEffect(() => {
    if (!isClosing) return undefined

    const timer = window.setTimeout(() => setIsVisible(false), 260)
    return () => window.clearTimeout(timer)
  }, [isClosing])

  if (!isVisible) return null

  return (
    <section
      aria-label="SolarSmart introduction"
      className={`solar-intro${isClosing ? ' is-closing' : ''}`}
    >
      <div aria-hidden="true" className="solar-intro__grid" />
      <div aria-hidden="true" className="solar-intro__particles">
        {particles.map((particle, index) => (
          <span
            className={`solar-intro__particle${particle.tone ? ` is-${particle.tone}` : ''}`}
            key={index}
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              width: particle.size,
              height: particle.size,
            }}
          />
        ))}
      </div>
      <span aria-hidden="true" className="solar-intro__trail" />

      <button
        className="solar-intro__skip"
        onClick={() => setIsClosing(true)}
        type="button"
      >
        Skip intro <ArrowRight aria-hidden="true" size={15} />
      </button>

      <div className="solar-intro__content">
        <div aria-hidden="true" className="solar-intro__brand-mark">
          <Leaf size={31} strokeWidth={1.8} />
        </div>
        <p className="solar-intro__wordmark">solar<span>smart</span></p>
        <p className="solar-intro__tagline">Power Your Future. Think Smart. Save Energy.</p>
      </div>
      <span aria-hidden="true" className="solar-intro__horizon" />
    </section>
  )
}
