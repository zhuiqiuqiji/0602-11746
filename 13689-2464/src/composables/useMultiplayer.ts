import { ref, reactive, onUnmounted } from 'vue'
import { io, type Socket } from 'socket.io-client'
import type { GameRoom, Player, GameMode, RoomType, MatchResult } from '../../shared/types'

const DEFAULT_SERVER_URL = 'http://localhost:3000'

export function useMultiplayer(serverUrl: string = DEFAULT_SERVER_URL) {
  const socket = ref<Socket | null>(null)
  const isConnected = ref(false)
  const currentRoom = ref<GameRoom | null>(null)
  const rooms = ref<GameRoom[]>([])
  const players = ref<Player[]>([])

  const connect = () => {
    if (socket.value?.connected) return

    const s = io(serverUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    })

    s.on('connect', () => {
      isConnected.value = true
    })

    s.on('disconnect', () => {
      isConnected.value = false
    })

    s.on('room:created', (room: GameRoom) => {
      currentRoom.value = room
      rooms.value.push(room)
    })

    s.on('room:updated', (updatedRoom: GameRoom) => {
      const index = rooms.value.findIndex(r => r.id === updatedRoom.id)
      if (index > -1) {
        rooms.value[index] = updatedRoom
      }
      if (currentRoom.value?.id === updatedRoom.id) {
        currentRoom.value = updatedRoom
        players.value = updatedRoom.players
      }
    })

    s.on('room:joined', (room: GameRoom) => {
      currentRoom.value = room
      players.value = room.players
    })

    s.on('room:left', () => {
      currentRoom.value = null
      players.value = []
    })

    s.on('game:started', (room: GameRoom) => {
      currentRoom.value = room
      players.value = room.players
    })

    s.on('game:shoot', (data: { playerId: string; arrowId: number; strength: number; angle: number }) => {
    })

    s.on('game:score', (data: { playerId: string; score: number; totalScore: number }) => {
      if (currentRoom.value) {
        const player = currentRoom.value.players.find(p => p.id === data.playerId)
        if (player) {
          player.score = data.totalScore
        }
      }
    })

    s.on('game:ended', (result: MatchResult) => {
      if (currentRoom.value) {
        currentRoom.value.status = 'finished'
      }
    })

    s.on('player:connected', (player: Player) => {
      players.value.push(player)
      if (currentRoom.value) {
        currentRoom.value.players.push(player)
      }
    })

    s.on('player:disconnected', (playerId: string) => {
      players.value = players.value.filter(p => p.id !== playerId)
      if (currentRoom.value) {
        currentRoom.value.players = currentRoom.value.players.filter(p => p.id !== playerId)
      }
    })

    s.on('rooms:list', (roomList: GameRoom[]) => {
      rooms.value = roomList
    })

    socket.value = s
  }

  const createRoom = (name: string, mode: GameMode, type: RoomType) => {
    socket.value?.emit('room:create', { name, type, mode })
  }

  const joinRoom = (roomId: string) => {
    socket.value?.emit('room:join', { roomId })
  }

  const leaveRoom = () => {
    socket.value?.emit('room:leave')
    currentRoom.value = null
    players.value = []
  }

  const readyUp = () => {
    socket.value?.emit('room:ready')
  }

  const sendShoot = (arrowId: number, strength: number, angle: number) => {
    socket.value?.emit('game:shoot', { arrowId, strength, angle })
  }

  const sendScore = (score: number) => {
    socket.value?.emit('game:score', { score })
  }

  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
    }
    isConnected.value = false
    currentRoom.value = null
    rooms.value = []
    players.value = []
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    socket,
    isConnected,
    currentRoom,
    rooms,
    players,
    connect,
    createRoom,
    joinRoom,
    leaveRoom,
    readyUp,
    sendShoot,
    sendScore,
    disconnect
  }
}
