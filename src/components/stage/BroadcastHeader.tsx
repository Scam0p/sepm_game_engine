import { useEffect, useState } from 'react'
import {
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  MonitorUp,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react'
import { useGame } from '../../store/gameContext'
import type { ShowStage } from '../../types/game'
import { SoundMuteButton } from '../shared/AudioControls'
import { PowerhouseMark } from '../shared/PowerhouseMark'

interface BroadcastHeaderProps {
  presentationLocked: boolean
  onTogglePresentationLock: () => void
  onOpenHostPanel: () => void
}

const STAGE_LABELS: Record<ShowStage, string> = {
  home: 'Opening Stage',
  'round1-intro': 'Round 01 Intro',
  round1: 'Round 01 • The Crowd Knows',
  'round2-intro': 'Round 02 Intro',
  round2: 'Round 02 • The Project Board',
  'round3-intro': 'Round 03 Intro',
  round3: 'Round 03 • Trust Issues',
  scoreboard: 'Live Scorecard',
  'final-reveal': 'Final Results',
}

export function BroadcastHeader({
  presentationLocked,
  onTogglePresentationLock,
  onOpenHostPanel,
}: BroadcastHeaderProps) {
  const { state, mode, dispatch, openHostWindow, playLocalCue } = useGame()
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  // Dedicated Audience Window: ZERO admin controls, ZERO navigation links
  if (mode === 'audience') {
    if (state.stage === 'home') return null
    return (
      <header className="relative z-20 flex items-center justify-between border-b border-white/10 bg-[#05060A]/85 px-6 py-3 backdrop-blur-sm">
        <PowerhouseMark heightClass="h-5" />
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-[#DE0202]" aria-hidden="true" />
          <span className="font-title text-sm sm:text-base font-bold tracking-[0.14em] text-[#F4F6FA] uppercase">
            {STAGE_LABELS[state.stage]}
          </span>
        </div>
      </header>
    )
  }

  // On Home stage in Single-Window mode, HomeStage provides its own clean cinema masthead
  if (state.stage === 'home' && !presentationLocked) {
    return null
  }

  // Single-Window Presentation Lock (clean projector view with subtle Esc unlock)
  if (presentationLocked || state.fullscreenScoreboard) {
    return (
      <header className="relative z-20 flex items-center justify-between border-b border-white/10 bg-[#05060A]/85 px-6 py-3 backdrop-blur-sm">
        <PowerhouseMark heightClass="h-5" />
        <div className="flex items-center gap-3">
          <span className="font-title text-sm sm:text-base font-bold tracking-[0.14em] text-[#F4F6FA] uppercase">
            {STAGE_LABELS[state.stage]}
          </span>
          <button
            type="button"
            onClick={() => {
              if (state.fullscreenScoreboard) {
                dispatch({ type: 'TOGGLE_FULLSCREEN_SCOREBOARD', value: false })
              }
              if (presentationLocked) {
                onTogglePresentationLock()
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 py-1.5 text-xs font-medium text-[#B8C1D4] hover:border-white/30 hover:text-white"
            title="Show navigation and controls"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Show Controls</span>
          </button>
        </div>
      </header>
    )
  }

  const navItems: Array<{
    id: string
    label: string
    stage: ShowStage
    active: boolean
  }> = [
    {
      id: 'r1',
      label: 'Round 01 – The Crowd Knows',
      stage: 'round1',
      active: state.stage === 'round1' || state.stage === 'round1-intro',
    },
    {
      id: 'r2',
      label: 'Round 02 – The Project Board',
      stage: 'round2',
      active: state.stage === 'round2' || state.stage === 'round2-intro',
    },
    {
      id: 'r3',
      label: 'Round 03 – Trust Issues',
      stage: 'round3',
      active: state.stage === 'round3' || state.stage === 'round3-intro',
    },
    {
      id: 'sb',
      label: 'Live Scorecard',
      stage: 'scoreboard',
      active: state.stage === 'scoreboard',
    },
  ]

  return (
    <header className="relative z-20 border-b border-white/10 bg-[#05060A]/90 px-4 py-2.5 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playLocalCue('click')
              dispatch({ type: 'SET_STAGE', stage: 'home' })
            }}
            className="flex items-center gap-3 rounded-lg px-1.5 py-1 transition-colors hover:bg-white/5"
            aria-label="Return to Project Showdown home screen"
          >
            <PowerhouseMark heightClass="h-4 sm:h-5" />
            <span className="hidden border-l border-white/15 pl-3 font-title text-base font-bold tracking-[0.1em] text-[#F4F6FA] uppercase sm:inline">
              Project Showdown
            </span>
          </button>
        </div>

        <nav
          aria-label="Game rounds and scoreboard"
          className="flex flex-wrap items-center gap-1.5"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'SET_STAGE', stage: item.stage })
              }}
              className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                item.active
                  ? 'border border-[#DE0202]/70 bg-[#DE0202]/15 text-white'
                  : 'border border-transparent text-[#B8C1D4] hover:border-white/10 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              playLocalCue('winner')
              dispatch({ type: 'SET_STAGE', stage: 'final-reveal', playCue: 'winner' })
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              state.stage === 'final-reveal'
                ? 'border border-[#F5B82E]/70 bg-[#F5B82E]/15 text-[#F5B82E]'
                : 'border border-transparent text-[#B8C1D4] hover:border-white/10 hover:bg-white/5 hover:text-[#F5B82E]'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Final Reveal</span>
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHostPanel}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#38BDF8]/40 bg-[#141C2E] px-3 text-xs sm:text-sm font-semibold text-[#F4F6FA] transition-colors hover:border-[#38BDF8]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#38BDF8]" />
            <span>Host Control</span>
          </button>

          <button
            type="button"
            onClick={openHostWindow}
            title="Open dedicated Host Control in a separate window"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141C2E] px-3 text-xs font-medium text-[#B8C1D4] transition-colors hover:border-white/30 hover:text-white xl:inline-flex"
          >
            <MonitorUp className="h-4 w-4" />
            <span>Host Window</span>
          </button>

          <SoundMuteButton compact />

          <button
            type="button"
            onClick={onTogglePresentationLock}
            title="Hide controls for clean single-screen projection"
            aria-label="Enable presentation mode"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141C2E] px-2.5 text-xs font-medium text-[#B8C1D4] transition-colors hover:border-white/30 hover:text-white"
          >
            <EyeOff className="h-4 w-4" />
            <span className="hidden md:inline">Projector View</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#141C2E] text-[#B8C1D4] transition-colors hover:border-white/30 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
