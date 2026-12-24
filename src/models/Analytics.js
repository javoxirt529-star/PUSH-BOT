import { db } from "../database/index.js";

export class AnalyticsModel {
  static getTotalUsers() {
    return db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
  }

  static getActiveUsers(days = 7) {
    return db.prepare(
      "SELECT COUNT(*) AS c FROM users WHERE last_active >= datetime('now', ?)"
    ).get(`-${days} days`).c;
  }

  static getNewUsersToday() {
    return db.prepare(
      "SELECT COUNT(*) AS c FROM users WHERE created_at >= datetime('now', 'start of day')"
    ).get().c;
  }

  static getNewUsersWeek() {
    return db.prepare(
      "SELECT COUNT(*) AS c FROM users WHERE created_at >= datetime('now', '-7 days')"
    ).get().c;
  }

  static getBannedCount() {
    return db.prepare("SELECT COUNT(*) AS c FROM users WHERE is_banned = 1").get().c;
  }

  static getLinkedCount() {
    return db.prepare("SELECT COUNT(*) AS c FROM users WHERE linked_account_id IS NOT NULL").get().c;
  }

  static getTotalGames() {
    return db.prepare("SELECT COALESCE(SUM(games_played), 0) AS c FROM user_stats").get().c;
  }

  static getTotalPushups() {
    return db.prepare("SELECT COALESCE(SUM(total_pushups), 0) AS c FROM user_stats").get().c;
  }

  static getDailyRegistrations(days = 7) {
    return db.prepare(`
      SELECT date(created_at) AS day, COUNT(*) AS count
      FROM users
      WHERE created_at >= datetime('now', ?)
      GROUP BY date(created_at)
      ORDER BY day DESC
    `).all(`-${days} days`);
  }

  static getDailyActivity(days = 7) {
    return db.prepare(`
      SELECT date(last_active) AS day, COUNT(*) AS count
      FROM users
      WHERE last_active >= datetime('now', ?)
      GROUP BY date(last_active)
      ORDER BY day DESC
    `).all(`-${days} days`);
  }

  static getTopCountries() {
    // Telegram gives language_code, not country; approximate by language
    return db.prepare(`
      SELECT language_code, COUNT(*) AS count
      FROM users
      GROUP BY language_code
      ORDER BY count DESC LIMIT 10
    `).all();
  }
}