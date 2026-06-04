import { ref, computed, onUnmounted } from 'vue'

export interface AudioConfig {
  wpm: number
  frequency: number
  volume: number
  noiseLevel: number
  farnsworthEnabled: boolean
  farnsworthWpm: number
}

const DEFAULT_CONFIG: AudioConfig = {
  wpm: 15,
  frequency: 700,
  volume: 0.5,
  noiseLevel: 0,
  farnsworthEnabled: false,
  farnsworthWpm: 10
}

export function useMorseAudio(initialConfig?: Partial<AudioConfig>) {
  const config = ref<AudioConfig>({ ...DEFAULT_CONFIG, ...initialConfig })
  const isPlaying = ref(false)
  const isPlayingChar = ref(false)

  let audioContext: AudioContext | null = null
  let oscillator: OscillatorNode | null = null
  let gainNode: GainNode | null = null
  let noiseNode: AudioBufferSourceNode | null = null
  let noiseGain: GainNode | null = null
  let playTimeout: number | null = null

  const dotDuration = computed(() => 1200 / config.value.wpm)

  const charSpaceDuration = computed(() => {
    if (config.value.farnsworthEnabled) {
      return 3 * (1200 / config.value.farnsworthWpm)
    }
    return 3 * dotDuration.value
  })

  function initAudio() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    if (audioContext.state === 'suspended') {
      audioContext.resume()
    }
    return audioContext
  }

  function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    return buffer
  }

  function startNoise() {
    if (!audioContext || config.value.noiseLevel <= 0) return

    const noiseBuffer = createNoiseBuffer(audioContext)
    noiseNode = audioContext.createBufferSource()
    noiseNode.buffer = noiseBuffer
    noiseNode.loop = true

    noiseGain = audioContext.createGain()
    noiseGain.gain.value = config.value.noiseLevel * config.value.volume * 0.3

    noiseNode.connect(noiseGain)
    noiseGain.connect(audioContext.destination)
    noiseNode.start()
  }

  function stopNoise() {
    if (noiseNode) {
      noiseNode.stop()
      noiseNode.disconnect()
      noiseNode = null
    }
    if (noiseGain) {
      noiseGain.disconnect()
      noiseGain = null
    }
  }

  function playTone(durationMs: number): Promise<void> {
    return new Promise((resolve) => {
      if (!audioContext) {
        resolve()
        return
      }

      oscillator = audioContext.createOscillator()
      gainNode = audioContext.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.value = config.value.frequency

      gainNode.gain.setValueAtTime(0, audioContext.currentTime)
      gainNode.gain.linearRampToValueAtTime(config.value.volume, audioContext.currentTime + 0.005)
      gainNode.gain.setValueAtTime(config.value.volume, audioContext.currentTime + durationMs / 1000 - 0.005)
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + durationMs / 1000)

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.start()
      oscillator.stop(audioContext.currentTime + durationMs / 1000)

      oscillator.onended = () => {
        oscillator?.disconnect()
        gainNode?.disconnect()
        oscillator = null
        gainNode = null
        resolve()
      }
    })
  }

  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      playTimeout = window.setTimeout(resolve, ms)
    })
  }

  async function playMorseCode(code: string): Promise<void> {
    initAudio()
    isPlaying.value = true
    isPlayingChar.value = true

    if (config.value.noiseLevel > 0) {
      startNoise()
    }

    for (let i = 0; i < code.length; i++) {
      const char = code[i]
      if (char === '.') {
        await playTone(dotDuration.value)
      } else if (char === '-') {
        await playTone(3 * dotDuration.value)
      }

      if (i < code.length - 1) {
        await sleep(dotDuration.value)
      }
    }

    stopNoise()
    isPlaying.value = false
    isPlayingChar.value = false
  }

  function stopPlayback() {
    if (playTimeout) {
      clearTimeout(playTimeout)
      playTimeout = null
    }
    if (oscillator) {
      try {
        oscillator.stop()
      } catch (e) {}
      oscillator.disconnect()
      oscillator = null
    }
    stopNoise()
    isPlaying.value = false
    isPlayingChar.value = false
  }

  async function playDot(): Promise<void> {
    initAudio()
    await playTone(dotDuration.value)
  }

  async function playDash(): Promise<void> {
    initAudio()
    await playTone(3 * dotDuration.value)
  }

  function updateConfig(newConfig: Partial<AudioConfig>) {
    config.value = { ...config.value, ...newConfig }
  }

  onUnmounted(() => {
    stopPlayback()
  })

  return {
    config,
    isPlaying,
    isPlayingChar,
    dotDuration,
    charSpaceDuration,
    playMorseCode,
    stopPlayback,
    playDot,
    playDash,
    updateConfig,
    initAudio
  }
}
