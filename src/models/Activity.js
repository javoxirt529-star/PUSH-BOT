import { db } from "../database/index.js";

export class ActivityModel {
  static log(userId, action, details = null, metadata = null) {
    db.prepare(`
      INSERT INTO activity_log (user_id, action, details, metadata)
      VALUES (?, ?, ?, ?)
    `).run(userId, action, details, metadata ? JSON.stringify(metadata) : null);
  }

  static getUserHistory(userId, limit = 10, offset = 0) {
    return db.prepare(`
      SELECT * FROM activity_log WHERE user_id = ?
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).all(userId, limit, offset);
  }

  static getUserHistoryCount(userId) {
    return db.prepare("SELECT COUNT(*) AS count FROM activity_log WHERE user_id = ?").get(userId).count;
  }
}

export class NotificationModel {
  static create(userId, title, message, type = "info") {
    const stmt = db.prepare(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(userId, title, message, type);
    return db.prepare("SELECT * FROM notifications WHERE id = ?").get(result.lastInsertRowid);
  }

  static getUserNotifications(userId, limit = 10, offset = 0, unreadOnly = false) {
    let query = "SELECT * FROM notifications WHERE user_id = ?";
    const params = [userId];
    if (unreadOnly) {
      query += " AND is_read = 0";
    }
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);
    return db.prepare(query).all(...params);
  }

  static getUnreadCount(userId) {
    return db.prepare("SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0").get(userId).count;
  }

  static markAsRead(notificationId) {
    db.prepare("UPDATE notifications SET is_read = 1, sent_at = datetime('now') WHERE id = ?").run(notificationId);
  }

  static markAllAsRead(userId) {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0").run(userId);
  }
}

export class BroadcastModel {
  static create(adminId, message, target = "all") {
    const stmt = db.prepare(`
      INSERT INTO broadcasts (admin_id, message, target)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(adminId, message, target);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    return db.prepare("SELECT * FROM broadcasts WHERE id = ?").get(id);
  }

  static getRecipients(target) {
    let query = "SELECT telegram_id, id FROM users WHERE is_banned = 0";
    if (target === "active") {
      query += " AND last_active >= datetime('now', '-7 days')";
    } else if (target === "new") {
      query += " AND created_at >= datetime('now', '-7 days')";
    }
    return db.prepare(query).all();
  }

  static updateProgress(id, sent, failed) {
    db.prepare(`
      UPDATE broadcasts
      SET sent_count = sent_count + ?, failed_count = failed_count + ?
      WHERE id = ?
    `).run(sent, failed, id);
  }

  static setStatus(id, status) {
    db.prepare(`
      UPDATE broadcasts SET status = ?,
        completed_at = CASE WHEN ? = 'completed' THEN datetime('now') ELSE completed_at END
      WHERE id = ?
    `).run(status, status, id);
  }

  static setTotalRecipients(id, total) {
    db.prepare("UPDATE broadcasts SET total_recipients = ? WHERE id = ?").run(total, id);
  }
}

export class AdminLogModel {
  static log(adminId, action, targetUserId = null, details = null) {
    db.prepare(`
      INSERT INTO admin_log (admin_id, action, target_user_id, details)
      VALUES (?, ?, ?, ?)
    `).run(adminId, action, targetUserId, details);
  }

  static getRecent(limit = 20) {
    return db.prepare(`
      SELECT a.*, u.first_name AS admin_name
      FROM admin_log a
      LEFT JOIN users u ON u.id = a.admin_id
      ORDER BY a.created_at DESC LIMIT ?
    `).all(limit);
  }
}

export class SettingsModel {
  static get(key, defaultValue = null) {
    const row = db.prepare("SELECT value FROM bot_settings WHERE key = ?").get(key);
    return row ? row.value : defaultValue;
  }

  static set(key, value, description = null) {
    db.prepare(`
      INSERT INTO bot_settings (key, value, description, updated_at)
      VALUES (?, ?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `).run(key, value, description);
  }
}