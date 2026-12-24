import { mainKeyboard } from "../utils/keyboards.js";
import { ActivityModel } from "../models/Activity.js";

export function registerHistoryHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnHistory"), async (ctx) => {
    const page = ctx.session.historyPage || 0;
    const limit = 10;
    const offset = page * limit;

    const [history, totalCount] = await Promise.all([
      ActivityModel.getUserHistory(ctx.dbUser.id, limit, offset),
      ActivityModel.getUserHistoryCount(ctx.dbUser.id)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    if (history.length === 0) {
      await ctx.reply(ctx.t("historyEmpty"), { reply_markup: mainKeyboard(ctx) });
      return;
    }

    let text = ctx.t("historyTitle", { list: "" }) + "\n\n";
    for (const item of history) {
      const date = new Date(item.created_at).toLocaleString(ctx.lang === "ru" ? "ru-RU" : ctx.lang === "en" ? "en-US" : "uz-UZ");
      text += `📌 *${item.action}*\n${item.details || "—"}\n_${date}_\n\n`;
    }
    text += ctx.t("historyPage", { page: page + 1, total: totalPages });

    const kb = new (await import("grammy")).InlineKeyboard();
    if (page > 0) kb.text("⬅️ Oldingi", `history_page_${page - 1}`);
    if (page < totalPages - 1) kb.text("Keyingi ➡️", `history_page_${page + 1}`);
    kb.row().text(ctx.t("back"), "menu_main");

    await ctx.reply(text, { reply_markup: kb, parse_mode: "MarkdownV2" });
  });

  bot.callbackQuery(/^history_page_(\d+)$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const page = parseInt(ctx.match[1], 10);
    ctx.session.historyPage = page;

    const limit = 10;
    const offset = page * limit;

    const [history, totalCount] = await Promise.all([
      ActivityModel.getUserHistory(ctx.dbUser.id, limit, offset),
      ActivityModel.getUserHistoryCount(ctx.dbUser.id)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    let text = ctx.t("historyTitle", { list: "" }) + "\n\n";
    for (const item of history) {
      const date = new Date(item.created_at).toLocaleString(ctx.lang === "ru" ? "ru-RU" : ctx.lang === "en" ? "en-US" : "uz-UZ");
      text += `📌 *${item.action}*\n${item.details || "—"}\n_${date}_\n\n`;
    }
    text += ctx.t("historyPage", { page: page + 1, total: totalPages });

    const kb = new (await import("grammy")).InlineKeyboard();
    if (page > 0) kb.text("⬅️ Oldingi", `history_page_${page - 1}`);
    if (page < totalPages - 1) kb.text("Keyingi ➡️", `history_page_${page + 1}`);
    kb.row().text(ctx.t("back"), "menu_main");

    try {
      await ctx.editMessageText(text, { reply_markup: kb, parse_mode: "MarkdownV2" });
    } catch (e) {
      await ctx.reply(text, { reply_markup: kb, parse_mode: "MarkdownV2" });
    }
  });
}