import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { HostControlCentre } from './components/host/HostControlCentre'
import { AudienceAudioUnlockBanner } from './components/shared/AudioControls'
import { BroadcastHeader } from './components/stage/BroadcastHeader'
import { FinalRevealStage } from './components/stage/FinalRevealStage'
import { HomeStage } from './components/stage/HomeStage'
import { Round1Stage } from './components/stage/Round1Stage'
import { Round2Stage } from './components/stage/Round2Stage'
import { Round3Stage } from './components/stage/Round3Stage'
import { RoundIntroStage } from './components/stage/RoundIntroStage'
import { ScoreboardStage } from './components/stage/ScoreboardStage'
import { useGame } from './store/gameContext'
import { GameProvider } from './store/gameStore'
import { getAppModeFromLocation } from './utils/gameHelpers'

function BroadcastStageRouter({
  presentationLocked,
  onTogglePresentationLock,
  onOpenHostPanel,
}: {
  presentationLocked: boolean
  onTogglePresentationLock: () => void
  onOpenHostPanel: () => void
}) {
  const { state, mode } = useGame()
  const showInlineHostControls = mode === 'single' && !presentationLocked && !state.fullscreenScoreboard

  return (
    <div className="min-h-[100svh] bg-[#05060A] text-[#F4F6FA] flex flex-col">
      <BroadcastHeader
        presentationLocked={presentationLocked}
        onTogglePresentationLock={onTogglePresentationLock}
        onOpenHostPanel={onOpenHostPanel}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.stage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {state.stage === 'home' ? (
              <HomeStage onOpenHostPanel={onOpenHostPanel} />
            ) : null}
            {state.stage === 'round1-intro' ? <RoundIntroStage round={1} /> : null}
            {state.stage === 'round1' ? (
              <Round1Stage showInlineHostControls={showInlineHostControls} />
            ) : null}
            {state.stage === 'round2-intro' ? <RoundIntroStage round={2} /> : null}
            {state.stage === 'round2' ? (
              <Round2Stage showInlineHostControls={showInlineHostControls} />
            ) : null}
            {state.stage === 'round3-intro' ? <RoundIntroStage round={3} /> : null}
            {state.stage === 'round3' ? (
              <Round3Stage showInlineHostControls={showInlineHostControls} />
            ) : null}
            {state.stage === 'scoreboard' ? <ScoreboardStage /> : null}
            {state.stage === 'final-reveal' ? <FinalRevealStage /> : null}
          </motion.div>
        </AnimatePresence>
      </main>

      <AudienceAudioUnlockBanner />
    </div>
  )
}

function ShowdownShell() {
  const { mode, dispatch } = useGame()
  const [showHostConsole, setShowHostConsole] = useState(false)
  const [presentationLocked, setPresentationLocked] = useState(false)

  useEffect(() => {
    if (mode !== 'single') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && presentationLocked) {
        setPresentationLocked(false)
        dispatch({ type: 'TOGGLE_FULLSCREEN_SCOREBOARD', value: false })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, presentationLocked, dispatch])

  if (mode === 'host') {
    return <HostControlCentre />
  }

  if (mode === 'single' && showHostConsole) {
    return (
      <HostControlCentre onReturnToStage={() => setShowHostConsole(false)} />
    )
  }

  return (
    <BroadcastStageRouter
      presentationLocked={presentationLocked}
      onTogglePresentationLock={() => setPresentationLocked((v) => !v)}
      onOpenHostPanel={() => setShowHostConsole(true)}
    />
  )
}

export function App() {
  const mode = getAppModeFromLocation()

  return (
    <MotionConfig reducedMotion="user">
      <GameProvider mode={mode}>
        <ShowdownShell />
      </GameProvider>
    </MotionConfig>
  )
}

export default App
