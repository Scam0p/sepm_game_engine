import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  EyeOff,
  Handshake,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Swords,
  Undo2,
  XCircle,
} from 'lucide-react'
import { useGame, useLiveTimer } from '../../store/gameContext'
import type { Round3OptionKey } from '../../types/game'
import { formatSeconds, resolveSplitOrStealPayout } from '../../utils/gameHelpers'
import { ConfirmModal } from '../shared/ConfirmModal'

const OPTIONS: Round3OptionKey[] = ['A', 'B', 'C', 'D']

export function Round3HostPanel() {
  const { state, dispatch, playLocalCue } = useGame()
  const { remainingMs, isUrgent, isExpired, status } = useLiveTimer()
  const { round3, round3Questions, teams } = state

  const [maskDecisions, setMaskDecisions] = useState(true)
  const [confirmReset, setConfirmReset] = useState(false)

  const matchPair =
    round3.activeMatch === 1 ? round3.match1Teams : round3.match2Teams
  const teamA = teams.find((t) => t.id === matchPair[0]) ?? teams[0]
  const teamB = teams.find((t) => t.id === matchPair[1]) ?? teams[1] ?? teams[0]

  const matchQuestions = round3Questions.filter(
    (q) => q.matchSet === round3.activeMatch,
  )
  const totalQuestions = Math.min(6, matchQuestions.length)
  const currentQ = matchQuestions[round3.questionIndex] ?? matchQuestions[0]
  const answeringTeam = round3.questionIndex % 2 === 0 ? teamA : teamB

  const outcome = round3.matchOutcomes[round3.activeMatch]
  const bothDecisionsLocked = Boolean(round3.teamADecision && round3.teamBDecision)

  const quizDuration = round3.phase === 'split-or-steal' ? 30000 : 20000

  return (
    <div className="space-y-5">
      {/* Match Selector & Pairings Bar */}
      <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-title text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
              Round 03 • Trust Issues Control
            </h3>
            <p className="text-xs text-[#B8C1D4]">
              Match 1 (Team 1 vs Team 2) & Match 2 (Team 3 vs Team 4) • 6 Questions each (+100 PC, max 600 PC) → 30s Split or Steal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              onClick={() => setConfirmReset(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DE0202]/40 bg-[#DE0202]/15 px-3 text-xs font-semibold text-[#FF8080] hover:bg-[#DE0202]/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Round 3
            </button>
          </div>
        </div>

        {/* Match Launchers & Team Pairings */}
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {([1, 2] as const).map((mId) => {
            const pair = mId === 1 ? round3.match1Teams : round3.match2Teams
            const isCurrent = round3.activeMatch === mId && round3.phase !== 'summary'
            const hasStartedThisMatch =
              isCurrent &&
              (round3.questionIndex > 0 ||
                round3.pot > 0 ||
                round3.answerChecked ||
                round3.selectedOption !== null ||
                round3.phase !== 'quiz' ||
                status !== 'idle')
            const done = round3.matchOutcomes[mId]
            return (
              <div
                key={mId}
                className={`rounded-xl border p-3.5 ${
                  isCurrent
                    ? 'border-[#F5B82E] bg-[#141C2E]'
                    : 'border-white/10 bg-[#080C16]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#F5B82E] uppercase">
                      Match 0{mId}
                    </span>
                    {done ? (
                      <span className="rounded bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
                        Completed ({done.potAmount} PC)
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'R3_START_MATCH', matchId: mId })}
                    className={`h-8 rounded-lg px-3 text-xs font-bold ${
                      hasStartedThisMatch
                        ? 'border border-[#F5B82E]/50 bg-[#141C2E] text-[#F5B82E] hover:bg-[#F5B82E]/15'
                        : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                    }`}
                  >
                    {hasStartedThisMatch ? `Restart Match 0${mId}` : `Start Match 0${mId}`}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <select
                    aria-label={`Match ${mId} first team`}
                    value={pair[0]}
                    onChange={(e) =>
                      dispatch({
                        type: 'R3_SET_MATCH_TEAMS',
                        matchId: mId,
                        teamAId: e.target.value,
                        teamBId: pair[1],
                      })
                    }
                    className="h-8 rounded-lg border border-white/15 bg-[#0C111E] px-2 text-xs text-[#F4F6FA]"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Match ${mId} second team`}
                    value={pair[1]}
                    onChange={(e) =>
                      dispatch({
                        type: 'R3_SET_MATCH_TEAMS',
                        matchId: mId,
                        teamAId: pair[0],
                        teamBId: e.target.value,
                      })
                    }
                    className="h-8 rounded-lg border border-white/15 bg-[#0C111E] px-2 text-xs text-[#F4F6FA]"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* PHASE 1: KBC QUIZ CONTROLS */}
      {round3.phase === 'quiz' && currentQ ? (
        <div className="space-y-4 rounded-2xl border border-[#F5B82E]/50 bg-[#0C111E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded bg-[#F5B82E]/20 px-3 py-1 font-mono text-xs font-bold text-[#F5B82E] uppercase">
                Match 0{round3.activeMatch} • Q{round3.questionIndex + 1} / {totalQuestions}
              </span>
              <span className="rounded border border-[#38BDF8]/50 bg-[#2563EB]/20 px-3 py-1 font-title text-sm font-bold text-[#38BDF8] uppercase">
                Turn: {answeringTeam?.name}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded bg-white/8 px-3 py-1 font-mono text-sm font-bold text-[#F5B82E] tabular-nums">
                <Coins className="h-3.5 w-3.5" />
                Pot: {round3.pot} / 600 PC
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span
                className={`font-mono text-2xl font-bold tabular-nums ${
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
                            durationMs: quizDuration,
                            context: 'round3-quiz',
                          },
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-bold text-white"
                >
                  <Play className="h-3.5 w-3.5" />
                  {status === 'paused' ? 'Resume' : 'Start 20s'}
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  dispatch({ type: 'TIMER_RESET', durationMs: 20000 })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs text-[#B8C1D4]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#080C16] p-4">
            <div className="font-mono text-[11px] font-bold tracking-wider text-[#B8C1D4] uppercase">
              Question ({answeringTeam?.name})
            </div>
            <p className="mt-1.5 font-grotesk text-lg font-bold text-[#F4F6FA]">
              {currentQ.prompt}
            </p>
          </div>

          {/* Host Option Selector (Private Key shows Correct Answer) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {OPTIONS.map((key) => {
              const isSelected = round3.selectedOption === key
              const isTrueAnswer = currentQ.correctOption === key

              return (
                <button
                  key={key}
                  type="button"
                  disabled={round3.answerChecked}
                  onClick={() => dispatch({ type: 'R3_LOCK_OPTION', option: key })}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#F5B82E] bg-[#241D0D]'
                      : isTrueAnswer
                        ? 'border-[#22C55E]/45 bg-[#0C1C16]'
                        : 'border-white/12 bg-[#080C16] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${
                        isSelected
                          ? 'bg-[#F5B82E] text-[#05060A]'
                          : 'bg-white/10 text-[#F4F6FA]'
                      }`}
                    >
                      {key}
                    </span>
                    <span className="text-sm font-semibold text-[#F4F6FA]">
                      {currentQ.options[key]}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isTrueAnswer ? (
                      <span className="rounded bg-[#22C55E]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80] uppercase">
                        Key
                      </span>
                    ) : null}
                    {isSelected ? (
                      <span className="rounded bg-[#F5B82E]/25 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F5B82E] uppercase">
                        Locked
                      </span>
                    ) : null}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!round3.answerChecked ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!round3.selectedOption}
                  onClick={() => dispatch({ type: 'R3_SUBMIT_ANSWER' })}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B82E] px-5 text-xs sm:text-sm font-bold text-[#05060A] disabled:opacity-40"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Submit & Reveal ({round3.selectedOption ?? 'Select Option'})
                </button>

                <button
                  type="button"
                  onClick={() => dispatch({ type: 'R3_TIMEOUT_NO_ANSWER' })}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#DE0202]/50 bg-[#DE0202]/15 px-4 text-xs sm:text-sm font-semibold text-[#FF8080]"
                >
                  <XCircle className="h-4 w-4" />
                  Time Up / No Answer (+0 PC)
                </button>
              </div>
            ) : (
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                <span
                  className={`font-mono text-sm font-bold ${
                    round3.lastAnswerCorrect ? 'text-[#4ADE80]' : 'text-[#FF8080]'
                  }`}
                >
                  {round3.lastAnswerCorrect
                    ? `Correct! Pot increased to ${round3.pot} PC.`
                    : `Incorrect (+0 PC). Correct answer was Option ${currentQ.correctOption}.`}
                </span>

                <button
                  type="button"
                  onClick={() => dispatch({ type: 'R3_NEXT_QUESTION' })}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-5 text-xs sm:text-sm font-bold text-white"
                >
                  <span>
                    {round3.questionIndex + 1 >= totalQuestions
                      ? 'Finish Q6 → Pot Transition'
                      : `Next Question (Q${round3.questionIndex + 2})`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* PHASE 2: POT READY TRANSITION */}
      {round3.phase === 'pot-ready' ? (
        <div className="rounded-2xl border border-[#F5B82E] bg-[#0C111E] p-6 text-center">
          <div className="font-mono text-xs font-bold tracking-[0.2em] text-[#F5B82E] uppercase">
            Match 0{round3.activeMatch} • Pot Built
          </div>
          <h3 className="mt-2 font-display text-3xl text-[#F4F6FA] uppercase">
            THE POT IS READY: {round3.pot} PC
          </h3>
          <p className="mt-1 text-sm text-[#B8C1D4]">
            Audience is viewing the dramatic transition screen. Launch Split or Steal with a 30-second decision clock when ready.
          </p>
          <button
            type="button"
            onClick={() => dispatch({ type: 'R3_OPEN_SPLIT_STEAL' })}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#DE0202] px-6 text-sm font-bold text-white uppercase hover:bg-[#B80202]"
          >
            <span>Open 30s Split or Steal</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* PHASE 3: PRIVATE SPLIT OR STEAL CONTROLS */}
      {round3.phase === 'split-or-steal' ? (
        <div className="space-y-4 rounded-2xl border border-[#F5B82E] bg-[#0C111E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h3 className="font-title text-xl font-bold text-[#F4F6FA] uppercase">
                Private Decision Entry — Match 0{round3.activeMatch} ({round3.pot} PC Pot)
              </h3>
              <p className="text-xs text-[#B8C1D4]">
                Record each team&apos;s secret decision privately. Audience window never reveals choices until you click REVEAL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMaskDecisions((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA]"
              >
                {maskDecisions ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Show Host Locks
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-[#F5B82E]" />
                    Mask Host Locks
                  </>
                )}
              </button>

              <span
                className={`font-mono text-2xl font-bold tabular-nums ${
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
                            durationMs: 30000,
                            context: 'round3-decision',
                          },
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-bold text-white"
                >
                  <Play className="h-3.5 w-3.5" />
                  {status === 'paused' ? 'Resume' : 'Start 30s'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { side: 'A' as const, team: teamA, decision: round3.teamADecision },
              { side: 'B' as const, team: teamB, decision: round3.teamBDecision },
            ].map(({ side, team, decision }) => (
              <div
                key={side}
                className="rounded-xl border border-white/12 bg-[#080C16] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-xl font-bold text-[#F4F6FA]">
                    {team?.name}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#F5B82E] uppercase">
                    <Lock className="h-3.5 w-3.5" />
                    {!decision
                      ? 'Not Locked'
                      : maskDecisions
                        ? 'Decision Locked (Masked)'
                        : `Locked: ${decision}`}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'R3_SET_DECISION', side, decision: 'split' })
                    }
                    className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-bold uppercase transition-colors ${
                      !maskDecisions && decision === 'split'
                        ? 'border-[#22C55E] bg-[#0F241B] text-[#4ADE80]'
                        : 'border-white/15 bg-[#141C2E] text-[#F4F6FA] hover:border-[#22C55E]'
                    }`}
                  >
                    <Handshake className="h-4 w-4 text-[#4ADE80]" />
                    Split
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'R3_SET_DECISION', side, decision: 'steal' })
                    }
                    className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-bold uppercase transition-colors ${
                      !maskDecisions && decision === 'steal'
                        ? 'border-[#DE0202] bg-[#290B0E] text-[#FF8080]'
                        : 'border-white/15 bg-[#141C2E] text-[#F4F6FA] hover:border-[#DE0202]'
                    }`}
                  >
                    <Swords className="h-4 w-4 text-[#FF6B6B]" />
                    Steal
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end pt-2">
            <button
              type="button"
              disabled={!bothDecisionsLocked}
              onClick={() => dispatch({ type: 'R3_REVEAL_DECISIONS' })}
              className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#F5B82E] px-7 font-title text-xl font-bold tracking-wider text-[#05060A] uppercase disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Eye className="h-5 w-5" />
              REVEAL DECISIONS & AWARD CREDITS
            </button>
          </div>
        </div>
      ) : null}

      {/* PHASE 4: REVEALED RESULT */}
      {round3.phase === 'revealed' && outcome ? (
        <div className="space-y-4 rounded-2xl border border-[#22C55E]/60 bg-[#0C111E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-bold text-[#4ADE80] uppercase">
                Match 0{round3.activeMatch} Revealed & Scored
              </span>
              <h3 className="mt-1 font-title text-2xl font-bold text-[#F4F6FA]">
                {
                  resolveSplitOrStealPayout(
                    outcome.potAmount,
                    outcome.teamADecision,
                    outcome.teamBDecision,
                  ).headline
                }
              </h3>
              <p className="mt-1 font-mono text-xs text-[#B8C1D4]">
                {teamA?.name}: {outcome.teamADecision.toUpperCase()} (+{outcome.teamAAwarded} PC) •{' '}
                {teamB?.name}: {outcome.teamBDecision.toUpperCase()} (+{outcome.teamBAwarded} PC)
              </p>
            </div>

            {round3.activeMatch === 1 ? (
              <button
                type="button"
                onClick={() => dispatch({ type: 'R3_START_MATCH', matchId: 2 })}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-bold text-white"
              >
                <span>Load Match 2 (Question Set 2)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => dispatch({ type: 'R3_SHOW_SUMMARY' })}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#F5B82E] px-5 text-sm font-bold text-[#05060A]"
              >
                <Crown className="h-4 w-4" />
                <span>Show Final Round 3 Results</span>
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* PHASE 5: SUMMARY CONTROLS */}
      {round3.phase === 'summary' ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5B82E]/50 bg-[#0C111E] p-5">
          <div>
            <h3 className="font-title text-xl font-bold text-[#F4F6FA] uppercase">
              Round 3 Final Results Displayed
            </h3>
            <p className="text-xs text-[#B8C1D4]">
              All Match 1 & Match 2 credits have been added to overall PROJECT SHOWDOWN scores.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_STAGE', stage: 'scoreboard' })}
              className="h-10 rounded-lg bg-[#2563EB] px-4 text-xs font-bold text-white"
            >
              Push Live Scorecard
            </button>
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: 'SET_STAGE',
                  stage: 'final-reveal',
                  playCue: 'winner',
                })
              }
              className="h-10 rounded-lg bg-[#F5B82E] px-4 text-xs font-bold text-[#05060A]"
            >
              Trigger Final Winner Reveal
            </button>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={confirmReset}
        title="Reset Round 3 (Trust Issues)?"
        description="This resets the Round 3 pot, question index, and Match 1 / Match 2 completion states back to Match 1 Question 1. Existing team scores remain unless undone or reset separately."
        confirmLabel="Reset Round 3"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          dispatch({ type: 'R3_RESET_ROUND' })
          setConfirmReset(false)
        }}
      />
    </div>
  )
}

