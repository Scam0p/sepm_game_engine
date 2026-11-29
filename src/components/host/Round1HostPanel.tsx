import { useState } from 'react'
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Undo2,
} from 'lucide-react'
import { useGame, useLiveTimer } from '../../store/gameContext'
import { formatSeconds } from '../../utils/gameHelpers'
import { ConfirmModal } from '../shared/ConfirmModal'

export function Round1HostPanel() {
  const { state, dispatch, playLocalCue } = useGame()
  const { remainingMs, isUrgent, isExpired, status } = useLiveTimer()
  const { round1, round1Questions, teams, activeTeamId } = state
  const [confirmResetBoard, setConfirmResetBoard] = useState(false)
  const [customPoints, setCustomPoints] = useState('')

  const currentQ =
    round1Questions[round1.currentQuestionIndex] ?? round1Questions[0]
  const activeTeam = teams.find((t) => t.id === activeTeamId) ?? teams[0]
  const stealTeam = teams.find((t) => t.id === round1.stealTeamId) ?? null

  if (!currentQ) {
    return (
      <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-6 text-sm text-[#B8C1D4]">
        No Round 1 questions exist yet. Add questions in the Question & Answer Editor tab.
      </div>
    )
  }

  const matchedPoints = currentQ.answers
    .filter((a) => round1.matchedSlotIds.includes(a.id))
    .reduce((sum, a) => sum + a.points, 0)

  const revealedCount = round1.revealedSlotIds.length
  const matchedCount = round1.matchedSlotIds.length
  const stealEligible = revealedCount > 0 && matchedCount < 2

  return (
    <div className="space-y-5">
      {/* Top Question Switcher + Clock */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_auto]">
        <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#DE0202]/20 px-2.5 py-1 font-mono text-xs font-bold text-[#FF7A7A] uppercase">
                Round 01 • The Crowd Knows
              </span>
              <span className="font-mono text-xs text-[#B8C1D4] tabular-nums">
                Q{round1.currentQuestionIndex + 1} / {round1Questions.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Select Round 1 Question"
                value={round1.currentQuestionIndex}
                onChange={(e) =>
                  dispatch({
                    type: 'R1_SELECT_QUESTION',
                    index: Number(e.target.value),
                  })
                }
                className="h-9 max-w-[260px] rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-medium text-[#F4F6FA]"
              >
                {round1Questions.map((q, i) => (
                  <option key={q.id} value={i}>
                    Q{i + 1}: {q.prompt.slice(0, 44)}
                    {q.prompt.length > 44 ? '...' : ''}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={round1.currentQuestionIndex === 0}
                onClick={() => dispatch({ type: 'R1_PREV_QUESTION' })}
                aria-label="Previous question"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#141C2E] text-[#F4F6FA] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={round1.currentQuestionIndex >= round1Questions.length - 1}
                onClick={() => dispatch({ type: 'R1_NEXT_QUESTION' })}
                aria-label="Next question"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#141C2E] text-[#F4F6FA] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <p className="mt-3 font-grotesk text-lg sm:text-xl font-bold text-[#F4F6FA]">
            {currentQ.prompt}
          </p>

          <p className="mt-2 text-xs text-[#B8C1D4]">
            Rule guide: 30s discussion → Spokesperson gives top 3 answers → Mark matches. If &lt; 2 matches, allow 1 steal attempt.
          </p>
        </div>

        {/* Discussion Timer Controls */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:min-w-[270px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold tracking-wider text-[#B8C1D4] uppercase">
              Discussion Clock
            </span>
            <span
              className={`font-mono text-3xl font-bold tabular-nums ${
                isExpired || isUrgent ? 'text-[#FF6B6B]' : 'text-[#F4F6FA]'
              }`}
            >
              {formatSeconds(remainingMs)}s
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {status === 'running' ? (
              <button
                type="button"
                onClick={() => dispatch({ type: 'TIMER_PAUSE' })}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3 text-xs font-bold text-[#F5B82E]"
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
                      : { type: 'TIMER_START', durationMs: 30000, context: 'round1' },
                  )
                }
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                <Play className="h-3.5 w-3.5" />
                {status === 'paused' ? 'Resume' : 'Start 30s'}
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                dispatch({ type: 'TIMER_RESET', durationMs: 30000 })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-medium text-[#B8C1D4] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Host Answer Key & Reveal Matrix */}
      <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-title text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
              Host Answer Key ({revealedCount}/5 Revealed • {matchedCount}/5 Matched)
            </h3>
            <p className="text-xs text-[#B8C1D4]">
              Host always sees all 5 answers below. Reveal or mark matched individually as the spokesperson responds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'R1_REVEAL_NEXT' })}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
            >
              <Eye className="h-3.5 w-3.5" />
              Reveal Next Answer
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetBoard(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-medium text-[#B8C1D4] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Hide All Slots
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {currentQ.answers.map((ans, idx) => {
            const isRevealed = round1.revealedSlotIds.includes(ans.id)
            const isMatched = round1.matchedSlotIds.includes(ans.id)

            return (
              <div
                key={ans.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                  isMatched
                    ? 'border-[#22C55E]/70 bg-[#0F241B]'
                    : isRevealed
                      ? 'border-[#F5B82E]/50 bg-[#141C2E]'
                      : 'border-white/10 bg-[#080C16]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 font-mono text-sm font-bold text-[#F5B82E]">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-grotesk text-sm sm:text-base font-semibold text-[#F4F6FA]">
                      {ans.text}
                    </div>
                    <div className="font-mono text-xs text-[#F5B82E] tabular-nums">
                      {ans.points} pts
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'R1_TOGGLE_REVEAL', answerId: ans.id })
                    }
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      isRevealed
                        ? 'border-[#F5B82E]/50 bg-[#F5B82E]/15 text-[#F5B82E]'
                        : 'border-white/15 bg-[#141C2E] text-[#F4F6FA] hover:border-[#38BDF8]'
                    }`}
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Reveal
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'R1_TOGGLE_MATCHED', answerId: ans.id })
                    }
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      isMatched
                        ? 'border-[#22C55E] bg-[#22C55E] text-[#05060A]'
                        : 'border-white/15 bg-[#141C2E] text-[#B8C1D4] hover:border-[#22C55E] hover:text-white'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    {isMatched ? 'Matched' : 'Mark Match'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Scoring & Steal Award Controls */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Award to Active Team */}
        <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
          <h3 className="font-title text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
            Award Points
          </h3>
          <p className="mt-1 text-xs text-[#B8C1D4]">
            Matched Pot: <strong className="text-[#F5B82E]">{matchedPoints} pts</strong>
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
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
                {t.name}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!activeTeam || matchedPoints <= 0}
              onClick={() => {
                if (activeTeam && matchedPoints > 0) {
                  dispatch({
                    type: 'R1_AWARD_POINTS',
                    teamId: activeTeam.id,
                    points: matchedPoints,
                  })
                }
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#22C55E] px-4 text-xs sm:text-sm font-bold text-[#05060A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Award className="h-4 w-4" />
              Award {matchedPoints} pts to {activeTeam?.name}
            </button>

            <button
              type="button"
              disabled={state.undoStack.length === 0}
              onClick={() => {
                playLocalCue('click')
                dispatch({ type: 'UNDO_LAST_SCORE' })
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA] disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
              Undo Last Score
            </button>
          </div>
        </div>

        {/* Steal Attempt & Custom Award */}
        <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
              Steal Attempt & Custom Award
            </h3>
            {stealEligible ? (
              <span className="rounded border border-[#38BDF8]/50 bg-[#2563EB]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#38BDF8]">
                Steal Eligible
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {teams
              .filter((t) => t.id !== activeTeamId)
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'R1_SET_STEAL_TEAM',
                      teamId: round1.stealTeamId === t.id ? null : t.id,
                    })
                  }
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold ${
                    round1.stealTeamId === t.id
                      ? 'border-[#38BDF8] bg-[#2563EB]/25 text-[#38BDF8]'
                      : 'border-white/12 bg-[#080C16] text-[#B8C1D4]'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {t.name}
                </button>
              ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input
              type="number"
              min={1}
              step={1}
              value={customPoints}
              onChange={(e) => setCustomPoints(e.target.value)}
              placeholder="Custom pts (e.g. 30)"
              aria-label="Custom points to award"
              className="h-10 w-40 rounded-lg border border-white/15 bg-[#141C2E] px-3 font-mono text-sm text-[#F4F6FA]"
            />

            <button
              type="button"
              disabled={!stealTeam && !activeTeam}
              onClick={() => {
                const target = stealTeam ?? activeTeam
                const pts = Number(customPoints) || matchedPoints
                if (target && pts > 0) {
                  dispatch({
                    type: 'R1_AWARD_POINTS',
                    teamId: target.id,
                    points: pts,
                    isSteal: Boolean(stealTeam),
                  })
                  setCustomPoints('')
                }
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[#1D4ED8]"
            >
              Award to {stealTeam ? `${stealTeam.name} (Steal)` : activeTeam?.name}
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmResetBoard}
        title="Hide All Round 1 Answer Slots?"
        description="This hides all revealed and matched answer slots for the current question without altering team scores."
        confirmLabel="Hide All Slots"
        destructive={false}
        onCancel={() => setConfirmResetBoard(false)}
        onConfirm={() => {
          dispatch({ type: 'R1_RESET_BOARD' })
          setConfirmResetBoard(false)
        }}
      />
    </div>
  )
}
