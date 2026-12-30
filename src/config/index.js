import "dotenv/config";

export const config = {
  bot: {
    token: process.env.BOT_TOKEN,
    mode: process.env.BOT_MODE || "polling", // polling or webhook
    webhookUrl: process.env.WEBHOOK_URL,
    webhookPort: parseInt(process.env.WEBHOOK_PORT) || 3000,
  },
  game: {
       url: "https://toxirov-j.netlify.app/",
    name: "PUSHUP LEGENDS",
  },
  database: {
    path: process.env.DB_PATH || "./data/pushup-legends.db",
  },
  seedUserIds: (process.env.SEED_USER_IDS || "").split(",").map(s => s.trim()).filter(s => /^\d+$/.test(s)),
  admin: {
    ids: (process.env.ADMIN_IDS || "").split(",").map(id => id.trim()).filter(Boolean),
  },
  i18n: {
    defaultLanguage: "uz",
    supportedLanguages: ["uz", "en", "ru"],
  },
  rateLimit: {
    windowMs: 60000, // 1 minute
    maxRequests: 30,
  },
  session: {
    secret: process.env.SESSION_SECRET || "pushup-legends-secret-key",
  },
};

export function validateConfig() {
  const errors = [];
  if (!config.bot.token) errors.push("BOT_TOKEN is required");
  if (!config.game.url) errors.push("GAME_URL is required");
  if (config.bot.mode === "webhook" && !config.bot.webhookUrl) {
    errors.push("WEBHOOK_URL is required for webhook mode");
  }
  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join("\n")}`);
  }
  return true;
}