import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowRight, Clock, ShieldAlert, Users } from 'lucide-react'
import { useGame } from '../../store/gameContext'

interface RoundIntroStageProps {
  round: 1 | 2 | 3
}

export function RoundIntroStage({ round }: RoundIntroStageProps) {
  const { state, mode, dispatch, playLocalCue } = useGame()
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

  const backdropClass =
    round === 1
      ? 'studio-backdrop-crimson'
      : round === 2
        ? 'studio-backdrop-electric'
        : 'studio-backdrop-gold'

  const badgeClass =
    round === 1
      ? 'border-[#DE0202]/60 bg-[#DE0202]/15 text-[#FF6B6B]'
      : round === 2
        ? 'border-[#38BDF8]/60 bg-[#2563EB]/20 text-[#38BDF8]'
        : 'border-[#F5B82E]/60 bg-[#F5B82E]/15 text-[#F5B82E]'

  const title =
    round === 1
      ? 'THE CROWD KNOWS'
      : round === 2
        ? 'THE PROJECT BOARD'
        : 'TRUST ISSUES'

  const subtitle =
    round === 1
      ? 'Identify the five highest-value software engineering insights before the clock runs out.'
      : round === 2
        ? 'Four technical domains. Four escalating point tiers. Steal opportunities on every miss.'
        : 'Build the pot. Make your choice. Trust nobody.'

  const cards =
    round === 1
      ? [
          { label: 'Turn Clock', value: '30 Seconds', icon: Clock, color: 'text-[#F5B82E]' },
          { label: 'Format', value: 'Top 3 Guesses / 5 Slots', icon: Users, color: 'text-[#38BDF8]' },
          { label: 'Steal Rule', value: 'Steal if < 2 Matched', icon: ShieldAlert, color: 'text-[#FF6B6B]' },
        ]
      : round === 2
        ? [
            { label: 'Turn Clock', value: '20s / 40s Calc', icon: Clock, color: 'text-[#F5B82E]' },
            { label: 'Format', value: '4 × 4 Category Matrix', icon: Users, color: 'text-[#38BDF8]' },
            { label: 'Steal Rule', value: '50% Value on Buzz-In', icon: ShieldAlert, color: 'text-[#FF6B6B]' },
          ]
        : [
            { label: 'Pot Building', value: '6 Qs • 20s • +100 PC', icon: Clock, color: 'text-[#F5B82E]' },
            { label: 'Head-to-Head', value: 'Match 1 & Match 2', icon: Users, color: 'text-[#38BDF8]' },
            { label: 'Final Decision', value: '30s Split or Steal', icon: ShieldAlert, color: 'text-[#FF6B6B]' },
          ]

  const handleEnterRound = () => {
    playLocalCue('reveal')
    if (round === 1) {
      dispatch({ type: 'SET_STAGE', stage: 'round1' })
      return
    }
    if (round === 2) {
      dispatch({ type: 'SET_STAGE', stage: 'round2' })
      return
    }
    // Round 3: start Match 1 cleanly if not started yet, else resume current state
    const r3Started =
      state.round3.pot > 0 ||
      state.round3.questionIndex > 0 ||
      state.round3.phase !== 'quiz' ||
      Object.keys(state.round3.matchOutcomes).length > 0
    if (r3Started) {
      dispatch({ type: 'SET_STAGE', stage: 'round3' })
    } else {
      dispatch({ type: 'R3_START_MATCH', matchId: 1 })
    }
  }

  return (
    <section
      ref={containerRef}
      className={`relative flex min-h-[calc(100svh-57px)] flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 ${backdropClass}`}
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
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-1.5 font-mono text-sm font-bold tracking-[0.24em] uppercase ${badgeClass}`}
        >
          ROUND 0{round}
        </div>

        <h1
          data-intro="item"
          className="mt-5 font-display text-[clamp(3.4rem,9vw,7.4rem)] leading-[0.92] tracking-[0.02em] text-[#F4F6FA] uppercase"
        >
          {title}
        </h1>

        <p
          data-intro="item"
          className="mt-5 max-w-2xl font-grotesk text-lg sm:text-2xl text-[#B8C1D4]"
        >
          {subtitle}
        </p>

        <div
          data-intro="item"
          className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="rounded-xl border border-white/12 bg-[#0C111E]/90 p-4 text-left"
              >
                <div className={`flex items-center gap-2 text-xs font-semibold tracking-wider uppercase ${card.color}`}>
                  <Icon className="h-4 w-4" />
                  <span>{card.label}</span>
                </div>
                <p className="mt-1.5 font-title text-xl font-bold text-[#F4F6FA]">
                  {card.value}
                </p>
              </div>
            )
          })}
        </div>

        {mode !== 'audience' ? (
          <div data-intro="item" className="mt-10 flex items-center gap-4">
            <button
              type="button"
              onClick={handleEnterRound}
              className={`inline-flex h-14 items-center gap-3 rounded-xl px-8 font-title text-xl font-bold tracking-[0.12em] uppercase transition-[background-color,transform] duration-150 active:scale-[0.98] ${
                round === 1
                  ? 'bg-[#DE0202] text-white hover:bg-[#B80202]'
                  : round === 2
                    ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                    : 'bg-[#F5B82E] text-[#05060A] hover:bg-[#eab024]'
              }`}
            >
              <span>Enter Round 0{round}</span>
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
