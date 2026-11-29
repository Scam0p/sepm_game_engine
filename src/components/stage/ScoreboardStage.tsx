import { motion } from 'framer-motion'
import { Crown, Maximize2, Trophy, Undo2 } from 'lucide-react'
import { useGame } from '../../store/gameContext'
import { computeRankedTeams } from '../../utils/gameHelpers'
import { AnimatedNumber } from '../shared/AnimatedNumber'

export function ScoreboardStage() {
  const { state, mode, dispatch, playLocalCue } = useGame()
  const rankedTeams = computeRankedTeams(state.teams)
  const leaderScore = rankedTeams[0]?.totalScore ?? 0

  return (
    <section className="studio-backdrop relative flex min-h-[calc(100svh-57px)] flex-col justify-between gap-6 px-4 py-6 sm:px-10 sm:py-8">
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between gap-6">
        {/* Top Masthead */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#F5B82E] uppercase">
              Live Broadcast Standings
            </span>
            <h1 className="mt-1.5 font-display text-4xl sm:text-6xl tracking-[0.02em] text-[#F4F6FA] uppercase">
              LIVE SCORECARD
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {mode !== 'audience' && !state.fullscreenScoreboard ? (
              <>
                <button
                  type="button"
                  disabled={state.undoStack.length === 0}
                  onClick={() => {
                    playLocalCue('click')
                    dispatch({ type: 'UNDO_LAST_SCORE' })
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#0C111E] px-3.5 text-sm font-medium text-[#F4F6FA] hover:border-white/30 disabled:opacity-40"
                >
                  <Undo2 className="h-4 w-4" />
                  Undo Last
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playLocalCue('click')
                    dispatch({ type: 'TOGGLE_FULLSCREEN_SCOREBOARD', value: true })
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#0C111E] px-3.5 text-sm font-medium text-[#F4F6FA] hover:border-[#38BDF8]"
                >
                  <Maximize2 className="h-4 w-4 text-[#38BDF8]" />
                  Intermission Fullscreen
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
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B82E] px-4 text-sm font-bold text-[#05060A] hover:bg-[#eab024]"
                >
                  <Trophy className="h-4 w-4" />
                  Final Winner Reveal
                </button>
              </>
            ) : null}
          </div>
        </div>

        {/* Column Header */}
        <div className="hidden grid-cols-[72px_1fr_115px_115px_115px_165px_145px] items-center gap-4 px-6 font-mono text-xs font-bold tracking-[0.18em] text-[#B8C1D4] uppercase lg:grid">
          <span>Rank</span>
          <span>Team</span>
          <span className="text-right">Round 01</span>
          <span className="text-right">Round 02</span>
          <span className="text-right">Round 03</span>
          <span className="text-right">Total Score</span>
          <span className="text-right">Difference</span>
        </div>

        {/* Animated Leaderboard Rows */}
        <div className="flex flex-1 flex-col justify-center gap-3.5">
          {rankedTeams.map((team) => {
            const isLeader = team.rank === 1 && leaderScore > 0
            const gapLabel =
              team.deltaFromLeader === 0
                ? leaderScore > 0
                  ? 'LEADING'
                  : 'TIED'
                : `-${team.deltaFromLeader.toLocaleString('en-US')}`

            return (
              <motion.div
                key={team.id}
                layout
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`relative grid grid-cols-1 items-center gap-4 rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 lg:grid-cols-[72px_1fr_115px_115px_115px_165px_145px] ${
                  isLeader
                    ? 'border-[#F5B82E] bg-[#161922]'
                    : 'border-white/12 bg-[#0C111E]'
                }`}
              >
                <span
                  className="absolute inset-y-3 left-0 w-1.5 rounded-r"
                  style={{ backgroundColor: team.color }}
                  aria-hidden="true"
                />

                {/* Rank */}
                <div className="flex items-center gap-2 pl-2">
                  <span
                    className={`font-display text-3xl sm:text-4xl tabular-nums ${
                      isLeader ? 'text-[#F5B82E]' : 'text-[#B8C1D4]'
                    }`}
                  >
                    #{team.rank}
                  </span>
                </div>

                {/* Team Name */}
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-4 w-4 rounded-full shrink-0"
                    style={{ backgroundColor: team.color }}
                  />
                  <span className="truncate font-title text-2xl sm:text-3xl font-bold tracking-wide text-[#F4F6FA]">
                    {team.name}
                  </span>
                  {isLeader ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5B82E]/20 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#F5B82E] uppercase shrink-0">
                      <Crown className="h-3.5 w-3.5" />
                      Leader
                    </span>
                  ) : null}
                </div>

                {/* Round 1 + Round 2 + Round 3 + Total */}
                <div className="flex items-center justify-between gap-2 lg:block lg:text-right">
                  <span className="font-mono text-xs uppercase text-[#B8C1D4] lg:hidden">
                    Round 01
                  </span>
                  <AnimatedNumber
                    value={team.round1Score}
                    className="font-mono text-xl sm:text-2xl font-semibold text-[#B8C1D4]"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 lg:block lg:text-right">
                  <span className="font-mono text-xs uppercase text-[#B8C1D4] lg:hidden">
                    Round 02
                  </span>
                  <AnimatedNumber
                    value={team.round2Score}
                    className="font-mono text-xl sm:text-2xl font-semibold text-[#B8C1D4]"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 lg:block lg:text-right">
                  <span className="font-mono text-xs uppercase text-[#B8C1D4] lg:hidden">
                    Round 03
                  </span>
                  <AnimatedNumber
                    value={team.round3Score}
                    className="font-mono text-xl sm:text-2xl font-semibold text-[#B8C1D4]"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 lg:block lg:text-right">
                  <span className="font-mono text-xs uppercase text-[#F5B82E] lg:hidden">
                    Total
                  </span>
                  <AnimatedNumber
                    value={team.totalScore}
                    className={`font-mono text-3xl sm:text-4xl font-bold ${
                      isLeader ? 'text-[#F5B82E]' : 'text-[#F4F6FA]'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 lg:block lg:text-right">
                  <span className="font-mono text-xs uppercase text-[#B8C1D4] lg:hidden">
                    Gap
                  </span>
                  <span
                    className={`inline-block rounded-md px-2.5 py-1 font-mono text-xs sm:text-sm font-bold tabular-nums ${
                      isLeader
                        ? 'bg-[#F5B82E]/15 text-[#F5B82E]'
                        : 'bg-white/6 text-[#B8C1D4]'
                    }`}
                  >
                    {gapLabel}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Footer Rule Note */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 font-mono text-xs text-[#B8C1D4]">
          <span>TOTAL = ROUND 01 + ROUND 02 + ROUND 03</span>
          <span>PROJECT SHOWDOWN • A POWERHOUSE PRODUCTION</span>
        </div>
      </div>
    </section>
  )
}
