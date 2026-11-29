import {
  createDefaultTeams,
  createInitialGameState,
  createInitialRound3State,
  DEFAULT_ROUND3_QUESTIONS,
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
  Round3Decision,
  Round3MatchId,
  Round3OptionKey,
  Round3Question,
  ShowStage,
  SoundCue,
  Team,
  UndoEntry,
} from '../types/game'
import {
  computeRemainingMs,
  createId,
  resolveSplitOrStealPayout,
} from '../utils/gameHelpers'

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
  | { type: 'ADJUST_SCORE'; teamId: string; round: 'round1' | 'round2' | 'round3'; delta: number; reason?: string }
  | { type: 'SET_TEAM_SCORE'; teamId: string; round: 'round1' | 'round2' | 'round3'; value: number; reason?: string }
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
  | { type: 'R3_START_MATCH'; matchId: Round3MatchId }
  | { type: 'R3_SET_MATCH_TEAMS'; matchId: Round3MatchId; teamAId: string; teamBId: string }
  | { type: 'R3_LOCK_OPTION'; option: Round3OptionKey }
  | { type: 'R3_SUBMIT_ANSWER'; option?: Round3OptionKey }
  | { type: 'R3_TIMEOUT_NO_ANSWER' }
  | { type: 'R3_NEXT_QUESTION' }
  | { type: 'R3_OPEN_SPLIT_STEAL' }
  | { type: 'R3_SET_DECISION'; side: 'A' | 'B'; decision: Round3Decision }
  | { type: 'R3_REVEAL_DECISIONS' }
  | { type: 'R3_SHOW_SUMMARY' }
  | { type: 'R3_RESET_ROUND' }
  | { type: 'R3_UPDATE_QUESTION'; questionId: string; patch: Partial<Omit<Round3Question, 'id'>> }
  | { type: 'R3_ADD_QUESTION'; question: Omit<Round3Question, 'id'> }
  | { type: 'R3_DELETE_QUESTION'; questionId: string }
  | { type: 'TIMER_START'; durationMs?: number; context?: GameState['timer']['context'] }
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
        round3Questions?: Round3Question[]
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

function hydrateGameState(raw: GameState): GameState {
  const teams = raw.teams.map((t) => ({
    ...t,
    round3Score: typeof t.round3Score === 'number' ? t.round3Score : 0,
  }))
  const round3Questions =
    Array.isArray(raw.round3Questions) && raw.round3Questions.length > 0
      ? raw.round3Questions
      : DEFAULT_ROUND3_QUESTIONS.map((q) => ({ ...q, options: { ...q.options } }))
  const round3 =
    raw.round3 && typeof raw.round3 === 'object'
      ? raw.round3
      : createInitialRound3State(teams)

  return {
    ...raw,
    teams,
    round3Questions,
    round3,
  }
}

export function loadPersistedState(): GameState {
  if (typeof window === 'undefined') return createInitialGameState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialGameState()
    const parsed: unknown = JSON.parse(raw)
    if (isValidGameState(parsed)) {
      return hydrateGameState(parsed)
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
    round3Snapshot: entry.round3Snapshot
      ? {
          ...entry.round3Snapshot,
          match1Teams: [...entry.round3Snapshot.match1Teams] as [string, string],
          match2Teams: [...entry.round3Snapshot.match2Teams] as [string, string],
          matchOutcomes: { ...entry.round3Snapshot.matchOutcomes },
        }
      : undefined,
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
      } else if (
        nextStage === 'round3' &&
        state.timer.context !== 'round3-quiz' &&
        state.timer.context !== 'round3-decision'
      ) {
        nextTimer = {
          durationMs: 20000,
          baseRemainingMs: 20000,
          startedAt: null,
          status: 'idle',
          context: 'round3-quiz',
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
        round3Score: 0,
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
      const rLabel =
        action.round === 'round1' ? 'R1' : action.round === 'round2' ? 'R2' : 'R3'
      const undoStack = pushUndo(state, {
        description: `${action.delta > 0 ? '+' : ''}${action.delta} pts (${rLabel}) — ${target.name}${action.reason ? ` (${action.reason})` : ''}`,
        teamsSnapshot: state.teams,
      })
      const teams = state.teams.map((t) => {
        if (t.id !== action.teamId) return t
        if (action.round === 'round1') {
          return { ...t, round1Score: Math.max(0, t.round1Score + action.delta) }
        }
        if (action.round === 'round2') {
          return { ...t, round2Score: Math.max(0, t.round2Score + action.delta) }
        }
        return { ...t, round3Score: Math.max(0, t.round3Score + action.delta) }
      })
      next = withSound({ ...state, teams, undoStack }, 'score')
      break
    }

    case 'SET_TEAM_SCORE': {
      const target = state.teams.find((t) => t.id === action.teamId)
      if (!target) return state
      const cleanVal = Math.max(0, Math.round(action.value))
      const rLabel =
        action.round === 'round1' ? 'R1' : action.round === 'round2' ? 'R2' : 'R3'
      const undoStack = pushUndo(state, {
        description: `Set ${rLabel} score to ${cleanVal} — ${target.name}`,
        teamsSnapshot: state.teams,
      })
      const teams = state.teams.map((t) => {
        if (t.id !== action.teamId) return t
        if (action.round === 'round1') return { ...t, round1Score: cleanVal }
        if (action.round === 'round2') return { ...t, round2Score: cleanVal }
        return { ...t, round3Score: cleanVal }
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
        round3: latest.round3Snapshot
          ? {
              ...latest.round3Snapshot,
              match1Teams: [...latest.round3Snapshot.match1Teams] as [string, string],
              match2Teams: [...latest.round3Snapshot.match2Teams] as [string, string],
              matchOutcomes: { ...latest.round3Snapshot.matchOutcomes },
            }
          : state.round3,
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

    // Round 3 — TRUST ISSUES
    case 'R3_START_MATCH': {
      const pair =
        action.matchId === 1 ? state.round3.match1Teams : state.round3.match2Teams
      const firstTeamId = state.teams.some((t) => t.id === pair[0])
        ? pair[0]
        : (state.teams[0]?.id ?? '')
      next = withSound(
        {
          ...state,
          stage: 'round3',
          activeTeamId: firstTeamId,
          round3: {
            ...state.round3,
            activeMatch: action.matchId,
            phase: 'quiz',
            questionIndex: 0,
            pot: 0,
            selectedOption: null,
            answerChecked: false,
            lastAnswerCorrect: null,
            teamADecision: null,
            teamBDecision: null,
          },
          timer: {
            durationMs: 20000,
            baseRemainingMs: 20000,
            startedAt: Date.now(),
            status: 'running',
            context: 'round3-quiz',
          },
        },
        'intro',
      )
      break
    }

    case 'R3_SET_MATCH_TEAMS': {
      next = {
        ...state,
        round3: {
          ...state.round3,
          match1Teams:
            action.matchId === 1
              ? [action.teamAId, action.teamBId]
              : state.round3.match1Teams,
          match2Teams:
            action.matchId === 2
              ? [action.teamAId, action.teamBId]
              : state.round3.match2Teams,
        },
      }
      break
    }

    case 'R3_LOCK_OPTION': {
      if (state.round3.phase !== 'quiz' || state.round3.answerChecked) {
        return state
      }
      next = withSound(
        {
          ...state,
          round3: {
            ...state.round3,
            selectedOption: action.option,
          },
        },
        'lock',
      )
      break
    }

    case 'R3_SUBMIT_ANSWER': {
      if (state.round3.phase !== 'quiz' || state.round3.answerChecked) {
        return state
      }
      const matchQuestions = state.round3Questions.filter(
        (q) => q.matchSet === state.round3.activeMatch,
      )
      const currentQ = matchQuestions[state.round3.questionIndex]
      const chosen = action.option ?? state.round3.selectedOption
      if (!currentQ || !chosen) return state

      const isCorrect = chosen === currentQ.correctOption
      const nextPot = isCorrect
        ? Math.min(600, state.round3.pot + 100)
        : state.round3.pot

      next = withSound(
        {
          ...state,
          round3: {
            ...state.round3,
            selectedOption: chosen,
            answerChecked: true,
            lastAnswerCorrect: isCorrect,
            pot: nextPot,
          },
          timer: {
            ...state.timer,
            baseRemainingMs: computeRemainingMs(state.timer),
            startedAt: null,
            status: 'paused',
          },
        },
        isCorrect ? 'correct' : 'wrong',
      )
      break
    }

    case 'R3_TIMEOUT_NO_ANSWER': {
      if (state.round3.phase !== 'quiz' || state.round3.answerChecked) {
        return state
      }
      next = withSound(
        {
          ...state,
          round3: {
            ...state.round3,
            answerChecked: true,
            lastAnswerCorrect: false,
          },
          timer: {
            ...state.timer,
            baseRemainingMs: 0,
            startedAt: null,
            status: 'expired',
          },
        },
        'wrong',
      )
      break
    }

    case 'R3_NEXT_QUESTION': {
      if (state.round3.phase !== 'quiz') return state
      const matchQuestions = state.round3Questions.filter(
        (q) => q.matchSet === state.round3.activeMatch,
      )
      const maxIndex = Math.max(0, Math.min(6, matchQuestions.length) - 1)
      const nextIdx = state.round3.questionIndex + 1

      if (nextIdx > maxIndex) {
        next = withSound(
          {
            ...state,
            round3: {
              ...state.round3,
              phase: 'pot-ready',
              selectedOption: null,
              answerChecked: false,
              lastAnswerCorrect: null,
            },
            timer: {
              durationMs: 30000,
              baseRemainingMs: 30000,
              startedAt: null,
              status: 'idle',
              context: 'round3-decision',
            },
          },
          'suspense',
        )
        break
      }

      const pair =
        state.round3.activeMatch === 1
          ? state.round3.match1Teams
          : state.round3.match2Teams
      const nextTurnTeamId = nextIdx % 2 === 0 ? pair[0] : pair[1]

      next = withSound(
        {
          ...state,
          activeTeamId: nextTurnTeamId,
          round3: {
            ...state.round3,
            questionIndex: nextIdx,
            selectedOption: null,
            answerChecked: false,
            lastAnswerCorrect: null,
          },
          timer: {
            durationMs: 20000,
            baseRemainingMs: 20000,
            startedAt: Date.now(),
            status: 'running',
            context: 'round3-quiz',
          },
        },
        'reveal',
      )
      break
    }

    case 'R3_OPEN_SPLIT_STEAL': {
      next = withSound(
        {
          ...state,
          round3: {
            ...state.round3,
            phase: 'split-or-steal',
            teamADecision: null,
            teamBDecision: null,
          },
          timer: {
            durationMs: 30000,
            baseRemainingMs: 30000,
            startedAt: Date.now(),
            status: 'running',
            context: 'round3-decision',
          },
        },
        'suspense',
      )
      break
    }

    case 'R3_SET_DECISION': {
      if (state.round3.phase !== 'split-or-steal') return state
      next = withSound(
        {
          ...state,
          round3: {
            ...state.round3,
            teamADecision:
              action.side === 'A' ? action.decision : state.round3.teamADecision,
            teamBDecision:
              action.side === 'B' ? action.decision : state.round3.teamBDecision,
          },
        },
        'lock',
      )
      break
    }

    case 'R3_REVEAL_DECISIONS': {
      const { teamADecision, teamBDecision, activeMatch, pot } = state.round3
      if (!teamADecision || !teamBDecision) return state
      const [teamAId, teamBId] =
        activeMatch === 1 ? state.round3.match1Teams : state.round3.match2Teams
      const teamA = state.teams.find((t) => t.id === teamAId)
      const teamB = state.teams.find((t) => t.id === teamBId)
      if (!teamA || !teamB) return state

      const payout = resolveSplitOrStealPayout(pot, teamADecision, teamBDecision)
      const outcome = {
        matchId: activeMatch,
        teamAId,
        teamBId,
        potAmount: pot,
        teamADecision,
        teamBDecision,
        teamAAwarded: payout.teamAAwarded,
        teamBAwarded: payout.teamBAwarded,
        outcomeType: payout.outcomeType,
      }

      const undoStack = pushUndo(state, {
        description: `R3 Match ${activeMatch}: ${teamA.name} (${teamADecision.toUpperCase()}) +${payout.teamAAwarded} / ${teamB.name} (${teamBDecision.toUpperCase()}) +${payout.teamBAwarded} PC`,
        teamsSnapshot: state.teams,
        round3Snapshot: state.round3,
      })

      const teams = state.teams.map((t) => {
        if (t.id === teamAId) {
          return { ...t, round3Score: t.round3Score + payout.teamAAwarded }
        }
        if (t.id === teamBId) {
          return { ...t, round3Score: t.round3Score + payout.teamBAwarded }
        }
        return t
      })

      const cue: SoundCue =
        payout.outcomeType === 'mutual-split'
          ? 'winner'
          : payout.outcomeType === 'mutual-steal'
            ? 'wrong'
            : 'steal'

      next = withSound(
        {
          ...state,
          teams,
          undoStack,
          round3: {
            ...state.round3,
            phase: 'revealed',
            matchOutcomes: {
              ...state.round3.matchOutcomes,
              [activeMatch]: outcome,
            },
          },
          timer: {
            ...state.timer,
            baseRemainingMs: computeRemainingMs(state.timer),
            startedAt: null,
            status: 'paused',
          },
        },
        cue,
      )
      break
    }

    case 'R3_SHOW_SUMMARY': {
      next = withSound(
        {
          ...state,
          stage: 'round3',
          round3: {
            ...state.round3,
            phase: 'summary',
          },
          timer: {
            ...state.timer,
            startedAt: null,
            status: 'idle',
          },
        },
        'score',
      )
      break
    }

    case 'R3_RESET_ROUND': {
      const freshR3 = createInitialRound3State(state.teams)
      next = {
        ...state,
        round3: {
          ...freshR3,
          match1Teams: state.round3.match1Teams,
          match2Teams: state.round3.match2Teams,
        },
        timer: {
          durationMs: 20000,
          baseRemainingMs: 20000,
          startedAt: null,
          status: 'idle',
          context: 'round3-quiz',
        },
      }
      break
    }

    case 'R3_UPDATE_QUESTION': {
      next = {
        ...state,
        round3Questions: state.round3Questions.map((q) =>
          q.id === action.questionId ? { ...q, ...action.patch } : q,
        ),
      }
      break
    }

    case 'R3_ADD_QUESTION': {
      const created: Round3Question = {
        ...action.question,
        id: createId('r3-q'),
      }
      next = {
        ...state,
        round3Questions: [...state.round3Questions, created],
      }
      break
    }

    case 'R3_DELETE_QUESTION': {
      const target = state.round3Questions.find((q) => q.id === action.questionId)
      if (!target) return state
      const sameSetCount = state.round3Questions.filter(
        (q) => q.matchSet === target.matchSet,
      ).length
      if (sameSetCount <= 1) return state
      next = {
        ...state,
        round3Questions: state.round3Questions.filter(
          (q) => q.id !== action.questionId,
        ),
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
      const nextTeams = action.payload.teams
        ? action.payload.teams.map((t) => ({
            ...t,
            round3Score: typeof t.round3Score === 'number' ? t.round3Score : 0,
          }))
        : state.teams
      next = {
        ...state,
        round1Questions: action.payload.round1Questions ?? state.round1Questions,
        round2Categories:
          action.payload.round2Categories ?? state.round2Categories,
        round2Questions: action.payload.round2Questions ?? state.round2Questions,
        round3Questions: action.payload.round3Questions ?? state.round3Questions,
        teams: nextTeams,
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
        round3: createInitialRound3State(nextTeams),
      }
      break
    }

    case 'RESET_SCORES_ONLY': {
      const resetTeams = state.teams.map((t) => ({
        ...t,
        round1Score: 0,
        round2Score: 0,
        round3Score: 0,
      }))
      next = {
        ...state,
        teams: resetTeams,
        activeTeamId: resetTeams[0]?.id ?? '',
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
        round3: createInitialRound3State(resetTeams),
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

