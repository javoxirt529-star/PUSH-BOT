import Database from "better-sqlite3";
import { config } from "../config/index.js";
import fs from "fs";
import path from "path";

const dbPath = config.database.path;
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      telegram_id INTEGER UNIQUE NOT NULL,
      username TEXT,
      first_name TEXT,
      last_name TEXT,
      language_code TEXT DEFAULT 'uz',
      notifications_enabled INTEGER DEFAULT 1,
      is_bot INTEGER DEFAULT 0,
      is_premium INTEGER DEFAULT 0,
      linked_account_id INTEGER,
      linked_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      last_active TEXT DEFAULT (datetime('now')),
      is_banned INTEGER DEFAULT 0,
      ban_reason TEXT,
      role TEXT DEFAULT 'user'
    )
  `);

  // User stats/game data
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_stats (
      id INTEGER PRIMARY KEY,
      user_id INTEGER UNIQUE NOT NULL,
      total_pushups INTEGER DEFAULT 0,
      best_score INTEGER DEFAULT 0,
      games_played INTEGER DEFAULT 0,
      total_time_played INTEGER DEFAULT 0,
      current_streak INTEGER DEFAULT 0,
      best_streak INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      experience INTEGER DEFAULT 0,
      achievements TEXT DEFAULT '[]',
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Ratings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS ratings (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      review TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      is_approved INTEGER DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Activity log
  db.exec(`
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      metadata TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Notifications
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY,
      user_id INTEGER,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info',
      is_read INTEGER DEFAULT 0,
      sent_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Broadcast messages
  db.exec(`
    CREATE TABLE IF NOT EXISTS broadcasts (
      id INTEGER PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      target TEXT DEFAULT 'all', -- all, active, new
      status TEXT DEFAULT 'pending', -- pending, sending, completed, failed
      total_recipients INTEGER DEFAULT 0,
      sent_count INTEGER DEFAULT 0,
      failed_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      FOREIGN KEY (admin_id) REFERENCES users(id)
    )
  `);

  // Admin actions log
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_log (
      id INTEGER PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      target_user_id INTEGER,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (admin_id) REFERENCES users(id),
      FOREIGN KEY (target_user_id) REFERENCES users(id)
    )
  `);

  // Bot settings
  db.exec(`
    CREATE TABLE IF NOT EXISTS bot_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      description TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.exec(`CREATE TABLE IF NOT EXISTS referrals (
    invited_id INTEGER PRIMARY KEY, inviter_id INTEGER NOT NULL, created_at TEXT DEFAULT (datetime('now')))`);
  db.exec(`CREATE TABLE IF NOT EXISTS support_map (
    admin_chat INTEGER NOT NULL, message_id INTEGER NOT NULL, user_tg INTEGER NOT NULL,
    PRIMARY KEY (admin_chat, message_id))`);
  db.exec(`CREATE TABLE IF NOT EXISTS launch_sent (telegram_id INTEGER PRIMARY KEY)`);

  // Eski foydalanuvchilarni SEED_USER_IDS orqali qayta tiklash (takror ishlasa ham zarari yo'q)
  const seed = db.prepare("INSERT OR IGNORE INTO users (telegram_id) VALUES (?)");
  for (const id of config.seedUserIds) seed.run(Number(id));

  // Create indexes
  db.exec(`CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_users_linked_account ON users(linked_account_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_ratings_user ON ratings(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_log(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_broadcasts_status ON broadcasts(status)`);

  // Insert default settings
  const defaultSettings = [
    { key: "maintenance_mode", value: "false", description: "Bot maintenance mode" },
    { key: "rating_enabled", value: "true", description: "Enable rating system" },
    { key: "max_rating_per_user", value: "1", description: "Max ratings per user" },
    { key: "welcome_message", value: "🔥 PUSHUP LEGENDS\n\nXush kelibsiz, afsona!\n\n💪 O'z kuchingni sinab ko'r!\n🏆 Reytingda yuqoriga ko'taril!", description: "Welcome message" },
  ];

  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO bot_settings (key, value, description) VALUES (?, ?, ?)
  `);

  for (const setting of defaultSettings) {
    insertSetting.run(setting.key, setting.value, setting.description);
  }

  console.log("✅ Database initialized successfully");
  return db;
}

export function getDb() {
  return db;
}

export function closeDb() {
  db.close();
}