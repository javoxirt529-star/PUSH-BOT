import { mainKeyboard, languageKeyboard, notificationsToggleKeyboard } from "../utils/keyboards.js";
import { UserModel } from "../models/User.js";

export function registerSettingsHandlers(bot) {
  const langNames = { uz: "🇺🇿 O'zbekcha", en: "🇺🇸 English", ru: "🇷🇺 Русский" };

  bot.filter((ctx) => ctx.message?.text === ctx.t("btnSettings"), async (ctx) => {
    const user = ctx.dbUser;
    const text = ctx.t("settingsTitle", {
      language: langNames[user.language_code] || "🇺🇿 O'zbekcha",
      notifications: user.notifications_enabled ? ctx.t("notificationsOn") : ctx.t("notificationsOff")
    });
    await ctx.reply(text, { reply_markup: mainKeyboard(ctx) });
  });

  bot.callbackQuery("settings_language", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply(ctx.t("languageTitle", { language: langNames[ctx.dbUser.language_code] || "🇺🇿 O'zbekcha" }), { reply_markup: languageKeyboard(ctx) });
  });

  bot.callbackQuery(/^lang_(uz|en|ru)$/, async (ctx) => {
    const lang = ctx.match[1];
    await ctx.answerCallbackQuery({ text: ctx.t("languageChanged") });
    UserModel.updateLanguage(ctx.dbUser.id, lang);
    ctx.dbUser.language_code = lang;
    await ctx.reply(ctx.t("languageChanged"), { reply_markup: mainKeyboard(ctx) });
  });

  bot.callbackQuery("settings_notifications", async (ctx) => {
    const user = ctx.dbUser;
    const newValue = !user.notifications_enabled;
    UserModel.updateNotifications(ctx.dbUser.id, newValue);
    ctx.dbUser.notifications_enabled = newValue ? 1 : 0;
    await ctx.answerCallbackQuery({ text: newValue ? ctx.t("notificationsEnabled") : ctx.t("notificationsDisabled") });
    const text = ctx.t("settingsTitle", {
      language: langNames[user.language_code] || "🇺🇿 O'zbekcha",
      notifications: newValue ? ctx.t("notificationsOn") : ctx.t("notificationsOff")
    });
    try {
      await ctx.editMessageText(text, { reply_markup: mainKeyboard(ctx) });
    } catch (e) { /* ignore */ }
  });
}
