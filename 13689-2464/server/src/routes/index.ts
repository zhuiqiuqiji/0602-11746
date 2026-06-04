import { Router, Request, Response } from 'express'
import { db } from '../database.js'
import { authMiddleware } from '../auth/index.js'
import { calculateExperienceToNext } from '../../../shared/types.js'

const router = Router()

router.get('/leaderboard/:mode', (req: Request, res: Response) => {
  const { mode } = req.params

  const rows = db.prepare(`
    SELECT l.*, u.username, u.level
    FROM leaderboards l
    JOIN users u ON l.user_id = u.id
    WHERE l.mode = ?
    ORDER BY l.highest_score DESC
    LIMIT 100
  `).all(mode)

  res.json({ leaderboard: rows })
})

router.get('/user/profile', authMiddleware, (req: Request, res: Response) => {
  const { userId } = (req as any).user

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }

  const stats = db.prepare(`
    SELECT
      COUNT(*) as games_played,
      COALESCE(SUM(total_score), 0) as total_score,
      COALESCE(SUM(arrows), 0) as total_arrows,
      COALESCE(SUM(hits), 0) as total_hits,
      COALESCE(SUM(perfect_shots), 0) as total_perfect_shots,
      COALESCE(MAX(total_score), 0) as highest_score
    FROM game_records
    WHERE user_id = ?
  `).get(userId) as any

  const leaderboardEntries = db.prepare(
    'SELECT mode, highest_score, average_score, games_played, win_rate FROM leaderboards WHERE user_id = ?'
  ).all(userId)

  const achievements = db.prepare(`
    SELECT a.*, ua.unlocked_at
    FROM user_achievements ua
    JOIN achievements a ON ua.achievement_id = a.id
    WHERE ua.user_id = ?
  `).all(userId)

  const averageScore = stats.games_played > 0
    ? Math.round(stats.total_score / stats.games_played)
    : 0

  const { password_hash, ...userData } = user

  res.json({
    user: userData,
    stats: {
      ...stats,
      average_score: averageScore,
      experience_to_next: calculateExperienceToNext(user.level),
    },
    leaderboards: leaderboardEntries,
    achievements,
  })
})

router.put('/user/attributes', authMiddleware, (req: Request, res: Response) => {
  const { userId } = (req as any).user
  const { strength, stability, focus } = req.body

  if (
    typeof strength !== 'number' ||
    typeof stability !== 'number' ||
    typeof focus !== 'number'
  ) {
    res.status(400).json({ error: 'All attributes must be numbers' })
    return
  }

  if (strength < 0 || stability < 0 || focus < 0) {
    res.status(400).json({ error: 'Attributes cannot be negative' })
    return
  }

  const user = db.prepare('SELECT strength, stability, focus FROM users WHERE id = ?').get(userId) as any
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }

  const currentTotal = user.strength + user.stability + user.focus
  const newTotal = strength + stability + focus

  if (newTotal < currentTotal) {
    res.status(400).json({ error: 'Cannot decrease total attribute points' })
    return
  }

  db.prepare('UPDATE users SET strength = ?, stability = ?, focus = ? WHERE id = ?')
    .run(strength, stability, focus, userId)

  res.json({ strength, stability, focus })
})

router.post('/user/skill/:skillId', authMiddleware, (req: Request, res: Response) => {
  const { userId } = (req as any).user
  const { skillId } = req.params

  res.json({ message: `Skill ${skillId} unlocked`, skillId })
})

router.get('/user/records', authMiddleware, (req: Request, res: Response) => {
  const { userId } = (req as any).user

  const records = db.prepare(`
    SELECT * FROM game_records
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 50
  `).all(userId)

  res.json({ records })
})

router.post('/game/record', authMiddleware, (req: Request, res: Response) => {
  const { userId } = (req as any).user
  const { mode, scene, bow_type, total_score, arrows, hits, perfect_shots, weather } = req.body

  if (!mode || !scene || !bow_type || total_score === undefined) {
    res.status(400).json({ error: 'Missing required game record fields' })
    return
  }

  const recordResult = db.prepare(`
    INSERT INTO game_records (user_id, mode, scene, bow_type, total_score, arrows, hits, perfect_shots, weather)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, mode, scene, bow_type, total_score, arrows || 0, hits || 0, perfect_shots || 0, weather || 'sunny')

  const existing = db.prepare(
    'SELECT * FROM leaderboards WHERE user_id = ? AND mode = ?'
  ).get(userId, mode) as any

  if (existing) {
    const newGamesPlayed = existing.games_played + 1
    const newAverage = (existing.average_score * existing.games_played + total_score) / newGamesPlayed
    const newHighest = Math.max(existing.highest_score, total_score)

    db.prepare(`
      UPDATE leaderboards
      SET highest_score = ?, average_score = ?, games_played = ?, updated_at = datetime('now')
      WHERE user_id = ? AND mode = ?
    `).run(newHighest, newAverage, newGamesPlayed, userId, mode)
  } else {
    db.prepare(`
      INSERT INTO leaderboards (user_id, mode, highest_score, average_score, games_played)
      VALUES (?, ?, ?, ?, 1)
    `).run(userId, mode, total_score, total_score)
  }

  const experienceGain = Math.floor(total_score * 0.5)
  const currencyGain = Math.floor(total_score * 0.1)
  db.prepare('UPDATE users SET experience = experience + ?, currency = currency + ? WHERE id = ?')
    .run(experienceGain, currencyGain, userId)

  res.json({
    recordId: recordResult.lastInsertRowid,
    experienceGain,
    currencyGain,
  })
})

export { router }
