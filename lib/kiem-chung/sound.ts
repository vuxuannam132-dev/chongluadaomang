/** Hiệu ứng âm thanh tổng hợp bằng Web Audio, không cần tải tệp. */

export type SoundName = 'tap' | 'flip' | 'unlock' | 'good' | 'bad' | 'message' | 'win'

interface Note { freq: number; at: number; length: number; wave: OscillatorType }

const VOLUME = 0.14
const STORAGE_KEY = 'kc-sound-muted'

const note = (freq: number, at: number, length: number, wave: OscillatorType = 'triangle'): Note =>
  ({ freq, at, length, wave })

const SOUNDS: Record<SoundName, Note[]> = {
  tap: [note(420, 0, 0.05)],
  flip: [note(260, 0, 0.06), note(390, 0.05, 0.07)],
  unlock: [note(180, 0, 0.04, 'square'), note(720, 0.07, 0.09)],
  good: [note(523, 0, 0.09), note(784, 0.09, 0.16)],
  bad: [note(220, 0, 0.14, 'sawtooth'), note(150, 0.13, 0.22, 'sawtooth')],
  message: [note(880, 0, 0.06, 'sine'), note(1175, 0.06, 0.08, 'sine')],
  win: [note(523, 0, 0.1), note(659, 0.1, 0.1), note(784, 0.2, 0.1), note(1047, 0.3, 0.28)],
}

let context: AudioContext | null = null
const listeners = new Set<() => void>()

export function isMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function setMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0')
  } catch {
    // Chế độ riêng tư chặn localStorage: bỏ qua việc ghi nhớ.
  }
  listeners.forEach((l) => l())
}

export function subscribeMuted(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function playSound(name: SoundName): void {
  if (isMuted()) return
  try {
    context ??= new window.AudioContext()
    if (context.state === 'suspended') context.resume().catch(() => {})
    const now = context.currentTime
    for (const n of SOUNDS[name]) {
      const osc = context.createOscillator()
      const gain = context.createGain()
      osc.type = n.wave
      osc.frequency.value = n.freq
      gain.gain.setValueAtTime(VOLUME, now + n.at)
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.at + n.length)
      osc.connect(gain).connect(context.destination)
      osc.start(now + n.at)
      osc.stop(now + n.at + n.length)
    }
  } catch {
    // Trình duyệt không hỗ trợ âm thanh: trang vẫn dùng bình thường.
  }
}
