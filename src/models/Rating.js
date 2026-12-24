import { db } from "../database/index.js";

export class RatingModel {
  static create(userId, rating, review = null) {
    const existing = this.findByUserId(userId);
    if (existing) {
      // Update existing rating instead of duplicating
      return this.update(existing.id, { rating, review });
    }
    const stmt = db.prepare(`
      INSERT INTO ratings (user_id, rating, review)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(userId, rating, review);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    return db.prepare("SELECT * FROM ratings WHERE id = ?").get(id);
  }

  static findByUserId(userId) {
    return db.prepare("SELECT * FROM ratings WHERE user_id = ? ORDER BY created_at DESC").get(userId);
  }

  static update(id, data) {
    const fields = [];
    const values = [];
    const allowed = ["rating", "review", "is_approved"];
    for (const [key, value] of Object.entries(data)) {
      if (allowed.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    db.prepare(`UPDATE ratings SET ${fields.join(", ")}, updated_at = datetime('now') WHERE id = ?`).run(...values);
    return this.findById(id);
  }

  static delete(id) {
    const rating = this.findById(id);
    if (rating) {
      db.prepare("DELETE FROM ratings WHERE id = ?").run(id);
    }
    return rating;
  }

  static deleteByUser(userId) {
    return db.prepare("DELETE FROM ratings WHERE user_id = ?").run(userId);
  }

  static getAverage() {
    return db.prepare("SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM ratings WHERE is_approved = 1").get();
  }

  static getDistribution() {
    const rows = db.prepare(`
      SELECT rating, COUNT(*) AS count FROM ratings WHERE is_approved = 1
      GROUP BY rating ORDER BY rating DESC
    `).all();
    const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const row of rows) {
      dist[row.rating] = row.count;
    }
    return dist;
  }

  static getRecent(limit = 5, offset = 0) {
    return db.prepare(`
      SELECT r.*, u.username, u.first_name, u.telegram_id
      FROM ratings r
      JOIN users u ON u.id = r.user_id
      WHERE r.is_approved = 1 AND r.review IS NOT NULL
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset);
  }

  static getPending(limit = 20) {
    return db.prepare(`
      SELECT r.*, u.username, u.first_name
      FROM ratings r
      JOIN users u ON u.id = r.user_id
      WHERE r.is_approved = 0
      ORDER BY r.created_at DESC
      LIMIT ?
    `).all(limit);
  }

  static approve(id) {
    db.prepare("UPDATE ratings SET is_approved = 1, updated_at = datetime('now') WHERE id = ?").run(id);
    return this.findById(id);
  }

  static reject(id) {
    db.prepare("UPDATE ratings SET is_approved = 0, updated_at = datetime('now') WHERE id = ?").run(id);
    return this.findById(id);
  }
}