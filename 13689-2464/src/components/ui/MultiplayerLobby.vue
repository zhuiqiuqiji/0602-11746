<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMultiplayerStore } from '../../stores/multiplayerStore'
import { useGameStore } from '../../stores/gameStore'
import { GAME_MODE_CONFIGS } from '../../../shared/types'
import type { GameMode, RoomType } from '../../../shared/types'

const emit = defineEmits<{
  close: []
  startGame: []
}>()

const multiplayerStore = useMultiplayerStore()
const gameStore = useGameStore()

const showCreateForm = ref(false)
const newRoomName = ref('')
const newRoomMode = ref<GameMode>('olympic')
const newRoomType = ref<RoomType>('1v1')
const chatInput = ref('')
const chatMessages = ref<{ sender: string; text: string }[]>([])

const rooms = computed(() => multiplayerStore.rooms)
const currentRoom = computed(() => multiplayerStore.currentRoom)
const isInRoom = computed(() => !!currentRoom.value)

const modeOptions = Object.entries(GAME_MODE_CONFIGS).map(([key, config]) => ({
  value: key as GameMode,
  label: config.name
}))

const typeOptions: { value: RoomType; label: string }[] = [
  { value: '1v1', label: '1v1' },
  { value: '2v2', label: '2v2' },
  { value: 'ffa', label: 'FFA' }
]

const createRoom = () => {
  if (!newRoomName.value.trim()) return
  multiplayerStore.createRoom(newRoomName.value, newRoomMode.value, newRoomType.value)
  showCreateForm.value = false
  newRoomName.value = ''
}

const joinRoom = (roomId: string) => {
  multiplayerStore.joinRoom(roomId)
}

const leaveRoom = () => {
  multiplayerStore.leaveRoom()
}

const toggleReady = () => {
  multiplayerStore.toggleReady()
}

const quickMatch = () => {
  multiplayerStore.quickMatch()
}

const sendChat = () => {
  if (!chatInput.value.trim()) return
  chatMessages.value.push({
    sender: 'You',
    text: chatInput.value
  })
  chatInput.value = ''
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 w-[750px] max-h-[85vh] overflow-hidden shadow-2xl flex flex-col">
      <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <h2 class="text-xl font-bold text-white">Multiplayer Lobby</h2>
        <button
          @click="emit('close')"
          class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-6 space-y-4">
        <template v-if="!isInRoom">
          <div class="flex gap-3">
            <button
              @click="quickMatch"
              class="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl transition-all cursor-pointer"
            >
              Quick Match
            </button>
            <button
              @click="showCreateForm = !showCreateForm"
              class="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3 rounded-xl transition-all cursor-pointer"
            >
              Create Room
            </button>
          </div>

          <div v-if="showCreateForm" class="bg-black/40 rounded-xl p-4 border border-white/10 space-y-3">
            <input
              v-model="newRoomName"
              type="text"
              placeholder="Room name..."
              class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
            />
            <div class="flex gap-3">
              <select
                v-model="newRoomMode"
                class="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500"
              >
                <option v-for="opt in modeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <select
                v-model="newRoomType"
                class="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500"
              >
                <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
            </div>
            <button
              @click="createRoom"
              class="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 rounded-lg transition-all cursor-pointer"
            >
              Create
            </button>
          </div>

          <div class="space-y-2">
            <div class="text-sm font-bold text-gray-300">Available Rooms</div>
            <div
              v-for="room in rooms"
              :key="room.id"
              class="bg-black/40 rounded-xl p-4 border border-white/10 flex items-center justify-between"
            >
              <div>
                <div class="font-bold text-white">{{ room.name }}</div>
                <div class="text-xs text-gray-400 flex items-center gap-2 mt-1">
                  <span>{{ GAME_MODE_CONFIGS[room.mode]?.name ?? room.mode }}</span>
                  <span class="text-white/30">|</span>
                  <span>{{ room.type }}</span>
                  <span class="text-white/30">|</span>
                  <span>{{ room.players.length }}/{{ room.maxPlayers }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span
                  class="text-xs px-2 py-1 rounded-full"
                  :class="{
                    'bg-green-500/20 text-green-400': room.status === 'waiting',
                    'bg-yellow-500/20 text-yellow-400': room.status === 'playing',
                    'bg-gray-500/20 text-gray-400': room.status === 'finished'
                  }"
                >
                  {{ room.status }}
                </span>
                <button
                  v-if="room.status === 'waiting'"
                  @click="joinRoom(room.id)"
                  class="bg-blue-500/30 hover:bg-blue-500/50 text-blue-400 px-4 py-1.5 rounded-lg text-sm font-bold cursor-pointer transition-all"
                >
                  Join
                </button>
              </div>
            </div>
            <div v-if="rooms.length === 0" class="text-center text-gray-500 text-sm py-8">
              No rooms available. Create one!
            </div>
          </div>
        </template>

        <template v-else>
          <div class="bg-black/40 rounded-xl p-4 border border-white/10">
            <div class="flex items-center justify-between mb-3">
              <div>
                <div class="font-bold text-white text-lg">{{ currentRoom.name }}</div>
                <div class="text-xs text-gray-400">
                  {{ GAME_MODE_CONFIGS[currentRoom.mode]?.name }} · {{ currentRoom.type }}
                </div>
              </div>
              <button
                @click="leaveRoom"
                class="bg-red-500/30 hover:bg-red-500/50 text-red-400 px-4 py-1.5 rounded-lg text-sm cursor-pointer transition-all"
              >
                Leave
              </button>
            </div>
            <div class="space-y-2">
              <div class="text-xs text-gray-400 mb-1">Players</div>
              <div
                v-for="player in currentRoom.players"
                :key="player.id"
                class="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2"
              >
                <div class="flex items-center gap-2">
                  <span class="text-lg">{{ player.avatar }}</span>
                  <span class="text-sm text-white">{{ player.name }}</span>
                  <span class="text-xs text-gray-500">Lv.{{ player.level }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <span v-if="player.isTurn" class="text-xs text-yellow-400">🎯</span>
                  <span
                    class="text-xs px-2 py-0.5 rounded-full"
                    :class="player.isReady ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'"
                  >
                    {{ player.isReady ? 'Ready' : 'Waiting' }}
                  </span>
                </div>
              </div>
            </div>
            <div class="mt-4">
              <button
                @click="toggleReady"
                class="w-full font-bold py-2.5 rounded-xl transition-all cursor-pointer"
                :class="currentRoom.players.find(p => p.id === multiplayerStore.currentPlayerId)?.isReady
                  ? 'bg-gray-600 hover:bg-gray-500 text-white'
                  : 'bg-green-500 hover:bg-green-400 text-black'"
              >
                {{ currentRoom.players.find(p => p.id === multiplayerStore.currentPlayerId)?.isReady ? 'Cancel Ready' : 'Ready' }}
              </button>
            </div>
          </div>

          <div class="bg-black/40 rounded-xl p-4 border border-white/10">
            <div class="text-xs text-gray-400 mb-2">Chat</div>
            <div class="h-32 overflow-y-auto space-y-1 mb-2">
              <div v-for="(msg, i) in chatMessages" :key="i" class="text-sm">
                <span class="text-yellow-400 font-bold">{{ msg.sender }}:</span>
                <span class="text-white ml-1">{{ msg.text }}</span>
              </div>
              <div v-if="chatMessages.length === 0" class="text-xs text-gray-600 text-center py-4">
                No messages yet
              </div>
            </div>
            <div class="flex gap-2">
              <input
                v-model="chatInput"
                type="text"
                placeholder="Type a message..."
                class="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
                @keyup.enter="sendChat"
              />
              <button
                @click="sendChat"
                class="bg-blue-500/30 hover:bg-blue-500/50 text-blue-400 px-4 rounded-lg text-sm cursor-pointer transition-all"
              >
                Send
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
