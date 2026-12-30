import { config } from "../config/index.js";

// Admin faqat ADMIN_IDS ichidagi Telegram ID egasi
export const isOwner = (ctx) => config.admin.ids.includes(String(ctx.from?.id));
