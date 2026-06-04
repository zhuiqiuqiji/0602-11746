<script setup lang="ts">
import { ref, computed } from 'vue'
import { MORSE_CODE_MAP } from '../utils/morseCode'
import { Search, ChevronDown, ChevronUp } from 'lucide-vue-next'

const searchQuery = ref('')
const isExpanded = ref(false)

const letters = computed(() =>
  Object.entries(MORSE_CODE_MAP)
    .filter(([char]) => /[A-Z]/.test(char))
    .filter(([char, code]) =>
      char.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      code.includes(searchQuery.value)
    )
)

const digits = computed(() =>
  Object.entries(MORSE_CODE_MAP)
    .filter(([char]) => /[0-9]/.test(char))
    .filter(([char, code]) =>
      char.includes(searchQuery.value) ||
      code.includes(searchQuery.value)
    )
)
</script>

<template>
  <div class="w-full max-w-4xl mx-auto mt-8">
    <div
      class="bg-slate-800/40 rounded-2xl border border-slate-700/50 backdrop-blur-sm overflow-hidden"
      :class="{ 'max-h-96 overflow-y-auto': isExpanded, 'max-h-48 overflow-hidden': !isExpanded }"
    >
      <div class="sticky top-0 bg-slate-800/90 backdrop-blur-sm p-4 border-b border-slate-700/50 z-10">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-lg font-bold text-amber-400">📻 摩斯电码对照表</h3>
          <button
            @click="isExpanded = !isExpanded"
            class="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
          >
            {{ isExpanded ? '收起' : '展开' }}
            <component :is="isExpanded ? ChevronUp : ChevronDown" class="w-4 h-4" />
          </button>
        </div>
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索字符或电码..."
            class="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>
      </div>

      <div class="p-4">
        <div class="mb-4">
          <h4 class="text-sm font-medium text-slate-400 mb-2">字母 A-Z</h4>
          <div class="grid grid-cols-6 md:grid-cols-9 lg:grid-cols-13 gap-2">
            <div
              v-for="[char, code] in letters"
              :key="char"
              class="bg-slate-700/30 rounded-lg p-2 text-center hover:bg-amber-500/20 hover:border-amber-500/30 border border-transparent transition-all cursor-pointer group"
            >
              <div class="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">{{ char }}</div>
              <div class="text-xs font-mono text-amber-400/70">{{ code.replace(/\./g, '·').replace(/-/g, '—') }}</div>
            </div>
          </div>
        </div>

        <div>
          <h4 class="text-sm font-medium text-slate-400 mb-2">数字 0-9</h4>
          <div class="grid grid-cols-5 md:grid-cols-10 gap-2">
            <div
              v-for="[char, code] in digits"
              :key="char"
              class="bg-slate-700/30 rounded-lg p-2 text-center hover:bg-amber-500/20 hover:border-amber-500/30 border border-transparent transition-all cursor-pointer group"
            >
              <div class="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">{{ char }}</div>
              <div class="text-xs font-mono text-amber-400/70">{{ code.replace(/\./g, '·').replace(/-/g, '—') }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
