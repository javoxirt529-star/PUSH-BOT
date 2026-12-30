import { InlineKeyboard } from "grammy";
import { config } from "../config/index.js";
import { db } from "../database/index.js";
import { ActivityModel } from "../models/Activity.js";
import { mainKeyboard } from "../utils/keyboards.js";
import { isOwner } from "../utils/owner.js";

export function registerSupportHandlers(bot) {
  const remember = db.prepare("INSERT OR REPLACE INTO support_map VALUES (?, ?, ?)");
  const find = db.prepare("SELECT user_tg FROM support_map WHERE admin_chat = ? AND message_id = ?");

  const help = (ctx) => ctx.reply(ctx.t("helpText"), {
    reply_markup: new InlineKeyboard().text(ctx.t("writeAdmin"), "support_write"),
  });

  const ask = async (ctx) => {
    ctx.session.awaiting = "support";
    await ctx.reply(ctx.t("supportPrompt"), { reply_markup: mainKeyboard(ctx) });
  };

  // Admin xabarga "Reply" qilsa, javob foydalanuvchiga boradi
  bot.on("message", async (ctx, next) => {
    const replied = ctx.message.reply_to_message;
    const row = replied && isOwner(ctx) ? find.get(ctx.chat.id, replied.message_id) : null;
    if (!row) return next();
    try {
      await ctx.api.sendMessage(row.user_tg, ctx.t("supportReply"));
      await ctx.copyMessage(row.user_tg);
      await ctx.reply("✅ Javob yuborildi.");
    } catch (e) {
      console.error("Javob yuborilmadi:", e.message);
      await ctx.reply("❌ Yuborilmadi (foydalanuvchi botni bloklagan bo'lishi mumkin).");
    }
  });

  bot.command("help", help);
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnHelp"), help);
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnFeedback"), ask);
  bot.callbackQuery("support_write", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ask(ctx);
  });

  bot.on("message", async (ctx, next) => {
    if (ctx.session.awaiting !== "support") return next();
    ctx.session.awaiting = null;
    ActivityModel.log(ctx.dbUser.id, "feedback_sent", ctx.message.text || "media");

    const u = ctx.from;
    const header = `📩 Murojaat\n👤 ${u.first_name}${u.username ? " @" + u.username : ""}\n🆔 ${u.id}\n\nJavob berish uchun shu xabarga Reply qiling.`;
    let delivered = 0;
    for (const adminId of config.admin.ids) {
      try {
        const h = await ctx.api.sendMessage(Number(adminId), header);
        remember.run(Number(adminId), h.message_id, u.id);
        const c = await ctx.copyMessage(Number(adminId));
        remember.run(Number(adminId), c.message_id, u.id);
        delivered++;
      } catch (e) {
        console.error("Adminga yetmadi:", e.message);
      }
    }
    await ctx.reply(ctx.t(delivered ? "supportSent" : "supportFail"), { reply_markup: mainKeyboard(ctx) });
  });
}
