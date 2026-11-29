import {
  createDefaultTeams,
  createInitialGameState,
  TEAM_COLOR_PALETTE,
} from '../data/defaultQuestions'
import type {
  AudioSettings,
  GameState,
  Round1Answer,
  Round1Question,
  Round2Category,
  Round2PlayedRecord,
  Round2Question,
  ShowStage,
  SoundCue,
  Team,
  UndoEntry,
} from '../types/game'
import { computeRemainingMs, createId } from '../utils/gameHelpers'

export const STORAGE_KEY = 'project_showdown_state_v1'
const MAX_UNDO_HISTORY = 50

export type GameAction =
  | { type: 'SYNC_EXTERNAL'; state: GameState }
  | { type: 'SET_STAGE'; stage: ShowStage; playCue?: SoundCue }
  | { type: 'TOGGLE_FULLSCREEN_SCOREBOARD'; value?: boolean }
  | { type: 'SET_ACTIVE_TEAM'; teamId: string }
  | { type: 'SET_TEAM_COUNT'; count: 3 | 4 }
  | { type: 'ADD_TEAM'; name?: string }
  | { type: 'UPDATE_TEAM'; teamId: string; patch: Partial<Pick<Team, 'name' | 'color'>> }
  | { type: 'REMOVE_TEAM'; teamId: string }
  | { type: 'ADJUST_SCORE'; teamId: string; round: 'round1' | 'round2'; delta: number; reason?: string }
  | { type: 'SET_TEAM_SCORE'; teamId: string; round: 'round1' | 'round2'; value: number; reason?: string }
  | { type: 'UNDO_LAST_SCORE' }
  | { type: 'R1_SELECT_QUESTION'; index: number }
  | { type: 'R1_NEXT_QUESTION' }
  | { type: 'R1_PREV_QUESTION' }
  | { type: 'R1_REVEAL_NEXT' }
  | { type: 'R1_TOGGLE_REVEAL'; answerId: string }
  | { type: 'R1_TOGGLE_MATCHED'; answerId: string }
  | { type: 'R1_SET_STEAL_TEAM'; teamId: string | null }
  | { type: 'R1_AWARD_POINTS'; teamId: string; points: number; isSteal?: boolean }
  | { type: 'R1_RESET_BOARD' }
  | { type: 'R1_ADD_QUESTION'; question: Omit<Round1Question, 'id'> }
  | { type: 'R1_UPDATE_QUESTION'; questionId: string; prompt: string; answers: Round1Answer[] }
  | { type: 'R1_DELETE_QUESTION'; questionId: string }
  | { type: 'R1_REORDER_ANSWERS'; questionId: string; fromIndex: number; toIndex: number }
  | { type: 'R2_SELECT_TILE'; questionId: string }
  | { type: 'R2_REVEAL_ANSWER' }
  | { type: 'R2_MARK_CORRECT' }
  | { type: 'R2_MARK_INCORRECT' }
  | { type: 'R2_SET_STEAL_TEAM'; teamId: string | null }
  | { type: 'R2_AWARD_STEAL'; teamId: string }
  | { type: 'R2_NO_STEAL' }
  | { type: 'R2_RETURN_TO_BOARD' }
  | { type: 'R2_RESET_BOARD' }
  | { type: 'R2_UPDATE_CATEGORY'; categoryId: string; title: string }
  | { type: 'R2_ADD_QUESTION'; question: Omit<Round2Question, 'id'> }
  | { type: 'R2_UPDATE_QUESTION'; questionId: string; patch: Partial<Omit<Round2Question, 'id'>> }
  | { type: 'R2_DELETE_QUESTION'; questionId: string }
  | { type: 'TIMER_START'; durationMs?: number; context?: 'round1' | 'round2' | 'custom' }
  | { type: 'TIMER_PAUSE' }
  | { type: 'TIMER_RESUME' }
  | { type: 'TIMER_RESET'; durationMs?: number }
  | { type: 'TIMER_EXPIRE' }
  | { type: 'UPDATE_AUDIO'; patch: Partial<AudioSettings> }
  | { type: 'DISPATCH_SOUND'; cue: SoundCue }
  | {
      type: 'IMPORT_GAME_DATA'
      payload: {
        round1Questions?: Round1Question[]
        round2Categories?: Round2Category[]
        round2Questions?: Round2Question[]
        teams?: Team[]
      }
    }
  | { type: 'RESET_SCORES_ONLY' }
  | { type: 'RESET_ALL_TO_DEFAULT' }

export function isValidGameState(raw: unknown): raw is GameState {
  if (!raw || typeof raw !== 'object') return false
  const obj = raw as Record<string, unknown>
  return (
    obj.schemaVersion === 1 &&
    typeof obj.revision === 'number' &&
    Array.isArray(obj.teams) &&
    Array.isArray(obj.round1Questions) &&
    Array.isArray(obj.round2Categories) &&
    Array.isArray(obj.round2Questions) &&
    typeof obj.round1 === 'object' &&
    typeof obj.round2 === 'object' &&
    typeof obj.timer === 'object'
  )
}

export function loadPersistedState(): GameState {
  if (typeof window === 'undefined') return createInitialGameState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialGameState()
    const parsed: unknown = JSON.parse(raw)
    if (isValidGameState(parsed)) {
      return parsed
    }
  } catch {
    // Fallback cleanly
  }
  return createInitialGameState()
}

function withSound(state: GameState, cue?: SoundCue): GameState {
  if (!cue) return state
  return {
    ...state,
    lastSoundEvent: {
      id: (state.lastSoundEvent?.id ?? 0) + 1,
      cue,
      timestamp: Date.now(),
    },
  }
}

function pushUndo(
  state: GameState,
  entry: Omit<UndoEntry, 'id' | 'timestamp'>,
): UndoEntry[] {
  const next: UndoEntry = {
    id: createId('undo'),
    timestamp: Date.now(),
    description: entry.description,
    teamsSnapshot: entry.teamsSnapshot.map((t) => ({ ...t })),
    round2PlayedSnapshot: entry.round2PlayedSnapshot
      ? { ...entry.round2PlayedSnapshot }
      : undefined,
    round1AwardedSnapshot: entry.round1AwardedSnapshot,
  }
  return [next, ...state.undoStack].slice(0, MAX_UNDO_HISTORY)
}

function bumpRevision(state: GameState): GameState {
  return {
    ...state,
    revision: state.revision + 1,
    updatedAt: Date.now(),
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'SYNC_EXTERNAL') {
    return action.state
  }

  let next: GameState

  switch (action.type) {
    case 'SET_STAGE': {
      const nextStage = action.stage
      let nextTimer = state.timer
      if (nextStage === 'round1' && state.timer.context !== 'round1') {
        nextTimer = {
          durationMs: 30000,
          baseRemainingMs: 30000,
          startedAt: null,
          status: 'idle',
          context: 'round1',
        }
      }
      next = withSound(
        {
          ...state,
          stage: nextStage,
          fullscreenScoreboard:
            nextStage === 'scoreboard' ? state.fullscreenScoreboard : false,
          timer: nextTimer,
        },
        action.playCue,
      )
      break
    }

    case 'TOGGLE_FULLSCREEN_SCOREBOARD': {
      const value =
        typeof action.value === 'boolean'
          ? action.value
          : !state.fullscreenScoreboard
      next = {
        ...state,
        stage: value ? 'scoreboard' : state.stage,
        fullscreenScoreboard: value,
      }
      break
    }

    case 'SET_ACTIVE_TEAM': {
      if (!state.teams.some((t) => t.id === action.teamId)) return state
      next = { ...state, activeTeamId: action.teamId }
      break
    }

    case 'SET_TEAM_COUNT': {
      const presets = createDefaultTeams(action.count)
      const teams = presets.map((preset, idx) => state.teams[idx] ?? preset)
      const activeExists = teams.some((t) => t.id === state.activeTeamId)
      next = {
        ...state,
        teams,
        activeTeamId: activeExists ? state.activeTeamId : teams[0].id,
      }
      break
    }

    case 'ADD_TEAM': {
      if (state.teams.length >= 6) return state
      const idx = state.teams.length
      const newTeam: Team = {
        id: createId('team'),
        name: action.name?.trim() || `Team ${String.fromCharCode(65 + idx)}`,
        color: TEAM_COLOR_PALETTE[idx % TEAM_COLOR_PALETTE.length],
        round1Score: 0,
        round2Score: 0,
      }
      next = { ...state, teams: [...state.teams, newTeam] }
      break
    }

    case 'UPDATE_TEAM': {
      next = {
        ...state,
        teams: state.teams.map((t) =>
          t.id === action.teamId ? { ...t, ...action.patch } : t,
        ),
      }
      break
    }

    case 'REMOVE_TEAM': {
      if (state.teams.length <= 2) return state
      const teams = state.teams.filter((t) => t.id !== action.teamId)
      const activeTeamId =
        state.activeTeamId === action.teamId ? teams[0].id : state.activeTeamId
      next = { ...state, teams, activeTeamId }
      break
    }

    case 'ADJUST_SCORE': {
      const target = state.teams.find((t) => t.id === action.teamId)
      if (!target || action.delta === 0) return state
      const undoStack = pushUndo(state, {
        description: `${action.delta > 0 ? '+' : ''}${action.delta} pts (${action.round === 'round1' ? 'R1' : 'R2'}) — ${target.name}${action.reason ? ` (${action.reason})` : ''}`,
        teamsSnapshot: state.teams,
      })
      const teams = state.teams.map((t) => {
        if (t.id !== action.teamId) return t
        if (action.round === 'round1') {
          return { ...t, round1Score: Math.max(0, t.round1Score + action.delta) }
        }
        return { ...t, round2Score: Math.max(0, t.round2Score + action.delta) }
      })
      next = withSound({ ...state, teams, undoStack }, 'score')
      break
    }

    case 'SET_TEAM_SCORE': {
      const target = state.teams.find((t) => t.id === action.teamId)
      if (!target) return state
      const cleanVal = Math.max(0, Math.round(action.value))
      const undoStack = pushUndo(state, {
        description: `Set ${action.round === 'round1' ? 'R1' : 'R2'} score to ${cleanVal} — ${target.name}`,
        teamsSnapshot: state.teams,
      })
      const teams = state.teams.map((t) => {
        if (t.id !== action.teamId) return t
        if (action.round === 'round1') return { ...t, round1Score: cleanVal }
        return { ...t, round2Score: cleanVal }
      })
      next = withSound({ ...state, teams, undoStack }, 'score')
      break
    }

    case 'UNDO_LAST_SCORE': {
      const [latest, ...rest] = state.undoStack
      if (!latest) return state
      next = {
        ...state,
        teams: latest.teamsSnapshot.map((t) => ({ ...t })),
        round2: latest.round2PlayedSnapshot
          ? { ...state.round2, played: { ...latest.round2PlayedSnapshot } }
          : state.round2,
        round1:
          typeof latest.round1AwardedSnapshot === 'boolean'
            ? {
                ...state.round1,
                pointsAwarded: latest.round1AwardedSnapshot,
                lastFeedback: {
                  type: 'award',
                  text: `Undid: ${latest.description}`,
                  timestamp: Date.now(),
                },
              }
            : state.round1,
        undoStack: rest,
      }
      break
    }

    case 'R1_SELECT_QUESTION': {
      if (action.index < 0 || action.index >= state.round1Questions.length) {
        return state
      }
      next = {
        ...state,
        round1: {
          currentQuestionIndex: action.index,
          revealedSlotIds: [],
          matchedSlotIds: [],
          stealTeamId: null,
          stealAttempted: false,
          pointsAwarded: false,
          lastFeedback: null,
        },
        timer: {
          durationMs: 30000,
          baseRemainingMs: 30000,
          startedAt: null,
          status: 'idle',
          context: 'round1',
        },
      }
      break
    }

    case 'R1_NEXT_QUESTION': {
      const nextIdx = Math.min(
        state.round1Questions.length - 1,
        state.round1.currentQuestionIndex + 1,
      )
      if (nextIdx === state.round1.currentQuestionIndex) return state
      return gameReducer(state, { type: 'R1_SELECT_QUESTION', index: nextIdx })
    }

    case 'R1_PREV_QUESTION': {
      const prevIdx = Math.max(0, state.round1.currentQuestionIndex - 1)
      if (prevIdx === state.round1.currentQuestionIndex) return state
      return gameReducer(state, { type: 'R1_SELECT_QUESTION', index: prevIdx })
    }

    case 'R1_REVEAL_NEXT': {
      const currentQ = state.round1Questions[state.round1.currentQuestionIndex]
      if (!currentQ) return state
      const hiddenAnswer = currentQ.answers.find(
        (a) => !state.round1.revealedSlotIds.includes(a.id),
      )
      if (!hiddenAnswer) return state
      next = withSound(
        {
          ...state,
          round1: {
            ...state.round1,
            revealedSlotIds: [...state.round1.revealedSlotIds, hiddenAnswer.id],
            lastFeedback: {
              type: 'reveal',
              text: `Revealed: ${hiddenAnswer.text} (+${hiddenAnswer.points})`,
              timestamp: Date.now(),
            },
          },
        },
        'reveal',
      )
      break
    }

    case 'R1_TOGGLE_REVEAL': {
      const isRevealed = state.round1.revealedSlotIds.includes(action.answerId)
      const revealedSlotIds = isRevealed
        ? state.round1.revealedSlotIds.filter((id) => id !== action.answerId)
        : [...state.round1.revealedSlotIds, action.answerId]
      const matchedSlotIds = isRevealed
        ? state.round1.matchedSlotIds.filter((id) => id !== action.answerId)
        : state.round1.matchedSlotIds
      next = withSound(
        {
          ...state,
          round1: { ...state.round1, revealedSlotIds, matchedSlotIds },
        },
        isRevealed ? undefined : 'reveal',
      )
      break
    }

    case 'R1_TOGGLE_MATCHED': {
      const isMatched = state.round1.matchedSlotIds.includes(action.answerId)
      const revealedSlotIds = state.round1.revealedSlotIds.includes(action.answerId)
        ? state.round1.revealedSlotIds
        : [...state.round1.revealedSlotIds, action.answerId]
      const matchedSlotIds = isMatched
        ? state.round1.matchedSlotIds.filter((id) => id !== action.answerId)
        : [...state.round1.matchedSlotIds, action.answerId]
      next = withSound(
        {
          ...state,
          round1: {
            ...state.round1,
            revealedSlotIds,
            matchedSlotIds,
            lastFeedback: {
              type: 'match',
              text: isMatched ? 'Match cleared' : 'Answer marked matched',
              timestamp: Date.now(),
            },
          },
        },
        isMatched ? undefined : 'correct',
      )
      break
    }

    case 'R1_SET_STEAL_TEAM': {
      next = withSound(
        {
          ...state,
          round1: {
            ...state.round1,
            stealTeamId: action.teamId,
            stealAttempted: Boolean(action.teamId),
            lastFeedback: action.teamId
              ? {
                  type: 'steal',
                  text: `Steal attempt: ${state.teams.find((t) => t.id === action.teamId)?.name ?? 'Team'}`,
                  timestamp: Date.now(),
                }
              : null,
          },
        },
        action.teamId ? 'steal' : undefined,
      )
      break
    }

    case 'R1_AWARD_POINTS': {
      const team = state.teams.find((t) => t.id === action.teamId)
      if (!team || action.points <= 0) return state
      const undoStack = pushUndo(state, {
        description: `R1 ${action.isSteal ? 'Steal ' : ''}+${action.points} pts to ${team.name}`,
        teamsSnapshot: state.teams,
        round1AwardedSnapshot: state.round1.pointsAwarded,
      })
      const teams = state.teams.map((t) =>
        t.id === action.teamId
          ? { ...t, round1Score: t.round1Score + action.points }
          : t,
      )
      next = withSound(
        {
          ...state,
          teams,
          undoStack,
          round1: {
            ...state.round1,
            pointsAwarded: true,
            lastFeedback: {
              type: 'award',
              text: `+${action.points} pts awarded to ${team.name}`,
              timestamp: Date.now(),
            },
          },
        },
        'score',
      )
      break
    }

    case 'R1_RESET_BOARD': {
      next = {
        ...state,
        round1: {
          ...state.round1,
          revealedSlotIds: [],
          matchedSlotIds: [],
          stealTeamId: null,
          stealAttempted: false,
          pointsAwarded: false,
          lastFeedback: null,
        },
        timer: {
          durationMs: 30000,
          baseRemainingMs: 30000,
          startedAt: null,
          status: 'idle',
          context: 'round1',
        },
      }
      break
    }

    case 'R1_ADD_QUESTION': {
      const created: Round1Question = {
        id: createId('r1-q'),
        prompt: action.question.prompt,
        answers: action.question.answers.map((a) => ({
          ...a,
          id: a.id || createId('r1-a'),
        })),
      }
      next = { ...state, round1Questions: [...state.round1Questions, created] }
      break
    }

    case 'R1_UPDATE_QUESTION': {
      next = {
        ...state,
        round1Questions: state.round1Questions.map((q) =>
          q.id === action.questionId
            ? { ...q, prompt: action.prompt, answers: action.answers }
            : q,
        ),
      }
      break
    }

    case 'R1_DELETE_QUESTION': {
      if (state.round1Questions.length <= 1) return state
      const filtered = state.round1Questions.filter(
        (q) => q.id !== action.questionId,
      )
      const nextIdx = Math.min(
        state.round1.currentQuestionIndex,
        filtered.length - 1,
      )
      next = {
        ...state,
        round1Questions: filtered,
        round1: {
          ...state.round1,
          currentQuestionIndex: nextIdx,
          revealedSlotIds: [],
          matchedSlotIds: [],
          pointsAwarded: false,
        },
      }
      break
    }

    case 'R1_REORDER_ANSWERS': {
      next = {
        ...state,
        round1Questions: state.round1Questions.map((q) => {
          if (q.id !== action.questionId) return q
          if (
            action.fromIndex < 0 ||
            action.toIndex < 0 ||
            action.fromIndex >= q.answers.length ||
            action.toIndex >= q.answers.length
          ) {
            return q
          }
          const copy = [...q.answers]
          const [moved] = copy.splice(action.fromIndex, 1)
          copy.splice(action.toIndex, 0, moved)
          return { ...q, answers: copy }
        }),
      }
      break
    }

    case 'R2_SELECT_TILE': {
      const q = state.round2Questions.find((item) => item.id === action.questionId)
      if (!q || state.round2.played[q.id]) return state
      const durationMs = q.isCalculation ? 40000 : 20000
      next = withSound(
        {
          ...state,
          stage: 'round2',
          round2: {
            ...state.round2,
            activeQuestionId: q.id,
            answerRevealed: false,
            phase: 'question',
            stealTeamId: null,
            resolutionMessage: null,
            resolutionOutcome: null,
          },
          timer: {
            durationMs,
            baseRemainingMs: durationMs,
            startedAt: Date.now(),
            status: 'running',
            context: 'round2',
          },
        },
        'reveal',
      )
      break
    }

    case 'R2_REVEAL_ANSWER': {
      if (!state.round2.activeQuestionId) return state
      next = withSound(
        {
          ...state,
          round2: { ...state.round2, answerRevealed: true },
          timer: {
            ...state.timer,
            baseRemainingMs: computeRemainingMs(state.timer),
            startedAt: null,
            status: state.timer.status === 'running' ? 'paused' : state.timer.status,
          },
        },
        'reveal',
      )
      break
    }

    case 'R2_MARK_CORRECT': {
      const q = state.round2Questions.find(
        (item) => item.id === state.round2.activeQuestionId,
      )
      const team = state.teams.find((t) => t.id === state.activeTeamId)
      if (!q || !team) return state

      const undoStack = pushUndo(state, {
        description: `R2 Correct +${q.points} pts to ${team.name}`,
        teamsSnapshot: state.teams,
        round2PlayedSnapshot: state.round2.played,
      })

      const teams = state.teams.map((t) =>
        t.id === team.id ? { ...t, round2Score: t.round2Score + q.points } : t,
      )

      next = withSound(
        {
          ...state,
          teams,
          undoStack,
          round2: {
            ...state.round2,
            answerRevealed: true,
            phase: 'resolved',
            resolutionOutcome: 'correct',
            resolutionMessage: `${team.name} answered correctly for +${q.points} pts`,
            played: {
              ...state.round2.played,
              [q.id]: {
                questionId: q.id,
                outcome: 'correct',
                awardedTeamId: team.id,
                awardedPoints: q.points,
              },
            },
          },
          timer: {
            ...state.timer,
            baseRemainingMs: computeRemainingMs(state.timer),
            startedAt: null,
            status: 'paused',
          },
        },
        'correct',
      )
      break
    }

    case 'R2_MARK_INCORRECT': {
      if (!state.round2.activeQuestionId) return state
      next = withSound(
        {
          ...state,
          round2: {
            ...state.round2,
            phase: 'incorrect-steal',
            stealTeamId: null,
            resolutionMessage: 'Incorrect — open for steal buzz-in (50% value)',
          },
          timer: {
            ...state.timer,
            baseRemainingMs: computeRemainingMs(state.timer),
            startedAt: null,
            status: 'paused',
          },
        },
        'wrong',
      )
      break
    }

    case 'R2_SET_STEAL_TEAM': {
      next = withSound(
        { ...state, round2: { ...state.round2, stealTeamId: action.teamId } },
        action.teamId ? 'steal' : undefined,
      )
      break
    }

    case 'R2_AWARD_STEAL': {
      const q = state.round2Questions.find(
        (item) => item.id === state.round2.activeQuestionId,
      )
      const team = state.teams.find((t) => t.id === action.teamId)
      if (!q || !team) return state
      const stealPoints = Math.round(q.points * 0.5)

      const undoStack = pushUndo(state, {
        description: `R2 Steal +${stealPoints} pts to ${team.name}`,
        teamsSnapshot: state.teams,
        round2PlayedSnapshot: state.round2.played,
      })

      const teams = state.teams.map((t) =>
        t.id === team.id
          ? { ...t, round2Score: t.round2Score + stealPoints }
          : t,
      )

      next = withSound(
        {
          ...state,
          teams,
          undoStack,
          round2: {
            ...state.round2,
            answerRevealed: true,
            phase: 'resolved',
            stealTeamId: team.id,
            resolutionOutcome: 'steal',
            resolutionMessage: `${team.name} stole for +${stealPoints} pts`,
            played: {
              ...state.round2.played,
              [q.id]: {
                questionId: q.id,
                outcome: 'steal',
                awardedTeamId: team.id,
                awardedPoints: stealPoints,
              },
            },
          },
        },
        'correct',
      )
      break
    }

    case 'R2_NO_STEAL': {
      const q = state.round2Questions.find(
        (item) => item.id === state.round2.activeQuestionId,
      )
      if (!q) return state
      next = withSound(
        {
          ...state,
          round2: {
            ...state.round2,
            answerRevealed: true,
            phase: 'resolved',
            resolutionOutcome: 'missed',
            resolutionMessage: 'No points awarded — moving on',
            played: {
              ...state.round2.played,
              [q.id]: {
                questionId: q.id,
                outcome: 'missed',
                awardedTeamId: null,
                awardedPoints: 0,
              },
            },
          },
        },
        'wrong',
      )
      break
    }

    case 'R2_RETURN_TO_BOARD': {
      next = {
        ...state,
        round2: {
          ...state.round2,
          activeQuestionId: null,
          answerRevealed: false,
          phase: 'board',
          stealTeamId: null,
          resolutionMessage: null,
          resolutionOutcome: null,
        },
        timer: {
          durationMs: 20000,
          baseRemainingMs: 20000,
          startedAt: null,
          status: 'idle',
          context: 'round2',
        },
      }
      break
    }

    case 'R2_RESET_BOARD': {
      next = {
        ...state,
        round2: {
          activeQuestionId: null,
          answerRevealed: false,
          phase: 'board',
          stealTeamId: null,
          resolutionMessage: null,
          resolutionOutcome: null,
          played: {},
        },
      }
      break
    }

    case 'R2_UPDATE_CATEGORY': {
      next = {
        ...state,
        round2Categories: state.round2Categories.map((c) =>
          c.id === action.categoryId ? { ...c, title: action.title } : c,
        ),
      }
      break
    }

    case 'R2_ADD_QUESTION': {
      const created: Round2Question = {
        ...action.question,
        id: createId('r2-q'),
      }
      next = { ...state, round2Questions: [...state.round2Questions, created] }
      break
    }

    case 'R2_UPDATE_QUESTION': {
      next = {
        ...state,
        round2Questions: state.round2Questions.map((q) =>
          q.id === action.questionId ? { ...q, ...action.patch } : q,
        ),
      }
      break
    }

    case 'R2_DELETE_QUESTION': {
      const remaining = state.round2Questions.filter(
        (q) => q.id !== action.questionId,
      )
      const nextPlayed: Record<string, Round2PlayedRecord> = {
        ...state.round2.played,
      }
      delete nextPlayed[action.questionId]
      next = {
        ...state,
        round2Questions: remaining,
        round2: {
          ...state.round2,
          activeQuestionId:
            state.round2.activeQuestionId === action.questionId
              ? null
              : state.round2.activeQuestionId,
          phase:
            state.round2.activeQuestionId === action.questionId
              ? 'board'
              : state.round2.phase,
          played: nextPlayed,
        },
      }
      break
    }

    case 'TIMER_START': {
      const durationMs = action.durationMs ?? state.timer.durationMs
      next = {
        ...state,
        timer: {
          durationMs,
          baseRemainingMs: durationMs,
          startedAt: Date.now(),
          status: 'running',
          context: action.context ?? state.timer.context,
        },
      }
      break
    }

    case 'TIMER_PAUSE': {
      if (state.timer.status !== 'running') return state
      const remaining = computeRemainingMs(state.timer)
      next = {
        ...state,
        timer: {
          ...state.timer,
          baseRemainingMs: remaining,
          startedAt: null,
          status: remaining <= 0 ? 'expired' : 'paused',
        },
      }
      break
    }

    case 'TIMER_RESUME': {
      const remaining = computeRemainingMs(state.timer)
      if (remaining <= 0) return state
      next = {
        ...state,
        timer: {
          ...state.timer,
          baseRemainingMs: remaining,
          startedAt: Date.now(),
          status: 'running',
        },
      }
      break
    }

    case 'TIMER_RESET': {
      const durationMs = action.durationMs ?? state.timer.durationMs
      next = {
        ...state,
        timer: {
          ...state.timer,
          durationMs,
          baseRemainingMs: durationMs,
          startedAt: null,
          status: 'idle',
        },
      }
      break
    }

    case 'TIMER_EXPIRE': {
      if (state.timer.status === 'expired') return state
      next = withSound(
        {
          ...state,
          timer: {
            ...state.timer,
            baseRemainingMs: 0,
            startedAt: null,
            status: 'expired',
          },
        },
        'timeout',
      )
      break
    }

    case 'UPDATE_AUDIO': {
      next = { ...state, audio: { ...state.audio, ...action.patch } }
      break
    }

    case 'DISPATCH_SOUND': {
      next = withSound(state, action.cue)
      break
    }

    case 'IMPORT_GAME_DATA': {
      next = {
        ...state,
        round1Questions: action.payload.round1Questions ?? state.round1Questions,
        round2Categories:
          action.payload.round2Categories ?? state.round2Categories,
        round2Questions: action.payload.round2Questions ?? state.round2Questions,
        teams: action.payload.teams ?? state.teams,
        round1: {
          ...state.round1,
          currentQuestionIndex: 0,
          revealedSlotIds: [],
          matchedSlotIds: [],
          stealTeamId: null,
          stealAttempted: false,
          pointsAwarded: false,
          lastFeedback: null,
        },
        round2: {
          activeQuestionId: null,
          answerRevealed: false,
          phase: 'board',
          stealTeamId: null,
          resolutionMessage: null,
          resolutionOutcome: null,
          played: {},
        },
      }
      break
    }

    case 'RESET_SCORES_ONLY': {
      next = {
        ...state,
        teams: state.teams.map((t) => ({
          ...t,
          round1Score: 0,
          round2Score: 0,
        })),
        activeTeamId: state.teams[0]?.id ?? '',
        round1: {
          currentQuestionIndex: 0,
          revealedSlotIds: [],
          matchedSlotIds: [],
          stealTeamId: null,
          stealAttempted: false,
          pointsAwarded: false,
          lastFeedback: null,
        },
        round2: {
          activeQuestionId: null,
          answerRevealed: false,
          phase: 'board',
          stealTeamId: null,
          resolutionMessage: null,
          resolutionOutcome: null,
          played: {},
        },
        undoStack: [],
        stage: 'home',
      }
      break
    }

    case 'RESET_ALL_TO_DEFAULT': {
      const fresh = createInitialGameState()
      next = { ...fresh, revision: state.revision, audio: state.audio }
      break
    }

    default:
      return state
  }

  return bumpRevision(next)
}

