import { useState } from 'react'
import {
  Crown,
  Maximize2,
  Minus,
  Plus,
  Trash2,
  Trophy,
  Undo2,
  UserPlus,
} from 'lucide-react'
import { TEAM_COLOR_PALETTE } from '../../data/defaultQuestions'
import { useGame } from '../../store/gameContext'
import { computeRankedTeams } from '../../utils/gameHelpers'
import { ConfirmModal } from '../shared/ConfirmModal'

export function TeamsScorePanel() {
  const { state, dispatch, playLocalCue } = useGame()
  const ranked = computeRankedTeams(state.teams)
  const [newTeamName, setNewTeamName] = useState('')
  const [confirmThreeTeams, setConfirmThreeTeams] = useState(false)

  const handleAddTeam = () => {
    if (state.teams.length >= 6) return
    dispatch({ type: 'ADD_TEAM', name: newTeamName })
    setNewTeamName('')
    playLocalCue('click')
  }

  return (
    <div className="space-y-5">
      {/* Team Configuration Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-xs font-bold tracking-wider text-[#B8C1D4] uppercase">
            Quick Setup:
          </span>
          <button
            type="button"
            onClick={() => {
              if (state.teams.length > 3) {
                setConfirmThreeTeams(true)
              } else {
                dispatch({ type: 'SET_TEAM_COUNT', count: 3 })
              }
            }}
            className={`h-9 rounded-lg border px-3 text-xs font-semibold ${
              state.teams.length === 3
                ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                : 'border-white/15 bg-[#141C2E] text-[#B8C1D4]'
            }`}
          >
            3 Teams (12+4 R2)
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_TEAM_COUNT', count: 4 })}
            className={`h-9 rounded-lg border px-3 text-xs font-semibold ${
              state.teams.length === 4
                ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                : 'border-white/15 bg-[#141C2E] text-[#B8C1D4]'
            }`}
          >
            4 Teams (Full 16 R2)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            placeholder="New team name"
            aria-label="New team name"
            className="h-9 w-44 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs text-[#F4F6FA]"
          />
          <button
            type="button"
            disabled={state.teams.length >= 6}
            onClick={handleAddTeam}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white disabled:opacity-40"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Team
          </button>
        </div>
      </div>

      {/* Team Score & Name Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.teams.map((team) => {
          const rankInfo = ranked.find((r) => r.id === team.id)
          const total = team.round1Score + team.round2Score + team.round3Score
          const isActive = team.id === state.activeTeamId

          return (
            <div
              key={team.id}
              className={`rounded-2xl border p-4 sm:p-5 ${
                isActive
                  ? 'border-[#F5B82E] bg-[#141C2E]'
                  : 'border-white/12 bg-[#0C111E]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <select
                    aria-label={`Color for ${team.name}`}
                    value={team.color}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_TEAM',
                        teamId: team.id,
                        patch: { color: e.target.value },
                      })
                    }
                    className="h-9 w-12 shrink-0 rounded-lg border border-white/15 bg-[#080C16] px-1 text-xs"
                    style={{ color: team.color }}
                  >
                    {TEAM_COLOR_PALETTE.map((c, idx) => (
                      <option key={c} value={c}>
                        C{idx + 1}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={team.name}
                    aria-label={`Edit name for ${team.name}`}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_TEAM',
                        teamId: team.id,
                        patch: { name: e.target.value },
                      })
                    }
                    className="h-9 min-w-[120px] flex-1 rounded-lg border border-white/15 bg-[#080C16] px-3 font-title text-lg font-bold text-[#F4F6FA]"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1 rounded bg-white/8 px-2.5 py-1 font-mono text-xs font-bold text-[#F5B82E]">
                    {rankInfo?.rank === 1 && total > 0 ? (
                      <Crown className="h-3.5 w-3.5" />
                    ) : null}
                    #{rankInfo?.rank ?? '-'} • Total {total}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'SET_ACTIVE_TEAM', teamId: team.id })
                    }
                    className={`h-8 rounded-lg px-2.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-[#F5B82E] text-[#05060A]'
                        : 'border border-white/15 bg-[#080C16] text-[#B8C1D4]'
                    }`}
                  >
                    {isActive ? 'Active' : 'Set Active'}
                  </button>

                  {state.teams.length > 2 ? (
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({ type: 'REMOVE_TEAM', teamId: team.id })
                      }
                      aria-label={`Remove ${team.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 text-[#B8C1D4] hover:border-[#DE0202] hover:text-[#FF6B6B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Round 1, Round 2 & Round 3 Score Controls */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(['round1', 'round2', 'round3'] as const).map((roundKey) => {
                  const val =
                    roundKey === 'round1'
                      ? team.round1Score
                      : roundKey === 'round2'
                        ? team.round2Score
                        : team.round3Score
                  return (
                    <div
                      key={roundKey}
                      className="rounded-xl border border-white/10 bg-[#080C16] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold tracking-wider text-[#B8C1D4] uppercase">
                          {roundKey === 'round1'
                            ? 'Round 01'
                            : roundKey === 'round2'
                              ? 'Round 02'
                              : 'Round 03'}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={val}
                          aria-label={`${team.name} ${roundKey} score`}
                          onChange={(e) =>
                            dispatch({
                              type: 'SET_TEAM_SCORE',
                              teamId: team.id,
                              round: roundKey,
                              value: Number(e.target.value) || 0,
                            })
                          }
                          className="h-8 w-20 rounded border border-white/15 bg-[#141C2E] px-2 text-right font-mono text-sm font-bold text-[#F4F6FA] tabular-nums"
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-1">
                        {[-100, -50, 50, 100].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            onClick={() =>
                              dispatch({
                                type: 'ADJUST_SCORE',
                                teamId: team.id,
                                round: roundKey,
                                delta,
                                reason: 'Manual adjust',
                              })
                            }
                            className="inline-flex h-7 flex-1 items-center justify-center gap-0.5 rounded border border-white/12 bg-[#141C2E] font-mono text-[10px] font-semibold text-[#F4F6FA] hover:border-white/30"
                          >
                            {delta > 0 ? (
                              <Plus className="h-2.5 w-2.5 text-[#4ADE80]" />
                            ) : (
                              <Minus className="h-2.5 w-2.5 text-[#FF8080]" />
                            )}
                            {Math.abs(delta)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Projection Quick Launch & Undo History */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
          <h3 className="font-title text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
            Broadcast Scoreboard & Finale Triggers
          </h3>
          <p className="mt-1 text-xs text-[#B8C1D4]">
            Switch the Audience Display immediately between live standings and the final winner announcement.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'SET_STAGE', stage: 'scoreboard' })
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs sm:text-sm font-bold text-white"
            >
              Show Live Scorecard
            </button>
            <button
              type="button"
              onClick={() => {
                playLocalCue('click')
                dispatch({
                  type: 'TOGGLE_FULLSCREEN_SCOREBOARD',
                  value: !state.fullscreenScoreboard,
                })
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#141C2E] px-4 text-xs sm:text-sm font-semibold text-[#F4F6FA]"
            >
              <Maximize2 className="h-4 w-4 text-[#38BDF8]" />
              {state.fullscreenScoreboard
                ? 'Exit Fullscreen Scoreboard'
                : 'Fullscreen Intermission Mode'}
            </button>
            <button
              type="button"
              onClick={() => {
                playLocalCue('winner')
                dispatch({
                  type: 'SET_STAGE',
                  stage: 'final-reveal',
                  playCue: 'winner',
                })
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B82E] px-4 text-xs sm:text-sm font-bold text-[#05060A]"
            >
              <Trophy className="h-4 w-4" />
              Trigger Winner Reveal
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
              Score Undo History ({state.undoStack.length})
            </h3>
            <button
              type="button"
              disabled={state.undoStack.length === 0}
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'UNDO_LAST_SCORE' })
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA] disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo Latest
            </button>
          </div>

          <div className="mt-3 max-h-40 space-y-1.5 overflow-y-auto pr-1">
            {state.undoStack.length === 0 ? (
              <p className="text-xs text-[#B8C1D4]">
                No score updates recorded yet.
              </p>
            ) : (
              state.undoStack.slice(0, 12).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/8 bg-[#080C16] px-3 py-2 text-xs"
                >
                  <span className="truncate text-[#F4F6FA]">
                    {entry.description}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-[#B8C1D4]">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmThreeTeams}
        title="Switch to 3 Teams?"
        description="This trims the active roster to 3 teams (removing the 4th team from the scoreboard). Round 2 will use 12 active questions with 4 remaining available."
        confirmLabel="Switch to 3 Teams"
        destructive
        onCancel={() => setConfirmThreeTeams(false)}
        onConfirm={() => {
          dispatch({ type: 'SET_TEAM_COUNT', count: 3 })
          setConfirmThreeTeams(false)
        }}
      />
    </div>
  )
}
