import { useEffect, useMemo, useRef, useState } from 'react'

function parseFormattedValue(value) {
  const text = String(value)
  const match = /-?[\d,]+(?:\.\d+)?/.exec(text)
  if (!match) return null

  const number = Number(match[0].replaceAll(',', ''))
  if (!Number.isFinite(number)) return null

  const decimals = match[0].split('.')[1]?.length ?? 0
  return {
    number,
    prefix: text.slice(0, match.index),
    suffix: text.slice(match.index + match[0].length),
    format: new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }),
  }
}

export default function AnimatedMetricValue({ value }) {
  const elementRef = useRef(null)
  const [progress, setProgress] = useState(null)
  const parsedValue = useMemo(() => parseFormattedValue(value), [value])

  useEffect(() => {
    if (!parsedValue || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const element = elementRef.current
    if (!element) return undefined

    let frame
    let observer
    let started = false
    let cancelled = false

    function startAnimation() {
      if (started) return
      started = true
      const startTime = performance.now()
      setProgress(0)

      function animate(now) {
        if (cancelled) return
        const progressValue = Math.min((now - startTime) / 850, 1)
        setProgress(1 - (1 - progressValue) ** 3)
        if (progressValue < 1) frame = requestAnimationFrame(animate)
      }

      frame = requestAnimationFrame(animate)
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          startAnimation()
          observer.disconnect()
        }
      }, { threshold: 0.25 })
      observer.observe(element)
    } else {
      startAnimation()
    }

    return () => {
      cancelled = true
      if (frame) window.cancelAnimationFrame(frame)
      if (observer) observer.disconnect()
    }
  }, [parsedValue])

  const displayValue = parsedValue && progress !== null && progress < 1
    ? `${parsedValue.prefix}${parsedValue.format.format(parsedValue.number * progress)}${parsedValue.suffix}`
    : value

  return <span ref={elementRef}>{displayValue}</span>
}
