  import { mainKeyboard, helpKeyboard } from "../utils/keyboards.js";

  export function registerStartHandlers(bot) {
    bot.command("start", async (ctx) => {
      const isNew = ctx.isNewUser;
      const name = ctx.dbUser.first_name || "o'yinchi";

      if (isNew) {
        await ctx.reply(ctx.t("welcome", { name }), { reply_markup: mainKeyboard(ctx) });
      } else {
        await ctx.reply(ctx.t("welcomeBack", { name }), { reply_markup: mainKeyboard(ctx) });
      }
    });

    bot.command("help", async (ctx) => {
      await ctx.reply(ctx.t("helpTitle"), { reply_markup: helpKeyboard(ctx), parse_mode: "HTML" });
    });

    bot.filter((ctx) => ctx.message?.text === ctx.t("btnHelp"), async (ctx) => {
      await ctx.reply(ctx.t("helpTitle"), { reply_markup: helpKeyboard(ctx), parse_mode: "HTML" });
    });

    bot.filter((ctx) => ctx.message?.text === ctx.t("back"), async (ctx) => {
      await ctx.reply(ctx.t("mainMenu"), { reply_markup: mainKeyboard(ctx) });
    });
  }