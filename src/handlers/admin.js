import { isOwner } from "../utils/owner.js";
import { sendToMany } from "../utils/send.js";
import { adminPanelKeyboard, adminBroadcastTargetKeyboard, adminBroadcastConfirmKeyboard, adminUserActionsKeyboard, mainKeyboard } from "../utils/keyboards.js";
import { AnalyticsModel } from "../models/Analytics.js";
import { UserModel } from "../models/User.js";
import { ActivityModel, AdminLogModel, BroadcastModel } from "../models/Activity.js";
import { RatingModel } from "../models/Rating.js";

export function registerAdminHandlers(bot) {
  const adminOnly = async (ctx, next) => {
    if (!isOwner(ctx)) {
      await ctx.reply(ctx.t("adminDenied"));
      return;
    }
    return next();
  };

  bot.filter((ctx) => ctx.message?.text === ctx.t("btnAdmin"), adminOnly, async (ctx) => {
    const total = AnalyticsModel.getTotalUsers();
    const active = AnalyticsModel.getActiveUsers(7);
    const today = AnalyticsModel.getNewUsersToday();
    const week = AnalyticsModel.getNewUsersWeek();
    const banned = AnalyticsModel.getBannedCount();
    const linked = AnalyticsModel.getLinkedCount();
    const games = AnalyticsModel.getTotalGames();
    const pushups = AnalyticsModel.getTotalPushups();

    const text = ctx.t("adminTitle", { total, active, today, week, banned, linked, games, pushups });
    await ctx.reply(text, { reply_markup: adminPanelKeyboard(ctx) });
  });

  bot.callbackQuery("admin_stats", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    const total = AnalyticsModel.getTotalUsers();
    const active = AnalyticsModel.getActiveUsers(7);
    const today = AnalyticsModel.getNewUsersToday();
    const week = AnalyticsModel.getNewUsersWeek();
    const banned = AnalyticsModel.getBannedCount();
    const linked = AnalyticsModel.getLinkedCount();
    const games = AnalyticsModel.getTotalGames();
    const pushups = AnalyticsModel.getTotalPushups();
    const text = ctx.t("adminTitle", { total, active, today, week, banned, linked, games, pushups });
    try {
      await ctx.editMessageText(text, { reply_markup: adminPanelKeyboard(ctx) });
    } catch (e) { /* ignore */ }
  });

  bot.callbackQuery("admin_users", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    const users = UserModel.getAll({ limit: 20 });
    let list = "";
    for (const u of users) {
      list += `👤 ${u.first_name || u.username || u.telegram_id} — ${u.role}\n`;
    }
    if (!list) list = "—";
    await ctx.reply(list, { reply_markup: adminPanelKeyboard(ctx) });
  });

  bot.callbackQuery("admin_broadcast", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    ctx.session.awaiting = "broadcast";
    await ctx.reply(ctx.t("adminBroadcastPrompt"), { reply_markup: adminBroadcastTargetKeyboard(ctx) });
  });

  bot.callbackQuery(/^broadcast_(all|active|new)$/, adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    const target = ctx.match[1];
    ctx.session.broadcastTarget = target;
    ctx.session.awaiting = "broadcast_text";
    await ctx.reply(ctx.t("adminBroadcastPrompt"));
  });

  bot.on("message:text", async (ctx, next) => {
    if (ctx.session?.awaiting === "broadcast_text") {
      if (!isOwner(ctx)) {
        ctx.session.awaiting = null;
        return next();
      }
      const text = ctx.message.text;
      ctx.session.broadcastText = text;
      ctx.session.awaiting = "broadcast_confirm";
      await ctx.reply(ctx.t("adminBroadcastConfirm", { count: BroadcastModel.getRecipients(ctx.session.broadcastTarget || "all").length, text }), { reply_markup: adminBroadcastConfirmKeyboard(ctx) });
      return;
    }
    return next();
  });

  bot.callbackQuery("broadcast_confirm", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    const target = ctx.session.broadcastTarget || "all";
    const text = ctx.session.broadcastText;
    ctx.session.awaiting = null;
    ctx.session.broadcastText = null;
    ctx.session.broadcastTarget = null;

    if (!text) return;
    const ids = BroadcastModel.getRecipients(target).map((u) => u.telegram_id);
    await ctx.reply(ctx.t("adminBroadcastStarted"));
    // await qilinmaydi: bot yuborish vaqtida ham ishlayveradi
    sendToMany(ids, (id) => ctx.api.sendMessage(id, text))
      .then((r) => ctx.reply(ctx.t("adminBroadcastDone", r)))
      .catch((e) => console.error("Yuborishda xato:", e));
  });

  bot.callbackQuery("broadcast_cancel", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    ctx.session.awaiting = null;
    ctx.session.broadcastText = null;
    ctx.session.broadcastTarget = null;
    await ctx.reply(ctx.t("adminBroadcastCancelled"));
  });

  bot.callbackQuery("admin_reviews", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    const pending = RatingModel.getPending();
    let list = "";
    for (const r of pending) list += `⭐ ${r.rating} — ${r.review || ""}\n`;
    const text = ctx.t("adminReviewsTitle", { pending: pending.length, list: list || ctx.t("reviewsEmpty") });
    await ctx.reply(text, { reply_markup: adminPanelKeyboard(ctx) });
  });

  bot.callbackQuery("admin_logs", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    const logs = AdminLogModel.getRecent(20);
    let list = "";
    for (const l of logs) list += `• ${l.action}: ${l.details || ""}\n`;
    const text = ctx.t("adminLogsTitle", { list: list || "—" });
    await ctx.reply(text, { reply_markup: adminPanelKeyboard(ctx) });
  });

  bot.callbackQuery("admin_settings", adminOnly, async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply(ctx.t("adminSettingsTitle"), { reply_markup: adminPanelKeyboard(ctx) });
  });

  bot.callbackQuery("back_main", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply(ctx.t("mainMenu"), { reply_markup: mainKeyboard(ctx) });
  });
}
