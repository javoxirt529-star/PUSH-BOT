import { mainKeyboard } from "../utils/keyboards.js";
import { saveReferral } from "./referral.js";

export function registerStartHandlers(bot) {
  bot.command("start", async (ctx) => {
    const name = ctx.dbUser.first_name || "o'yinchi";
    await ctx.reply(ctx.t(ctx.isNewUser ? "welcome" : "welcomeBack", { name }), { reply_markup: mainKeyboard(ctx) });
    await saveReferral(ctx);
  });

  bot.filter((ctx) => ctx.message?.text === ctx.t("back"), async (ctx) => {
    await ctx.reply(ctx.t("mainMenu"), { reply_markup: mainKeyboard(ctx) });
  });
}
