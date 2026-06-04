<template>
  <div class="community-page min-h-screen bg-gray-50 p-4 md:p-8">
    <div class="max-w-6xl mx-auto">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">社区关卡</h1>
        <p class="text-gray-600">分享你的创意，挑战玩家制作的关卡</p>
      </div>

      <div class="flex flex-wrap gap-3 mb-6">
        <button
          class="px-4 py-2 rounded-lg font-medium transition-colors"
          :class="activeTab === 'newest' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'"
          @click="activeTab = 'newest'"
        >
          最新发布
        </button>
        <button
          class="px-4 py-2 rounded-lg font-medium transition-colors"
          :class="activeTab === 'top' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'"
          @click="activeTab = 'top'"
        >
          评分最高
        </button>
        <button
          class="px-4 py-2 rounded-lg font-medium transition-colors"
          :class="activeTab === 'popular' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'"
          @click="activeTab = 'popular'"
        >
          下载最多
        </button>
        <button
          class="px-4 py-2 rounded-lg font-medium transition-colors ml-auto"
          :class="showUpload ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'"
          @click="showUpload = !showUpload"
        >
          上传关卡
        </button>
      </div>

      <div v-if="showUpload" class="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">上传新关卡</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">关卡 JSON</label>
            <textarea
              v-model="uploadJson"
              placeholder="粘贴关卡 JSON 数据..."
              rows="6"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm"
            ></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">或选择文件</label>
            <input
              type="file"
              accept=".json"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              @change="handleFileUpload"
            />
            <div class="mt-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">作者名称</label>
              <input
                v-model="authorName"
                type="text"
                placeholder="输入你的名字"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            @click="showUpload = false; uploadJson = ''; authorName = ''"
          >
            取消
          </button>
          <button
            class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
            :disabled="!uploadJson || !authorName"
            @click="uploadNewPuzzle"
          >
            上传
          </button>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div class="flex flex-wrap gap-3">
          <div class="flex-1 min-w-[200px]">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索关卡名称或作者..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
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
          </select>
        </div>
      </div>

      <div v-if="filteredList.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="item in filteredList"
          :key="item.id"
          class="bg-white rounded-xl shadow-sm hover:shadow-md transition-all overflow-hidden"
        >
          <div class="p-4">
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-gray-800 truncate">{{ item.name }}</h3>
                <div class="text-sm text-gray-500">by {{ item.author }}</div>
              </div>
              <div class="flex items-center gap-1 ml-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span class="font-medium text-sm">{{ item.rating.toFixed(1) }}</span>
                <span class="text-xs text-gray-400">({{ item.ratingCount }})</span>
              </div>
            </div>

            <div class="flex flex-wrap gap-2 mb-3">
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="{
                  'bg-green-100 text-green-700': item.difficulty === 'easy',
                  'bg-yellow-100 text-yellow-700': item.difficulty === 'medium',
                  'bg-orange-100 text-orange-700': item.difficulty === 'hard',
                  'bg-red-100 text-red-700': item.difficulty === 'expert',
                }"
              >
                {{ getDifficultyLabel(item.difficulty) }}
              </span>
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="item.mode === 'color' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'"
              >
                {{ item.mode === 'color' ? '彩色' : '黑白' }}
              </span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                {{ item.size }}
              </span>
            </div>

            <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>⬇️ {{ item.downloads }} 次下载</span>
              <span>{{ formatDate(item.createdAt) }}</span>
            </div>

            <div class="flex gap-2">
              <button
                class="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                @click="downloadAndPlay(item)"
              >
                开始游戏
              </button>
              <div class="flex gap-1">
                <button
                  v-for="star in 5"
                  :key="star"
                  class="p-1 transition-transform hover:scale-125"
                  :class="userRatings[item.id] >= star ? 'text-yellow-400' : 'text-gray-300'"
                  @click.stop="ratePuzzle(item.id, star)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-16 bg-white rounded-xl shadow-sm">
        <div class="text-6xl mb-4">🎮</div>
        <p class="text-lg text-gray-600 mb-4">暂无社区关卡</p>
        <p class="text-gray-500 mb-6">快去编辑器创建并上传你的第一个关卡吧！</p>
        <button
          class="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          @click="router.push('/editor')"
        >
          打开编辑器
        </button>
      </div>

      <div v-if="message" class="fixed bottom-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg text-white shadow-lg z-50" :class="messageType === 'success' ? 'bg-green-500' : 'bg-red-500'">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCommunity } from '@/composables/useCommunity'

const router = useRouter()
const {
  communityPuzzles,
  userRatings,
  topRated,
  mostDownloaded,
  newest,
  downloadPuzzle,
  ratePuzzle,
  uploadPuzzle,
  importPuzzleFromJson,
  exportPuzzleToJson,
} = useCommunity()

const activeTab = ref('newest')
const searchQuery = ref('')
const filterDifficulty = ref('')
const filterMode = ref('')
const filterSize = ref('')
const showUpload = ref(false)
const uploadJson = ref('')
const authorName = ref('')
const message = ref('')
const messageType = ref<'success' | 'error'>('success')

const currentList = computed(() => {
  switch (activeTab.value) {
    case 'top':
      return topRated.value
    case 'popular':
      return mostDownloaded.value
    case 'newest':
    default:
      return newest.value
  }
})

const filteredList = computed(() => {
  return currentList.value.filter((p) => {
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      if (!p.name.toLowerCase().includes(q) && !p.author.toLowerCase().includes(q)) return false
    }
    if (filterDifficulty.value && p.difficulty !== filterDifficulty.value) return false
    if (filterMode.value && p.mode !== filterMode.value) return false
    if (filterSize.value && p.size !== filterSize.value) return false
    return true
  })
})

function getDifficultyLabel(d: string) {
  const map: Record<string, string> = { easy: '简单', medium: '中等', hard: '困难', expert: '专家' }
  return map[d] || d
}

function formatDate(timestamp: number) {
  const d = new Date(timestamp)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
}

function showMessage(msg: string, type: 'success' | 'error' = 'success') {
  message.value = msg
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

function downloadAndPlay(item: { id: string }) {
  const puzzle = downloadPuzzle(item.id)
  if (puzzle) {
    const json = exportPuzzleToJson(puzzle)
    sessionStorage.setItem('temp_puzzle', json)
    router.push({ path: '/', query: { community: item.id } })
    showMessage('关卡已下载！', 'success')
  } else {
    showMessage('下载失败', 'error')
  }
}

function handleFileUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    uploadJson.value = ev.target?.result as string
  }
  reader.readAsText(file)
}

function uploadNewPuzzle() {
  const puzzle = importPuzzleFromJson(uploadJson.value)
  if (!puzzle) {
    showMessage('JSON 格式不正确', 'error')
    return
  }
  uploadPuzzle(puzzle, authorName.value)
  showMessage('上传成功！', 'success')
  showUpload.value = false
  uploadJson.value = ''
  authorName.value = ''
}
</script>
