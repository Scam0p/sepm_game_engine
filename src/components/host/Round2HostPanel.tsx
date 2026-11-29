import { useState } from 'react'
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Eye,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Undo2,
  XCircle,
} from 'lucide-react'
import { useGame, useLiveTimer } from '../../store/gameContext'
import type { Round2PointTier } from '../../types/game'
import { formatSeconds } from '../../utils/gameHelpers'
import { ConfirmModal } from '../shared/ConfirmModal'

const TIERS: Round2PointTier[] = [100, 200, 300, 400]

export function Round2HostPanel() {
  const { state, dispatch, playLocalCue } = useGame()
  const { remainingMs, isUrgent, isExpired, status } = useLiveTimer()
  const { round2Categories, round2Questions, round2, teams, activeTeamId } =
    state
  const [confirmResetBoard, setConfirmResetBoard] = useState(false)

  const activeTeam = teams.find((t) => t.id === activeTeamId) ?? teams[0]
  const activeQuestion = round2Questions.find(
    (q) => q.id === round2.activeQuestionId,
  )
  const activeCategory = activeQuestion
    ? round2Categories.find((c) => c.id === activeQuestion.categoryId)
    : undefined

  const reserveQuestions = round2Questions.filter((q) => q.isReserve)

  return (
    <div className="space-y-5">
      {/* Active Selecting Team Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0C111E] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 font-mono text-xs font-bold tracking-wider text-[#B8C1D4] uppercase">
            Active Team:
          </span>
          {teams.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => dispatch({ type: 'SET_ACTIVE_TEAM', teamId: t.id })}
              className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold ${
                t.id === activeTeamId
                  ? 'border-[#F5B82E] bg-[#141C2E] text-white'
                  : 'border-white/12 bg-[#080C16] text-[#B8C1D4]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: t.color }}
              />
              {t.name} ({t.round2Score})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={state.undoStack.length === 0}
            onClick={() => {
              playLocalCue('click')
              dispatch({ type: 'UNDO_LAST_SCORE' })
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA] disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo Score
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetBoard(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DE0202]/40 bg-[#DE0202]/15 px-3 text-xs font-semibold text-[#FF8080] hover:bg-[#DE0202]/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Board
          </button>
        </div>
      </div>

      {/* Live Active Question Control Room */}
      {round2.phase !== 'board' && activeQuestion ? (
        <div className="space-y-4 rounded-2xl border border-[#38BDF8]/50 bg-[#0C111E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded bg-[#2563EB]/25 px-3 py-1 font-title text-base font-bold text-[#38BDF8] uppercase">
                {activeCategory?.title}
              </span>
              <span className="rounded bg-[#F5B82E]/20 px-3 py-1 font-mono text-sm font-bold text-[#F5B82E]">
                {activeQuestion.points} PTS
              </span>
              <span className="rounded bg-white/10 px-2.5 py-1 font-mono text-xs text-[#B8C1D4]">
                {activeQuestion.isCalculation ? 'CALCULATION (40s)' : 'STANDARD (20s)'}
              </span>
              {activeTeam ? (
                <span className="rounded border border-white/20 px-2.5 py-1 text-xs font-semibold text-white">
                  Answering: {activeTeam.name}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${
                  isExpired || isUrgent ? 'text-[#FF6B6B]' : 'text-[#F4F6FA]'
                }`}
              >
                {formatSeconds(remainingMs)}s
              </span>

              {status === 'running' ? (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TIMER_PAUSE' })}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3 text-xs font-bold text-[#F5B82E]"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      status === 'paused'
                        ? { type: 'TIMER_RESUME' }
                        : {
                            type: 'TIMER_START',
                            durationMs: activeQuestion.isCalculation
                              ? 40000
                              : 20000,
                            context: 'round2',
                          },
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-bold text-white"
                >
                  <Play className="h-3.5 w-3.5" />
                  {status === 'paused' ? 'Resume' : 'Start'}
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'TIMER_RESET',
                    durationMs: activeQuestion.isCalculation ? 40000 : 20000,
                  })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs text-[#B8C1D4]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/12 bg-[#080C16] p-4">
              <div className="font-mono text-[11px] font-bold tracking-wider text-[#B8C1D4] uppercase">
                Question Displayed to Audience
              </div>
              <p className="mt-2 font-grotesk text-lg font-bold text-[#F4F6FA]">
                {activeQuestion.prompt}
              </p>
            </div>

            <div className="rounded-xl border border-[#F5B82E]/40 bg-[#141C2E] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold tracking-wider text-[#F5B82E] uppercase">
                  Host Private Answer Key
                </span>
                <span className="font-mono text-[11px] text-[#B8C1D4]">
                  {round2.answerRevealed ? 'VISIBLE TO AUDIENCE' : 'HIDDEN FROM AUDIENCE'}
                </span>
              </div>
              <p className="mt-2 font-grotesk text-lg font-bold text-[#4ADE80]">
                {activeQuestion.answer}
              </p>
              {activeQuestion.explanation ? (
                <p className="mt-1.5 font-mono text-xs text-[#B8C1D4]">
                  {activeQuestion.explanation}
                </p>
              ) : null}
            </div>
          </div>

          {/* Judging & Reveal Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              {!round2.answerRevealed ? (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'R2_REVEAL_ANSWER' })}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B82E] px-4 text-xs sm:text-sm font-bold text-[#05060A]"
                >
                  <Eye className="h-4 w-4" />
                  Reveal Answer to Audience
                </button>
              ) : null}

              {round2.phase === 'question' ? (
                <>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'R2_MARK_CORRECT' })}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#22C55E] px-4 text-xs sm:text-sm font-bold text-[#05060A]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Correct (+{activeQuestion.points} pts)
                  </button>

                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'R2_MARK_INCORRECT' })}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#DE0202] px-4 text-xs sm:text-sm font-bold text-white"
                  >
                    <XCircle className="h-4 w-4" />
                    Incorrect → Open Steal
                  </button>
                </>
              ) : null}

              {round2.phase === 'incorrect-steal' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#38BDF8] uppercase">
                    <ShieldAlert className="h-4 w-4" />
                    Buzz-In Steal ({Math.round(activeQuestion.points * 0.5)} pts):
                  </span>
                  {teams
                    .filter((t) => t.id !== activeTeamId)
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'R2_AWARD_STEAL', teamId: t.id })
                        }
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#38BDF8]/60 bg-[#2563EB]/30 px-3.5 text-xs font-bold text-white hover:bg-[#2563EB]"
                      >
                        {t.name} Steal (+{Math.round(activeQuestion.points * 0.5)})
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'R2_NO_STEAL' })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3.5 text-xs font-semibold text-[#B8C1D4]"
                  >
                    Nobody Answered (0 pts)
                  </button>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'R2_RETURN_TO_BOARD' })}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-[#141C2E] px-4 text-xs sm:text-sm font-semibold text-white hover:border-[#38BDF8]"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Board
            </button>
          </div>
        </div>
      ) : null}

      {/* 4 x 4 Host Selection Matrix */}
      <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-title text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
            Select Question Tile to Launch on Audience Screen
          </h3>
          <span className="font-mono text-xs text-[#B8C1D4]">
            Click any unplayed tile to open full-screen presentation & auto-start timer
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {round2Categories.slice(0, 4).map((cat) => (
            <div key={cat.id} className="space-y-2.5">
              <div className="rounded-xl border border-[#38BDF8]/35 bg-[#141C2E] px-3 py-2.5 text-center font-title text-base font-bold text-[#F4F6FA] uppercase">
                {cat.title}
              </div>

              {TIERS.map((tier) => {
                const q =
                  round2Questions.find(
                    (item) =>
                      item.categoryId === cat.id &&
                      item.points === tier &&
                      !item.isReserve,
                  ) ??
                  round2Questions.find(
                    (item) => item.categoryId === cat.id && item.points === tier,
                  )

                if (!q) {
                  return (
                    <div
                      key={tier}
                      className="rounded-xl border border-white/8 bg-[#080C16] px-3 py-3 text-center font-mono text-xs text-white/30"
                    >
                      No {tier} Question
                    </div>
                  )
                }

                const played = round2.played[q.id]

                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={Boolean(played)}
                    onClick={() => {
                      dispatch({ type: 'R2_SELECT_TILE', questionId: q.id })
                    }}
                    className={`flex w-full flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                      played
                        ? 'cursor-not-allowed border-white/8 bg-[#07090F] opacity-50'
                        : 'border-white/15 bg-[#080C16] hover:border-[#F5B82E] hover:bg-[#141C2E]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-mono text-lg font-bold text-[#F5B82E] tabular-nums">
                        {tier}
                      </span>
                      {q.isCalculation ? (
                        <span className="inline-flex items-center gap-1 rounded bg-[#2563EB]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                          <Calculator className="h-3 w-3" />
                          40s
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-[#B8C1D4]">
                          20s
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs text-[#B8C1D4]">
                      {q.prompt}
                    </p>
                    {played ? (
                      <span className="mt-1 font-mono text-[10px] font-bold uppercase text-[#4ADE80]">
                        {played.outcome === 'missed'
                          ? 'Played (0 pts)'
                          : `Awarded +${played.awardedPoints}`}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {/* Reserve / Bonus Questions if configured */}
        {reserveQuestions.length > 0 ? (
          <div className="mt-5 border-t border-white/10 pt-4">
            <h4 className="font-mono text-xs font-bold tracking-wider text-[#F5B82E] uppercase">
              Reserve / Bonus Questions
            </h4>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {reserveQuestions.map((q) => {
                const played = round2.played[q.id]
                const cat = round2Categories.find((c) => c.id === q.categoryId)
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={Boolean(played)}
                    onClick={() => {
                      dispatch({ type: 'R2_SELECT_TILE', questionId: q.id })
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#080C16] p-3 text-left hover:border-[#F5B82E] disabled:opacity-45"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-xs text-[#38BDF8]">
                        {cat?.title} • {q.points} pts
                      </div>
                      <div className="truncate text-sm font-medium text-[#F4F6FA]">
                        {q.prompt}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#F5B82E]">
                      {played ? 'USED' : 'LAUNCH'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>

      <ConfirmModal
        open={confirmResetBoard}
        title="Reset Round 2 Board?"
        description="This clears played tile states so all 16 tiles become playable again. Existing team scores are preserved unless you reset scores separately."
        confirmLabel="Reset Board"
        destructive
        onCancel={() => setConfirmResetBoard(false)}
        onConfirm={() => {
          dispatch({ type: 'R2_RESET_BOARD' })
          setConfirmResetBoard(false)
        }}
      />
    </div>
  )
}
