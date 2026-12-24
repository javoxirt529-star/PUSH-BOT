import { mainKeyboard } from "../utils/keyboards.js";
import { NotificationModel } from "../models/Notification.js";

export function registerNotificationHandlers(bot) {
  bot.filter((ctx) => ctx.message?.text === ctx.t("btnNotifications"), async (ctx) => {
    const notifications = NotificationModel.getUnread(ctx.dbUser.id, 10);

    if (notifications.length === 0) {
      await ctx.reply(ctx.t("notificationsEmpty"), { reply_markup: mainKeyboard(ctx) });
      return;
    }

    let list = "";
    for (const n of notifications) {
      const date = new Date(n.created_at).toLocaleString(ctx.lang === "ru" ? "ru-RU" : ctx.lang === "en" ? "en-US" : "uz-UZ");
      list += `🔔 ${n.title}\n${n.message}\n_${date}_\n\n`;
    }
    await ctx.reply(ctx.t("notificationsTitle", { list }), { reply_markup: mainKeyboard(ctx) });

    NotificationModel.markAllRead(ctx.dbUser.id);
    await ctx.reply(ctx.t("notificationsReadAll"), { reply_markup: mainKeyboard(ctx) });
  });
}
