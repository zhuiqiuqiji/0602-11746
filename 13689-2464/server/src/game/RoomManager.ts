import type { Server, Socket } from 'socket.io'
import type { GameRoom, Player, RoomType, GameMode, MatchResult } from '../../../shared/types.js'
import { GAME_MODE_CONFIGS } from '../../../shared/types.js'
import { GameEngine } from './GameEngine.js'

const rooms = new Map<string, GameRoom>()
const socketRoomMap = new Map<string, string>()
const gameEngine = new GameEngine()

function generateRoomId(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

const ROOM_TYPE_MAX_PLAYERS: Record<RoomType, number> = {
  '1v1': 2,
  '2v2': 4,
  'ffa': 8,
}

function findRoomForSocket(socketId: string): GameRoom | undefined {
  const roomId = socketRoomMap.get(socketId)
  if (!roomId) return undefined
  return rooms.get(roomId)
}

export function setupGameHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log(`Player connected: ${socket.id}`)

    socket.on('room:create', (config: { name: string; type: RoomType; mode: GameMode }) => {
      const roomId = generateRoomId()

      const player: Player = {
        id: socket.id,
        name: `Player_${socket.id.substring(0, 4)}`,
        avatar: '',
        level: 1,
        score: 0,
        currentArrow: 0,
        isReady: false,
        isTurn: false,
      }

      const room: GameRoom = {
        id: roomId,
        name: config.name,
        type: config.type,
        mode: config.mode,
        maxPlayers: ROOM_TYPE_MAX_PLAYERS[config.type],
        players: [player],
        status: 'waiting',
        currentRound: 0,
        hostId: socket.id,
        createdAt: new Date(),
      }

      rooms.set(roomId, room)
      socketRoomMap.set(socket.id, roomId)
      socket.join(roomId)

      socket.emit('room:created', room)
    })

    socket.on('room:join', (data: { roomId: string }) => {
      const room = rooms.get(data.roomId)
      if (!room) {
        socket.emit('error', { message: 'Room not found' })
        return
      }

      if (room.players.length >= room.maxPlayers) {
        socket.emit('error', { message: 'Room is full' })
        return
      }

      if (room.status !== 'waiting') {
        socket.emit('error', { message: 'Game already in progress' })
        return
      }

      const player: Player = {
        id: socket.id,
        name: `Player_${socket.id.substring(0, 4)}`,
        avatar: '',
        level: 1,
        score: 0,
        currentArrow: 0,
        isReady: false,
        isTurn: false,
      }

      room.players.push(player)
      socketRoomMap.set(socket.id, data.roomId)
      socket.join(data.roomId)

      io.to(data.roomId).emit('room:updated', room)
    })

    socket.on('room:leave', () => {
      const roomId = socketRoomMap.get(socket.id)
      if (!roomId) return

      const room = rooms.get(roomId)
      if (!room) return

      room.players = room.players.filter((p) => p.id !== socket.id)
      socket.leave(roomId)
      socketRoomMap.delete(socket.id)

      if (room.players.length === 0) {
        rooms.delete(roomId)
      } else {
        if (room.hostId === socket.id) {
          room.hostId = room.players[0].id
        }
        io.to(roomId).emit('room:updated', room)
      }
    })

    socket.on('room:ready', () => {
      const room = findRoomForSocket(socket.id)
      if (!room) return

      const player = room.players.find((p) => p.id === socket.id)
      if (!player) return

      player.isReady = !player.isReady

      io.to(room.id).emit('room:updated', room)

      if (room.players.length >= 2 && room.players.every((p) => p.isReady)) {
        room.status = 'playing'
        room.currentRound = 1

        const config = GAME_MODE_CONFIGS[room.mode]
        room.players.forEach((p) => {
          p.isTurn = true
          p.currentArrow = 0
          p.score = 0
        })

        io.to(room.id).emit('game:start', {
          roomId: room.id,
          mode: room.mode,
          round: 1,
          totalRounds: config.rounds,
          arrowsPerRound: config.arrowsPerRound,
          players: room.players,
        })
      }
    })

    socket.on('game:shoot', (shotData: { hitX: number; hitY: number; arrowIndex: number }) => {
      const room = findRoomForSocket(socket.id)
      if (!room || room.status !== 'playing') return

      if (!gameEngine.validateShot({ playerId: socket.id, ...shotData, timestamp: Date.now() })) {
        return
      }

      socket.to(room.id).emit('game:shoot', {
        playerId: socket.id,
        hitX: shotData.hitX,
        hitY: shotData.hitY,
        arrowIndex: shotData.arrowIndex,
      })
    })

    socket.on('game:score', (data: { score: number; arrowIndex: number }) => {
      const room = findRoomForSocket(socket.id)
      if (!room || room.status !== 'playing') return

      const player = room.players.find((p) => p.id === socket.id)
      if (!player) return

      player.score += data.score
      player.currentArrow = data.arrowIndex + 1

      io.to(room.id).emit('game:score', {
        playerId: socket.id,
        score: data.score,
        totalScore: player.score,
        arrowIndex: data.arrowIndex,
      })
    })

    socket.on('game:end', () => {
      const room = findRoomForSocket(socket.id)
      if (!room || room.status !== 'playing') return

      room.status = 'finished'

      const matchResult: MatchResult = gameEngine.getMatchResult(room)
      io.to(room.id).emit('game:ended', matchResult)

      rooms.delete(room.id)
      for (const player of room.players) {
        socketRoomMap.delete(player.id)
      }
    })

    socket.on('disconnect', () => {
      console.log(`Player disconnected: ${socket.id}`)

      const roomId = socketRoomMap.get(socket.id)
      if (!roomId) return

      const room = rooms.get(roomId)
      if (!room) {
        socketRoomMap.delete(socket.id)
        return
      }

      room.players = room.players.filter((p) => p.id !== socket.id)
      socketRoomMap.delete(socket.id)

      if (room.players.length === 0) {
        rooms.delete(roomId)
      } else {
        if (room.hostId === socket.id) {
          room.hostId = room.players[0].id
        }

        if (room.status === 'playing') {
          room.status = 'finished'
          const matchResult = gameEngine.getMatchResult(room)
          io.to(roomId).emit('game:ended', matchResult)
          rooms.delete(roomId)
        } else {
          io.to(roomId).emit('room:updated', room)
        }
      }
    })
  })
}
