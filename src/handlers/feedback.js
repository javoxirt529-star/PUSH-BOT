import { mainKeyboard } from "../utils/keyboards.js";
import { ActivityModel } from "../models/Activity.js";

export function registerFeedbackHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnFeedback"), async (ctx) => {
    ctx.session.awaiting = "feedback";
    await ctx.reply(ctx.t("feedbackPrompt"), {
      reply_markup: mainKeyboard(ctx)
    });
  });

  bot.on("message:text", async (ctx, next) => {
    if (ctx.session.awaiting === "feedback") {
      const text = ctx.message.text.trim();
      if (!text) {
        await ctx.reply(ctx.t("feedbackEmpty"));
        return;
      }

      ctx.session.awaiting = null;
      ActivityModel.log(ctx.dbUser.id, "feedback_sent", text);

      await ctx.reply(ctx.t("feedbackThanks"), { reply_markup: mainKeyboard(ctx) });
      return;
    }
    return next();
  });
}