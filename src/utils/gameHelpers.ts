import type { RankedTeam, Team, TimerState } from '../types/game'

export function computeRankedTeams(teams: Team[]): RankedTeam[] {
  const enriched = teams.map((team) => ({
    ...team,
    totalScore: team.round1Score + team.round2Score,
  }))

  const sorted = [...enriched].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore
    if (b.round2Score !== a.round2Score) return b.round2Score - a.round2Score
    return a.name.localeCompare(b.name)
  })

  const leaderScore = sorted[0]?.totalScore ?? 0
  let currentRank = 1

  return sorted.map((team, idx) => {
    if (idx > 0 && team.totalScore < sorted[idx - 1].totalScore) {
      currentRank = idx + 1
    }
    return {
      ...team,
      rank: currentRank,
      deltaFromLeader: leaderScore - team.totalScore,
    }
  })
}

export function computeRemainingMs(timer: TimerState, now = Date.now()): number {
  if (timer.status === 'running' && timer.startedAt !== null) {
    return Math.max(0, timer.baseRemainingMs - (now - timer.startedAt))
  }
  return Math.max(0, timer.baseRemainingMs)
}

export function formatSeconds(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000)
  return String(Math.max(0, totalSeconds)).padStart(2, '0')
}

export function formatScore(points: number): string {
  return points.toLocaleString('en-US')
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function getAppModeFromLocation(): 'single' | 'host' | 'audience' {
  if (typeof window === 'undefined') return 'single'
  const params = new URLSearchParams(window.location.search)
  const mode = params.get('mode')
  if (mode === 'host') return 'host'
  if (mode === 'audience') return 'audience'
  return 'single'
}

