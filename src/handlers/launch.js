import { InlineKeyboard } from "grammy";
import { db } from "../database/index.js";
import { downloadKeyboard, mainKeyboard } from "../utils/keyboards.js";
import { sendToMany } from "../utils/send.js";
import { isOwner } from "../utils/owner.js";
import { t } from "../locales/index.js";

async function linksWork(ctx) {
  const urls = downloadKeyboard(ctx).inline_keyboard.flat().map((b) => b.url);
  try {
    const res = await Promise.all(urls.map((u) => fetch(u, { method: "HEAD", signal: AbortSignal.timeout(15000) })));
    return res.every((r) => r.ok);
  } catch {
    return false;
  }
}

const launchKeyboard = (ctx, lang) =>
  downloadKeyboard(ctx).row().text(t(lang, "refreshButton"), "refresh_menu");

const pending = () => db.prepare(
  "SELECT telegram_id, language_code FROM users WHERE is_banned = 0 AND telegram_id NOT IN (SELECT telegram_id FROM launch_sent)"
).all();

export function registerLaunchHandlers(bot, checkLinks = linksWork) {
  let running = false;

  bot.callbackQuery("refresh_menu", async (ctx) => {
    await ctx.answerCallbackQuery();
    ctx.session.awaiting = null;
    await ctx.reply(ctx.t("refreshed"), { reply_markup: mainKeyboard(ctx) });
  });

  bot.callbackQuery(["launch_preview", "launch_confirm"], async (ctx) => {
    await ctx.answerCallbackQuery();
    if (!isOwner(ctx)) return;
    if (!(await checkLinks(ctx))) {
      await ctx.reply("❌ Yuklab olish havolalari hali ishlamayapti. Avval Release chiqaring, keyin qayta bosing.");
      return;
    }
    const users = pending();
    if (!users.length) { await ctx.reply("✅ Bu xabar hammaga yuborib bo'lingan."); return; }

    if (ctx.callbackQuery.data === "launch_preview") {
      await ctx.reply(ctx.t("launchText"), { reply_markup: launchKeyboard(ctx, ctx.lang) });
      await ctx.reply(`⬆️ Xabar shunday ko'rinadi. ${users.length} kishiga yuboraymi?\n\n⚠️ Avval saytdagi admin panelda 50% chegirmani yoqing.`, {
        reply_markup: new InlineKeyboard().text("✅ Ha, yuborish", "launch_confirm").text("❌ Yo'q", "back_main"),
      });
      return;
    }

    if (running) return;
    running = true;
    const langs = new Map(users.map((u) => [u.telegram_id, u.language_code]));
    const mark = db.prepare("INSERT OR IGNORE INTO launch_sent VALUES (?)");
    await ctx.reply("⏳ Yuborish boshlandi...");
    // await qilinmaydi: yuborish vaqtida bot boshqalarga javob beraveradi
    sendToMany(
      [...langs.keys()],
      (id) => ctx.api.sendMessage(id, t(langs.get(id), "launchText"), { reply_markup: launchKeyboard(ctx, langs.get(id)) }),
      (id) => mark.run(id),
    )
      .then((r) => ctx.reply(`✅ Tugadi. Yetkazildi: ${r.sent}, yetmadi: ${r.failed}`))
      .catch((e) => console.error("Yuborishda xato:", e))
      .finally(() => { running = false; });
  });
}
