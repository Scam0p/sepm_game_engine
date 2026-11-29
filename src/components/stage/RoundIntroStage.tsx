import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowRight, Clock, ShieldAlert, Users } from 'lucide-react'
import { useGame } from '../../store/gameContext'

interface RoundIntroStageProps {
  round: 1 | 2
}

export function RoundIntroStage({ round }: RoundIntroStageProps) {
  const { mode, dispatch, playLocalCue } = useGame()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('[data-intro="item"]', {
        y: 14,
        opacity: 0,
        duration: 0.34,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, el)

    return () => ctx.revert()
  }, [round])

  const isRound1 = round === 1
  const targetStage = isRound1 ? 'round1' : 'round2'

  return (
    <section
      ref={containerRef}
      className={`relative flex min-h-[calc(100svh-57px)] flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 ${
        isRound1 ? 'studio-backdrop-crimson' : 'studio-backdrop-electric'
      }`}
    >
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-50" />

      <div
        data-intro="item"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between"
      >
        <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#B8C1D4] uppercase">
          A Powerhouse Production
        </span>
        <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#B8C1D4] uppercase">
          Broadcast Stinger
        </span>
      </div>

      <div className="relative z-10 mx-auto my-auto flex w-full max-w-5xl flex-col items-center text-center">
        <div
          data-intro="item"
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-1.5 font-mono text-sm font-bold tracking-[0.24em] uppercase ${
            isRound1
              ? 'border-[#DE0202]/60 bg-[#DE0202]/15 text-[#FF6B6B]'
              : 'border-[#38BDF8]/60 bg-[#2563EB]/20 text-[#38BDF8]'
          }`}
        >
          {isRound1 ? 'ROUND 01' : 'ROUND 02'}
        </div>

        <h1
          data-intro="item"
          className="mt-5 font-display text-[clamp(3.4rem,9vw,7.4rem)] leading-[0.92] tracking-[0.02em] text-[#F4F6FA] uppercase"
        >
          {isRound1 ? 'THE CROWD KNOWS' : 'THE PROJECT BOARD'}
        </h1>

        <p
          data-intro="item"
          className="mt-5 max-w-2xl font-grotesk text-lg sm:text-2xl text-[#B8C1D4]"
        >
          {isRound1
            ? 'Identify the five highest-value software engineering insights before the clock runs out.'
            : 'Four technical domains. Four escalating point tiers. Steal opportunities on every miss.'}
        </p>

        <div
          data-intro="item"
          className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div className="rounded-xl border border-white/12 bg-[#0C111E]/90 p-4 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F5B82E] uppercase">
              <Clock className="h-4 w-4" />
              <span>Turn Clock</span>
            </div>
            <p className="mt-1.5 font-title text-xl font-bold text-[#F4F6FA]">
              {isRound1 ? '30 Seconds' : '20s / 40s Calc'}
            </p>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#0C111E]/90 p-4 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#38BDF8] uppercase">
              <Users className="h-4 w-4" />
              <span>Format</span>
            </div>
            <p className="mt-1.5 font-title text-xl font-bold text-[#F4F6FA]">
              {isRound1 ? 'Top 3 Guesses / 5 Slots' : '4 × 4 Category Matrix'}
            </p>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#0C111E]/90 p-4 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FF6B6B] uppercase">
              <ShieldAlert className="h-4 w-4" />
              <span>Steal Rule</span>
            </div>
            <p className="mt-1.5 font-title text-xl font-bold text-[#F4F6FA]">
              {isRound1 ? 'Steal if < 2 Matched' : '50% Value on Buzz-In'}
            </p>
          </div>
        </div>

        {mode !== 'audience' ? (
          <div data-intro="item" className="mt-10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                playLocalCue('reveal')
                dispatch({ type: 'SET_STAGE', stage: targetStage })
              }}
              className={`inline-flex h-14 items-center gap-3 rounded-xl px-8 font-title text-xl font-bold tracking-[0.12em] text-white uppercase transition-[background-color,transform] duration-150 active:scale-[0.98] ${
                isRound1
                  ? 'bg-[#DE0202] hover:bg-[#B80202]'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
              }`}
            >
              <span>Enter Round {isRound1 ? '01' : '02'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        ) : null}
      </div>

      <div
        data-intro="item"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-white/10 pt-4 text-xs tracking-[0.16em] text-[#B8C1D4] uppercase"
      >
        <span>PROJECT SHOWDOWN</span>
        <span>Think smart. Take risks. Trust nobody.</span>
      </div>
    </section>
  )
}
