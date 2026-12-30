import { ratingKeyboard, ratingActionsKeyboard, mainKeyboard, leaderboardSortKeyboard } from "../utils/keyboards.js";
import { StatsModel } from "../models/Stats.js";
import { RatingModel } from "../models/Rating.js";

export function registerRatingHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnLeaderboard"), async (ctx) => {
    const list = StatsModel.getLeaderboard("total_pushups", 10)
      .map((u, i) => `${i + 1}. ${u.first_name || u.username || "User"} — ${u.total_pushups || 0}`)
      .join("\n") || ctx.t("leaderboardEmpty");
    await ctx.reply(ctx.t("leaderboardTitle", { list }), { reply_markup: leaderboardSortKeyboard(ctx, "total_pushups") });
  });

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
