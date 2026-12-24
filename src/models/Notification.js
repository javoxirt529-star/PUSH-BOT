import { db } from "../database/index.js";

export class NotificationModel {
  static create(userId, title, message, type = "info") {
    const stmt = db.prepare(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(userId, title, message, type);
    return db.prepare("SELECT * FROM notifications WHERE id = ?").get(info.lastInsertRowid);
  }

  static getUnread(userId, limit = 20) {
    const stmt = db.prepare(`
      SELECT * FROM notifications
      WHERE user_id = ? AND is_read = 0
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(userId, limit);
  }

  static markAllRead(userId) {
    const stmt = db.prepare(`
      UPDATE notifications SET is_read = 1 WHERE user_id = ?
    `);
    return stmt.run(userId);
  }

  static getCount(userId, unreadOnly = false) {
    const where = unreadOnly ? "user_id = ? AND is_read = 0" : "user_id = ?";
    const stmt = db.prepare(`SELECT COUNT(*) as count FROM notifications WHERE ${where}`);
    return stmt.get(userId).count;
  }
}
