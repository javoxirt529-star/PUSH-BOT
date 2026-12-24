import { db } from "../database/index.js";

export class StatsModel {
  static ensure(userId) {
    db.prepare("INSERT OR IGNORE INTO user_stats (user_id) VALUES (?)").run(userId);
  }

  static get(userId) {
    this.ensure(userId);
    return db.prepare("SELECT * FROM user_stats WHERE user_id = ?").get(userId);
  }

  static update(userId, data) {
    this.ensure(userId);
    const allowed = [
      "total_pushups", "best_score", "games_played", "total_time_played",
      "current_streak", "best_streak", "level", "experience", "achievements",
    ];
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      if (allowed.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(typeof value === "object" ? JSON.stringify(value) : value);
      }
    }
    if (fields.length === 0) return this.get(userId);
    values.push(userId);
    db.prepare(`UPDATE user_stats SET ${fields.join(", ")}, updated_at = datetime('now') WHERE user_id = ?`)
      .run(...values);
    return this.get(userId);
  }

  static recordGame(userId, pushups, durationSec) {
    this.ensure(userId);
    const current = this.get(userId);
    const leveled = this.addExperience(current.experience + Math.floor(pushups * 10));
    db.prepare(`
      UPDATE user_stats SET
        total_pushups = total_pushups + ?,
        best_score = MAX(best_score, ?),
        games_played = games_played + 1,
        total_time_played = total_time_played + ?,
        experience = ?,
        level = ?,
        updated_at = datetime('now')
      WHERE user_id = ?
    `).run(pushups, pushups, durationSec || 0, leveled.experience, leveled.level, userId);
    return this.get(userId);
  }

  static addExperience(exp) {
    // Level formula: each level requires level * 100 experience
    let level = 1;
    let remaining = exp;
    while (remaining >= level * 100) {
      remaining -= level * 100;
      level++;
    }
    return { level, experience: remaining };
  }

  static getLeaderboard(sortBy = "total_pushups", limit = 10) {
    const allowedSort = ["total_pushups", "best_score", "games_played", "level", "experience", "current_streak"];
    if (!allowedSort.includes(sortBy)) sortBy = "total_pushups";
    return db.prepare(`
      SELECT s.*, u.telegram_id, u.username, u.first_name
      FROM user_stats s
      JOIN users u ON u.id = s.user_id
      WHERE u.is_banned = 0
      ORDER BY s.${sortBy} DESC
      LIMIT ?
    `).all(limit);
  }

  static getUserRank(userId, sortBy = "total_pushups") {
    const allowedSort = ["total_pushups", "best_score", "games_played", "level"];
    if (!allowedSort.includes(sortBy)) sortBy = "total_pushups";
    const row = db.prepare(`
      SELECT COUNT(*) + 1 AS rank FROM user_stats s
      JOIN users u ON u.id = s.user_id
      WHERE s.${sortBy} > (SELECT ${sortBy} FROM user_stats WHERE user_id = ?)
        AND u.is_banned = 0
    `).get(userId);
    return row ? row.rank : null;
  }
}