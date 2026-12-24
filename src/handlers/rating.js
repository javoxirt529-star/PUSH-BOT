import { ratingKeyboard, ratingActionsKeyboard, mainKeyboard } from "../utils/keyboards.js";
import { RatingModel } from "../models/Rating.js";

export function registerRatingHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnRate"), async (ctx) => {
    const userRating = RatingModel.findByUserId(ctx.dbUser.id);
    const avg = RatingModel.getAverage() || {};
    const avgStr = Number(avg.avg_rating || 0).toFixed(1);
    const yours = userRating ? userRating.rating : ctx.t("rateYoursNone");

    const text = ctx.t("rateTitle", { avg: avgStr, total: avg.total || 0, yours });
    await ctx.reply(text, { reply_markup: ratingKeyboard(ctx) });
  });

  bot.callbackQuery(/^rate_(\d+)$/, async (ctx) => {
    const score = parseInt(ctx.match[1], 10);
    await ctx.answerCallbackQuery({ text: ctx.t("rateThanks", { stars: "⭐".repeat(score), rating: score }) });

    RatingModel.create(ctx.dbUser.id, score);

    const avg = RatingModel.getAverage() || {};
    const avgStr = Number(avg.avg_rating || 0).toFixed(1);
    const text = ctx.t("rateTitle", { avg: avgStr, total: avg.total || 0, yours: score });
    try {
      await ctx.editMessageText(text, { reply_markup: ratingKeyboard(ctx) });
    } catch (e) { /* ignore */ }
  });
}
