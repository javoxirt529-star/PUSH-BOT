import { InlineKeyboard } from "grammy";
import { config } from "../config/index.js";
import { downloadKeyboard } from "../utils/keyboards.js";
import { ActivityModel } from "../models/Activity.js";

export function registerPlayHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnPlay"), async (ctx) => {
    const keyboard = new InlineKeyboard()
      .webApp(ctx.t("playButton"), config.game.url);
      console.log("GAME URL:", config.game.url);

    ActivityModel.log(ctx.dbUser.id, "opened_game", "Clicked play game button");

    await ctx.reply(ctx.t("playTitle"), { reply_markup: keyboard });
  });

  bot.filter((ctx) => ctx.message?.text === ctx.t("btnDownload"), async (ctx) => {
    ActivityModel.log(ctx.dbUser.id, "opened_download", "Viewed download center");
    await ctx.reply(ctx.t("downloadTitle"), { reply_markup: downloadKeyboard(ctx) });
  });

  bot.callbackQuery("download_android", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply(ctx.t("androidSoon"));
  });

  bot.callbackQuery("download_windows", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply(ctx.t("windowsSoon"));
  });
}