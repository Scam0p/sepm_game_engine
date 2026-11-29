import { AlertTriangle, Clock, Pause, Play } from 'lucide-react'
import { useLiveTimer } from '../../store/gameContext'
import { formatSeconds } from '../../utils/gameHelpers'

interface BroadcastTimerProps {
  size?: 'md' | 'lg'
  label?: string
}

export function BroadcastTimer({ size = 'lg', label = 'TIMER' }: BroadcastTimerProps) {
  const { remainingMs, seconds, progress, isUrgent, isExpired, status } =
    useLiveTimer()

  const toneBorder = isExpired
    ? 'border-[#DE0202] bg-[#DE0202]/15'
    : isUrgent
      ? 'border-[#DE0202]/80 bg-[#DE0202]/10'
      : status === 'running'
        ? 'border-[#38BDF8]/60 bg-[#0C111E]'
        : 'border-white/15 bg-[#0C111E]'

  const toneText = isExpired || isUrgent ? 'text-[#FF4D4D]' : 'text-[#F4F6FA]'
  const barColor =
    isExpired || isUrgent
      ? 'bg-[#DE0202]'
      : status === 'paused'
        ? 'bg-[#F5B82E]'
        : 'bg-[#38BDF8]'

  const statusText = isExpired
    ? 'TIME UP'
    : status === 'running'
      ? isUrgent
        ? 'FINAL SECONDS'
        : 'RUNNING'
      : status === 'paused'
        ? 'PAUSED'
        : 'READY'

  return (
    <div
      className={`rounded-xl border px-4 py-3 transition-colors duration-200 ${toneBorder} ${
        size === 'lg' ? 'min-w-[200px] sm:min-w-[240px]' : 'min-w-[160px]'
      }`}
      role="timer"
      aria-live="off"
      aria-label={`${label}: ${seconds} seconds (${statusText})`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#B8C1D4] uppercase">
          {isExpired || isUrgent ? (
            <AlertTriangle className="h-4 w-4 text-[#FF4D4D]" strokeWidth={1.75} />
          ) : status === 'paused' ? (
            <Pause className="h-4 w-4 text-[#F5B82E]" strokeWidth={1.75} />
          ) : status === 'running' ? (
            <Play className="h-4 w-4 text-[#38BDF8]" strokeWidth={1.75} />
          ) : (
            <Clock className="h-4 w-4 text-[#B8C1D4]" strokeWidth={1.75} />
          )}
          <span>{label}</span>
        </div>

        <span
          className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider ${
            isExpired || isUrgent
              ? 'bg-[#DE0202]/25 text-[#FF8080]'
              : status === 'paused'
                ? 'bg-[#F5B82E]/20 text-[#F5B82E]'
                : status === 'running'
                  ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'bg-white/10 text-[#B8C1D4]'
          }`}
        >
          {statusText}
        </span>
      </div>

      <div className="mt-1.5 flex items-baseline justify-between gap-4">
        <span
          className={`font-mono font-bold tabular-nums leading-none ${toneText} ${
            size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-3xl'
          }`}
        >
          {formatSeconds(remainingMs)}
          <span className="ml-1 text-base font-medium text-[#B8C1D4]">s</span>
        </span>
      </div>

      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full origin-left transition-[transform,background-color] duration-100 ${barColor}`}
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  )
}
