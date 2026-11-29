import { useState, type ChangeEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  Download,
  Eye,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useGame } from '../../store/gameContext'
import type {
  Round1Answer,
  Round1Question,
  Round2PointTier,
  Round2Question,
  Round3MatchId,
  Round3OptionKey,
  Round3Question,
} from '../../types/game'
import { createId } from '../../utils/gameHelpers'
import { ConfirmModal } from '../shared/ConfirmModal'

export function ContentEditorPanel() {
  const { state, dispatch, playLocalCue } = useGame()
  const [editorTab, setEditorTab] = useState<'round1' | 'round2' | 'round3' | 'backup'>(
    'round1',
  )
  const [r3SetTab, setR3SetTab] = useState<Round3MatchId>(1)
  const [selectedR1Id, setSelectedR1Id] = useState<string>(
    state.round1Questions[0]?.id ?? '',
  )
  const [previewR1, setPreviewR1] = useState<Round1Question | null>(null)
  const [previewR2, setPreviewR2] = useState<Round2Question | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<
    | { type: 'r1'; id: string; label: string }
    | { type: 'r2'; id: string; label: string }
    | { type: 'r3'; id: string; label: string }
    | { type: 'reset-scores' }
    | { type: 'factory-reset' }
    | null
  >(null)
  const [importStatus, setImportStatus] = useState<string | null>(null)

  const selectedR1 =
    state.round1Questions.find((q) => q.id === selectedR1Id) ??
    state.round1Questions[0]

  // Round 2 Question Creation draft
  const [newR2, setNewR2] = useState<{
    categoryId: string
    points: Round2PointTier
    prompt: string
    answer: string
    explanation: string
    isCalculation: boolean
    isReserve: boolean
  }>({
    categoryId: state.round2Categories[0]?.id ?? 'cat-basics',
    points: 100,
    prompt: '',
    answer: '',
    explanation: '',
    isCalculation: false,
    isReserve: false,
  })

  const handleAddR1Question = () => {
    const baseAnswers: Round1Answer[] = [1, 2, 3, 4, 5].map((n) => ({
      id: createId('r1-a'),
      text: `Answer Option ${n}`,
      points: Math.max(5, 40 - n * 6),
    }))
    dispatch({
      type: 'R1_ADD_QUESTION',
      question: {
        prompt: 'New Crowd Knows question — edit prompt and five answers.',
        answers: baseAnswers,
      },
    })
    playLocalCue('click')
  }

  const handleExportPack = () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      teams: state.teams,
      round1Questions: state.round1Questions,
      round2Categories: state.round2Categories,
      round2Questions: state.round2Questions,
      round3Questions: state.round3Questions,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `project-showdown-event-pack.json`
    a.click()
    URL.revokeObjectURL(url)
    playLocalCue('click')
  }

  const handleImportPack = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed: unknown = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON structure')
      }
      const data = parsed as Record<string, unknown>
      if (
        !Array.isArray(data.round1Questions) &&
        !Array.isArray(data.round2Questions) &&
        !Array.isArray(data.round3Questions)
      ) {
        throw new Error('Missing round1Questions, round2Questions, or round3Questions array')
      }
      dispatch({
        type: 'IMPORT_GAME_DATA',
        payload: {
          round1Questions: Array.isArray(data.round1Questions)
            ? (data.round1Questions as Round1Question[])
            : undefined,
          round2Categories: Array.isArray(data.round2Categories)
            ? (data.round2Categories as typeof state.round2Categories)
            : undefined,
          round2Questions: Array.isArray(data.round2Questions)
            ? (data.round2Questions as Round2Question[])
            : undefined,
          round3Questions: Array.isArray(data.round3Questions)
            ? (data.round3Questions as Round3Question[])
            : undefined,
          teams: Array.isArray(data.teams)
            ? (data.teams as typeof state.teams)
            : undefined,
        },
      })
      setImportStatus('Event pack imported successfully.')
      playLocalCue('correct')
    } catch (err) {
      setImportStatus(
        `Import failed: ${err instanceof Error ? err.message : 'Invalid file'}`,
      )
      playLocalCue('wrong')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0C111E] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditorTab('round1')}
            className={`h-9 rounded-lg px-4 text-xs sm:text-sm font-semibold ${
              editorTab === 'round1'
                ? 'bg-[#DE0202] text-white'
                : 'bg-[#141C2E] text-[#B8C1D4] hover:text-white'
            }`}
          >
            Round 01 Answer Editor ({state.round1Questions.length})
          </button>
          <button
            type="button"
            onClick={() => setEditorTab('round2')}
            className={`h-9 rounded-lg px-4 text-xs sm:text-sm font-semibold ${
              editorTab === 'round2'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#141C2E] text-[#B8C1D4] hover:text-white'
            }`}
          >
            Round 02 Question Editor ({state.round2Questions.length})
          </button>
          <button
            type="button"
            onClick={() => setEditorTab('round3')}
            className={`h-9 rounded-lg px-4 text-xs sm:text-sm font-semibold ${
              editorTab === 'round3'
                ? 'bg-[#F5B82E] text-[#05060A]'
                : 'bg-[#141C2E] text-[#B8C1D4] hover:text-white'
            }`}
          >
            Round 03 Trust Issues ({state.round3Questions.length})
          </button>
          <button
            type="button"
            onClick={() => setEditorTab('backup')}
            className={`h-9 rounded-lg px-4 text-xs sm:text-sm font-semibold ${
              editorTab === 'backup'
                ? 'bg-white text-[#05060A]'
                : 'bg-[#141C2E] text-[#B8C1D4] hover:text-white'
            }`}
          >
            Import / Export & Resets
          </button>
        </div>
      </div>

      {/* ROUND 1 EDITOR */}
      {editorTab === 'round1' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
          {/* Question List Sidebar */}
          <div className="space-y-2.5 rounded-2xl border border-white/12 bg-[#0C111E] p-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <h3 className="font-title text-lg font-bold text-[#F4F6FA] uppercase">
                R1 Questions
              </h3>
              <button
                type="button"
                onClick={handleAddR1Question}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
              {state.round1Questions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedR1Id(q.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    selectedR1?.id === q.id
                      ? 'border-[#DE0202] bg-[#141C2E]'
                      : 'border-white/10 bg-[#080C16] hover:border-white/25'
                  }`}
                >
                  <div className="font-mono text-[11px] font-bold text-[#F5B82E]">
                    Question #{idx + 1}
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs text-[#F4F6FA]">
                    {q.prompt}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Question Editor */}
          {selectedR1 ? (
            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0C111E] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-title text-xl font-bold text-[#F4F6FA] uppercase">
                  Edit Round 1 Board
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewR1(selectedR1)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-xs font-semibold text-[#F4F6FA]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Preview Board
                  </button>
                  <button
                    type="button"
                    disabled={state.round1Questions.length <= 1}
                    onClick={() =>
                      setDeleteConfirm({
                        type: 'r1',
                        id: selectedR1.id,
                        label: selectedR1.prompt,
                      })
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DE0202]/40 bg-[#DE0202]/15 px-3 text-xs font-semibold text-[#FF8080] disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-semibold text-[#B8C1D4] uppercase">
                  Question Prompt
                </label>
                <textarea
                  rows={2}
                  value={selectedR1.prompt}
                  onChange={(e) =>
                    dispatch({
                      type: 'R1_UPDATE_QUESTION',
                      questionId: selectedR1.id,
                      prompt: e.target.value,
                      answers: selectedR1.answers,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080C16] p-3 text-sm text-[#F4F6FA]"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#B8C1D4] uppercase">
                    Five Ranked Answers & Point Values
                  </span>
                  <span className="font-mono text-xs text-[#F5B82E] tabular-nums">
                    Sum:{' '}
                    {selectedR1.answers.reduce((acc, a) => acc + a.points, 0)} pts
                  </span>
                </div>

                {selectedR1.answers.map((ans, idx) => (
                  <div
                    key={ans.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#080C16] p-2.5"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 font-mono text-xs font-bold text-[#F5B82E]">
                      #{idx + 1}
                    </span>

                    <input
                      type="text"
                      value={ans.text}
                      aria-label={`Answer ${idx + 1} text`}
                      onChange={(e) => {
                        const updated = selectedR1.answers.map((item) =>
                          item.id === ans.id
                            ? { ...item, text: e.target.value }
                            : item,
                        )
                        dispatch({
                          type: 'R1_UPDATE_QUESTION',
                          questionId: selectedR1.id,
                          prompt: selectedR1.prompt,
                          answers: updated,
                        })
                      }}
                      className="h-9 min-w-[200px] flex-1 rounded-lg border border-white/15 bg-[#141C2E] px-3 text-sm text-[#F4F6FA]"
                    />

                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={ans.points}
                      aria-label={`Answer ${idx + 1} points`}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0)
                        const updated = selectedR1.answers.map((item) =>
                          item.id === ans.id ? { ...item, points: val } : item,
                        )
                        dispatch({
                          type: 'R1_UPDATE_QUESTION',
                          questionId: selectedR1.id,
                          prompt: selectedR1.prompt,
                          answers: updated,
                        })
                      }}
                      className="h-9 w-20 rounded-lg border border-white/15 bg-[#141C2E] px-2 text-right font-mono text-sm font-bold text-[#F5B82E]"
                    />

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          dispatch({
                            type: 'R1_REORDER_ANSWERS',
                            questionId: selectedR1.id,
                            fromIndex: idx,
                            toIndex: idx - 1,
                          })
                        }
                        aria-label={`Move answer ${idx + 1} up`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-[#141C2E] text-[#B8C1D4] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedR1.answers.length - 1}
                        onClick={() =>
                          dispatch({
                            type: 'R1_REORDER_ANSWERS',
                            questionId: selectedR1.id,
                            fromIndex: idx,
                            toIndex: idx + 1,
                          })
                        }
                        aria-label={`Move answer ${idx + 1} down`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-[#141C2E] text-[#B8C1D4] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ROUND 2 EDITOR */}
      {editorTab === 'round2' ? (
        <div className="space-y-5">
          {/* Edit 4 Category Names */}
          <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
            <h3 className="font-title text-lg font-bold text-[#F4F6FA] uppercase">
              Round 2 Categories
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {state.round2Categories.map((cat, idx) => (
                <div key={cat.id}>
                  <label className="block font-mono text-[11px] text-[#B8C1D4]">
                    Category {idx + 1}
                  </label>
                  <input
                    type="text"
                    value={cat.title}
                    onChange={(e) =>
                      dispatch({
                        type: 'R2_UPDATE_CATEGORY',
                        categoryId: cat.id,
                        title: e.target.value,
                      })
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#080C16] px-3 text-sm font-semibold text-[#F4F6FA]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Add New Round 2 Question */}
          <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 sm:p-5">
            <h3 className="font-title text-lg font-bold text-[#F4F6FA] uppercase">
              Add Round 2 Question
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
              <select
                aria-label="New question category"
                value={newR2.categoryId}
                onChange={(e) =>
                  setNewR2((s) => ({ ...s, categoryId: e.target.value }))
                }
                className="h-9 rounded-lg border border-white/15 bg-[#080C16] px-3 text-xs text-[#F4F6FA]"
              >
                {state.round2Categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="New question point tier"
                value={newR2.points}
                onChange={(e) =>
                  setNewR2((s) => ({
                    ...s,
                    points: Number(e.target.value) as Round2PointTier,
                  }))
                }
                className="h-9 rounded-lg border border-white/15 bg-[#080C16] px-3 font-mono text-xs text-[#F5B82E]"
              >
                {[100, 200, 300, 400].map((p) => (
                  <option key={p} value={p}>
                    {p} Points
                  </option>
                ))}
              </select>

              <label className="flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-[#080C16] px-3 text-xs text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={newR2.isCalculation}
                  onChange={(e) =>
                    setNewR2((s) => ({ ...s, isCalculation: e.target.checked }))
                  }
                />
                Calculation (40s)
              </label>

              <label className="flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-[#080C16] px-3 text-xs text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={newR2.isReserve}
                  onChange={(e) =>
                    setNewR2((s) => ({ ...s, isReserve: e.target.checked }))
                  }
                />
                Reserve / Bonus
              </label>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <textarea
                rows={2}
                value={newR2.prompt}
                onChange={(e) =>
                  setNewR2((s) => ({ ...s, prompt: e.target.value }))
                }
                placeholder="Question prompt..."
                className="rounded-lg border border-white/15 bg-[#080C16] p-3 text-sm text-[#F4F6FA]"
              />
              <div className="space-y-2">
                <input
                  type="text"
                  value={newR2.answer}
                  onChange={(e) =>
                    setNewR2((s) => ({ ...s, answer: e.target.value }))
                  }
                  placeholder="Correct answer..."
                  className="h-9 w-full rounded-lg border border-white/15 bg-[#080C16] px-3 text-sm text-[#F4F6FA]"
                />
                <input
                  type="text"
                  value={newR2.explanation}
                  onChange={(e) =>
                    setNewR2((s) => ({ ...s, explanation: e.target.value }))
                  }
                  placeholder="Optional brief explanation..."
                  className="h-9 w-full rounded-lg border border-white/15 bg-[#080C16] px-3 text-xs text-[#B8C1D4]"
                />
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={!newR2.prompt.trim() || !newR2.answer.trim()}
                onClick={() => {
                  dispatch({
                    type: 'R2_ADD_QUESTION',
                    question: {
                      categoryId: newR2.categoryId,
                      points: newR2.points,
                      prompt: newR2.prompt.trim(),
                      answer: newR2.answer.trim(),
                      explanation: newR2.explanation.trim() || undefined,
                      isCalculation: newR2.isCalculation,
                      isReserve: newR2.isReserve,
                    },
                  })
                  setNewR2((s) => ({
                    ...s,
                    prompt: '',
                    answer: '',
                    explanation: '',
                  }))
                  playLocalCue('click')
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-bold text-white disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Question
              </button>
            </div>
          </div>

          {/* Existing Round 2 Questions List */}
          <div className="space-y-3">
            {state.round2Questions.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-white/12 bg-[#0C111E] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Question category"
                      value={q.categoryId}
                      onChange={(e) =>
                        dispatch({
                          type: 'R2_UPDATE_QUESTION',
                          questionId: q.id,
                          patch: { categoryId: e.target.value },
                        })
                      }
                      className="h-8 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs text-[#F4F6FA]"
                    >
                      {state.round2Categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Question points"
                      value={q.points}
                      onChange={(e) =>
                        dispatch({
                          type: 'R2_UPDATE_QUESTION',
                          questionId: q.id,
                          patch: {
                            points: Number(e.target.value) as Round2PointTier,
                          },
                        })
                      }
                      className="h-8 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 font-mono text-xs font-bold text-[#F5B82E]"
                    >
                      {[100, 200, 300, 400].map((p) => (
                        <option key={p} value={p}>
                          {p} pts
                        </option>
                      ))}
                    </select>

                    <label className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-[#080C16] px-2.5 text-xs text-[#F4F6FA]">
                      <input
                        type="checkbox"
                        checked={q.isCalculation}
                        onChange={(e) =>
                          dispatch({
                            type: 'R2_UPDATE_QUESTION',
                            questionId: q.id,
                            patch: { isCalculation: e.target.checked },
                          })
                        }
                      />
                      <Calculator className="h-3.5 w-3.5 text-[#38BDF8]" />
                      40s Calc
                    </label>

                    <label className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-[#080C16] px-2.5 text-xs text-[#B8C1D4]">
                      <input
                        type="checkbox"
                        checked={Boolean(q.isReserve)}
                        onChange={(e) =>
                          dispatch({
                            type: 'R2_UPDATE_QUESTION',
                            questionId: q.id,
                            patch: { isReserve: e.target.checked },
                          })
                        }
                      />
                      Reserve
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewR2(q)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-[#141C2E] px-2.5 text-xs font-medium text-[#F4F6FA]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#38BDF8]" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          type: 'r2',
                          id: q.id,
                          label: q.prompt,
                        })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DE0202]/40 bg-[#DE0202]/15 px-2.5 text-xs font-medium text-[#FF8080]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <textarea
                    rows={2}
                    value={q.prompt}
                    aria-label="Question text"
                    onChange={(e) =>
                      dispatch({
                        type: 'R2_UPDATE_QUESTION',
                        questionId: q.id,
                        patch: { prompt: e.target.value },
                      })
                    }
                    className="rounded-lg border border-white/12 bg-[#080C16] p-2.5 text-sm text-[#F4F6FA]"
                  />
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={q.answer}
                      aria-label="Correct answer"
                      onChange={(e) =>
                        dispatch({
                          type: 'R2_UPDATE_QUESTION',
                          questionId: q.id,
                          patch: { answer: e.target.value },
                        })
                      }
                      className="h-9 w-full rounded-lg border border-white/12 bg-[#080C16] px-2.5 text-sm text-[#4ADE80]"
                    />
                    <input
                      type="text"
                      value={q.explanation ?? ''}
                      aria-label="Explanation"
                      placeholder="Optional explanation note"
                      onChange={(e) =>
                        dispatch({
                          type: 'R2_UPDATE_QUESTION',
                          questionId: q.id,
                          patch: { explanation: e.target.value },
                        })
                      }
                      className="h-8 w-full rounded-lg border border-white/12 bg-[#080C16] px-2.5 text-xs text-[#B8C1D4]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* ROUND 3 EDITOR */}
      {editorTab === 'round3' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0C111E] p-4">
            <div className="flex flex-wrap items-center gap-2">
              {([1, 2] as const).map((setId) => {
                const count = state.round3Questions.filter(
                  (q) => q.matchSet === setId,
                ).length
                return (
                  <button
                    key={setId}
                    type="button"
                    onClick={() => setR3SetTab(setId)}
                    className={`h-9 rounded-lg px-4 text-xs font-bold ${
                      r3SetTab === setId
                        ? 'bg-[#F5B82E] text-[#05060A]'
                        : 'border border-white/15 bg-[#141C2E] text-[#B8C1D4]'
                    }`}
                  >
                    Question Set {setId} — Match {setId} ({count})
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch({
                  type: 'R3_ADD_QUESTION',
                  question: {
                    matchSet: r3SetTab,
                    prompt: `New Match ${r3SetTab} question — edit prompt and A/B/C/D options.`,
                    options: {
                      A: 'Option A',
                      B: 'Option B',
                      C: 'Option C',
                      D: 'Option D',
                    },
                    correctOption: 'A',
                    explanation: '',
                  },
                })
                playLocalCue('click')
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Question to Set {r3SetTab}
            </button>
          </div>

          <div className="space-y-3">
            {state.round3Questions
              .filter((q) => q.matchSet === r3SetTab)
              .map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-white/12 bg-[#0C111E] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded bg-[#F5B82E]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#F5B82E]">
                        Set {r3SetTab} • Q{idx + 1} ({idx % 2 === 0 ? 'Team A' : 'Team B'})
                      </span>
                      <label className="flex items-center gap-1.5 font-mono text-xs text-[#B8C1D4]">
                        <span>Correct:</span>
                        <select
                          aria-label={`Correct option for Set ${r3SetTab} Q${idx + 1}`}
                          value={q.correctOption}
                          onChange={(e) =>
                            dispatch({
                              type: 'R3_UPDATE_QUESTION',
                              questionId: q.id,
                              patch: {
                                correctOption: e.target.value as Round3OptionKey,
                              },
                            })
                          }
                          className="h-8 rounded border border-white/15 bg-[#141C2E] px-2 font-mono text-xs font-bold text-[#4ADE80]"
                        >
                          {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                            <option key={opt} value={opt}>
                              Option {opt}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <button
                      type="button"
                      disabled={
                        state.round3Questions.filter((x) => x.matchSet === r3SetTab)
                          .length <= 1
                      }
                      onClick={() =>
                        setDeleteConfirm({
                          type: 'r3',
                          id: q.id,
                          label: q.prompt,
                        })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DE0202]/40 bg-[#DE0202]/15 px-2.5 text-xs font-medium text-[#FF8080] disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    value={q.prompt}
                    aria-label={`Set ${r3SetTab} Q${idx + 1} prompt`}
                    onChange={(e) =>
                      dispatch({
                        type: 'R3_UPDATE_QUESTION',
                        questionId: q.id,
                        patch: { prompt: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/12 bg-[#080C16] p-2.5 text-sm text-[#F4F6FA]"
                  />

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(['A', 'B', 'C', 'D'] as const).map((optKey) => (
                      <div key={optKey} className="flex items-center gap-2">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded font-mono text-xs font-bold ${
                            q.correctOption === optKey
                              ? 'bg-[#22C55E] text-[#05060A]'
                              : 'bg-white/10 text-[#F4F6FA]'
                          }`}
                        >
                          {optKey}
                        </span>
                        <input
                          type="text"
                          value={q.options[optKey]}
                          aria-label={`Option ${optKey}`}
                          onChange={(e) =>
                            dispatch({
                              type: 'R3_UPDATE_QUESTION',
                              questionId: q.id,
                              patch: {
                                options: {
                                  ...q.options,
                                  [optKey]: e.target.value,
                                },
                              },
                            })
                          }
                          className="h-8 flex-1 rounded-lg border border-white/12 bg-[#080C16] px-2.5 text-xs text-[#F4F6FA]"
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={q.explanation ?? ''}
                    placeholder="Optional explanation note..."
                    onChange={(e) =>
                      dispatch({
                        type: 'R3_UPDATE_QUESTION',
                        questionId: q.id,
                        patch: { explanation: e.target.value },
                      })
                    }
                    className="h-8 w-full rounded-lg border border-white/12 bg-[#080C16] px-2.5 text-xs text-[#B8C1D4]"
                  />
                </div>
              ))}
          </div>
        </div>
      ) : null}

      {/* BACKUP & RESETS */}
      {editorTab === 'backup' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/12 bg-[#0C111E] p-5">
            <h3 className="font-title text-xl font-bold text-[#F4F6FA] uppercase">
              Offline Event Pack Backup
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#B8C1D4]">
              Export your customized questions, categories, and team roster to a portable JSON file for offline classroom transfer, or import an existing pack.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportPack}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs sm:text-sm font-bold text-white"
              >
                <Download className="h-4 w-4" />
                Export Event Pack (.json)
              </button>

              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-[#141C2E] px-4 text-xs sm:text-sm font-semibold text-[#F4F6FA] hover:border-[#38BDF8]">
                <Upload className="h-4 w-4 text-[#38BDF8]" />
                <span>Import Event Pack</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportPack}
                  className="sr-only"
                />
              </label>
            </div>
            {importStatus ? (
              <p className="mt-3 font-mono text-xs text-[#F5B82E]">
                {importStatus}
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-[#DE0202]/30 bg-[#0C111E] p-5">
            <h3 className="font-title text-xl font-bold text-[#F4F6FA] uppercase">
              Safe Reset Controls
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#B8C1D4]">
              All resets require explicit confirmation to protect live event state.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirm({ type: 'reset-scores' })}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-4 text-xs sm:text-sm font-bold text-[#F5B82E]"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Scores & Boards (Keep Questions)
              </button>

              <button
                type="button"
                onClick={() => setDeleteConfirm({ type: 'factory-reset' })}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#DE0202] px-4 text-xs sm:text-sm font-bold text-white"
              >
                <Trash2 className="h-4 w-4" />
                Factory Reset Everything
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* R1 Preview Modal */}
      {previewR1 ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0C111E] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono text-xs font-bold text-[#F5B82E] uppercase">
                Round 1 Answer Board Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewR1(null)}
                aria-label="Close preview"
                className="rounded-lg border border-white/15 p-1.5 text-[#B8C1D4] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h4 className="mt-4 font-grotesk text-xl font-bold text-[#F4F6FA]">
              {previewR1.prompt}
            </h4>
            <div className="mt-4 space-y-2">
              {previewR1.answers.map((a, i) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-white/12 bg-[#141C2E] px-4 py-3"
                >
                  <span className="font-grotesk text-base font-bold text-white">
                    #{i + 1} — {a.text}
                  </span>
                  <span className="font-mono text-lg font-bold text-[#F5B82E]">
                    {a.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* R2 Preview Modal */}
      {previewR2 ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#38BDF8]/40 bg-[#0C111E] p-6 text-center">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 text-left">
              <span className="font-mono text-xs font-bold text-[#38BDF8] uppercase">
                Round 2 Question Presentation Preview ({previewR2.points} pts •{' '}
                {previewR2.isCalculation ? '40s Calc' : '20s Standard'})
              </span>
              <button
                type="button"
                onClick={() => setPreviewR2(null)}
                aria-label="Close preview"
                className="rounded-lg border border-white/15 p-1.5 text-[#B8C1D4] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-6 font-grotesk text-2xl font-bold text-[#F4F6FA]">
              {previewR2.prompt}
            </p>
            <div className="mt-6 rounded-xl border border-[#F5B82E]/50 bg-[#141C2E] p-4">
              <div className="font-mono text-[11px] font-bold text-[#F5B82E] uppercase">
                Official Answer
              </div>
              <p className="mt-1 font-grotesk text-lg font-bold text-[#4ADE80]">
                {previewR2.answer}
              </p>
              {previewR2.explanation ? (
                <p className="mt-1 font-mono text-xs text-[#B8C1D4]">
                  {previewR2.explanation}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteConfirm)}
        title={
          deleteConfirm?.type === 'factory-reset'
            ? 'Factory Reset Everything?'
            : deleteConfirm?.type === 'reset-scores'
              ? 'Reset Scores & Game Progress?'
              : 'Delete Question?'
        }
        description={
          deleteConfirm?.type === 'factory-reset'
            ? 'This restores default sample questions, resets team names and scores to zero, and clears undo history.'
            : deleteConfirm?.type === 'reset-scores'
              ? 'This zeroes all team scores and resets Round 1 & Round 2 progress while keeping all custom edited questions intact.'
              : `Delete "${deleteConfirm && 'label' in deleteConfirm ? deleteConfirm.label : ''}" permanently?`
        }
        confirmLabel="Confirm"
        destructive
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={() => {
          if (!deleteConfirm) return
          if (deleteConfirm.type === 'r1') {
            dispatch({ type: 'R1_DELETE_QUESTION', questionId: deleteConfirm.id })
          } else if (deleteConfirm.type === 'r2') {
            dispatch({ type: 'R2_DELETE_QUESTION', questionId: deleteConfirm.id })
          } else if (deleteConfirm.type === 'r3') {
            dispatch({ type: 'R3_DELETE_QUESTION', questionId: deleteConfirm.id })
          } else if (deleteConfirm.type === 'reset-scores') {
            dispatch({ type: 'RESET_SCORES_ONLY' })
          } else if (deleteConfirm.type === 'factory-reset') {
            dispatch({ type: 'RESET_ALL_TO_DEFAULT' })
          }
          setDeleteConfirm(null)
        }}
      />
    </div>
  )
}
