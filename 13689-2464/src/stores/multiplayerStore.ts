import { defineStore } from 'pinia'
import type { GameRoom, GameMode, RoomType } from '../../shared/types'

interface MultiplayerState {
  isConnected: boolean
  currentRoom: GameRoom | null
  rooms: GameRoom[]
  playerId: string
  currentPlayerId: string
}

export const useMultiplayerStore = defineStore('multiplayer', {
  state: (): MultiplayerState => ({
    isConnected: false,
    currentRoom: null,
    rooms: [],
    playerId: '',
    currentPlayerId: ''
  }),

  getters: {
    isInRoom: (state) => state.currentRoom !== null,
    isHost: (state) => {
      if (!state.currentRoom) return false
      return state.currentRoom.hostId === state.playerId
    }
  },

  actions: {
    setConnected(value: boolean) {
      this.isConnected = value
    },
    setRoom(room: GameRoom | null) {
      this.currentRoom = room
    },
    setRooms(rooms: GameRoom[]) {
      this.rooms = rooms
    },
    setPlayerId(id: string) {
      this.playerId = id
      this.currentPlayerId = id
    },
    leaveRoom() {
      this.currentRoom = null
    },
    createRoom(_name: string, _mode: GameMode, _type: RoomType) {
    },
    joinRoom(_roomId: string) {
    },
    toggleReady() {
    },
    quickMatch() {
    }
  }
})
