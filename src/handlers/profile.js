import { linkAccountKeyboard, mainKeyboard } from "../utils/keyboards.js";
import { StatsModel } from "../models/Stats.js";
import { UserModel } from "../models/User.js";

export function registerProfileHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnProfile"), async (ctx) => {
    const user = ctx.dbUser;
    let registeredDate = user.created_at;
    try {
      registeredDate = new Date(user.created_at).toLocaleDateString(ctx.lang === "ru" ? "ru-RU" : ctx.lang === "en" ? "en-US" : "uz-UZ", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch (e) { /* ignore */ }

    const linked = !!user.linked_account_id;
    const roleMap = {
      user: ctx.t("roleUser"),
      admin: ctx.t("roleAdmin"),
      superadmin: ctx.t("roleSuperAdmin")
    };

    const profileText = ctx.t("profileTitle", {
      name: user.first_name || "",
      id: user.telegram_id,
      username: user.username ? `@${user.username}` : ctx.t("linkedNo"),
      linked: ctx.t(linked ? "linkedYes" : "linkedNo"),
      role: roleMap[user.role] || user.role,
      registered: registeredDate
    });

    await ctx.reply(profileText, { reply_markup: linkAccountKeyboard(ctx, linked) });
  });

  bot.callbackQuery("link_account_start", async (ctx) => {
    await ctx.answerCallbackQuery();
    ctx.session.awaiting = "link_code";
    await ctx.reply(ctx.t("linkPrompt"), { reply_markup: mainKeyboard(ctx) });
  });

  bot.callbackQuery("unlink_account", async (ctx) => {
    await ctx.answerCallbackQuery();
    const success = UserModel.unlinkAccount(ctx.dbUser.id);
    if (success) {
      await ctx.reply(ctx.t("linkUnlinked"));
      delete ctx.dbUser.linked_account_id;
      try { await ctx.editMessageReplyMarkup(linkAccountKeyboard(ctx, false)); } catch (e) { /* ignore */ }
    } else {
      await ctx.reply(ctx.t("error"));
    }
  });

  bot.command("link", async (ctx) => {
    const args = ctx.message.text.split(/\s+/).slice(1);
    if (args.length === 0) {
      await ctx.reply(ctx.t("linkPrompt"));
      return;
    }
    const code = args[0];
    const success = true; // Mock validation
    if (success) {
      UserModel.linkAccount(ctx.dbUser.id, code);
      await ctx.reply(ctx.t("linkSuccess"));
    } else {
      await ctx.reply(ctx.t("linkCodeInvalid"));
    }
  });
}
