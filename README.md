# PUSHUP LEGENDS Telegram Bot

A complete, professional Telegram bot for the PUSHUP LEGENDS game with deep integration, user management, statistics, ratings, admin panel, and more.

## Features

- 🎮 **Game Integration** - Play directly via WebApp, download for Android/Windows/Web
- 👤 **User Profiles** - Full profile with account linking
- 📊 **Statistics** - Push-up counts, streaks, levels, leaderboards
- ⭐ **Ratings & Reviews** - 5-star rating system with comments
- 🔔 **Notifications** - In-app notification system
- 🌐 **Localization** - Uzbek (default), English, Russian
- 🛡 **Admin Panel** - Broadcast, user management, moderation, analytics
- ⚙️ **Settings** - Language, notifications toggle
- 🔒 **Security** - Rate limiting, ban system, admin protection

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
cd PUSHUP-LEGENDS-BOT

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env
# Edit .env with your bot token and settings

# Run the bot
npm start
```

### Development

```bash
npm run dev  # Auto-restart on changes
```

## Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `BOT_TOKEN` | Yes | Telegram Bot API token from @BotFather |
| `NODE_ENV` | No | `development` or `production` |
| `GAME_URL` | No | WebApp game URL |
| `WEBAPP_URL` | No | WebApp URL for play button |
| `DB_PATH` | No | SQLite database path (default: `./data/pushup-legends.db`) |
| `ADMIN_IDS` | No | Comma-separated Telegram user IDs for superadmin access |
| `RATE_LIMIT_WINDOW_MS` | No | Rate limit window (default: 60000) |
| `RATE_LIMIT_MAX` | No | Max requests per window (default: 30) |
| `WEBHOOK_URL` | No | Production webhook URL |
| `WEBHOOK_SECRET` | No | Webhook secret for validation |

## Deployment

### Docker (Recommended)

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Vercel (Serverless)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables from `.env.example`
4. Deploy - webhook will be at `https://your-app.vercel.app/api/webhook`

Set webhook:
```bash
curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://your-app.vercel.app/api/webhook"}'
```

### Railway/Render/Fly.io

1. Connect repository
2. Set environment variables
3. Deploy as worker service

## Project Structure

```
src/
├── index.js              # Entry point
├── config/
│   └── index.js          # Configuration
├── database/
│   └── index.js          # SQLite setup & schema
├── models/
│   ├── User.js           # User CRUD
│   ├── Stats.js          # Game statistics
│   ├── Rating.js         # Ratings & reviews
│   ├── Activity.js       # Activity logging
│   ├── Notification.js   # Notifications
│   └── Analytics.js      # Aggregated metrics
├── middlewares/
│   ├── user.js           # User auth, bans, rate limiting
│   └── session.js        # Session management
├── handlers/
│   ├── start.js          # /start, /help, back
│   ├── play.js           # Game & downloads
│   ├── profile.js        # Profile & account linking
│   ├── stats.js          # Statistics & leaderboard
│   ├── rating.js         # Ratings & reviews
│   ├── admin.js          # Admin panel
│   ├── settings.js       # Language & notifications
│   └── notifications.js  # Notification center
├── locales/
│   ├── index.js          # i18n middleware & utilities
│   ├── uz.js             # Uzbek translations
│   ├── en.js             # English translations
│   └── ru.js             # Russian translations
└── utils/
    └── keyboards.js      # Reusable keyboard layouts
```

## Admin Commands

| Button | Action |
|--------|--------|
| 📊 Statistics | Detailed analytics |
| 👥 Users | Search, ban/unban, promote/demote |
| 📢 Broadcast | Send message to all/active/new users |
| 💬 Reviews | Approve/reject pending reviews |
| 📋 Logs | View admin action logs |
| ⚙️ Settings | Toggle maintenance, ratings |

## Database Schema

- **users** - Telegram users with roles, language, ban status
- **user_stats** - Game statistics (pushups, streaks, levels)
- **ratings** - 5-star ratings with optional comments
- **activity_log** - User action history
- **notifications** - In-app notifications
- **broadcasts** - Broadcast message history
- **admin_logs** - Admin action audit trail
- **bot_settings** - Key-value bot settings

## Security

- All secrets in environment variables
- Rate limiting (sliding window)
- Admin command protection via env-defined IDs
- Input validation on all user inputs
- Ban system with reason tracking

## License

ISC