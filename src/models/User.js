import { db } from "../database/index.js";

export class UserModel {
  static create(userData) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO users
      (telegram_id, username, first_name, last_name, language_code, is_bot, is_premium, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `);
    const result = stmt.run(
      userData.telegram_id,
      userData.username || null,
      userData.first_name || null,
      userData.last_name || null,
      userData.language_code || "uz",
      userData.is_bot ? 1 : 0,
      userData.is_premium ? 1 : 0
    );
    return this.findByTelegramId(userData.telegram_id);
  }

  static findByTelegramId(telegramId) {
    return db.prepare("SELECT * FROM users WHERE telegram_id = ?").get(telegramId);
  }

  static findById(id) {
    return db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  }

  static update(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      if (key !== "id" && key !== "telegram_id" && key !== "created_at") {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    db.prepare(`UPDATE users SET ${fields.join(", ")}, updated_at = datetime('now') WHERE id = ?`).run(...values);
    return this.findById(id);
  }

  static linkAccount(userId, linkedAccountId) {
    db.prepare("UPDATE users SET linked_account_id = ?, linked_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
      .run(linkedAccountId, userId);
    return this.findById(userId);
  }

  static unlinkAccount(userId) {
    db.prepare("UPDATE users SET linked_account_id = NULL, linked_at = NULL, updated_at = datetime('now') WHERE id = ?")
      .run(userId);
    return this.findById(userId);
  }

  static updateLastActive(telegramId) {
    db.prepare("UPDATE users SET last_active = datetime('now') WHERE telegram_id = ?").run(telegramId);
  }

  static ban(userId, reason = "") {
    db.prepare("UPDATE users SET is_banned = 1, ban_reason = ?, updated_at = datetime('now') WHERE id = ?")
      .run(reason, userId);
    return this.findById(userId);
  }

  static unban(userId) {
    db.prepare("UPDATE users SET is_banned = 0, ban_reason = NULL, updated_at = datetime('now') WHERE id = ?")
      .run(userId);
    return this.findById(userId);
  }

  static getAll(options = {}) {
    let query = "SELECT * FROM users WHERE 1=1";
    const params = [];
    if (options.banned !== undefined) {
      query += " AND is_banned = ?";
      params.push(options.banned ? 1 : 0);
    }
    if (options.role) {
      query += " AND role = ?";
      params.push(options.role);
    }
    query += " ORDER BY created_at DESC";
    if (options.limit) {
      query += " LIMIT ?";
      params.push(options.limit);
    }
    if (options.offset) {
      query += " OFFSET ?";
      params.push(options.offset);
    }
    return db.prepare(query).all(...params);
  }

  static count(options = {}) {
    let query = "SELECT COUNT(*) as count FROM users WHERE 1=1";
    const params = [];
    if (options.banned !== undefined) {
      query += " AND is_banned = ?";
      params.push(options.banned ? 1 : 0);
    }
    return db.prepare(query).get(...params).count;
  }

  static getAdmins() {
    return db.prepare("SELECT * FROM users WHERE role IN ('admin', 'superadmin')").all();
  }

  static isAdmin(telegramId) {
    const user = this.findByTelegramId(telegramId);
    return user && ["admin", "superadmin"].includes(user.role);
  }

  static isSuperAdmin(telegramId) {
    const user = this.findByTelegramId(telegramId);
    return user && user.role === "superadmin";
  }

  static updateLanguage(userId, language) {
    db.prepare("UPDATE users SET language_code = ?, updated_at = datetime('now') WHERE id = ?").run(language, userId);
    return this.findById(userId);
  }

  static updateNotifications(userId, enabled) {
    db.prepare("UPDATE users SET notifications_enabled = ?, updated_at = datetime('now') WHERE id = ?").run(enabled ? 1 : 0, userId);
    return this.findById(userId);
  }

  static getAllUserIds() {
    return db.prepare("SELECT telegram_id FROM users WHERE is_banned = 0").all();
  }
}