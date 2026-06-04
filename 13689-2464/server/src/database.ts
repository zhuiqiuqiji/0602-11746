import Database from 'better-sqlite3'

export const db = new Database('./archery.db')

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    strength INTEGER DEFAULT 1,
    stability INTEGER DEFAULT 1,
    focus INTEGER DEFAULT 1,
    currency INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    last_login TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS game_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    mode TEXT NOT NULL,
    scene TEXT NOT NULL,
    bow_type TEXT NOT NULL,
    total_score INTEGER DEFAULT 0,
    arrows INTEGER DEFAULT 0,
    hits INTEGER DEFAULT 0,
    perfect_shots INTEGER DEFAULT 0,
    weather TEXT DEFAULT 'sunny',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS leaderboards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    mode TEXT NOT NULL,
    highest_score INTEGER DEFAULT 0,
    average_score REAL DEFAULT 0,
    games_played INTEGER DEFAULT 0,
    win_rate REAL DEFAULT 0,
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, mode)
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    reward_currency INTEGER DEFAULT 0,
    reward_exp INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS user_achievements (
    user_id INTEGER NOT NULL,
    achievement_id INTEGER NOT NULL,
    unlocked_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (achievement_id) REFERENCES achievements(id)
  );
`)

export function initializeDatabase() {
  const count = db.prepare('SELECT COUNT(*) as count FROM achievements').get() as { count: number }
  if (count.count === 0) {
    const insert = db.prepare(
      'INSERT INTO achievements (name, description, icon, reward_currency, reward_exp) VALUES (?, ?, ?, ?, ?)'
    )
    const achievements = [
      ['First Shot', 'Complete your first game', '🎯', 100, 50],
      ['Sharpshooter', 'Score 10 perfect shots in one game', '🏆', 500, 200],
      ['Centurion', 'Reach level 100', '👑', 1000, 500],
      ['Wind Master', 'Win a game in strong wind conditions', '🌬️', 300, 150],
      ['Streak King', 'Hit 5 perfect shots in a row', '🔥', 400, 200],
      ['Champion', 'Win 10 multiplayer games', '🥇', 800, 400],
      ['Deadeye', 'Achieve 90%+ accuracy in a game', '👁️', 350, 175],
      ['Veteran', 'Play 100 games', '🎖️', 600, 300],
    ]
    const transaction = db.transaction(() => {
      for (const a of achievements) {
        insert.run(...a)
      }
    })
    transaction()
  }
}
