import { UserModel } from "../models/User.js";
import { ActivityModel } from "../models/Activity.js";
import { detectLanguage, t } from "../locales/index.js";
import { config } from "../config/index.js";

/**
 * User middleware: registers/updates the user, checks ban,
 * attaches dbUser, lang, and translation helper to ctx.
 */
export function userMiddleware() {
  return async (ctx, next) => {
    if (!ctx.from) return next();

    const tg = ctx.from;
    let user = UserModel.findByTelegramId(tg.id);

    const isNewUser = !user;

    if (isNewUser) {
      user = UserModel.create({
        telegram_id: tg.id,
        username: tg.username,
        first_name: tg.first_name,
        last_name: tg.last_name,
        language_code: detectLanguage(tg.language_code),
        is_bot: tg.is_bot,
        is_premium: tg.is_premium,
      });
    } else {
      // Sync profile changes from Telegram
      const updates = {};
      if (tg.username !== user.username) updates.username = tg.username;
      if (tg.first_name !== user.first_name) updates.first_name = tg.first_name;
      if (tg.last_name !== user.last_name) updates.last_name = tg.last_name;
      if (Object.keys(updates).length > 0) {
        user = UserModel.update(user.id, updates);
      }
      UserModel.updateLastActive(tg.id);
      user = UserModel.findByTelegramId(tg.id);
    }

    // Elevated admin IDs from environment always get superadmin
    if (config.admin.ids.includes(String(tg.id)) && user.role !== "superadmin") {
      user = UserModel.update(user.id, { role: "superadmin" });
    }

    ctx.dbUser = user;
    ctx.isNewUser = isNewUser;
    ctx.lang = user.language_code || "uz";
    ctx.t = (key, params = {}) => t(ctx.lang, key, params);

    // Banned check
    if (user.is_banned) {
      if (ctx.callbackQuery) {
        await ctx.answerCallbackQuery({ text: t(ctx.lang, "banned", { reason: user.ban_reason || "—" }), show_alert: true });
      } else {
        await ctx.reply(t(ctx.lang, "banned", { reason: user.ban_reason || "—" }));
      }
      return;
    }

    if (isNewUser) {
      ActivityModel.log(user.id, "user_registered", `New user ${tg.first_name}`);
    }

    return next();
  };
}

/**
 * Admin-only guard. Use after userMiddleware.
 */
export function adminOnly() {
  return async (ctx, next) => {
    const user = ctx.dbUser;
    if (!user || !["admin", "superadmin"].includes(user.role)) {
      if (ctx.callbackQuery) {
        await ctx.answerCallbackQuery({ text: t(ctx.lang, "adminDenied"), show_alert: true });
        return;
      }
      await ctx.reply(t(ctx.lang, "adminDenied"));
      return;
    }
    return next();
  };
}

/**
 * In-memory sliding-window rate limiter.
 */
export function rateLimit({ windowMs = 60000, max = 30, errorText = "⚠️ Juda ko'p so'rov. Bir daqiqadan so'ng urinib ko'ring." } = {}) {
  const hits = new Map(); // userId -> timestamps[]

  setInterval(() => {
    const now = Date.now();
    for (const [id, list] of hits) {
      const fresh = list.filter(ts => now - ts < windowMs);
      if (fresh.length === 0) hits.delete(id);
      else hits.set(id, fresh);
    }
  }, windowMs).unref?.();

  return async (ctx, next) => {
    const key = ctx.from?.id;
    if (!key) return next();
    const now = Date.now();
    const list = (hits.get(key) || []).filter(ts => now - ts < windowMs);
    if (list.length >= max) {
      if (ctx.callbackQuery) {
        await ctx.answerCallbackQuery({ text: errorText, show_alert: false });
        return;
      }
      return; // silently drop messages to avoid gettingflooded
    }
    list.push(now);
    hits.set(key, list);
    return next();
  };
}