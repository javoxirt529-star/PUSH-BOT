import { Bot, session } from "grammy";
import { config } from "./config/index.js";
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
import { registerFeedbackHandlers } from "./handlers/feedback.js";

const bot = new Bot(config.bot.token);

// Initialize database (create tables if missing) before starting the bot
initializeDatabase();

// Attach session middleware
bot.use(sessionMiddleware());

// Attach localization and database user middleware
bot.use(localizationMiddleware);
bot.use(userMiddleware());

// Register command/message/callback handlers
registerStartHandlers(bot);
registerPlayHandlers(bot);
registerProfileHandlers(bot);
registerStatsHandlers(bot);
registerRatingHandlers(bot);
registerAdminHandlers(bot);
registerSettingsHandlers(bot);
registerNotificationHandlers(bot);
registerHistoryHandlers(bot);
registerFeedbackHandlers(bot);

// Global Error Handler
bot.catch((err) => {
  console.error("❌ Bot Error:", err);
});

// Start Bot
if (config.bot.mode === "webhook" && config.bot.webhookUrl) {
  console.log("🚀 Starting bot in webhook mode...");
  // Webhook setup logic if needed
} else {
  console.log("🚀 Starting bot in long polling mode...");
  bot.start({
    onStart: (botInfo) => {
      console.log(`✅ Bot @${botInfo.username} started successfully!`);
    }
  });
}
