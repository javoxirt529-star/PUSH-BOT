
import { Bot, Keyboard, InlineKeyboard } from "grammy";
import "dotenv/config";

// ================================
// PUSHUP LEGENDS TELEGRAM BOT
// ================================

if (!process.env.BOT_TOKEN || !process.env.GAME_URL) {
  throw new Error("BOT_TOKEN yoki GAME_URL mavjud emas!");
}

const bot = new Bot(process.env.BOT_TOKEN);

const GAME_URL = process.env.GAME_URL;

// ================================
// MAIN MENU
// ================================

const mainKeyboard = new Keyboard()
  .text("🎮 O'ynash")
  .text("📥 Yuklab olish")
  .row()
  .text("🏆 Reyting")
  .text("👤 Profil")
  .resized();

// ================================
// START COMMAND
// ================================

bot.command("start", async (ctx) => {
  await ctx.reply(
    "🔥 PUSHUP LEGENDS\n\n" +
    "Xush kelibsiz, afsona!\n\n" +
    "💪 O'z kuchingni sinab ko'r!\n" +
    "🏆 Reytingda yuqoriga ko'taril!\n\n" +
    "Quyidagi menyudan foydalaning:",
    { reply_markup: mainKeyboard }
  );
});

// ================================
// PLAY GAME
// ================================

bot.hears("🎮 O'ynash", async (ctx) => {
  const keyboard = new InlineKeyboard()
    .webApp("🚀 O'YINNI OCHISH", GAME_URL);

  await ctx.reply(
    "🎮 PUSHUP LEGENDS\n\n" +
    "O'yinga tayyormisan?\n" +
    "Kuchingni sinab ko'r!",
    { reply_markup: keyboard }
  );
});

// ================================
// DOWNLOAD CENTER
// ================================

bot.hears("📥 Yuklab olish", async (ctx) => {
  const keyboard = new InlineKeyboard()
    .text("📱 ANDROID APK", "download_android")
    .row()
    .text("💻 WINDOWS EXE", "download_windows")
    .row()
    .url("🌐 WEB VERSIYASI", GAME_URL);

  await ctx.reply(
    "📥 PUSHUP LEGENDS DOWNLOAD CENTER\n\n" +
    "O'zingizga mos platformani tanlang:\n\n" +
    "📱 Android — APK\n" +
    "💻 Windows — EXE\n" +
    "🌐 Web — brauzer orqali\n\n" +
    "Hozircha Android va Windows versiyalari tayyorlanmoqda.",
    { reply_markup: keyboard }
  );
});

// ================================
// ANDROID DOWNLOAD
// ================================

bot.callbackQuery("download_android", async (ctx) => {
  await ctx.answerCallbackQuery();

  await ctx.reply(
    "📱 ANDROID VERSION\n\n" +
    "PUSHUP LEGENDS Android versiyasi tayyorlanmoqda.\n\n" +
    "APK fayli tayyor bo'lgach, shu yerda yuklab olish mumkin bo'ladi."
  );
});

// ================================
// WINDOWS DOWNLOAD
// ================================

bot.callbackQuery("download_windows", async (ctx) => {
  await ctx.answerCallbackQuery();

  await ctx.reply(
    "💻 WINDOWS VERSION\n\n" +
    "PUSHUP LEGENDS Windows versiyasi tayyorlanmoqda.\n\n" +
    "EXE fayli tayyor bo'lgach, shu yerda yuklab olish mumkin bo'ladi."
  );
});

// ================================
// LEADERBOARD
// ================================

bot.hears("🏆 Reyting", async (ctx) => {
  await ctx.reply(
    "🏆 PUSHUP LEGENDS LEADERBOARD\n\n" +
    "Global reyting tizimi tez orada ishga tushadi!\n\n" +
    "💪 Eng kuchli o'yinchilar shu yerda!"
  );
});

// ================================
// USER PROFILE
// ================================

bot.hears("👤 Profil", async (ctx) => {
  const user = ctx.from;

  await ctx.reply(
    "👤 PLAYER PROFILE\n\n" +
    `📝 Ism: ${user.first_name}\n` +
    `🆔 Telegram ID: ${user.id}\n` +
    `👤 Username: ${user.username ? "@" + user.username : "Mavjud emas"}\n\n` +
    "🔥 PUSHUP LEGENDS o'yinchisi!"
  );
});

// ================================
// UNKNOWN MESSAGE
// ================================

bot.on("message:text", async (ctx) => {
  await ctx.reply(
    "🤔 Buyruqni tushunmadim.\n\n" +
    "Iltimos, menyudagi tugmalardan foydalaning.",
    { reply_markup: mainKeyboard }
  );
});

// ================================
// ERROR HANDLING
// ================================

bot.catch((err) => {
  console.error("❌ BOT XATOSI:", err);
});

// ================================
// START BOT
// ================================

bot.start({
  onStart: (botInfo) => {
    console.log("--------------------------------");
    console.log("🔥 PUSHUP LEGENDS BOT ISHLAMOQDA!");
    console.log("🤖 Bot:", botInfo.username);
    console.log("--------------------------------");
  }
});
