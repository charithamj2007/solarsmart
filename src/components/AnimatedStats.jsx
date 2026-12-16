import { useEffect, useRef, useState } from 'react'

const stats = [
  { value: 10, suffix: '', label: 'connected solar tools' },
  { value: 100, suffix: '%', label: 'free to explore' },
  { value: 24, suffix: '/7', label: 'your solar starting point', animate: false },
  { value: 1, suffix: ' goal', label: 'a brighter energy future' },
]

export default function AnimatedStats() {
  const sectionRef = useRef(null)
  const [hasEntered, setHasEntered] = useState(false)
  const [values, setValues] = useState(stats.map(({ value, animate = true }) => (animate ? 0 : value)))

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !('IntersectionObserver' in window)) {
      setHasEntered(true)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHasEntered(true)
        observer.disconnect()
      }
    }, { threshold: 0.25 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!hasEntered) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setValues(stats.map(({ value }) => value))
      return undefined
    }

    const duration = 1100
    let frame
    const startedAt = performance.now()
    const animate = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setValues(stats.map(({ value, animate = true }) => (animate ? Math.round(value * eased) : value)))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [hasEntered])

  return (
    <section className="stats-band" ref={sectionRef}>
      <div className="container stats-grid">
        {stats.map((stat, index) => (
          <div className="stat-item" key={stat.label} style={{ '--stat-delay': `${index * 100}ms` }}>
            <strong>{values[index]}{stat.suffix}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
