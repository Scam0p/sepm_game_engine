import type { SoundCue } from '../types/game'

const SOUND_FILES: Record<SoundCue, string> = {
  click: '/sounds/click.wav',
  tick: '/sounds/tick.wav',
  reveal: '/sounds/reveal.wav',
  correct: '/sounds/correct.wav',
  wrong: '/sounds/wrong.wav',
  steal: '/sounds/steal.wav',
  score: '/sounds/score.wav',
  timeout: '/sounds/timeout.wav',
  intro: '/sounds/intro.wav',
  winner: '/sounds/winner.wav',
  lock: '/sounds/lock.wav',
  suspense: '/sounds/suspense.wav',
}

class BroadcastSoundEngine {
  private context: AudioContext | null = null
  private buffers = new Map<SoundCue, AudioBuffer>()
  private loading = new Map<SoundCue, Promise<AudioBuffer | null>>()
  private unlocked = false
  private listeners = new Set<() => void>()

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn())
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.context) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtx) return null
      this.context = new AudioCtx()
      this.context.onstatechange = () => {
        this.unlocked = this.context?.state === 'running'
        this.notify()
      }
    }
    return this.context
  }

  isUnlocked(): boolean {
    if (!this.context) return false
    return this.context.state === 'running' || this.unlocked
  }

  async unlock(): Promise<boolean> {
    const ctx = this.getOrCreateContext()
    if (!ctx) return false
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }
      this.unlocked = ctx.state === 'running'
      this.notify()
      void this.preloadAll()
      return this.unlocked
    } catch {
      return false
    }
  }

  private async loadCue(cue: SoundCue): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(cue)
    if (cached) return cached

    const pending = this.loading.get(cue)
    if (pending) return pending

    const ctx = this.getOrCreateContext()
    if (!ctx) return null

    const promise = fetch(SOUND_FILES[cue])
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.arrayBuffer()
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((buffer) => {
        this.buffers.set(cue, buffer)
        return buffer
      })
      .catch(() => null)
      .finally(() => {
        this.loading.delete(cue)
      })

    this.loading.set(cue, promise)
    return promise
  }

  async preloadAll(): Promise<void> {
    const cues = Object.keys(SOUND_FILES) as SoundCue[]
    await Promise.all(cues.map((cue) => this.loadCue(cue)))
  }

  async play(cue: SoundCue, volume: number, enabled: boolean): Promise<void> {
    if (!enabled || volume <= 0) return
    const ctx = this.getOrCreateContext()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
        this.unlocked = (ctx.state as AudioContextState) === 'running'
        this.notify()
      } catch {
        // Respect browser autoplay policy silently; visual UI never blocks on sound.
        return
      }
    }

    const buffer = await this.loadCue(cue)
    if (!buffer) return

    try {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      const gain = ctx.createGain()
      gain.gain.value = Math.max(0, Math.min(1, volume))
      source.connect(gain)
      gain.connect(ctx.destination)
      source.start(0)
    } catch {
      // Ignore playback errors in constrained environments
    }
  }
}

export const soundEngine = new BroadcastSoundEngine()
