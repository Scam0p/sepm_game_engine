export type AppMode = 'single' | 'host' | 'audience'

export type ShowStage =
  | 'home'
  | 'round1-intro'
  | 'round1'
  | 'round2-intro'
  | 'round2'
  | 'scoreboard'
  | 'final-reveal'

export type Round2PointTier = 100 | 200 | 300 | 400

export interface Team {
  id: string
  name: string
  color: string
  round1Score: number
  round2Score: number
}

export interface Round1Answer {
  id: string
  text: string
  points: number
}

export interface Round1Question {
  id: string
  prompt: string
  answers: Round1Answer[]
}

export interface Round1RuntimeState {
  currentQuestionIndex: number
  revealedSlotIds: string[]
  matchedSlotIds: string[]
  stealTeamId: string | null
  stealAttempted: boolean
  pointsAwarded: boolean
  lastFeedback: {
    type: 'reveal' | 'match' | 'award' | 'steal'
    text: string
    timestamp: number
  } | null
}

export interface Round2Category {
  id: string
  title: string
}

export interface Round2Question {
  id: string
  categoryId: string
  points: Round2PointTier
  prompt: string
  answer: string
  explanation?: string
  isCalculation: boolean
  isReserve?: boolean
}

export type Round2PlayOutcome = 'correct' | 'steal' | 'missed'

export interface Round2PlayedRecord {
  questionId: string
  outcome: Round2PlayOutcome
  awardedTeamId: string | null
  awardedPoints: number
}

export interface Round2RuntimeState {
  activeQuestionId: string | null
  answerRevealed: boolean
  phase: 'board' | 'question' | 'incorrect-steal' | 'resolved'
  stealTeamId: string | null
  resolutionMessage: string | null
  resolutionOutcome: Round2PlayOutcome | null
  played: Record<string, Round2PlayedRecord>
}

export interface TimerState {
  durationMs: number
  baseRemainingMs: number
  startedAt: number | null
  status: 'idle' | 'running' | 'paused' | 'expired'
  context: 'round1' | 'round2' | 'custom'
}

export type SoundCue =
  | 'click'
  | 'tick'
  | 'reveal'
  | 'correct'
  | 'wrong'
  | 'steal'
  | 'score'
  | 'timeout'
  | 'intro'
  | 'winner'

export type AudioTarget = 'audience' | 'host' | 'both'

export interface AudioSettings {
  enabled: boolean
  volume: number
  target: AudioTarget
}

export interface SoundDispatchEvent {
  id: number
  cue: SoundCue
  timestamp: number
}

export interface UndoEntry {
  id: string
  timestamp: number
  description: string
  teamsSnapshot: Team[]
  round2PlayedSnapshot?: Record<string, Round2PlayedRecord>
  round1AwardedSnapshot?: boolean
}

export interface GameState {
  schemaVersion: number
  revision: number
  updatedAt: number
  stage: ShowStage
  fullscreenScoreboard: boolean
  teams: Team[]
  activeTeamId: string
  round1Questions: Round1Question[]
  round1: Round1RuntimeState
  round2Categories: Round2Category[]
  round2Questions: Round2Question[]
  round2: Round2RuntimeState
  timer: TimerState
  audio: AudioSettings
  lastSoundEvent: SoundDispatchEvent | null
  undoStack: UndoEntry[]
}

export interface RankedTeam extends Team {
  totalScore: number
  rank: number
  deltaFromLeader: number
}

