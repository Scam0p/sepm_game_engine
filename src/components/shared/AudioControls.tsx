import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { soundEngine } from '../../audio/soundEngine'
import { useGame } from '../../store/gameContext'

export function AudienceAudioUnlockBanner() {
  const { state, mode } = useGame()
  const [unlocked, setUnlocked] = useState(() => soundEngine.isUnlocked())

  useEffect(() => {
    const unsub = soundEngine.subscribe(() => {
      setUnlocked(soundEngine.isUnlocked())
    })
    const unlockOnAnyInteraction = () => {
      void soundEngine.unlock()
    }
    window.addEventListener('pointerdown', unlockOnAnyInteraction, { once: true })
    window.addEventListener('keydown', unlockOnAnyInteraction, { once: true })
    return () => {
      unsub()
      window.removeEventListener('pointerdown', unlockOnAnyInteraction)
      window.removeEventListener('keydown', unlockOnAnyInteraction)
    }
  }, [])

  if (mode !== 'audience' || !state.audio.enabled || unlocked) {
    return null
  }

  return (
    <button
      type="button"
      onClick={() => void soundEngine.unlock()}
      className="fixed bottom-14 right-6 z-40 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0C111E]/95 px-3.5 py-2 text-xs font-medium text-[#F4F6FA] shadow-lg backdrop-blur transition-colors hover:border-[#F5B82E]"
    >
      <Volume2 className="h-4 w-4 text-[#F5B82E]" />
      Click once to activate stage audio
    </button>
  )
}

export function SoundMuteButton({ compact = false }: { compact?: boolean }) {
  const { state, dispatch, playLocalCue } = useGame()
  const enabled = state.audio.enabled

  return (
    <button
      type="button"
      onClick={() => {
        const nextEnabled = !enabled
        dispatch({ type: 'UPDATE_AUDIO', patch: { enabled: nextEnabled } })
        if (nextEnabled) {
          playLocalCue('click')
        }
      }}
      aria-label={enabled ? 'Mute broadcast sound' : 'Enable broadcast sound'}
      title={enabled ? 'Sound On' : 'Sound Muted'}
      className={`inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#141C2E] text-sm font-medium text-[#F4F6FA] transition-colors hover:border-white/30 ${
        compact ? 'h-9 px-2.5' : 'h-9 px-3'
      }`}
    >
      {enabled ? (
        <Volume2 className="h-4 w-4 text-[#F5B82E]" strokeWidth={1.75} />
      ) : (
        <VolumeX className="h-4 w-4 text-[#B8C1D4]" strokeWidth={1.75} />
      )}
      {!compact ? <span>{enabled ? 'Sound On' : 'Muted'}</span> : null}
    </button>
  )
}
