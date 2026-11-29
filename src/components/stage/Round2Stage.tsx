import { AnimatePresence, motion } from 'framer-motion'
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
import { useGame } from '../../store/gameContext'
import type { Round2PointTier } from '../../types/game'
import { BroadcastTimer } from '../shared/BroadcastTimer'
import { TeamScoreStrip } from '../shared/TeamScoreStrip'

const POINT_TIERS: Round2PointTier[] = [100, 200, 300, 400]

interface Round2StageProps {
  showInlineHostControls: boolean
}

export function Round2Stage({ showInlineHostControls }: Round2StageProps) {
  const { state, dispatch, playLocalCue } = useGame()
  const { round2Categories, round2Questions, round2, teams, activeTeamId, timer } =
    state

  const activeTeam = teams.find((t) => t.id === activeTeamId) ?? teams[0]
  const activeQuestion = round2Questions.find(
    (q) => q.id === round2.activeQuestionId,
  )
  const activeCategory = activeQuestion
    ? round2Categories.find((c) => c.id === activeQuestion.categoryId)
    : undefined

  // Board-level stats (non-reserve primary 4x4 grid)
  const gridQuestions = round2Categories.flatMap((cat) =>
    POINT_TIERS.map((tier) =>
      round2Questions.find(
        (q) => q.categoryId === cat.id && q.points === tier && !q.isReserve,
      ) ?? round2Questions.find((q) => q.categoryId === cat.id && q.points === tier),
    ),
  )
  const totalTiles = gridQuestions.filter(Boolean).length
  const playedTiles = gridQuestions.filter(
    (q) => q && Boolean(round2.played[q.id]),
  ).length

  // Full-Screen Question Presentation Mode
  if (round2.phase !== 'board' && activeQuestion) {
    const stealValue = Math.round(activeQuestion.points * 0.5)
    const stealTeam = teams.find((t) => t.id === round2.stealTeamId) ?? null
    const otherTeams = teams.filter((t) => t.id !== activeTeamId)

    return (
      <section className="studio-backdrop-electric relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-5 px-4 py-5 sm:px-10 sm:py-7">
        <div className="mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between gap-5">
          {/* Question Header HUD */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg border border-[#38BDF8]/50 bg-[#2563EB]/20 px-3.5 py-1.5 font-title text-base sm:text-lg font-bold tracking-[0.12em] text-[#38BDF8] uppercase">
                {activeCategory?.title ?? 'Category'}
              </span>

              <span className="rounded-lg border border-[#F5B82E]/60 bg-[#F5B82E]/15 px-3.5 py-1.5 font-mono text-base sm:text-lg font-bold text-[#F5B82E] tabular-nums">
                {activeQuestion.points} PTS
              </span>

              {activeQuestion.isCalculation ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0C111E] px-3 py-1.5 font-mono text-xs sm:text-sm font-semibold text-[#F4F6FA]">
                  <Calculator className="h-4 w-4 text-[#F5B82E]" />
                  CALCULATION • 40s
                </span>
              ) : (
                <span className="rounded-lg border border-white/15 bg-[#0C111E] px-3 py-1.5 font-mono text-xs sm:text-sm font-semibold text-[#B8C1D4]">
                  STANDARD • 20s
                </span>
              )}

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
                    {activeTeam.name}
                  </span>
                </div>
              ) : null}
            </div>

            <BroadcastTimer
              label={activeQuestion.isCalculation ? 'CALC CLOCK' : 'QUESTION CLOCK'}
              size="lg"
            />
          </div>

          {/* Main Dramatic Question & Answer Presentation */}
          <motion.div
            key={activeQuestion.id}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6"
          >
            {/* Question Plate */}
            <div className="rounded-2xl border border-[#38BDF8]/30 bg-[#0C111E] px-8 py-10 text-center shadow-2xl sm:px-12 sm:py-12">
              <h1 className="font-grotesk text-[clamp(1.65rem,3vw,2.85rem)] font-bold leading-snug text-[#F4F6FA]">
                {activeQuestion.prompt}
              </h1>
            </div>

            {/* Steal / Buzz-In Banner */}
            {round2.phase === 'incorrect-steal' ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#38BDF8] bg-[#2563EB]/20 px-6 py-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-6 w-6 text-[#38BDF8] shrink-0" />
                  <div>
                    <div className="font-title text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
                      Incorrect — Steal Buzz-In Open (50% Value: +{stealValue} pts)
                    </div>
                    <p className="text-sm text-[#B8C1D4]">
                      {stealTeam
                        ? `First team to buzz: ${stealTeam.name} — one attempt`
                        : 'First opposing team to buzz gets one steal attempt'}
                    </p>
                  </div>
                </div>
                {stealTeam ? (
                  <span
                    className="rounded-lg border px-4 py-1.5 font-title text-lg font-bold text-white uppercase"
                    style={{
                      borderColor: stealTeam.color,
                      backgroundColor: `${stealTeam.color}30`,
                    }}
                  >
                    Stealing: {stealTeam.name}
                  </span>
                ) : null}
              </div>
            ) : null}

            {/* Answer Reveal Plate */}
            <AnimatePresence>
              {round2.answerRevealed ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-[#F5B82E]/70 bg-[#141C2E] px-8 py-6 text-center"
                >
                  <div className="font-mono text-xs font-bold tracking-[0.2em] text-[#F5B82E] uppercase">
                    Official Answer
                  </div>
                  <p className="mt-2 font-grotesk text-[clamp(1.35rem,2.3vw,2.2rem)] font-bold text-[#F4F6FA]">
                    {activeQuestion.answer}
                  </p>
                  {activeQuestion.explanation ? (
                    <p className="mt-2 font-mono text-sm text-[#B8C1D4]">
                      {activeQuestion.explanation}
                    </p>
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Resolution Banner */}
            {round2.phase === 'resolved' && round2.resolutionMessage ? (
              <div
                className={`flex items-center justify-center gap-3 rounded-xl border px-6 py-4 font-title text-xl sm:text-2xl font-bold tracking-wide uppercase ${
                  round2.resolutionOutcome === 'correct'
                    ? 'border-[#22C55E] bg-[#0F241B] text-[#4ADE80]'
                    : round2.resolutionOutcome === 'steal'
                      ? 'border-[#38BDF8] bg-[#132544] text-[#38BDF8]'
                      : 'border-white/20 bg-[#0C111E] text-[#B8C1D4]'
                }`}
              >
                {round2.resolutionOutcome === 'missed' ? (
                  <XCircle className="h-6 w-6" />
                ) : (
                  <CheckCircle2 className="h-6 w-6" />
                )}
                <span>{round2.resolutionMessage}</span>
              </div>
            ) : null}
          </motion.div>

          {/* Inline Host Quick Controls for Single-Window Mode */}
          {showInlineHostControls ? (
            <div className="rounded-xl border border-white/15 bg-[#0C111E]/95 p-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {timer.status === 'running' ? (
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'TIMER_PAUSE' })}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3 text-xs font-semibold text-[#F5B82E]"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          timer.status === 'paused'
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
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA]"
                    >
                      <Play className="h-3.5 w-3.5 text-[#38BDF8]" />
                      {timer.status === 'paused' ? 'Resume' : 'Start Timer'}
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
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141C2E] px-2.5 text-xs text-[#B8C1D4] hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>

                  {!round2.answerRevealed ? (
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'R2_REVEAL_ANSWER' })}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F5B82E] px-3.5 text-xs font-bold text-[#05060A]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Reveal Answer
                    </button>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {round2.phase === 'question' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'R2_MARK_CORRECT' })}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22C55E] px-3.5 text-xs font-bold text-[#05060A]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correct (+{activeQuestion.points})
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'R2_MARK_INCORRECT' })}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#DE0202] px-3.5 text-xs font-bold text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Incorrect (Steal)
                      </button>
                    </>
                  ) : null}

                  {round2.phase === 'incorrect-steal' ? (
                    <>
                      {otherTeams.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            dispatch({ type: 'R2_AWARD_STEAL', teamId: t.id })
                          }
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#38BDF8]/50 bg-[#2563EB]/25 px-3 text-xs font-bold text-[#F4F6FA] hover:bg-[#2563EB]/45"
                        >
                          Steal: {t.name} (+{stealValue})
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'R2_NO_STEAL' })}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#B8C1D4]"
                      >
                        No Steal (0 pts)
                      </button>
                    </>
                  ) : null}

                  <button
                    type="button"
                    disabled={state.undoStack.length === 0}
                    onClick={() => {
                      playLocalCue('click')
                      dispatch({ type: 'UNDO_LAST_SCORE' })
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141C2E] px-2.5 text-xs text-[#B8C1D4] disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Undo
                  </button>

                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'R2_RETURN_TO_BOARD' })}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-[#141C2E] px-3.5 text-xs font-semibold text-white hover:border-[#38BDF8]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Return to Board
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <TeamScoreStrip
            roundScope="round2"
            highlightTeamId={
              round2.stealTeamId ? round2.stealTeamId : activeTeamId
            }
          />
        </div>
      </section>
    )
  }

  // 4 x 4 Interactive Board View
  return (
    <section className="studio-backdrop-electric relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-4 px-4 py-4 sm:px-8 sm:py-6">
      <div className="mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between gap-4">
        {/* Board Header HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg border border-[#38BDF8]/50 bg-[#2563EB]/20 px-3 py-1.5 font-mono text-xs sm:text-sm font-bold tracking-[0.16em] text-[#38BDF8] uppercase">
              Round 02 • The Project Board
            </span>

            <span className="rounded-lg border border-white/12 bg-[#0C111E] px-3 py-1.5 font-mono text-xs sm:text-sm font-semibold text-[#B8C1D4] tabular-nums">
              {totalTiles - playedTiles} of {totalTiles} Remaining
            </span>
          </div>

          {activeTeam ? (
            <div
              className="inline-flex items-center gap-2 rounded-lg border bg-[#0C111E] px-4 py-2"
              style={{ borderColor: activeTeam.color }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeTeam.color }}
              />
              <span className="font-title text-base sm:text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
                Selecting Team: {activeTeam.name}
              </span>
            </div>
          ) : null}
        </div>

        {/* 4 x 4 Category Matrix */}
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {round2Categories.slice(0, 4).map((category) => (
            <div key={category.id} className="flex flex-col gap-3">
              {/* Category Header Plate */}
              <div className="flex min-h-[68px] items-center justify-center rounded-xl border border-[#38BDF8]/40 border-t-2 border-t-[#38BDF8] bg-[#0C111E] px-4 py-3 text-center">
                <h2 className="font-title text-xl sm:text-2xl font-bold tracking-wide text-[#F4F6FA] uppercase leading-tight">
                  {category.title}
                </h2>
              </div>

              {/* 100 / 200 / 300 / 400 Tiles */}
              <div className="grid flex-1 grid-rows-4 gap-3">
                {POINT_TIERS.map((tier) => {
                  const q =
                    round2Questions.find(
                      (item) =>
                        item.categoryId === category.id &&
                        item.points === tier &&
                        !item.isReserve,
                    ) ??
                    round2Questions.find(
                      (item) =>
                        item.categoryId === category.id && item.points === tier,
                    )

                  if (!q) {
                    return (
                      <div
                        key={tier}
                        className="flex min-h-[82px] items-center justify-center rounded-xl border border-white/8 bg-[#07090F] font-mono text-xs text-white/30"
                      >
                        EMPTY
                      </div>
                    )
                  }

                  const playedRecord = round2.played[q.id]
                  const isPlayed = Boolean(playedRecord)
                  const awardedTeam = playedRecord?.awardedTeamId
                    ? teams.find((t) => t.id === playedRecord.awardedTeamId)
                    : null

                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={isPlayed || !showInlineHostControls}
                      onClick={() => {
                        if (!isPlayed && showInlineHostControls) {
                          dispatch({ type: 'R2_SELECT_TILE', questionId: q.id })
                        }
                      }}
                      className={`group relative flex min-h-[82px] flex-col items-center justify-center rounded-xl border px-4 py-3 transition-[border-color,background-color,transform] duration-150 ${
                        isPlayed
                          ? 'cursor-not-allowed border-white/8 bg-[#07090F] opacity-55'
                          : showInlineHostControls
                            ? 'border-white/15 bg-[#0C111E] hover:border-[#F5B82E] hover:bg-[#141C2E] active:scale-[0.97]'
                            : 'cursor-default border-white/15 bg-[#0C111E]'
                      }`}
                    >
                      {isPlayed ? (
                        <div className="flex flex-col items-center gap-1 text-center">
                          <span className="font-mono text-lg font-bold text-white/30 line-through tabular-nums">
                            {tier}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                              playedRecord.outcome === 'correct'
                                ? 'bg-[#22C55E]/15 text-[#4ADE80]'
                                : playedRecord.outcome === 'steal'
                                  ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                                  : 'bg-white/10 text-[#B8C1D4]'
                            }`}
                          >
                            {awardedTeam
                              ? `${awardedTeam.name} +${playedRecord.awardedPoints}`
                              : 'Missed'}
                          </span>
                        </div>
                      ) : (
                        <>
                          <span className="font-display text-4xl sm:text-5xl tracking-wide text-[#F5B82E] tabular-nums transition-transform duration-150 group-hover:scale-105">
                            {tier}
                          </span>
                          {q.isCalculation ? (
                            <span className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold tracking-wider text-[#B8C1D4]">
                              <Calculator className="h-3 w-3 text-[#38BDF8]" />
                              40s CALC
                            </span>
                          ) : null}
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Team Score Strip */}
        <TeamScoreStrip
          roundScope="round2"
          selectable={showInlineHostControls}
          onSelectTeam={(teamId) => dispatch({ type: 'SET_ACTIVE_TEAM', teamId })}
        />
      </div>
    </section>
  )
}
