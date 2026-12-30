import { Bot, session } from "grammy";
import { initializeDatabase } from "./database/index.js";
import { userMiddleware } from "./middlewares/user.js";
import { sessionMiddleware } from "./middlewares/session.js";
import { localizationMiddleware } from "./locales/index.js";
import { registerStartHandlers } from "./handlers/start.js";
import { registerPlayHandlers } from "./handlers/play.js";
import { registerProfileHandlers } from "./handlers/profile.js";
import { registerStatsHandlers } from "./handlers/stats.js";
import { registerRatingHandlers } from "./handlers/rating.js";
import { registerAdminHandlers } from "./handlers/admin.js";
import { registerSettingsHandlers } from "./handlers/settings.js";
import { registerNotificationHandlers } from "./handlers/notifications.js";
import { registerHistoryHandlers } from "./handlers/history.js";
import { registerSupportHandlers } from "./handlers/support.js";
import { registerReferralHandlers } from "./handlers/referral.js";
import { registerLaunchHandlers } from "./handlers/launch.js";
import { isMenuText } from "./locales/index.js";

export function createBot(token, { checkLinks, botConfig } = {}) {
const bot = new Bot(token, botConfig);

// Initialize database (create tables if missing) before starting the bot
initializeDatabase();

// Attach session middleware
bot.use(sessionMiddleware());

// Attach localization and database user middleware
bot.use(localizationMiddleware);
bot.use(userMiddleware());

// Buyruq yoki menyu tugmasi bosilsa, kutilayotgan yozish holati bekor bo'ladi
bot.on("message:text", async (ctx, next) => {
  const text = ctx.message.text;
  if (text.startsWith("/") || isMenuText(text)) ctx.session.awaiting = null;
  return next();
});

// Register command/message/callback handlers
registerSupportHandlers(bot);
registerStartHandlers(bot);
registerPlayHandlers(bot);
registerProfileHandlers(bot);
registerStatsHandlers(bot);
registerRatingHandlers(bot);
registerAdminHandlers(bot);
registerSettingsHandlers(bot);
registerNotificationHandlers(bot);
registerHistoryHandlers(bot);
registerReferralHandlers(bot);
registerLaunchHandlers(bot, checkLinks);

// Bitta xato botni to'xtatmaydi
bot.catch((err) => {
  console.error("❌ Bot Error:", err.error?.message || err.message);
});

return bot;
}
