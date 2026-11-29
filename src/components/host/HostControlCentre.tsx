import { useState } from 'react'
import {
  ArrowLeft,
  ExternalLink,
  Monitor,
  Radio,
  SlidersHorizontal,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useGame } from '../../store/gameContext'
import type { AudioTarget, ShowStage } from '../../types/game'
import { computeRankedTeams } from '../../utils/gameHelpers'
import { PowerhouseMark } from '../shared/PowerhouseMark'
import { ContentEditorPanel } from './ContentEditorPanel'
import { Round1HostPanel } from './Round1HostPanel'
import { Round2HostPanel } from './Round2HostPanel'
import { Round3HostPanel } from './Round3HostPanel'
import { TeamsScorePanel } from './TeamsScorePanel'

interface HostControlCentreProps {
  onReturnToStage?: () => void
}

type HostTab = 'round1' | 'round2' | 'round3' | 'teams' | 'editor'

const STAGE_ACTIONS: Array<{ stage: ShowStage; label: string }> = [
  { stage: 'home', label: 'Home' },
  { stage: 'round1-intro', label: 'R1 Intro' },
  { stage: 'round1', label: 'Round 01' },
  { stage: 'round2-intro', label: 'R2 Intro' },
  { stage: 'round2', label: 'Round 02' },
  { stage: 'round3-intro', label: 'R3 Intro' },
  { stage: 'round3', label: 'Round 03' },
  { stage: 'scoreboard', label: 'Scoreboard' },
  { stage: 'final-reveal', label: 'Winner Reveal' },
]

export function HostControlCentre({ onReturnToStage }: HostControlCentreProps) {
  const {
    state,
    mode,
    dispatch,
    audienceConnected,
    openAudienceWindow,
    playLocalCue,
  } = useGame()

  const [activeTab, setActiveTab] = useState<HostTab>(() => {
    if (state.stage === 'round2' || state.stage === 'round2-intro') return 'round2'
    if (state.stage === 'round3' || state.stage === 'round3-intro') return 'round3'
    if (state.stage === 'scoreboard' || state.stage === 'final-reveal') return 'teams'
    return 'round1'
  })

  const rankedTeams = computeRankedTeams(state.teams)

  return (
    <div className="min-h-[100svh] bg-[#05060A] text-[#F4F6FA]">
      {/* Master Control Top Bar */}
      <header className="md:sticky top-0 z-30 border-b border-white/12 bg-[#070910]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {onReturnToStage ? (
              <button
                type="button"
                onClick={onReturnToStage}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA] hover:border-[#38BDF8]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Stage</span>
              </button>
            ) : null}

            <PowerhouseMark heightClass="h-4 sm:h-5" />
            <span className="border-l border-white/15 pl-3 font-title text-lg font-bold tracking-[0.12em] text-[#F4F6FA] uppercase">
              Host Master Control
            </span>

            {/* Live Dual-Display Sync Indicator */}
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                audienceConnected
                  ? 'border-[#22C55E]/50 bg-[#0F241B] text-[#4ADE80]'
                  : 'border-white/15 bg-[#141C2E] text-[#B8C1D4]'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              <span>
                {audienceConnected
                  ? 'Audience Window Synced'
                  : mode === 'host'
                    ? 'Audience Window Not Open'
                    : 'Single-Window Host Mode'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Launch Dedicated Audience Window */}
            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                openAudienceWindow()
              }}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#DE0202] px-3.5 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-[#B80202]"
            >
              <Monitor className="h-4 w-4" />
              <span>
                {audienceConnected ? 'Focus Audience Window' : 'Open Audience Window'}
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>

            {/* Sound Controls */}
            <div className="flex items-center gap-2 rounded-lg border border-white/12 bg-[#0C111E] px-2.5 py-1">
              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_AUDIO',
                    patch: { enabled: !state.audio.enabled },
                  })
                }
                aria-label={state.audio.enabled ? 'Mute audio' : 'Enable audio'}
                className="flex h-7 w-7 items-center justify-center rounded text-[#F5B82E] hover:bg-white/10"
              >
                {state.audio.enabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#B8C1D4]" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.audio.volume * 100)}
                aria-label="Master volume"
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_AUDIO',
                    patch: { volume: Number(e.target.value) / 100 },
                  })
                }
                className="w-20 accent-[#F5B82E]"
              />

              <select
                aria-label="Audio output window"
                value={state.audio.target}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_AUDIO',
                    patch: { target: e.target.value as AudioTarget },
                  })
                }
                className="h-7 rounded border border-white/12 bg-[#141C2E] px-1.5 font-mono text-[11px] text-[#F4F6FA]"
              >
                <option value="audience">Audio: Audience</option>
                <option value="host">Audio: Host</option>
                <option value="both">Audio: Both</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Audience Stage Switcher Strip */}
        <div className="mx-auto mt-3 flex max-w-[1640px] flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] font-bold tracking-wider text-[#B8C1D4] uppercase">
              Push Audience Screen:
            </span>
            {STAGE_ACTIONS.map((item) => (
              <button
                key={item.stage}
                type="button"
                onClick={() => {
                  const cue =
                    item.stage === 'round1-intro' ||
                    item.stage === 'round2-intro' ||
                    item.stage === 'round3-intro'
                      ? 'intro'
                      : item.stage === 'final-reveal'
                        ? 'winner'
                        : undefined
                  dispatch({ type: 'SET_STAGE', stage: item.stage, playCue: cue })
                  if (item.stage === 'round1' || item.stage === 'round1-intro') {
                    setActiveTab('round1')
                  } else if (
                    item.stage === 'round2' ||
                    item.stage === 'round2-intro'
                  ) {
                    setActiveTab('round2')
                  } else if (
                    item.stage === 'round3' ||
                    item.stage === 'round3-intro'
                  ) {
                    setActiveTab('round3')
                  } else if (
                    item.stage === 'scoreboard' ||
                    item.stage === 'final-reveal'
                  ) {
                    setActiveTab('teams')
                  }
                }}
                className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  state.stage === item.stage
                    ? 'bg-[#F5B82E] text-[#05060A]'
                    : 'border border-white/12 bg-[#0C111E] text-[#B8C1D4] hover:border-white/30 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Control Grid */}
      <div className="mx-auto grid max-w-[1640px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-5">
          {/* Control Tabs */}
          <div
            role="tablist"
            aria-label="Host control sections"
            className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3"
          >
            {[
              { id: 'round1' as const, label: 'Round 01 • The Crowd Knows', icon: SlidersHorizontal },
              { id: 'round2' as const, label: 'Round 02 • The Project Board', icon: Trophy },
              { id: 'round3' as const, label: 'Round 03 • Trust Issues', icon: Trophy },
              { id: 'teams' as const, label: 'Teams & Scorecard', icon: Users },
              { id: 'editor' as const, label: 'Question & Answer Editor', icon: SlidersHorizontal },
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs sm:text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-[#38BDF8] bg-[#141C2E] text-white'
                      : 'border-white/10 bg-[#0C111E] text-[#B8C1D4] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#38BDF8]" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {activeTab === 'round1' ? <Round1HostPanel /> : null}
          {activeTab === 'round2' ? <Round2HostPanel /> : null}
          {activeTab === 'round3' ? <Round3HostPanel /> : null}
          {activeTab === 'teams' ? <TeamsScorePanel /> : null}
          {activeTab === 'editor' ? <ContentEditorPanel /> : null}
        </div>

        {/* Persistent Live Telemetry & Standings Monitor */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4">
            <div className="font-mono text-[11px] font-bold tracking-wider text-[#F5B82E] uppercase">
              Live Standings Monitor
            </div>
            <div className="mt-3 space-y-2">
              {rankedTeams.map((t) => (
                <div
                  key={t.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                    t.id === state.activeTeamId
                      ? 'border-[#F5B82E] bg-[#141C2E]'
                      : 'border-white/10 bg-[#080C16]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-bold text-[#F5B82E]">
                      #{t.rank}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.color }}
                    />
                    <span className="truncate text-sm font-semibold text-[#F4F6FA]">
                      {t.name}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-base font-bold text-[#F4F6FA] tabular-nums">
                      {t.totalScore}
                    </div>
                    <div className="font-mono text-[10px] text-[#B8C1D4] tabular-nums">
                      R1:{t.round1Score} R2:{t.round2Score} R3:{t.round3Score}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4">
            <div className="font-mono text-[11px] font-bold tracking-wider text-[#38BDF8] uppercase">
              Broadcast Quick Tips
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#B8C1D4]">
              <li>
                1. Click <strong className="text-white">Open Audience Window</strong> and drag it to your classroom projector display.
              </li>
              <li>
                2. All answers stay hidden on the Audience screen until you click Reveal.
              </li>
              <li>
                3. Every score change is saved immediately to local storage and supports 1-click Undo.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
