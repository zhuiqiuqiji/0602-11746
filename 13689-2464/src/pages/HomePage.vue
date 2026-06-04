<script setup lang="ts">
import { useRouter } from 'vue-router'
import MainMenu from '../components/ui/MainMenu.vue'
import { useGameStore } from '../stores/gameStore'

const router = useRouter()
const gameStore = useGameStore()

const handleStartGame = () => {
  gameStore.startGame()
  router.push('/game')
}

const handleOpenMultiplayer = () => {
  gameStore.startGame()
  router.push('/game')
}

const handleOpenVR = () => {
  gameStore.toggleVR()
  gameStore.startGame()
  router.push('/game')
}
</script>

<template>
  <div class="w-screen h-screen overflow-hidden bg-slate-900">
    <MainMenu
      @start-game="handleStartGame"
      @open-multiplayer="handleOpenMultiplayer"
      @open-vr="handleOpenVR"
    />
  </div>
</template>
