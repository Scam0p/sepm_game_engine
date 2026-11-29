import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  className?: string
  durationMs?: number
  format?: (val: number) => string
}

export function AnimatedNumber({
  value,
  className = '',
  durationMs = 450,
  format = (v) => v.toLocaleString('en-US'),
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value)
  const fromRef = useRef(value)
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const startVal = fromRef.current
    if (startVal === value) return

    if (prefersReduced || durationMs <= 0) {
      fromRef.current = value
      return
    }

    let rafId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      const current = Math.round(startVal + (value - startVal) * eased)
      setDisplayValue(current)

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        fromRef.current = value
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      fromRef.current = value
    }
  }, [value, durationMs, prefersReduced])

  const shown = prefersReduced || durationMs <= 0 ? value : displayValue

  return <span className={`tabular-nums ${className}`}>{format(shown)}</span>
}
