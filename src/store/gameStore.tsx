import React, {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'
import { soundEngine } from '../audio/soundEngine'
import type { AppMode, GameState, SoundCue } from '../types/game'
import { computeRemainingMs, createId } from '../utils/gameHelpers'
import { GameContext, type GameContextValue } from './gameContext'
import {
  gameReducer,
  type GameAction,
  isValidGameState,
  loadPersistedState,
  STORAGE_KEY,
} from './gameReducer'

const CHANNEL_NAME = 'project-showdown-sync'

type SyncMessage =
  | { type: 'STATE_SYNC'; senderId: string; state: GameState }
  | { type: 'PING'; senderId: string }
  | { type: 'PRESENCE'; senderId: string; role: AppMode; ts: number }

function isNewerState(incoming: GameState, current: GameState): boolean {
  if (incoming.revision > current.revision) return true
  if (incoming.revision === current.revision && incoming.updatedAt > current.updatedAt) {
    return true
  }
  return false
}

export function GameProvider({
  mode,
  children,
}: {
  mode: AppMode
  children: React.ReactNode
}) {
  const [state, rawDispatch] = useReducer(gameReducer, undefined, loadPersistedState)
  const [audienceConnected, setAudienceConnected] = useState(false)

  const stateRef = useRef(state)
  const senderIdRef = useRef(createId('win'))
  const channelRef = useRef<BroadcastChannel | null>(null)
  const audienceWindowRef = useRef<Window | null>(null)
  const lastAudienceSeenRef = useRef<number>(0)
  const lastPlayedSoundIdRef = useRef<number>(state.lastSoundEvent?.id ?? 0)
  const lastCountdownSecondRef = useRef<number | null>(null)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const persistAndBroadcast = useCallback((nextState: GameState) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
    } catch {
      // Ignore storage quota errors
    }
    try {
      channelRef.current?.postMessage({
        type: 'STATE_SYNC',
        senderId: senderIdRef.current,
        state: nextState,
      } satisfies SyncMessage)
    } catch {
      // BroadcastChannel closed or unavailable
    }
  }, [])

  const dispatch = useCallback(
    (action: GameAction) => {
      if (action.type === 'SYNC_EXTERNAL') {
        rawDispatch(action)
        return
      }
      const nextState = gameReducer(stateRef.current, action)
      if (nextState !== stateRef.current) {
        stateRef.current = nextState
        rawDispatch(action)
        persistAndBroadcast(nextState)
      }
    },
    [persistAndBroadcast],
  )

  useEffect(() => {
    if (typeof window === 'undefined') return

    let channel: BroadcastChannel | null = null
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME)
      channelRef.current = channel

      channel.onmessage = (event: MessageEvent<SyncMessage>) => {
        const msg = event.data
        if (!msg || msg.senderId === senderIdRef.current) return

        if (msg.type === 'STATE_SYNC') {
          if (isValidGameState(msg.state) && isNewerState(msg.state, stateRef.current)) {
            stateRef.current = msg.state
            rawDispatch({ type: 'SYNC_EXTERNAL', state: msg.state })
          }
        } else if (msg.type === 'PING') {
          if (mode === 'audience') {
            channel?.postMessage({
              type: 'PRESENCE',
              senderId: senderIdRef.current,
              role: mode,
              ts: Date.now(),
            } satisfies SyncMessage)
          }
          if (mode === 'host') {
            channel?.postMessage({
              type: 'STATE_SYNC',
              senderId: senderIdRef.current,
              state: stateRef.current,
            } satisfies SyncMessage)
          }
        } else if (msg.type === 'PRESENCE' && msg.role === 'audience') {
          lastAudienceSeenRef.current = Date.now()
          setAudienceConnected(true)
        }
      }
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return
      try {
        const parsed: unknown = JSON.parse(e.newValue)
        if (isValidGameState(parsed) && isNewerState(parsed, stateRef.current)) {
          stateRef.current = parsed
          rawDispatch({ type: 'SYNC_EXTERNAL', state: parsed })
        }
      } catch {
        // Ignore parse failures
      }
    }

    window.addEventListener('storage', onStorage)

    if (mode === 'audience') {
      channel?.postMessage({
        type: 'PRESENCE',
        senderId: senderIdRef.current,
        role: 'audience',
        ts: Date.now(),
      } satisfies SyncMessage)
      channel?.postMessage({
        type: 'PING',
        senderId: senderIdRef.current,
      } satisfies SyncMessage)
    } else if (mode === 'host') {
      channel?.postMessage({
        type: 'PING',
        senderId: senderIdRef.current,
      } satisfies SyncMessage)
    }

    const interval = window.setInterval(() => {
      if (mode === 'audience') {
        channel?.postMessage({
          type: 'PRESENCE',
          senderId: senderIdRef.current,
          role: 'audience',
          ts: Date.now(),
        } satisfies SyncMessage)
      } else if (mode === 'host') {
        const isAlive = Date.now() - lastAudienceSeenRef.current < 5000
        setAudienceConnected(isAlive)
      }
    }, 2000)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('storage', onStorage)
      channel?.close()
      channelRef.current = null
    }
  }, [mode])

  const shouldPlayBroadcastAudio = useMemo(() => {
    if (mode === 'single') return true
    if (state.audio.target === 'both') return true
    return state.audio.target === mode
  }, [mode, state.audio.target])

  useEffect(() => {
    const evt = state.lastSoundEvent
    if (!evt || evt.id <= lastPlayedSoundIdRef.current) return
    lastPlayedSoundIdRef.current = evt.id
    if (Date.now() - evt.timestamp > 4000) return
    if (shouldPlayBroadcastAudio) {
      void soundEngine.play(evt.cue, state.audio.volume, state.audio.enabled)
    }
  }, [
    state.lastSoundEvent,
    shouldPlayBroadcastAudio,
    state.audio.volume,
    state.audio.enabled,
  ])

  useEffect(() => {
    if (state.timer.status !== 'running') {
      lastCountdownSecondRef.current = null
      return
    }

    const tickInterval = window.setInterval(() => {
      const remMs = computeRemainingMs(state.timer)
      const sec = Math.ceil(remMs / 1000)

      if (remMs <= 0) {
        lastCountdownSecondRef.current = 0
        if (mode !== 'audience') {
          dispatch({ type: 'TIMER_EXPIRE' })
        }
        return
      }

      if (sec <= 5 && sec >= 1 && sec !== lastCountdownSecondRef.current) {
        lastCountdownSecondRef.current = sec
        if (shouldPlayBroadcastAudio) {
          void soundEngine.play('tick', state.audio.volume * 0.75, state.audio.enabled)
        }
      }
    }, 100)

    return () => window.clearInterval(tickInterval)
  }, [
    state.timer,
    mode,
    dispatch,
    shouldPlayBroadcastAudio,
    state.audio.volume,
    state.audio.enabled,
  ])

  const openAudienceWindow = useCallback(() => {
    const url = `${window.location.origin}${window.location.pathname}?mode=audience`
    const existing = audienceWindowRef.current
    if (existing && !existing.closed) {
      existing.focus()
      return
    }
    const opened = window.open(
      url,
      'project-showdown-audience',
      'width=1440,height=900,menubar=no,toolbar=no,location=no,status=no',
    )
    if (opened) {
      audienceWindowRef.current = opened
    }
  }, [])

  const openHostWindow = useCallback(() => {
    const url = `${window.location.origin}${window.location.pathname}?mode=host`
    window.open(url, 'project-showdown-host', 'width=1360,height=880')
  }, [])

  const playLocalCue = useCallback((cue: SoundCue) => {
    void soundEngine.unlock()
    void soundEngine.play(
      cue,
      stateRef.current.audio.volume,
      stateRef.current.audio.enabled,
    )
  }, [])

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      mode,
      dispatch,
      audienceConnected,
      openAudienceWindow,
      openHostWindow,
      playLocalCue,
    }),
    [
      state,
      mode,
      dispatch,
      audienceConnected,
      openAudienceWindow,
      openHostWindow,
      playLocalCue,
    ],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
