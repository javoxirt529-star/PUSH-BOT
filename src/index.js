import { config, validateConfig } from "./config/index.js";
import { createBot } from "./app.js";

validateConfig();
const bot = createBot(config.bot.token);

process.on("unhandledRejection", (e) => console.error("❌ unhandledRejection:", e?.message || e));
process.once("SIGTERM", () => bot.stop());
process.once("SIGINT", () => bot.stop());

// Polling to'xtab qolsa, jarayon yopiladi va Railway uni qayta ishga tushiradi
bot.start({ onStart: (info) => console.log(`✅ Bot @${info.username} started`) }).catch((e) => {
  console.error("❌ Polling to'xtadi:", e.message);
  setTimeout(() => process.exit(1), 5000);
});
