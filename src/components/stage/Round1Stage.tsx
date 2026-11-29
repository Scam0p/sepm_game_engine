import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Undo2,
} from 'lucide-react'
import { useGame } from '../../store/gameContext'
import { BroadcastTimer } from '../shared/BroadcastTimer'
import { TeamScoreStrip } from '../shared/TeamScoreStrip'

interface Round1StageProps {
  showInlineHostControls: boolean
}

export function Round1Stage({ showInlineHostControls }: Round1StageProps) {
  const { state, dispatch, playLocalCue } = useGame()
  const { round1, round1Questions, teams, activeTeamId, timer } = state

  const currentQ =
    round1Questions[round1.currentQuestionIndex] ?? round1Questions[0]
  const activeTeam = teams.find((t) => t.id === activeTeamId) ?? teams[0]
  const stealTeam = teams.find((t) => t.id === round1.stealTeamId) ?? null

  if (!currentQ) {
    return (
      <div className="flex min-h-[calc(100svh-57px)] items-center justify-center p-8 text-center">
        <p className="text-lg text-[#B8C1D4]">
          No Round 1 questions configured. Open Host Control to add questions.
        </p>
      </div>
    )
  }

  const matchedAnswers = currentQ.answers.filter((a) =>
    round1.matchedSlotIds.includes(a.id),
  )
  const matchedPoints = matchedAnswers.reduce((sum, a) => sum + a.points, 0)
  const revealedCount = round1.revealedSlotIds.length
  const matchedCount = round1.matchedSlotIds.length
  const stealEligible = revealedCount > 0 && matchedCount < 2

  return (
    <section className="studio-backdrop-crimson relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-4 px-4 py-4 sm:px-8 sm:py-6">
      <div className="mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between gap-4">
        {/* Top Broadcast HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg border border-[#DE0202]/60 bg-[#DE0202]/15 px-3 py-1.5 font-mono text-xs sm:text-sm font-bold tracking-[0.16em] text-[#FF7A7A] uppercase">
              Round 01 • The Crowd Knows
            </span>

            <span className="rounded-lg border border-white/12 bg-[#0C111E] px-3 py-1.5 font-mono text-xs sm:text-sm font-semibold text-[#B8C1D4] tabular-nums">
              Question {round1.currentQuestionIndex + 1} of {round1Questions.length}
            </span>

            {activeTeam ? (
              <div
                className="inline-flex items-center gap-2 rounded-lg border bg-[#0C111E] px-3.5 py-1.5"
                style={{ borderColor: activeTeam.color }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: activeTeam.color }}
                />
                <span className="font-title text-base sm:text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
                  Playing: {activeTeam.name}
                </span>
              </div>
            ) : null}

            {stealTeam ? (
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#38BDF8] bg-[#2563EB]/20 px-3.5 py-1.5">
                <ShieldAlert className="h-4 w-4 text-[#38BDF8]" />
                <span className="font-title text-base sm:text-lg font-bold tracking-wide text-[#38BDF8] uppercase">
                  Steal Attempt: {stealTeam.name}
                </span>
              </div>
            ) : null}
          </div>

          <BroadcastTimer label="DISCUSSION" size="md" />
        </div>

        {/* Question + 5 Answer Slots */}
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-4">
          <div className="rounded-2xl border border-white/15 bg-[#0C111E] px-6 py-5 shadow-xl sm:px-8 sm:py-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <span className="font-mono text-xs font-semibold tracking-[0.16em] text-[#F5B82E] uppercase">
                Identify the Top 5 Answers
              </span>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs sm:text-sm tabular-nums">
                <span className="rounded bg-white/8 px-2.5 py-1 text-[#F4F6FA]">
                  Matched: <strong>{matchedCount}</strong> / {currentQ.answers.length}
                </span>
                <span className="rounded bg-[#F5B82E]/15 px-2.5 py-1 font-bold text-[#F5B82E]">
                  Question Pot: {matchedPoints} pts
                </span>
                {stealEligible ? (
                  <span className="rounded border border-[#38BDF8]/50 bg-[#2563EB]/20 px-2.5 py-1 font-semibold text-[#38BDF8]">
                    Steal Window Open (&lt;2 Matches)
                  </span>
                ) : null}
              </div>
            </div>

            <h1 className="mt-4 font-grotesk text-[clamp(1.35rem,2.4vw,2.25rem)] font-bold leading-snug text-[#F4F6FA]">
              {currentQ.prompt}
            </h1>
          </div>

          {/* Five Large Horizontal Numbered Answer Slots */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {currentQ.answers.map((ans, idx) => {
              const isRevealed = round1.revealedSlotIds.includes(ans.id)
              const isMatched = round1.matchedSlotIds.includes(ans.id)

              return (
                <div
                  key={ans.id}
                  onClick={
                    showInlineHostControls
                      ? () => {
                          if (!isRevealed) {
                            dispatch({ type: 'R1_TOGGLE_REVEAL', answerId: ans.id })
                          } else {
                            dispatch({ type: 'R1_TOGGLE_MATCHED', answerId: ans.id })
                          }
                        }
                      : undefined
                  }
                  role={showInlineHostControls ? 'button' : undefined}
                  tabIndex={showInlineHostControls ? 0 : undefined}
                  onKeyDown={
                    showInlineHostControls
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            if (!isRevealed) {
                              dispatch({ type: 'R1_TOGGLE_REVEAL', answerId: ans.id })
                            } else {
                              dispatch({ type: 'R1_TOGGLE_MATCHED', answerId: ans.id })
                            }
                          }
                        }
                      : undefined
                  }
                  className={`relative flex min-h-[64px] sm:min-h-[72px] items-stretch overflow-hidden rounded-xl border transition-[border-color,background-color,transform] duration-200 ${
                    isMatched
                      ? 'border-[#22C55E] bg-[#0F241B]'
                      : isRevealed
                        ? 'border-[#F5B82E]/60 bg-[#141C2E]'
                        : 'border-white/12 bg-[#0C111E]'
                  } ${
                    showInlineHostControls
                      ? 'cursor-pointer hover:border-white/35 active:scale-[0.995]'
                      : ''
                  }`}
                >
                  {/* Numbered Index Block */}
                  <div
                    className={`flex w-16 sm:w-20 shrink-0 items-center justify-center border-r font-display text-3xl sm:text-4xl tabular-nums ${
                      isMatched
                        ? 'border-[#22C55E]/40 bg-[#22C55E]/20 text-[#4ADE80]'
                        : isRevealed
                          ? 'border-white/12 bg-[#1A2540] text-[#F5B82E]'
                          : 'border-white/10 bg-[#080C16] text-[#B8C1D4]'
                    }`}
                  >
                    {idx + 1}
                  </div>

                  {/* Answer Content / Hidden Shutter */}
                  <div className="flex flex-1 items-center justify-between gap-4 px-5 py-3">
                    <AnimatePresence mode="wait" initial={false}>
                      {isRevealed ? (
                        <motion.div
                          key="revealed"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="flex flex-1 items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-grotesk text-lg sm:text-2xl font-bold text-[#F4F6FA]">
                              {ans.text}
                            </span>
                            {isMatched ? (
                              <span className="inline-flex items-center gap-1 rounded bg-[#22C55E]/20 px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#4ADE80] uppercase shrink-0">
                                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                Matched
                              </span>
                            ) : null}
                          </div>

                          <div
                            className={`flex min-w-[74px] sm:min-w-[88px] items-center justify-center rounded-lg border px-3 py-1.5 font-mono text-2xl sm:text-3xl font-bold tabular-nums shrink-0 ${
                              isMatched
                                ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#4ADE80]'
                                : 'border-[#F5B82E]/40 bg-[#F5B82E]/10 text-[#F5B82E]'
                            }`}
                          >
                            {ans.points}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="hidden"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="flex flex-1 items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 text-[#B8C1D4]/70">
                            <Lock className="h-4 w-4" />
                            <span className="font-mono text-sm sm:text-base tracking-[0.18em] uppercase">
                              Locked Answer Slot #{idx + 1}
                            </span>
                          </div>
                          <span className="font-mono text-xl font-bold text-white/25 tabular-nums">
                            —
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Live feedback banner */}
          {round1.lastFeedback ? (
            <div className="flex items-center justify-center">
              <div className="rounded-lg border border-white/15 bg-[#0C111E] px-4 py-2 font-mono text-xs sm:text-sm font-semibold text-[#F5B82E]">
                {round1.lastFeedback.text}
              </div>
            </div>
          ) : null}
        </div>

        {/* Inline Quick Controls for Single-Window Mode (Never shown in Audience mode or Presentation Lock) */}
        {showInlineHostControls ? (
          <div className="rounded-xl border border-white/15 bg-[#0C111E]/95 p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'R1_REVEAL_NEXT' })}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Reveal Next
                </button>

                {timer.status === 'running' ? (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'TIMER_PAUSE' })}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3 text-xs font-semibold text-[#F5B82E]"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    Pause 30s
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        timer.status === 'paused'
                          ? { type: 'TIMER_RESUME' }
                          : { type: 'TIMER_START', durationMs: 30000, context: 'round1' },
                      )
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA] hover:border-[#38BDF8]"
                  >
                    <Play className="h-3.5 w-3.5 text-[#38BDF8]" />
                    {timer.status === 'paused' ? 'Resume' : 'Start 30s'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'TIMER_RESET', durationMs: 30000 })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141C2E] px-2.5 text-xs font-medium text-[#B8C1D4] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Clock
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={matchedPoints <= 0 || !activeTeam}
                  onClick={() => {
                    if (activeTeam && matchedPoints > 0) {
                      dispatch({
                        type: 'R1_AWARD_POINTS',
                        teamId: activeTeam.id,
                        points: matchedPoints,
                      })
                    }
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22C55E] px-3 text-xs font-bold text-[#05060A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Award className="h-3.5 w-3.5" />
                  Award {matchedPoints} pts to {activeTeam?.name}
                </button>

                <button
                  type="button"
                  disabled={state.undoStack.length === 0}
                  onClick={() => {
                    playLocalCue('click')
                    dispatch({ type: 'UNDO_LAST_SCORE' })
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-medium text-[#F4F6FA] disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  Undo
                </button>

                <div className="flex items-center gap-1 border-l border-white/12 pl-2">
                  <button
                    type="button"
                    disabled={round1.currentQuestionIndex === 0}
                    onClick={() => dispatch({ type: 'R1_PREV_QUESTION' })}
                    aria-label="Previous question"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#141C2E] text-[#F4F6FA] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={round1.currentQuestionIndex >= round1Questions.length - 1}
                    onClick={() => dispatch({ type: 'R1_NEXT_QUESTION' })}
                    aria-label="Next question"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#141C2E] text-[#F4F6FA] disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Bottom Team Score Strip */}
        <TeamScoreStrip
          roundScope="round1"
          highlightTeamId={stealTeam ? stealTeam.id : activeTeamId}
          selectable={showInlineHostControls}
          onSelectTeam={(teamId) => dispatch({ type: 'SET_ACTIVE_TEAM', teamId })}
        />
      </div>
    </section>
  )
}
