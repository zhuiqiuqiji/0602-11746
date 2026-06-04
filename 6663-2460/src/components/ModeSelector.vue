<script setup lang="ts">
import { Send, Headphones, Type, MessageSquare, Radio } from 'lucide-vue-next'
import type { GameMode, ContentType } from '../types'

defineProps<{
  gameMode: GameMode
  contentType: ContentType
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:gameMode': [mode: GameMode]
  'update:contentType': [type: ContentType]
}>()

const gameModes = [
  { id: 'send' as GameMode, label: '发送模式', icon: Send, desc: '看字符输入电码' },
  { id: 'receive' as GameMode, label: '接收模式', icon: Headphones, desc: '听音频猜字符' }
]

const contentTypes = [
  { id: 'char' as ContentType, label: '单字符', icon: Type },
  { id: 'word' as ContentType, label: '单词', icon: MessageSquare },
  { id: 'qcode' as ContentType, label: 'Q简语', icon: Radio }
]
</script>

<template>
  <div class="space-y-4">
    <div class="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 backdrop-blur-sm">
      <h3 class="font-bold text-white mb-4">🎮 游戏模式</h3>
      <div class="grid grid-cols-2 gap-3">
        <button
          v-for="mode in gameModes"
          :key="mode.id"
          @click="emit('update:gameMode', mode.id)"
          :disabled="disabled"
          class="p-4 rounded-xl transition-all text-left"
          :class="gameMode === mode.id
            ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-2 border-amber-500/50'
            : 'bg-slate-700/30 border-2 border-transparent hover:bg-slate-700/50 disabled:opacity-50'"
        >
          <component :is="mode.icon" class="w-6 h-6 mb-2" :class="gameMode === mode.id ? 'text-amber-400' : 'text-slate-400'" />
          <div class="font-bold" :class="gameMode === mode.id ? 'text-amber-400' : 'text-white'">{{ mode.label }}</div>
          <div class="text-xs text-slate-400 mt-1">{{ mode.desc }}</div>
        </button>
      </div>
    </div>

    <div class="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 backdrop-blur-sm">
      <h3 class="font-bold text-white mb-4">📝 练习内容</h3>
      <div class="flex gap-2">
        <button
          v-for="type in contentTypes"
          :key="type.id"
          @click="emit('update:contentType', type.id)"
          :disabled="disabled"
          class="flex-1 p-3 rounded-xl transition-all flex flex-col items-center gap-2"
          :class="contentType === type.id
            ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/50'
            : 'bg-slate-700/30 border-2 border-transparent hover:bg-slate-700/50 disabled:opacity-50'"
        >
          <component :is="type.icon" class="w-5 h-5" :class="contentType === type.id ? 'text-cyan-400' : 'text-slate-400'" />
          <span class="text-sm font-medium" :class="contentType === type.id ? 'text-cyan-400' : 'text-white'">{{ type.label }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
