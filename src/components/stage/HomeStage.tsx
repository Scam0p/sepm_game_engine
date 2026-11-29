import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { BarChart3, Play, Radio, SlidersHorizontal } from 'lucide-react'
import { useGame } from '../../store/gameContext'
import { SoundMuteButton } from '../shared/AudioControls'
import { PowerhouseMark } from '../shared/PowerhouseMark'

interface HomeStageProps {
  onOpenHostPanel: () => void
}

export function HomeStage({ onOpenHostPanel }: HomeStageProps) {
  const { mode, dispatch, playLocalCue } = useGame()
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('[data-hero="reveal"]', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
      gsap.from('[data-hero="rule"]', {
        scaleX: 0,
        duration: 0.65,
        delay: 0.18,
        ease: 'power3.out',
        clearProps: 'transform',
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      className="studio-backdrop relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 sm:py-10"
    >
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-60" />

      {/* Top broadcast masthead */}
      <header
        data-hero="reveal"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <PowerhouseMark heightClass="h-5 sm:h-6" />
          <span className="border-l border-white/15 pl-3 text-xs font-semibold tracking-[0.22em] text-[#B8C1D4] uppercase">
            Live Game Show
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#0C111E] px-3 py-1.5 text-xs font-mono font-medium text-[#B8C1D4]">
            <Radio className="h-3.5 w-3.5 text-[#DE0202]" />
            <span>{mode === 'audience' ? 'AUDIENCE FEED' : 'STUDIO STAGE'}</span>
          </div>
          {mode !== 'audience' ? <SoundMuteButton compact /> : null}
        </div>
      </header>

      {/* Main Broadcast Title Lockup */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1100px] flex-col items-center text-center py-8">
        <p
          data-hero="reveal"
          className="font-title text-sm sm:text-base font-bold tracking-[0.34em] text-[#DE0202] uppercase"
        >
          POWERHOUSE PRESENTS
        </p>

        <h1
          data-hero="reveal"
          className="mt-4 font-display text-[clamp(4.2rem,11vw,9.2rem)] leading-[0.88] tracking-[0.02em] text-[#F4F6FA] uppercase"
        >
          <span className="block">PROJECT</span>
          <span className="block text-[#F4F6FA]">SHOWDOWN</span>
        </h1>

        <div
          data-hero="rule"
          className="mt-6 h-1 w-40 origin-center bg-[#DE0202] sm:w-56"
          aria-hidden="true"
        />

        <p
          data-hero="reveal"
          className="mt-6 max-w-2xl font-grotesk text-xl sm:text-2xl md:text-3xl font-medium tracking-tight text-[#B8C1D4]"
        >
          Think smart. Take risks. Trust nobody.
        </p>

        <div
          data-hero="reveal"
          className="mt-5 flex flex-wrap items-center justify-center gap-3 font-mono text-xs sm:text-sm text-[#B8C1D4]"
        >
          <span className="rounded border border-white/12 bg-[#0C111E] px-3 py-1">
            Round 01: The Crowd Knows
          </span>
          <span className="rounded border border-white/12 bg-[#0C111E] px-3 py-1">
            Round 02: The Project Board
          </span>
          <span className="rounded border border-white/12 bg-[#0C111E] px-3 py-1">
            Round 03: Trust Issues
          </span>
          <span className="rounded border border-white/12 bg-[#0C111E] px-3 py-1">
            Live Scorecard
          </span>
        </div>

        {/* Actions: shown in interactive single mode; hidden in pure audience feed */}
        {mode === 'audience' ? (
          <div
            data-hero="reveal"
            className="mt-12 inline-flex items-center gap-3 rounded-xl border border-white/12 bg-[#0C111E]/90 px-6 py-3.5 text-sm font-semibold tracking-[0.14em] text-[#F4F6FA] uppercase"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#DE0202]" />
            Standby for Live Broadcast
          </div>
        ) : (
          <div
            data-hero="reveal"
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => {
                playLocalCue('intro')
                dispatch({
                  type: 'SET_STAGE',
                  stage: 'round1-intro',
                  playCue: 'intro',
                })
              }}
              className="inline-flex h-14 items-center gap-3 rounded-xl bg-[#DE0202] px-8 font-title text-xl font-bold tracking-[0.12em] text-white uppercase transition-[background-color,transform] duration-150 hover:bg-[#B80202] active:scale-[0.98]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Start Show</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                onOpenHostPanel()
              }}
              className="inline-flex h-14 items-center gap-2.5 rounded-xl border border-white/20 bg-[#0C111E] px-6 font-title text-lg font-bold tracking-[0.1em] text-[#F4F6FA] uppercase transition-[border-color,background-color,transform] duration-150 hover:border-[#38BDF8] hover:bg-[#141C2E] active:scale-[0.98]"
            >
              <SlidersHorizontal className="h-5 w-5 text-[#38BDF8]" />
              <span>Host Control</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'SET_STAGE', stage: 'scoreboard' })
              }}
              className="inline-flex h-14 items-center gap-2.5 rounded-xl border border-white/15 bg-[#0C111E]/70 px-6 font-title text-lg font-bold tracking-[0.1em] text-[#F5B82E] uppercase transition-[border-color,background-color,transform] duration-150 hover:border-[#F5B82E]/70 hover:bg-[#141C2E] active:scale-[0.98]"
            >
              <BarChart3 className="h-5 w-5" />
              <span>Live Scorecard</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer production line */}
      <footer
        data-hero="reveal"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs font-medium tracking-[0.16em] text-[#B8C1D4] uppercase"
      >
        <span>A Powerhouse Production</span>
        <span>Live Classroom Broadcast Edition</span>
      </footer>
    </section>
  )
}
