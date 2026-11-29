import { createContext, useContext, useEffect, useState } from 'react'
import type { GameAction } from './gameReducer'
import type { AppMode, GameState, SoundCue } from '../types/game'
import { computeRemainingMs } from '../utils/gameHelpers'

export interface GameContextValue {
  state: GameState
  mode: AppMode
  dispatch: (action: GameAction) => void
  audienceConnected: boolean
  openAudienceWindow: () => void
  openHostWindow: () => void
  playLocalCue: (cue: SoundCue) => void
}

export const GameContext = createContext<GameContextValue | null>(null)

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return ctx
}

export function useLiveTimer(): {
  remainingMs: number
  seconds: number
  progress: number
  isUrgent: boolean
  isExpired: boolean
  status: GameState['timer']['status']
} {
  const { state } = useGame()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (state.timer.status !== 'running') {
      return
    }
    const id = window.setInterval(() => setNow(Date.now()), 80)
    return () => window.clearInterval(id)
  }, [state.timer.status, state.timer.startedAt, state.timer.baseRemainingMs])

  const effectiveNow =
    state.timer.status === 'running' ? Math.max(now, state.timer.startedAt ?? now) : 0
  const remainingMs = computeRemainingMs(state.timer, effectiveNow)
  const seconds = Math.ceil(remainingMs / 1000)
  const progress =
    state.timer.durationMs > 0
      ? Math.max(0, Math.min(1, remainingMs / state.timer.durationMs))
      : 0

  return {
    remainingMs,
    seconds,
    progress,
    isUrgent: state.timer.status === 'running' && seconds <= 5 && seconds > 0,
    isExpired: remainingMs <= 0 || state.timer.status === 'expired',
    status: state.timer.status,
  }
}

