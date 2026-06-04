<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { Play, Radio, Settings, BarChart3, X } from 'lucide-vue-next'
import { useGameState } from '../composables/useGameState'
import { useMorseAudio, type AudioConfig } from '../composables/useMorseAudio'
import { useProgress } from '../composables/useProgress'
import CharacterDisplay from '../components/CharacterDisplay.vue'
import InputControls from '../components/InputControls.vue'
import StatusBar from '../components/StatusBar.vue'
import FeedbackToast from '../components/FeedbackToast.vue'
import MorseCodeTable from '../components/MorseCodeTable.vue'
import ResultModal from '../components/ResultModal.vue'
import ModeSelector from '../components/ModeSelector.vue'
import AudioControls from '../components/AudioControls.vue'
import ProgressPanel from '../components/ProgressPanel.vue'
import ReceiveGame from '../components/ReceiveGame.vue'

const {
  gameStatus,
  gameMode,
  contentType,
  score,
  currentQuestionIndex,
  correctCount,
  wrongCount,
  currentInput,
  feedback,
  currentQuestion,
  correctMorseCode,
  accuracy,
  TOTAL_QUESTIONS,
  startGame,
  inputDot,
  inputDash,
  deleteInput,
  submitSendModeAnswer,
  submitReceiveModeAnswer,
  resetGame,
  setGameMode,
  setContentType
} = useGameState()

const {
  config: audioConfig,
  updateConfig,
  playDot: audioPlayDot,
  playDash: audioPlayDash,
  stopPlayback
} = useMorseAudio()

const {
  overallAccuracy,
  gameStats,
  weakestChars,
  strongestChars,
  recordCharAttempt,
  recordGameResult,
  getCurrentRankInfo,
  getNextRankRequirement,
  resetProgress
} = useProgress()

const showSettings = ref(false)
const receiveGameRef = ref<InstanceType<typeof ReceiveGame> | null>(null)

function inputDotWithSound() {
  inputDot()
  audioPlayDot()
}

function inputDashWithSound() {
  inputDash()
  audioPlayDash()
}

function handleReceiveAnswer(answer: string) {
  submitReceiveModeAnswer(answer)
}

watch(() => gameStatus.value, (newStatus) => {
  if (newStatus === 'finished') {
    recordGameResult(score.value, accuracy.value, audioConfig.value.wpm, gameMode.value)
    stopPlayback()
    receiveGameRef.value?.stopPlayback()
  }
})

watch(() => feedback.value, (newFeedback) => {
  if (newFeedback.show && contentType.value === 'char') {
    recordCharAttempt(currentQuestion.value, newFeedback.type === 'correct')
  }
}, { deep: true })

function handleKeydown(e: KeyboardEvent) {
  if (gameStatus.value !== 'playing') return
  if (feedback.value.show) return

  if (gameMode.value === 'send') {
    if (e.key === '.' || e.key === ',') {
      e.preventDefault()
      inputDotWithSound()
    } else if (e.key === '-' || e.key === '/') {
      e.preventDefault()
      inputDashWithSound()
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      deleteInput()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      submitSendModeAnswer()
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  stopPlayback()
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl"></div>
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl"></div>
    </div>

    <FeedbackToast
      :show="feedback.show"
      :type="feedback.type"
      :correct-answer="feedback.correctAnswer"
      :user-answer="feedback.userAnswer"
    />

    <ResultModal
      :show="gameStatus === 'finished'"
      :score="score"
      :correct-count="correctCount"
      :wrong-count="wrongCount"
      :accuracy="accuracy"
      @restart="startGame"
      @back="resetGame"
    />

    <div class="fixed top-4 right-4 z-40">
      <button
        @click="showSettings = !showSettings"
        class="p-3 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700/80 transition-all"
      >
        <Settings class="w-5 h-5" />
      </button>
    </div>

    <Transition name="slide-right">
      <div
        v-if="showSettings"
        class="fixed right-0 top-0 h-full w-80 bg-slate-900/95 backdrop-blur-md border-l border-slate-700/50 z-50 overflow-y-auto"
      >
        <div class="p-5">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-white">设置</h2>
            <button
              @click="showSettings = false"
              class="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-all"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
          <div class="space-y-4">
            <AudioControls
              :config="audioConfig"
              :disabled="gameStatus === 'playing'"
              @update="updateConfig"
            />
          </div>
        </div>
      </div>
    </Transition>

    <div class="relative z-10 container mx-auto px-4 py-8">
      <header class="text-center mb-8">
        <div class="flex items-center justify-center gap-3 mb-3">
          <Radio class="w-10 h-10 text-amber-400" />
          <h1 class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            摩斯电码练习
          </h1>
        </div>
        <p class="text-slate-400 text-lg">通过游戏化方式学习摩斯电码，提升你的电报技能</p>
      </header>

      <div v-if="gameStatus === 'idle'" class="grid lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <ModeSelector
            :game-mode="gameMode"
            :content-type="contentType"
            :disabled="false"
            @update:game-mode="setGameMode"
            @update:content-type="setContentType"
          />

          <div class="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50 backdrop-blur-sm text-center">
            <div class="text-7xl mb-6">📻</div>
            <h2 class="text-2xl font-bold text-white mb-4">准备好开始练习了吗？</h2>
            <p class="text-slate-400 mb-8 leading-relaxed">
              每轮练习包含 <span class="text-amber-400 font-bold">20</span> 道题目。
              <span v-if="gameMode === 'send'">看字符输入对应的摩斯电码</span>
              <span v-else>听音频猜测对应的字符</span>
              <span v-if="contentType === 'word'">（单词模式）</span>
              <span v-else-if="contentType === 'qcode'">（Q简语模式）</span>
              <span v-else>（单字符模式）</span>
              ，连续答对还有额外奖励！
            </p>
            <div class="grid grid-cols-2 gap-4 mb-8 text-sm">
              <div class="bg-slate-700/40 rounded-xl p-4">
                <div class="text-amber-400 font-bold text-lg mb-1">· / .</div>
                <div class="text-slate-400">输入短信号 (点)</div>
              </div>
              <div class="bg-slate-700/40 rounded-xl p-4">
                <div class="text-orange-400 font-bold text-lg mb-1">— / -</div>
                <div class="text-slate-400">输入长信号 (划)</div>
              </div>
            </div>
            <button
              @click="startGame"
              class="w-full max-w-xs h-16 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-900 font-bold text-xl transition-all duration-200 active:scale-95 shadow-lg shadow-amber-500/30"
            >
              <span class="flex items-center justify-center gap-2">
                <Play class="w-6 h-6" />
                开始练习
              </span>
            </button>
          </div>
        </div>

        <div class="space-y-6">
          <ProgressPanel
            :overall-accuracy="overallAccuracy"
            :best-score="gameStats.bestScore"
            :total-games="gameStats.totalGames"
            :weakest-chars="weakestChars"
            :strongest-chars="strongestChars"
            :current-rank="getCurrentRankInfo()"
            :next-rank="getNextRankRequirement()"
            @reset="resetProgress"
          />
        </div>
      </div>

      <div v-else-if="gameStatus === 'playing'" class="flex flex-col items-center">
        <StatusBar
          :score="score"
          :current-question="currentQuestionIndex"
          :total-questions="TOTAL_QUESTIONS"
          :accuracy="accuracy"
          class="mb-10"
        />

        <div class="text-center mb-4">
          <span class="px-3 py-1 bg-slate-700/50 rounded-full text-sm text-slate-400">
            {{ gameMode === 'send' ? '发送模式' : '接收模式' }}
            <span class="mx-2">·</span>
            {{ contentType === 'char' ? '单字符' : contentType === 'word' ? '单词' : 'Q简语' }}
            <span class="mx-2">·</span>
            {{ audioConfig.wpm }} WPM
          </span>
        </div>

        <div v-if="gameMode === 'send'" class="mb-10">
          <CharacterDisplay
            :char="currentQuestion"
            :is-correct="feedback.show && feedback.type === 'correct'"
            :is-wrong="feedback.show && feedback.type === 'wrong'"
          />
          <div class="text-center mt-4 text-slate-500 text-sm">
            请输入对应摩斯电码
          </div>
        </div>

        <div v-else class="mb-10">
          <ReceiveGame
            ref="receiveGameRef"
            :question="currentQuestion"
            :audio-config="audioConfig"
            :disabled="feedback.show"
            @submit="handleReceiveAnswer"
          />
        </div>

        <InputControls
          v-if="gameMode === 'send'"
          :current-input="currentInput"
          :disabled="feedback.show"
          @dot="inputDotWithSound"
          @dash="inputDashWithSound"
          @delete="deleteInput"
          @submit="submitSendModeAnswer"
        />

        <div v-if="gameMode === 'send'" class="mt-8 text-center text-slate-500 text-sm">
          <p>💡 提示: 使用键盘快捷键可以更快输入</p>
          <p class="mt-1">点: <kbd class="px-2 py-1 bg-slate-700 rounded text-xs">.</kbd> 或 <kbd class="px-2 py-1 bg-slate-700 rounded text-xs">,</kbd> | 划: <kbd class="px-2 py-1 bg-slate-700 rounded text-xs">-</kbd> | 确认: <kbd class="px-2 py-1 bg-slate-700 rounded text-xs">Enter</kbd> | 删除: <kbd class="px-2 py-1 bg-slate-700 rounded text-xs">Backspace</kbd></p>
        </div>
      </div>

      <MorseCodeTable />

      <footer class="text-center mt-12 text-slate-500 text-sm pb-8">
        <p>🎯 坚持练习，成为摩斯电码大师！</p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
