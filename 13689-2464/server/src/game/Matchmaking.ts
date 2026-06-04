import type { GameMode, RoomType, Player } from '../../../shared/types.js'

interface QueuedPlayer {
  player: Player
  enqueuedAt: number
}

type QueueKey = `${GameMode}:${RoomType}`

const ROOM_TYPE_MAX_PLAYERS: Record<RoomType, number> = {
  '1v1': 2,
  '2v2': 4,
  'ffa': 8,
}

export class Matchmaking {
  private queues: Map<QueueKey, QueuedPlayer[]> = new Map()

  private getQueueKey(mode: GameMode, roomType: RoomType): QueueKey {
    return `${mode}:${roomType}`
  }

  addToQueue(player: Player, mode: GameMode, roomType: RoomType): void {
    const key = this.getQueueKey(mode, roomType)

    for (const [, queue] of this.queues) {
      if (queue.some((qp) => qp.player.id === player.id)) {
        return
      }
    }

    if (!this.queues.has(key)) {
      this.queues.set(key, [])
    }

    this.queues.get(key)!.push({
      player,
      enqueuedAt: Date.now(),
    })
  }

  removeFromQueue(playerId: string): void {
    for (const [key, queue] of this.queues) {
      const index = queue.findIndex((qp) => qp.player.id === playerId)
      if (index !== -1) {
        queue.splice(index, 1)
        if (queue.length === 0) {
          this.queues.delete(key)
        }
        return
      }
    }
  }

  tryMatch(): { players: Player[]; mode: GameMode; roomType: RoomType } | null {
    for (const [key, queue] of this.queues) {
      if (queue.length === 0) continue

      const [modeStr, roomTypeStr] = key.split(':') as [GameMode, RoomType]
      const maxPlayers = ROOM_TYPE_MAX_PLAYERS[roomTypeStr]

      if (queue.length >= maxPlayers) {
        const matched = queue.splice(0, maxPlayers).map((qp) => qp.player)

        if (queue.length === 0) {
          this.queues.delete(key)
        }

        return {
          players: matched,
          mode: modeStr,
          roomType: roomTypeStr,
        }
      }
    }

    return null
  }

  getQueueSize(mode: GameMode, roomType: RoomType): number {
    const key = this.getQueueKey(mode, roomType)
    return this.queues.get(key)?.length ?? 0
  }
}
