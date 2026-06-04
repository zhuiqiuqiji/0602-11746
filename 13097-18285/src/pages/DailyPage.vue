<template>
  <div class="daily-page min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
    <div class="max-w-4xl mx-auto">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">每日挑战</h1>
        <p class="text-gray-600">每天一道全新谜题，挑战你的逻辑思维</p>
      </div>

      <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
        <div class="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-indigo-200 text-sm">{{ today }}</div>
              <h2 class="text-2xl font-bold">{{ dailyPuzzle?.name || '加载中...' }}</h2>
            </div>
            <div class="text-right">
              <div class="text-indigo-200 text-xs">刷新倒计时</div>
              <div class="text-3xl font-mono font-bold">{{ formattedTimeUntil }}</div>
            </div>
          </div>
        </div>

        <div class="p-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-2xl font-bold text-indigo-600">{{ dailyPuzzle?.rows }}×{{ dailyPuzzle?.cols }}</div>
              <div class="text-sm text-gray-500">尺寸</div>
            </div>
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-2xl font-bold" :class="difficultyColor">
                {{ getDifficultyLabel(dailyPuzzle?.difficulty || 'medium') }}
              </div>
              <div class="text-sm text-gray-500">难度</div>
            </div>
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-2xl font-bold text-purple-600">
                {{ dailyPuzzle?.mode === 'color' ? '🎨' : '⬛' }}
              </div>
              <div class="text-sm text-gray-500">模式</div>
            </div>
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-2xl font-bold text-orange-500">🔥 {{ streak }}</div>
              <div class="text-sm text-gray-500">连续天数</div>
            </div>
          </div>

          <div v-if="isTodayCompleted" class="bg-green-50 rounded-xl p-6 text-center mb-6">
            <div class="text-5xl mb-3">🎉</div>
            <div class="text-xl font-bold text-green-700 mb-2">今日挑战已完成！</div>
            <div v-if="dailyRecord?.bestTime" class="text-green-600">
              最佳成绩: {{ formatRefreshTime(dailyRecord.bestTime) }} | {{ dailyRecord.bestSteps }} 步
            </div>
          </div>

          <div class="flex justify-center gap-4">
            <button
              v-if="!isTodayCompleted"
              class="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
              @click="startDailyChallenge"
            >
              开始今日挑战
            </button>
            <button
              v-else
              class="px-8 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold text-lg hover:bg-gray-200 transition-all"
              @click="startDailyChallenge"
            >
              再次挑战（不计入成绩）
            </button>
            <button
              class="px-6 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              @click="generateRandom"
            >
              生成随机关卡
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-sm p-6">
        <h3 class="text-xl font-bold text-gray-800 mb-4">🏆 今日排行榜</h3>
        <div v-if="sortedLeaderboard.length > 0" class="space-y-2">
          <div
            v-for="(entry, idx) in sortedLeaderboard"
            :key="idx"
            class="flex items-center gap-4 p-3 rounded-xl transition-colors"
            :class="idx < 3 ? 'bg-gradient-to-r from-amber-50 to-orange-50' : 'bg-gray-50 hover:bg-gray-100'"
          >
            <div
              class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
              :class="{
                'bg-yellow-400 text-yellow-900': idx === 0,
                'bg-gray-300 text-gray-700': idx === 1,
                'bg-orange-300 text-orange-900': idx === 2,
                'bg-gray-200 text-gray-600': idx > 2,
              }"
            >
              {{ idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1 }}
            </div>
            <div class="flex-1">
              <div class="font-medium text-gray-800">{{ entry.playerName }}</div>
              <div class="text-xs text-gray-500">
                {{ formatRefreshTime(entry.time) }} | {{ entry.steps }} 步
              </div>
            </div>
            <div v-if="entry.hintUsed" class="text-xs text-gray-400">
              使用了提示
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500">
          <p class="text-lg mb-2">暂无排行记录</p>
          <p class="text-sm">成为今日第一个完成挑战的人吧！</p>
        </div>
      </div>

      <div class="mt-6 bg-white rounded-2xl shadow-sm p-6">
        <h3 class="text-xl font-bold text-gray-800 mb-4">🎲 随机关卡生成器</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">尺寸</label>
            <select v-model="randomSize" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
              <option value="5">5×5</option>
              <option value="7">7×7</option>
              <option value="10">10×10</option>
              <option value="12">12×12</option>
              <option value="15">15×15</option>
              <option value="20">20×20</option>
              <option value="25">25×25</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">难度</label>
            <select v-model="randomDifficulty" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
              <option value="expert">专家</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">模式</label>
            <select v-model="randomMode" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
              <option value="bw">黑白</option>
              <option value="color">彩色</option>
            </select>
          </div>
        </div>
        <button
          class="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all"
          @click="generateRandom"
        >
          生成随机关卡
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDailyChallenge } from '@/composables/useDailyChallenge'
import { useGenerator } from '@/composables/useGenerator'
import { useCommunity } from '@/composables/useCommunity'

const router = useRouter()
const daily = useDailyChallenge()
const { generatePuzzle } = useGenerator()
const { exportPuzzleToJson } = useCommunity()

const {
  today,
  dailyPuzzle,
  dailyRecord,
  formattedTimeUntil,
  sortedLeaderboard,
  initDailyPuzzle,
  isTodayCompleted,
  getStreak,
  formatRefreshTime,
} = daily

const randomSize = ref('10')
const randomDifficulty = ref<'easy' | 'medium' | 'hard' | 'expert'>('medium')
const randomMode = ref<'bw' | 'color'>('bw')

const streak = ref(0)

const difficultyColor = computed(() => {
  const d = dailyPuzzle.value?.difficulty
  if (d === 'easy') return 'text-green-600'
  if (d === 'medium') return 'text-yellow-600'
  if (d === 'hard') return 'text-orange-600'
  return 'text-red-600'
})

function getDifficultyLabel(d: string) {
  const map: Record<string, string> = { easy: '简单', medium: '中等', hard: '困难', expert: '专家' }
  return map[d] || d
}

function startDailyChallenge() {
  if (dailyPuzzle.value) {
    const json = exportPuzzleToJson(dailyPuzzle.value)
    sessionStorage.setItem('temp_puzzle', json)
    sessionStorage.setItem('is_daily_challenge', '1')
    router.push({ path: '/', query: { daily: '1' } })
  }
}

function generateRandom() {
  const size = parseInt(randomSize.value)
  const puzzle = generatePuzzle(size, size, randomDifficulty.value, randomMode.value)
  if (puzzle) {
    const json = exportPuzzleToJson(puzzle)
    sessionStorage.setItem('temp_puzzle', json)
    router.push({ path: '/', query: { random: '1' } })
  }
}

onMounted(() => {
  initDailyPuzzle()
  streak.value = getStreak()
})
</script>
