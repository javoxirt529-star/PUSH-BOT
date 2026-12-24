import { session, MemorySessionStorage } from "grammy";

const defaultSession = {
  // Flow states
  awaiting: null, // "link_code" | "review" | "feedback" | "broadcast_text" | "ban_reason" | "user_search" | "edit_review"
  broadcastText: null,
  broadcastTarget: null,
  targetUserId: null,
  lastRating: null,
  // Navigation
  historyPage: 0,
  notificationsPage: 0,
  reviewsPage: 0,
};

export function sessionMiddleware() {
  return session({
    initial: () => ({ ...defaultSession }),
    storage: new MemorySessionStorage(),
    getSessionKey: (ctx) => ctx.from?.id ? `${ctx.from.id}` : undefined,
  });
}

export async function clearFlow(ctx) {
  ctx.session.awaiting = null;
  ctx.session.broadcastText = null;
  ctx.session.broadcastTarget = null;
  ctx.session.targetUserId = null;
}