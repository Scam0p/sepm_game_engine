import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  Handshake,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Skull,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react'
import { useGame } from '../../store/gameContext'
import type { Round3OptionKey } from '../../types/game'
import { resolveSplitOrStealPayout } from '../../utils/gameHelpers'
import { AnimatedNumber } from '../shared/AnimatedNumber'
import { BroadcastTimer } from '../shared/BroadcastTimer'
import { TeamScoreStrip } from '../shared/TeamScoreStrip'

const OPTION_KEYS: Round3OptionKey[] = ['A', 'B', 'C', 'D']

interface Round3StageProps {
  showInlineHostControls: boolean
}

export function Round3Stage({ showInlineHostControls }: Round3StageProps) {
  const { state, dispatch, playLocalCue } = useGame()
  const { round3, round3Questions, teams, timer } = state

  const matchPair =
    round3.activeMatch === 1 ? round3.match1Teams : round3.match2Teams
  const teamA = teams.find((t) => t.id === matchPair[0]) ?? teams[0]
  const teamB = teams.find((t) => t.id === matchPair[1]) ?? teams[1] ?? teams[0]

  const matchQuestions = round3Questions.filter(
    (q) => q.matchSet === round3.activeMatch,
  )
  const totalQuestions = Math.min(6, matchQuestions.length)
  const currentQuestion = matchQuestions[round3.questionIndex] ?? matchQuestions[0]
  const answeringTeam = round3.questionIndex % 2 === 0 ? teamA : teamB
  const otherMatchId = round3.activeMatch === 1 ? 2 : 1

  // 5. FINAL ROUND 3 RESULTS SUMMARY
  if (round3.phase === 'summary') {
    const m1 = round3.matchOutcomes[1]
    const m2 = round3.matchOutcomes[2]
    const sortedByR3 = [...teams].sort((a, b) => b.round3Score - a.round3Score)

    return (
      <section className="studio-backdrop-gold relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-6 px-4 py-6 sm:px-10 sm:py-8">
        <div className="studio-grid pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="font-mono text-xs font-bold tracking-[0.22em] text-[#F5B82E] uppercase">
                Round 03 Complete • Trust Issues
              </span>
              <h1 className="mt-1.5 font-display text-4xl sm:text-6xl tracking-[0.02em] text-[#F4F6FA] uppercase">
                ROUND 03 FINAL RESULTS
              </h1>
            </div>

            {showInlineHostControls ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playLocalCue('click')
                    dispatch({ type: 'SET_STAGE', stage: 'scoreboard' })
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-bold text-white"
                >
                  Live Scorecard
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
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B82E] px-4 text-sm font-bold text-[#05060A]"
                >
                  <Trophy className="h-4 w-4" />
                  Final Winner Reveal
                </button>
              </div>
            ) : null}
          </div>

          {/* Match 1 & Match 2 Outcome Cards */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {[
              { id: 1 as const, outcome: m1 },
              { id: 2 as const, outcome: m2 },
            ].map(({ id, outcome }) => {
              const pair = id === 1 ? round3.match1Teams : round3.match2Teams
              const tA = teams.find((t) => t.id === (outcome?.teamAId ?? pair[0]))
              const tB = teams.find((t) => t.id === (outcome?.teamBId ?? pair[1]))

              return (
                <div
                  key={id}
                  className="rounded-2xl border border-white/15 bg-[#0C111E] p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F5B82E] uppercase">
                      Match 0{id}
                    </span>
                    <span className="font-mono text-sm font-bold text-[#F4F6FA] tabular-nums">
                      Final Pot: {outcome ? `${outcome.potAmount} PC` : 'Not Played'}
                    </span>
                  </div>

                  {outcome ? (
                    <div className="mt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          {
                            team: tA,
                            decision: outcome.teamADecision,
                            awarded: outcome.teamAAwarded,
                          },
                          {
                            team: tB,
                            decision: outcome.teamBDecision,
                            awarded: outcome.teamBAwarded,
                          },
                        ].map((entry, i) => (
                          <div
                            key={i}
                            className={`rounded-xl border p-4 ${
                              entry.awarded > 0
                                ? 'border-[#F5B82E]/60 bg-[#141C2E]'
                                : 'border-white/10 bg-[#080C16]'
                            }`}
                          >
                            <div className="truncate font-title text-xl font-bold text-[#F4F6FA]">
                              {entry.team?.name ?? `Team ${i + 1}`}
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span
                                className={`rounded px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${
                                  entry.decision === 'split'
                                    ? 'bg-[#22C55E]/20 text-[#4ADE80]'
                                    : 'bg-[#DE0202]/25 text-[#FF8080]'
                                }`}
                              >
                                {entry.decision}
                              </span>
                              <span className="font-mono text-lg font-bold text-[#F5B82E] tabular-nums">
                                +{entry.awarded} PC
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-[#B8C1D4]">
                      Match {id} ({tA?.name} vs {tB?.name}) has not been played yet.
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          {/* Round 3 Credits Leaderboard */}
          <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-5">
            <h2 className="font-title text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
              Round 03 Credits Earned
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {sortedByR3.map((team, idx) => (
                <div
                  key={team.id}
                  className="relative flex items-center justify-between rounded-xl border border-white/12 bg-[#080C16] px-4 py-3"
                >
                  <span
                    className="absolute inset-y-2 left-0 w-1 rounded-r"
                    style={{ backgroundColor: team.color }}
                  />
                  <div className="min-w-0 pl-2">
                    <div className="font-mono text-[11px] text-[#B8C1D4]">
                      #{idx + 1} • Total {team.round1Score + team.round2Score + team.round3Score}
                    </div>
                    <div className="truncate font-title text-lg font-bold text-[#F4F6FA]">
                      {team.name}
                    </div>
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#F5B82E] tabular-nums">
                    +{team.round3Score}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <TeamScoreStrip roundScope="round3" />
        </div>
      </section>
    )
  }

  // 2. DRAMATIC POT READY TRANSITION
  if (round3.phase === 'pot-ready') {
    const halfPot = Math.floor(round3.pot / 2)

    return (
      <section className="studio-backdrop-gold relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-6 px-6 py-8 sm:px-12">
        <div className="studio-grid pointer-events-none absolute inset-0 opacity-45" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
          <span className="rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3.5 py-1.5 font-mono text-xs sm:text-sm font-bold tracking-[0.18em] text-[#F5B82E] uppercase">
            Round 03 • Match 0{round3.activeMatch}
          </span>
          <span className="font-title text-lg sm:text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
            {teamA?.name} vs {teamB?.name}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#DE0202]/60 bg-[#DE0202]/15 px-4 py-1.5 font-mono text-xs sm:text-sm font-bold tracking-[0.2em] text-[#FF8080] uppercase">
            Pot Building Complete
          </div>

          <h1 className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4.8rem)] leading-[0.98] tracking-[0.02em] text-[#F4F6FA] uppercase">
            THE POT IS READY. NOW COMES THE REAL QUESTION.
          </h1>

          <div className="mt-8 w-full max-w-xl rounded-3xl border-2 border-[#F5B82E] bg-[#0C111E]/95 px-8 py-8 shadow-2xl">
            <div className="font-mono text-xs font-bold tracking-[0.22em] text-[#F5B82E] uppercase">
              Final Accumulated Project Credits
            </div>
            <div className="mt-2 flex items-baseline justify-center gap-3">
              <AnimatedNumber
                value={round3.pot}
                durationMs={700}
                className="font-display text-7xl sm:text-8xl text-[#F5B82E]"
              />
              <span className="font-title text-3xl font-bold text-[#B8C1D4] uppercase">
                PC
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-4 font-mono text-xs sm:text-sm text-[#B8C1D4]">
              <span>Both Split: {halfPot} PC each</span>
              <span>•</span>
              <span>One Steals: {round3.pot} PC</span>
              <span>•</span>
              <span>Both Steal: 0 PC</span>
            </div>
          </div>

          {showInlineHostControls ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'R3_OPEN_SPLIT_STEAL' })}
              className="mt-8 inline-flex h-14 items-center gap-3 rounded-xl bg-[#DE0202] px-8 font-title text-xl font-bold tracking-[0.12em] text-white uppercase hover:bg-[#B80202]"
            >
              <span>Start 30s Split or Steal</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : null}
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <TeamScoreStrip roundScope="round3" />
        </div>
      </section>
    )
  }

  // 3. SPLIT OR STEAL + 4. DRAMATIC REVEAL RESULTS
  if (round3.phase === 'split-or-steal' || round3.phase === 'revealed') {
    const isRevealed = round3.phase === 'revealed'
    const outcome = round3.matchOutcomes[round3.activeMatch]
    const activePot = isRevealed && outcome ? outcome.potAmount : round3.pot
    const decA = isRevealed && outcome ? outcome.teamADecision : round3.teamADecision
    const decB = isRevealed && outcome ? outcome.teamBDecision : round3.teamBDecision
    const payout =
      isRevealed && decA && decB
        ? resolveSplitOrStealPayout(activePot, decA, decB)
        : null
    const bothLocked = Boolean(round3.teamADecision && round3.teamBDecision)

    return (
      <section className="studio-backdrop-gold relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-5 px-4 py-5 sm:px-10 sm:py-6">
        <div className="studio-grid pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between gap-5">
          {/* Top HUD */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3.5 py-1.5 font-mono text-xs sm:text-sm font-bold tracking-[0.16em] text-[#F5B82E] uppercase">
                Round 03 • Match 0{round3.activeMatch} • Split or Steal
              </span>

              <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0C111E] px-4 py-1.5 font-mono text-sm font-bold text-[#F5B82E] tabular-nums">
                <Coins className="h-4 w-4" />
                <span>POT: {activePot} PC</span>
              </div>
            </div>

            {!isRevealed ? (
              <BroadcastTimer label="DECISION CLOCK" size="md" />
            ) : null}
          </div>

          {/* Outcome Headline (after Reveal) OR Secret Stakes Headline */}
          <div className="mx-auto w-full max-w-5xl text-center">
            {isRevealed && payout ? (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-2xl border-2 px-6 py-5 ${
                  payout.outcomeType === 'mutual-split'
                    ? 'border-[#22C55E] bg-[#0F241B]'
                    : payout.outcomeType === 'mutual-steal'
                      ? 'border-[#DE0202] bg-[#290B0E]'
                      : 'border-[#F5B82E] bg-[#161922]'
                }`}
              >
                <div className="font-mono text-xs font-bold tracking-[0.24em] text-[#F5B82E] uppercase">
                  Final Verdict
                </div>
                <h1 className="mt-1.5 font-display text-[clamp(2rem,4.5vw,3.8rem)] leading-tight text-[#F4F6FA] uppercase">
                  {payout.outcomeType === 'mutual-split'
                    ? 'MUTUAL SPLIT — BOTH RECEIVE HALF'
                    : payout.outcomeType === 'mutual-steal'
                      ? 'BOTH STOLE — BOTH RECEIVE ZERO'
                      : payout.outcomeType === 'steal-a'
                        ? `${teamA?.name} STOLE EVERYTHING`
                        : `${teamB?.name} STOLE EVERYTHING`}
                </h1>
              </motion.div>
            ) : (
              <div>
                <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] tracking-[0.02em] text-[#F4F6FA] uppercase">
                  BUILD THE POT. MAKE YOUR CHOICE. TRUST NOBODY.
                </h1>
                <p className="mt-2 font-grotesk text-base sm:text-xl text-[#B8C1D4]">
                  Each team chooses privately. One choice cannot be seen by the opposing team until REVEAL.
                </p>
              </div>
            )}
          </div>

          {/* Two Large Team Choice Chambers */}
          <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-6 lg:grid-cols-2">
            {[
              {
                side: 'A' as const,
                team: teamA,
                decision: decA,
                awarded: outcome?.teamAAwarded ?? 0,
              },
              {
                side: 'B' as const,
                team: teamB,
                decision: decB,
                awarded: outcome?.teamBAwarded ?? 0,
              },
            ].map(({ side, team, decision, awarded }) => {
              const isLocked = Boolean(decision)

              return (
                <div
                  key={side}
                  className="relative flex flex-col justify-between rounded-3xl border border-white/15 bg-[#0C111E] p-6 sm:p-8"
                >
                  <span
                    className="absolute inset-x-8 top-0 h-1 rounded-b"
                    style={{ backgroundColor: team?.color ?? '#F5B82E' }}
                  />

                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="h-3.5 w-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: team?.color }}
                      />
                      <h2 className="truncate font-title text-3xl sm:text-4xl font-bold text-[#F4F6FA]">
                        {team?.name}
                      </h2>
                    </div>

                    {isRevealed ? (
                      <span className="font-mono text-2xl font-bold text-[#F5B82E] tabular-nums">
                        +{awarded} PC
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase ${
                          isLocked
                            ? 'border border-[#22C55E]/50 bg-[#0F241B] text-[#4ADE80]'
                            : 'border border-white/15 bg-[#141C2E] text-[#B8C1D4]'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        {isLocked ? 'Decision Sealed' : 'Deciding...'}
                      </span>
                    )}
                  </div>

                  {/* Card Display: Sealed Mystery Choices vs Revealed Verdict */}
                  <AnimatePresence mode="wait">
                    {isRevealed && decision ? (
                      <motion.div
                        key={`revealed-${decision}`}
                        initial={{ opacity: 0, rotateX: -24, scale: 0.94 }}
                        animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className={`mt-6 flex min-h-[190px] flex-col items-center justify-center rounded-2xl border-2 p-6 text-center ${
                          decision === 'split'
                            ? 'border-[#22C55E] bg-[#0F241B]'
                            : 'border-[#DE0202] bg-[#290B0E]'
                        }`}
                      >
                        {decision === 'split' ? (
                          <Handshake className="h-14 w-14 text-[#4ADE80]" strokeWidth={1.6} />
                        ) : (
                          <Skull className="h-14 w-14 text-[#FF6B6B]" strokeWidth={1.6} />
                        )}
                        <div className="mt-3 font-display text-5xl sm:text-6xl tracking-[0.04em] text-[#F4F6FA] uppercase">
                          {decision}
                        </div>
                        <div className="mt-2 font-mono text-base font-bold text-[#F5B82E] tabular-nums">
                          Won +{awarded} PC
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="sealed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-6 grid grid-cols-2 gap-4"
                      >
                        <div
                          className={`flex min-h-[170px] flex-col items-center justify-center rounded-2xl border p-5 text-center transition-colors ${
                            isLocked
                              ? 'border-[#F5B82E]/40 bg-[#141C2E]/70 opacity-65'
                              : 'border-[#22C55E]/35 bg-[#0F241B]/45'
                          }`}
                        >
                          <Handshake className="h-10 w-10 text-[#4ADE80]" strokeWidth={1.6} />
                          <span className="mt-3 font-display text-3xl text-[#F4F6FA] uppercase">
                            SPLIT
                          </span>
                          <span className="mt-1 font-mono text-xs text-[#B8C1D4]">
                            Share {Math.floor(activePot / 2)} PC
                          </span>
                        </div>

                        <div
                          className={`flex min-h-[170px] flex-col items-center justify-center rounded-2xl border p-5 text-center transition-colors ${
                            isLocked
                              ? 'border-[#F5B82E]/40 bg-[#141C2E]/70 opacity-65'
                              : 'border-[#DE0202]/45 bg-[#290B0E]/45'
                          }`}
                        >
                          <Swords className="h-10 w-10 text-[#FF6B6B]" strokeWidth={1.6} />
                          <span className="mt-3 font-display text-3xl text-[#F4F6FA] uppercase">
                            STEAL
                          </span>
                          <span className="mt-1 font-mono text-xs text-[#B8C1D4]">
                            Take All {activePot} PC
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Strictly NEVER leak decision on Audience screen. In single-window inline mode, provide neutral masked status only. */}
                  {!isRevealed ? (
                    <div className="mt-4 text-center font-mono text-xs text-[#B8C1D4]">
                      {isLocked
                        ? 'Private choice locked — hidden until Reveal'
                        : 'Awaiting private decision lock from Host'}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>

          {/* Single-Window Inline Quick Controls (hidden on Audience display) */}
          {showInlineHostControls ? (
            <div className="rounded-xl border border-white/15 bg-[#0C111E]/95 p-3">
              {!isRevealed ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-[#B8C1D4]">
                        {teamA?.name}:
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'R3_SET_DECISION', side: 'A', decision: 'split' })
                        }
                        className="h-8 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#22C55E]"
                      >
                        Lock Split
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'R3_SET_DECISION', side: 'A', decision: 'steal' })
                        }
                        className="h-8 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#DE0202]"
                      >
                        Lock Steal
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 border-l border-white/12 pl-3">
                      <span className="font-mono text-xs font-semibold text-[#B8C1D4]">
                        {teamB?.name}:
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'R3_SET_DECISION', side: 'B', decision: 'split' })
                        }
                        className="h-8 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#22C55E]"
                      >
                        Lock Split
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'R3_SET_DECISION', side: 'B', decision: 'steal' })
                        }
                        className="h-8 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#DE0202]"
                      >
                        Lock Steal
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {timer.status === 'running' ? (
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
                            timer.status === 'paused'
                              ? { type: 'TIMER_RESUME' }
                              : {
                                  type: 'TIMER_START',
                                  durationMs: 30000,
                                  context: 'round3-decision',
                                },
                          )
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA]"
                      >
                        <Play className="h-3.5 w-3.5 text-[#38BDF8]" />
                        {timer.status === 'paused' ? 'Resume 30s' : 'Start 30s'}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!bothLocked}
                      onClick={() => dispatch({ type: 'R3_REVEAL_DECISIONS' })}
                      className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5B82E] px-4 text-xs font-bold text-[#05060A] uppercase disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Eye className="h-4 w-4" />
                      Reveal Decisions
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs text-[#4ADE80]">
                    Match 0{round3.activeMatch} credits added automatically to overall PROJECT SHOWDOWN scores.
                  </span>
                  <div className="flex items-center gap-2">
                    {round3.activeMatch === 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'R3_START_MATCH', matchId: 2 })
                        }
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-bold text-white"
                      >
                        <span>Start Match 2 (Teams 3 vs 4)</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'R3_SHOW_SUMMARY' })}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5B82E] px-4 text-xs font-bold text-[#05060A]"
                      >
                        <Crown className="h-3.5 w-3.5" />
                        <span>View Round 3 Final Results</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          <TeamScoreStrip
            roundScope="total"
            highlightTeamId={
              payout?.outcomeType === 'steal-a'
                ? teamA?.id
                : payout?.outcomeType === 'steal-b'
                  ? teamB?.id
                  : undefined
            }
          />
        </div>
      </section>
    )
  }

  // 1. KBC-STYLE POT BUILDING QUIZ PHASE
  if (!currentQuestion) {
    return (
      <div className="flex min-h-[calc(100svh-57px)] items-center justify-center p-8 text-center">
        <p className="text-lg text-[#B8C1D4]">
          No Round 3 questions configured for Match {round3.activeMatch}. Open Host Control to add questions.
        </p>
      </div>
    )
  }

  const ladderSteps = [100, 200, 300, 400, 500, 600]

  return (
    <section className="studio-backdrop-gold relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-4 px-4 py-4 sm:px-8 sm:py-5">
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-35" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between gap-4">
        {/* Top Broadcast HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3 py-1.5 font-mono text-xs sm:text-sm font-bold tracking-[0.16em] text-[#F5B82E] uppercase">
              Round 03 • Trust Issues
            </span>

            <span className="rounded-lg border border-white/15 bg-[#0C111E] px-3 py-1.5 font-mono text-xs sm:text-sm font-bold text-[#F4F6FA]">
              Match 0{round3.activeMatch}: {teamA?.name} vs {teamB?.name}
            </span>

            <span className="rounded-lg border border-white/12 bg-[#0C111E] px-3 py-1.5 font-mono text-xs sm:text-sm font-semibold text-[#B8C1D4] tabular-nums">
              Question {round3.questionIndex + 1} of {totalQuestions}
            </span>
          </div>

          <BroadcastTimer label="ANSWER CLOCK" size="md" />
        </div>

        {/* Center Pot Display + Answering Turn Spotlight */}
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3">
          <div className="grid w-full grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
            {/* Team A Turn Card */}
            <div
              className={`relative flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                answeringTeam?.id === teamA?.id
                  ? 'border-[#F5B82E] bg-[#161922]'
                  : 'border-white/10 bg-[#0C111E]/75 opacity-65'
              }`}
            >
              <span
                className="absolute inset-y-2 left-0 w-1 rounded-r"
                style={{ backgroundColor: teamA?.color }}
              />
              <div className="pl-2 min-w-0">
                <div className="font-mono text-[10px] font-bold tracking-wider text-[#B8C1D4] uppercase">
                  Match 0{round3.activeMatch} • Team 1
                </div>
                <div className="truncate font-title text-xl font-bold text-[#F4F6FA]">
                  {teamA?.name}
                </div>
              </div>
              {answeringTeam?.id === teamA?.id ? (
                <span className="rounded bg-[#F5B82E] px-2.5 py-1 font-mono text-[11px] font-bold text-[#05060A] uppercase shrink-0">
                  Answering
                </span>
              ) : null}
            </div>

            {/* Central Project Credits Pot Counter */}
            <div className="flex flex-col items-center rounded-2xl border-2 border-[#F5B82E]/80 bg-[#0C111E] px-8 py-3.5 text-center shadow-2xl">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.22em] text-[#F5B82E] uppercase">
                <Coins className="h-3.5 w-3.5" />
                <span>Project Credits Pot</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <AnimatedNumber
                  value={round3.pot}
                  className="font-display text-5xl sm:text-6xl text-[#F5B82E]"
                />
                <span className="font-title text-xl font-bold text-[#B8C1D4] uppercase">
                  / 600 PC
                </span>
              </div>
              {/* 6-rung Credit Progress Bar */}
              <div className="mt-2 flex items-center gap-1.5">
                {ladderSteps.map((step) => (
                  <span
                    key={step}
                    className={`h-2 w-7 rounded-full transition-colors duration-200 ${
                      round3.pot >= step ? 'bg-[#F5B82E]' : 'bg-white/12'
                    }`}
                    title={`${step} PC`}
                  />
                ))}
              </div>
            </div>

            {/* Team B Turn Card */}
            <div
              className={`relative flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                answeringTeam?.id === teamB?.id
                  ? 'border-[#F5B82E] bg-[#161922]'
                  : 'border-white/10 bg-[#0C111E]/75 opacity-65'
              }`}
            >
              <span
                className="absolute inset-y-2 left-0 w-1 rounded-r"
                style={{ backgroundColor: teamB?.color }}
              />
              <div className="pl-2 min-w-0">
                <div className="font-mono text-[10px] font-bold tracking-wider text-[#B8C1D4] uppercase">
                  Match 0{round3.activeMatch} • Team 2
                </div>
                <div className="truncate font-title text-xl font-bold text-[#F4F6FA]">
                  {teamB?.name}
                </div>
              </div>
              {answeringTeam?.id === teamB?.id ? (
                <span className="rounded bg-[#F5B82E] px-2.5 py-1 font-mono text-[11px] font-bold text-[#05060A] uppercase shrink-0">
                  Answering
                </span>
              ) : null}
            </div>
          </div>

          {/* KBC-Inspired Question Frame */}
          <motion.div
            key={`${round3.activeMatch}-${currentQuestion.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full space-y-3.5"
          >
            <div className="rounded-2xl border border-[#F5B82E]/45 bg-[#0C111E] px-6 py-5 text-center shadow-xl sm:px-10 sm:py-6">
              <div className="font-mono text-xs font-bold tracking-[0.18em] text-[#38BDF8] uppercase">
                {answeringTeam?.name} to Answer • Worth +100 PC
              </div>
              <h1 className="mt-2 font-grotesk text-[clamp(1.3rem,2.3vw,2.1rem)] font-bold leading-snug text-[#F4F6FA]">
                {currentQuestion.prompt}
              </h1>
            </div>

            {/* 2 x 2 KBC-Inspired A/B/C/D Option Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {OPTION_KEYS.map((key) => {
                const isSelected = round3.selectedOption === key
                const isCorrect = currentQuestion.correctOption === key
                const checked = round3.answerChecked

                let cardStyle =
                  'border-white/15 bg-[#0C111E] hover:border-[#F5B82E]/70'
                let badgeStyle = 'bg-[#141C2E] text-[#F5B82E] border-white/15'

                if (!checked && isSelected) {
                  cardStyle = 'border-[#F5B82E] bg-[#241D0D]'
                  badgeStyle = 'bg-[#F5B82E] text-[#05060A] border-[#F5B82E]'
                } else if (checked && isCorrect) {
                  cardStyle = 'border-[#22C55E] bg-[#0F241B]'
                  badgeStyle = 'bg-[#22C55E] text-[#05060A] border-[#22C55E]'
                } else if (checked && isSelected && !isCorrect) {
                  cardStyle = 'border-[#DE0202] bg-[#290B0E]'
                  badgeStyle = 'bg-[#DE0202] text-white border-[#DE0202]'
                } else if (checked) {
                  cardStyle = 'border-white/8 bg-[#080C16] opacity-55'
                }

                const OptionTag = showInlineHostControls && !checked ? 'button' : 'div'

                return (
                  <OptionTag
                    key={key}
                    type={OptionTag === 'button' ? 'button' : undefined}
                    onClick={
                      OptionTag === 'button'
                        ? () => dispatch({ type: 'R3_LOCK_OPTION', option: key })
                        : undefined
                    }
                    className={`flex min-h-[68px] items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-[border-color,background-color,transform] duration-150 ${cardStyle} ${
                      OptionTag === 'button' ? 'cursor-pointer active:scale-[0.99]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border font-display text-xl ${badgeStyle}`}
                      >
                        {key}
                      </span>
                      <span className="font-grotesk text-base sm:text-xl font-semibold text-[#F4F6FA]">
                        {currentQuestion.options[key]}
                      </span>
                    </div>

                    {!checked && isSelected ? (
                      <span className="rounded bg-[#F5B82E]/20 px-2.5 py-1 font-mono text-[11px] font-bold text-[#F5B82E] uppercase shrink-0">
                        Locked
                      </span>
                    ) : null}
                    {checked && isCorrect ? (
                      <CheckCircle2 className="h-6 w-6 text-[#4ADE80] shrink-0" />
                    ) : null}
                    {checked && isSelected && !isCorrect ? (
                      <XCircle className="h-6 w-6 text-[#FF6B6B] shrink-0" />
                    ) : null}
                  </OptionTag>
                )
              })}
            </div>

            {/* Answer Verification Feedback */}
            {round3.answerChecked ? (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3 ${
                  round3.lastAnswerCorrect
                    ? 'border-[#22C55E] bg-[#0F241B] text-[#4ADE80]'
                    : 'border-[#DE0202] bg-[#290B0E] text-[#FF8080]'
                }`}
              >
                <div className="flex items-center gap-2.5 font-title text-xl font-bold uppercase">
                  {round3.lastAnswerCorrect ? (
                    <>
                      <Award className="h-5 w-5" />
                      <span>Correct — +100 PC Added to Pot</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-5 w-5" />
                      <span>
                        Incorrect — +0 PC (Correct Answer: Option {currentQuestion.correctOption})
                      </span>
                    </>
                  )}
                </div>
                {currentQuestion.explanation ? (
                  <span className="font-mono text-xs text-[#F4F6FA]/85">
                    {currentQuestion.explanation}
                  </span>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        </div>

        {/* Inline Host Controls for Single-Window Mode */}
        {showInlineHostControls ? (
          <div className="rounded-xl border border-white/15 bg-[#0C111E]/95 p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {timer.status === 'running' ? (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'TIMER_PAUSE' })}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-3 text-xs font-bold text-[#F5B82E]"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    Pause 20s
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
                              durationMs: 20000,
                              context: 'round3-quiz',
                            },
                      )
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA]"
                  >
                    <Play className="h-3.5 w-3.5 text-[#38BDF8]" />
                    {timer.status === 'paused' ? 'Resume' : 'Start 20s'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'TIMER_RESET', durationMs: 20000 })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#141C2E] px-2.5 text-xs text-[#B8C1D4]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!round3.answerChecked ? (
                  <>
                    <button
                      type="button"
                      disabled={!round3.selectedOption}
                      onClick={() => dispatch({ type: 'R3_SUBMIT_ANSWER' })}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F5B82E] px-4 text-xs font-bold text-[#05060A] disabled:opacity-40"
                    >
                      Submit & Check ({round3.selectedOption ?? 'Pick A–D'})
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'R3_TIMEOUT_NO_ANSWER' })}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DE0202]/50 bg-[#DE0202]/15 px-3 text-xs font-semibold text-[#FF8080]"
                    >
                      No Answer (+0 PC)
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'R3_NEXT_QUESTION' })}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-bold text-white"
                  >
                    <span>
                      {round3.questionIndex + 1 >= totalQuestions
                        ? 'Proceed to Pot Transition'
                        : `Next Question (Q${round3.questionIndex + 2})`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {round3.activeMatch === 1 && round3.matchOutcomes[1] ? (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'R3_START_MATCH', matchId: otherMatchId })
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#B8C1D4]"
                  >
                    Jump to Match 2
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <TeamScoreStrip roundScope="total" highlightTeamId={answeringTeam?.id} />
      </div>
    </section>
  )
}

