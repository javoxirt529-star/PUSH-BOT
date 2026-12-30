import { InlineKeyboard } from "grammy";
import { db } from "../database/index.js";
import { UserModel } from "../models/User.js";

// Faqat birinchi marta kirgan odam hisoblanadi
export async function saveReferral(ctx) {
  const inviter = Number(/^ref_(\d+)$/.exec(ctx.match || "")?.[1]);
  if (!ctx.isNewUser || !inviter || inviter === ctx.from.id || !UserModel.findByTelegramId(inviter)) return;
  const r = db.prepare("INSERT OR IGNORE INTO referrals (invited_id, inviter_id) VALUES (?, ?)").run(ctx.from.id, inviter);
  if (r.changes) {
    try { await ctx.api.sendMessage(inviter, ctx.t("friendJoined", { name: ctx.from.first_name })); } catch { /* bloklagan */ }
  }
}

export function registerReferralHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnInvite"), async (ctx) => {
    const link = `https://t.me/${ctx.me.username}?start=ref_${ctx.from.id}`;
    const count = db.prepare("SELECT COUNT(*) AS c FROM referrals WHERE inviter_id = ?").get(ctx.from.id).c;
    const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(ctx.t("shareText"))}`;
    await ctx.reply(ctx.t("inviteText", { link, count }), {
      reply_markup: new InlineKeyboard().url(ctx.t("shareButton"), share),
    });
  });
}
