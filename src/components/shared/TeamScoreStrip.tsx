import { Radio } from 'lucide-react'
import { useGame } from '../../store/gameContext'
import { AnimatedNumber } from './AnimatedNumber'

interface TeamScoreStripProps {
  roundScope?: 'round1' | 'round2' | 'round3' | 'total'
  highlightTeamId?: string | null
  selectable?: boolean
  onSelectTeam?: (teamId: string) => void
}

export function TeamScoreStrip({
  roundScope = 'total',
  highlightTeamId,
  selectable = false,
  onSelectTeam,
}: TeamScoreStripProps) {
  const { state } = useGame()
  const activeId = highlightTeamId ?? state.activeTeamId

  return (
    <div
      className="grid gap-3"
      style={{
        gridTemplateColumns: `repeat(${Math.max(1, state.teams.length)}, minmax(0, 1fr))`,
      }}
    >
      {state.teams.map((team) => {
        const isActive = team.id === activeId
        const totalScore =
          team.round1Score + team.round2Score + team.round3Score
        const shownScore =
          roundScope === 'round1'
            ? team.round1Score
            : roundScope === 'round2'
              ? team.round2Score
              : roundScope === 'round3'
                ? team.round3Score
                : totalScore

        const CardTag = selectable ? 'button' : 'div'

        return (
          <CardTag
            key={team.id}
            type={selectable ? 'button' : undefined}
            onClick={selectable ? () => onSelectTeam?.(team.id) : undefined}
            className={`relative flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-[background-color,border-color,transform] duration-150 ${
              isActive
                ? 'border-[#F5B82E] bg-[#141C2E]'
                : 'border-white/10 bg-[#0C111E]/90'
            } ${selectable ? 'hover:border-white/30 active:scale-[0.98]' : ''}`}
          >
            <span
              className="absolute inset-y-2 left-0 w-1 rounded-r"
              style={{ backgroundColor: team.color }}
              aria-hidden="true"
            />
            <div className="min-w-0 pl-2">
              <div className="flex items-center gap-2">
                <span className="truncate font-title text-lg sm:text-xl font-bold tracking-wide text-[#F4F6FA]">
                  {team.name}
                </span>
                {isActive ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#F5B82E]/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F5B82E] uppercase shrink-0">
                    <Radio className="h-3 w-3" strokeWidth={2} />
                    Active
                  </span>
                ) : null}
              </div>
              {roundScope !== 'total' ? (
                <div className="mt-0.5 font-mono text-xs text-[#B8C1D4] tabular-nums">
                  Total: {totalScore.toLocaleString('en-US')}
                </div>
              ) : null}
            </div>

            <div className="shrink-0 text-right">
              <AnimatedNumber
                value={shownScore}
                className={`font-mono text-2xl sm:text-3xl font-bold ${
                  isActive ? 'text-[#F5B82E]' : 'text-[#F4F6FA]'
                }`}
              />
            </div>
          </CardTag>
        )
      })}
    </div>
  )
}
