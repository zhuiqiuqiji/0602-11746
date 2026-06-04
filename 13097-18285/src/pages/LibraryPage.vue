<template>
  <div class="library-page min-h-screen bg-gray-50 p-4 md:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">关卡库</h1>
        <p class="text-gray-600">内置 {{ allPuzzles.length }}+ 关卡，按尺寸和难度分级</p>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-4 md:p-6 mb-6">
        <div class="flex flex-wrap gap-4 items-center">
          <div class="flex-1 min-w-[200px]">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索关卡..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div class="flex gap-2">
            <select v-model="filterDifficulty" class="px-4 py-2 border border-gray-300 rounded-lg">
              <option value="">全部难度</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
              <option value="expert">专家</option>
            </select>
            <select v-model="filterMode" class="px-4 py-2 border border-gray-300 rounded-lg">
              <option value="">全部模式</option>
              <option value="bw">黑白</option>
              <option value="color">彩色</option>
            </select>
            <select v-model="filterSize" class="px-4 py-2 border border-gray-300 rounded-lg">
              <option value="">全部尺寸</option>
              <option value="5×5">5×5</option>
              <option value="7×7">7×7</option>
              <option value="10×10">10×10</option>
              <option value="12×12">12×12</option>
              <option value="15×15">15×15</option>
              <option value="20×20">20×20</option>
              <option value="25×25">25×25</option>
              <option value="30×30">30×30</option>
              <option value="40×40">40×40</option>
              <option value="50×50">50×50</option>
            </select>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <div
          v-for="puzzle in filteredPuzzles"
          :key="puzzle.id"
          class="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer border-2 border-transparent hover:border-indigo-300"
          @click="playPuzzle(puzzle)"
        >
          <div class="p-4">
            <div class="flex items-start justify-between mb-3">
              <div>
                <h3 class="font-semibold text-gray-800 text-sm truncate">{{ puzzle.name }}</h3>
                <div class="flex items-center gap-2 mt-1">
                  <span
                    class="text-xs px-2 py-0.5 rounded-full"
                    :class="{
                      'bg-green-100 text-green-700': puzzle.difficulty === 'easy',
                      'bg-yellow-100 text-yellow-700': puzzle.difficulty === 'medium',
                      'bg-orange-100 text-orange-700': puzzle.difficulty === 'hard',
                      'bg-red-100 text-red-700': puzzle.difficulty === 'expert',
                    }"
                  >
                    {{ getDifficultyLabel(puzzle.difficulty) }}
                  </span>
                  <span
                    class="text-xs px-2 py-0.5 rounded-full"
                    :class="puzzle.mode === 'color' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'"
                  >
                    {{ puzzle.mode === 'color' ? '彩色' : '黑白' }}
                  </span>
                </div>
              </div>
              <div v-if="completedLevels.has(puzzle.id)" class="text-green-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
              </div>
            </div>

            <div class="bg-gray-50 rounded-lg p-3 mb-3">
              <div class="flex justify-between text-xs text-gray-500 mb-1">
                <span>尺寸</span>
                <span class="font-medium">{{ puzzle.rows }}×{{ puzzle.cols }}</span>
              </div>
              <div class="flex justify-between text-xs text-gray-500">
                <span>分类</span>
                <span class="font-medium">{{ getCategoryLabel(puzzle.category) }}</span>
              </div>
            </div>

            <div class="flex justify-between items-center">
              <div class="flex gap-1">
                <div
                  v-for="(row, r) in getPreview(puzzle).slice(0, 8)"
                  :key="r"
                  class="flex flex-col gap-[1px]"
                >
                  <div
                    v-for="(cell, c) in row.slice(0, 8)"
                    :key="c"
                    class="w-1.5 h-1.5 rounded-[1px]"
                    :style="{ backgroundColor: cell ? getPreviewColor(puzzle, cell) : '#e5e7eb' }"
                  ></div>
                </div>
              </div>
              <span class="text-xs text-indigo-600 font-medium">开始挑战 →</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredPuzzles.length === 0" class="text-center py-16 text-gray-500">
        <p class="text-lg">没有找到匹配的关卡</p>
        <button
          class="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          @click="resetFilters"
        >
          重置筛选条件
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { puzzles, type Puzzle } from '@/data/puzzles'
import { getColor } from '@/data/colors'

const router = useRouter()

const searchQuery = ref('')
const filterDifficulty = ref('')
const filterMode = ref('')
const filterSize = ref('')

const allPuzzles = puzzles

const completedLevels = ref<Set<string>>(new Set())
try {
  const saved = localStorage.getItem('nonogram_completed')
  if (saved) completedLevels.value = new Set(JSON.parse(saved))
} catch { /* ignore */ }

const filteredPuzzles = computed(() => {
  return allPuzzles.filter((p) => {
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      if (!p.name.toLowerCase().includes(q)) return false
    }
    if (filterDifficulty.value && p.difficulty !== filterDifficulty.value) return false
    if (filterMode.value && p.mode !== filterMode.value) return false
    if (filterSize.value) {
      const size = `${p.rows}×${p.cols}`
      if (size !== filterSize.value) return false
    }
    return true
  })
})

function getDifficultyLabel(d: string) {
  const map: Record<string, string> = { easy: '简单', medium: '中等', hard: '困难', expert: '专家' }
  return map[d] || d
}

function getCategoryLabel(c: string) {
  const map: Record<string, string> = {
    geometric: '几何',
    animal: '动物',
    plant: '植物',
    object: '物品',
    character: '字符',
    symbol: '符号',
    nature: '自然',
    food: '食物',
    vehicle: '交通',
    building: '建筑',
    random: '随机',
    daily: '每日',
    community: '社区',
  }
  return map[c] || c
}

function getPreview(puzzle: Puzzle): number[][] {
  return puzzle.solution
}

function getPreviewColor(puzzle: Puzzle, cell: number): string {
  if (puzzle.mode === 'color' && cell > 0) {
    return getColor(cell).hex
  }
  return '#4a5568'
}

function playPuzzle(puzzle: Puzzle) {
  router.push({ path: '/', query: { puzzleId: puzzle.id } })
}

function resetFilters() {
  searchQuery.value = ''
  filterDifficulty.value = ''
  filterMode.value = ''
  filterSize.value = ''
}
</script>
