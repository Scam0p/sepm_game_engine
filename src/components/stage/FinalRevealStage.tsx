import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Crown, RotateCcw, Trophy } from 'lucide-react'
import { useGame } from '../../store/gameContext'
import { computeRankedTeams } from '../../utils/gameHelpers'
import { AnimatedNumber } from '../shared/AnimatedNumber'

export function FinalRevealStage() {
  const { state, mode, dispatch, playLocalCue } = useGame()
  const rankedTeams = computeRankedTeams(state.teams)
  const topScore = rankedTeams[0]?.totalScore ?? 0
  const winners = rankedTeams.filter((t) => t.totalScore === topScore)
  const isTie = winners.length > 1
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('[data-finale="item"]', {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={containerRef}
      className="studio-backdrop-gold relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-6 overflow-hidden px-6 py-8 sm:px-12"
    >
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-40" />

      <div
        data-finale="item"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4"
      >
        <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#B8C1D4] uppercase">
          A Powerhouse Production
        </span>
        <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#F5B82E] uppercase">
          PROJECT SHOWDOWN • FINAL REVEAL
        </span>
      </div>

      {/* Main Winner Announcement */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center">
        <div
          data-finale="item"
          className="inline-flex items-center gap-2 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-4 py-1.5 font-mono text-sm font-bold tracking-[0.24em] text-[#F5B82E] uppercase"
        >
          <Crown className="h-4 w-4" />
          <span>{isTie ? 'CO-CHAMPIONS' : 'WINNER'}</span>
        </div>

        <div
          data-finale="item"
          className="mt-6 w-full rounded-3xl border-2 border-[#F5B82E] bg-[#0C111E]/95 px-8 py-10 shadow-2xl sm:px-12 sm:py-12"
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F5B82E]/40 bg-[#F5B82E]/15 text-[#F5B82E]">
            <Trophy className="h-9 w-9" strokeWidth={1.75} />
          </div>

          <h1 className="font-display text-[clamp(3.2rem,8vw,6.8rem)] leading-[0.95] tracking-[0.02em] text-[#F4F6FA] uppercase">
            {winners.map((w) => w.name).join(' & ')}
          </h1>

          <div className="mt-5 flex items-baseline justify-center gap-3">
            <AnimatedNumber
              value={topScore}
              durationMs={900}
              className="font-mono text-5xl sm:text-7xl font-bold text-[#F5B82E]"
            />
            <span className="font-title text-2xl font-bold tracking-wider text-[#B8C1D4] uppercase">
              Points
            </span>
          </div>

          {!isTie && winners[0] ? (
            <p className="mt-4 font-mono text-sm text-[#B8C1D4] tabular-nums">
              Round 01: {winners[0].round1Score.toLocaleString('en-US')} • Round 02:{' '}
              {winners[0].round2Score.toLocaleString('en-US')} • Round 03:{' '}
              {winners[0].round3Score.toLocaleString('en-US')}
            </p>
          ) : null}
        </div>

        {/* Full Standings Strip */}
        <div
          data-finale="item"
          className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {rankedTeams.map((team) => (
            <div
              key={team.id}
              className={`relative rounded-xl border px-4 py-3.5 text-left ${
                team.rank === 1
                  ? 'border-[#F5B82E]/70 bg-[#141C2E]'
                  : 'border-white/12 bg-[#0C111E]'
              }`}
            >
              <span
                className="absolute inset-y-2.5 left-0 w-1 rounded-r"
                style={{ backgroundColor: team.color }}
              />
              <div className="flex items-center justify-between gap-2 pl-2">
                <span className="font-mono text-xs font-bold text-[#F5B82E]">
                  #{team.rank}
                </span>
                <span className="font-mono text-lg font-bold text-[#F4F6FA] tabular-nums">
                  {team.totalScore.toLocaleString('en-US')}
                </span>
              </div>
              <div className="mt-1 truncate pl-2 font-title text-xl font-bold text-[#F4F6FA]">
                {team.name}
              </div>
              <div className="mt-0.5 pl-2 font-mono text-xs text-[#B8C1D4] tabular-nums">
                R1 {team.round1Score} • R2 {team.round2Score} • R3 {team.round3Score}
              </div>
            </div>
          ))}
        </div>

        {mode !== 'audience' ? (
          <div data-finale="item" className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'SET_STAGE', stage: 'scoreboard' })
              }}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-[#0C111E] px-5 text-sm font-semibold text-[#F4F6FA] hover:border-white/30"
            >
              View Live Scorecard
            </button>
            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'SET_STAGE', stage: 'home' })
              }}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-[#0C111E] px-5 text-sm font-semibold text-[#B8C1D4] hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              Return Home
            </button>
          </div>
        ) : null}
      </div>

      <footer
        data-finale="item"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs font-medium tracking-[0.16em] text-[#B8C1D4] uppercase"
      >
        <span>A Powerhouse Production</span>
        <span>Think smart. Take risks. Trust nobody.</span>
      </footer>
    </section>
  )
}
