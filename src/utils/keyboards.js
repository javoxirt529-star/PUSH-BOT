import { Keyboard, InlineKeyboard } from "grammy";
import { isOwner } from "./owner.js";

export function mainKeyboard(ctx) {
  const kb = new Keyboard()
    .text(ctx.t("btnPlay"))
    .text(ctx.t("btnDownload"))
    .row()
    .text(ctx.t("btnLeaderboard"))
    .text(ctx.t("btnProfile"))
    .row()
    .text(ctx.t("btnStats"))
    .text(ctx.t("btnHistory"))
    .row()
    .text(ctx.t("btnNotifications"))
    .text(ctx.t("btnSettings"))
    .row()
    .text(ctx.t("btnRate"))
    .text(ctx.t("btnFeedback"))
    .row()
    .text(ctx.t("btnInvite"))
    .text(ctx.t("btnHelp"));

  // Admin button for admins
  if (isOwner(ctx)) {
    kb.row().text(ctx.t("btnAdmin"));
  }

  return kb.resized();
}

export function backKeyboard(ctx) {
  return new Keyboard().text(ctx.t("back")).resized();
}

export function cancelKeyboard(ctx) {
  return new Keyboard().text(ctx.t("cancel")).resized();
}

export function yesNoKeyboard(ctx) {
  return new InlineKeyboard()
    .text(ctx.t("yes"), "confirm_yes")
    .text(ctx.t("no"), "confirm_no");
}

export function languageKeyboard(ctx) {
  return new InlineKeyboard()
    .text(ctx.t("langUz"), "lang_uz")
    .text(ctx.t("langEn"), "lang_en")
    .text(ctx.t("langRu"), "lang_ru");
}

export function notificationsToggleKeyboard(ctx, enabled) {
  return new InlineKeyboard()
    .text(enabled ? ctx.t("notificationsOff") : ctx.t("notificationsOn"), "notif_toggle")
    .row()
    .text(ctx.t("back"), "back_main");
}

export function ratingKeyboard(ctx) {
  const stars = "⭐⭐⭐⭐⭐";
  return new InlineKeyboard()
    .text("1 ⭐", "rate_1")
    .text("2 ⭐⭐", "rate_2")
    .text("3 ⭐⭐⭐", "rate_3")
    .text("4 ⭐⭐⭐⭐", "rate_4")
    .text("5 ⭐⭐⭐⭐⭐", "rate_5")
    .row()
    .text(ctx.t("back"), "back_main");
}

export function ratingActionsKeyboard(ctx, hasReview) {
  return new InlineKeyboard()
    .text(hasReview ? "✏️ O'zgartirish" : "💬 Fikr yozish", "rate_review")
    .text("🗑 O'chirish", "rate_delete")
    .row()
    .text(ctx.t("back"), "back_main");
}

export function downloadKeyboard(ctx) {
  return new InlineKeyboard()
    .url("📱 Android APK", "https://github.com/javoxirt529-star/Toxirov_J/releases/latest/download/PushupLegends-Android.apk")
    .row()
    .url("💻 Windows EXE", "https://github.com/javoxirt529-star/Toxirov_J/releases/latest/download/PushupLegends-Windows-Setup.exe")
    .row()
    .url("🌐 Web / iPhone versiyasi", "https://toxirov-j.netlify.app/");
}


export function leaderboardSortKeyboard(ctx, current = "total_pushups") {
  const sorts = [
    { key: "total_pushups", label: ctx.t("sortPushups") },
    { key: "best_score", label: ctx.t("sortBest") },
    { key: "games_played", label: ctx.t("sortGames") },
    { key: "level", label: ctx.t("sortLevel") },
  ];
  const kb = new InlineKeyboard();
  for (const s of sorts) {
    const mark = s.key === current ? "✅ " : "";
    kb.text(`${mark}${s.label}`, `lb_sort_${s.key}`).row();
  }
  kb.text(ctx.t("back"), "back_main");
  return kb;
}

export function adminPanelKeyboard(ctx) {
  return new InlineKeyboard()
    .text(ctx.t("adminStats"), "admin_stats")
    .text(ctx.t("adminUsers"), "admin_users")
    .row()
    .text(ctx.t("adminBroadcast"), "admin_broadcast")
    .text(ctx.t("adminReviews"), "admin_reviews")
    .row()
    .text(ctx.t("adminLogs"), "admin_logs")
    .text(ctx.t("adminSettings"), "admin_settings")
    .row()
    .text("🚀 1-yanvar xabari", "launch_preview")
    .row()
    .text(ctx.t("back"), "back_main");
}

export function adminBroadcastTargetKeyboard(ctx) {
  return new InlineKeyboard()
    .text(ctx.t("targetAll"), "broadcast_all")
    .text(ctx.t("targetActive"), "broadcast_active")
    .text(ctx.t("targetNew"), "broadcast_new")
    .row()
    .text(ctx.t("cancel"), "admin_cancel_broadcast");
}

export function adminBroadcastConfirmKeyboard(ctx) {
  return new InlineKeyboard()
    .text(ctx.t("yes"), "broadcast_confirm")
    .text(ctx.t("no"), "broadcast_cancel");
}

export function adminUserActionsKeyboard(ctx, targetId, isAdmin, isBanned) {
  return new InlineKeyboard()
    .text(isBanned ? ctx.t("adminUnban") : ctx.t("adminBan"), `admin_ban_${targetId}_${isBanned ? 0 : 1}`)
    .text(isAdmin ? ctx.t("adminRemoveAdmin") : ctx.t("adminMakeAdmin"), `admin_role_${targetId}_${isAdmin ? 0 : 1}`)
    .row()
    .text(ctx.t("back"), "admin_users");
}

export function reviewModerationKeyboard(ctx, ratingId, isApproved) {
  return new InlineKeyboard()
    .text(isApproved ? "✅ Approved" : ctx.t("adminApprove"), `review_approve_${ratingId}`)
    .text(isApproved ? "❌ Reject" : "—", `review_reject_${ratingId}`)
    .text(ctx.t("adminDeleteReview"), `review_delete_${ratingId}`)
    .row()
    .text(ctx.t("back"), "admin_reviews");
}

export function linkAccountKeyboard(ctx, isLinked) {
  if (isLinked) {
    return new InlineKeyboard()
      .text("🔗 Uzish", "unlink_account")
      .row()
      .text(ctx.t("back"), "back_main");
  }
  return new InlineKeyboard()
    .text("🔗 Bog'lash", "link_account_start")
    .row()
    .text(ctx.t("back"), "back_main");
}

export function paginatedKeyboard(ctx, baseAction, page, totalPages, backAction = "back_main") {
  const kb = new InlineKeyboard();
  if (page > 0) {
    kb.text("⬅️ Oldingi", `${baseAction}_page_${page - 1}`);
  }
  if (page < totalPages - 1) {
    kb.text("Keyingi ➡️", `${baseAction}_page_${page + 1}`);
  }
  kb.row().text(ctx.t("back"), backAction);
  return kb;
}

export function statsKeyboard(ctx) {
  return new InlineKeyboard()
    .text("📊 Dashboard", "stats_dashboard")
    .text("🏆 Leaderboard", "stats_leaderboard")
    .row()
    .text(ctx.t("back"), "back_main");
}

export function adminKeyboard(ctx) {
  return adminPanelKeyboard(ctx);
}

export function adminStatsKeyboard(ctx) {
  return adminPanelKeyboard(ctx);
}
export const helpKeyboard = backKeyboard;