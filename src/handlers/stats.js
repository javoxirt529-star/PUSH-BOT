import { statsKeyboard, leaderboardSortKeyboard, mainKeyboard } from "../utils/keyboards.js";
import { StatsModel } from "../models/Stats.js";

export function registerStatsHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnStats"), async (ctx) => {
    const user = ctx.dbUser;
    const stats = StatsModel.get(user.id) || {};
    const rank = StatsModel.getUserRank(user.id, "total_pushups") || "-";
    const time = Math.floor((stats.total_time_played || 0) / 60);

    const text = ctx.t("dashboardTitle", {
      totalPushups: stats.total_pushups || 0,
      bestScore: stats.best_score || 0,
      games: stats.games_played || 0,
      time,
      streak: stats.current_streak || 0,
      level: stats.level || 1,
      experience: stats.experience || 0,
      rank,
    });

    await ctx.reply(text, { reply_markup: statsKeyboard(ctx) });
  });

  bot.callbackQuery("stats_dashboard", async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ctx.dbUser;
    const stats = StatsModel.get(user.id) || {};
    const rank = StatsModel.getUserRank(user.id, "total_pushups") || "-";
    const time = Math.floor((stats.total_time_played || 0) / 60);

    const text = ctx.t("dashboardTitle", {
      totalPushups: stats.total_pushups || 0,
      bestScore: stats.best_score || 0,
      games: stats.games_played || 0,
      time,
      streak: stats.current_streak || 0,
      level: stats.level || 1,
      experience: stats.experience || 0,
      rank,
    });

    try {
      await ctx.editMessageText(text, { reply_markup: statsKeyboard(ctx) });
    } catch (e) { /* ignore */ }
  });

  bot.callbackQuery("stats_leaderboard", async (ctx) => {
    await ctx.answerCallbackQuery();
    const topUsers = StatsModel.getLeaderboard("total_pushups", 10);
    let list = "";
    topUsers.forEach((item, index) => {
      const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `${index + 1}.`;
      list += `${medal} ${item.first_name || item.username || "User"} — ${item.total_pushups || 0}\n`;
    });
    if (!list) list = ctx.t("leaderboardEmpty");
    const text = ctx.t("leaderboardTitle", { list });
    await ctx.reply(text, { reply_markup: leaderboardSortKeyboard(ctx, "total_pushups") });
  });

  bot.callbackQuery(/^lb_sort_(.+)$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const sort = ctx.match[1];
    const topUsers = StatsModel.getLeaderboard(sort, 10);
    let list = "";
    topUsers.forEach((item, index) => {
      const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `${index + 1}.`;
      list += `${medal} ${item.first_name || item.username || "User"} — ${item.total_pushups || 0}\n`;
    });
    if (!list) list = ctx.t("leaderboardEmpty");
    const text = ctx.t("leaderboardTitle", { list });
    try {
      await ctx.editMessageText(text, { reply_markup: leaderboardSortKeyboard(ctx, sort) });
    } catch (e) { /* ignore */ }
  });
}
