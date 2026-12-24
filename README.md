# Naturella

Full-stack agricultural platform for Moroccan farmers built with **React Router**, **React 19**, **Tailwind CSS v4**, **Prisma**, and **MongoDB**, with Arabic (`ar`), French (`fr`), and English (`en`) support and an offline-capable PWA shell.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page & contact inquiry form |
| `/diagnostic` | AI plant disease diagnosis & agronomist review workflow |
| `/assistant` | Voice-enabled agricultural assistant |
| `/weather` | Regional weather & irrigation guidance |
| `/calendar` | Seasonal crop calendar |
| `/farm` | Farmer PIN-authenticated parcel & cost/revenue ledger |
| `/admin` | Staff/agronomist dashboard & diagnosis review queue |
| `/api/morocco-places` | Moroccan place search endpoint |
| `/api/push-subscribe` | Web Push subscription status (`GET`), subscribe (`POST`), and unsubscribe (`DELETE`) |
| `/api/alerts-check` | Trigger regional pest & weather push/WhatsApp alerts (staff session or `ALERTS_CRON_SECRET`) |
| `/api/whatsapp-webhook` | Meta WhatsApp Cloud API webhook verification (`GET`), delivery logs & inbound replies (`POST`) |

## Getting Started

```bash
npm install
npm run db:generate
npm run dev
```

The app runs at `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server with HMR |
| `npm run build` | Generate Prisma client and build for production |
| `npm run start` | Run the production server (`build/server/index.js`) |
| `npm run typecheck` | Generate Prisma client, React Router types, and run `tsc` |
| `npm test` | Run Vitest smoke tests |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:push` | Push `prisma/schema.prisma` to MongoDB |
| `npm run db:backup` | Export MongoDB collections to `/backups/` |
| `npm run db:studio` | Open Prisma Studio |

## Environment Variables

Create a `.env` file in the project root (never commit it).

### Core & Auth
- `DATABASE_URL` — MongoDB connection string
- `SESSION_SECRET` — Secret used for signing session cookies
- `ADMIN_PASSCODE` — Fallback/bootstrap admin passcode
- `NODE_ENV` — `development` or `production`

### AI Vision & Assistant Providers
- `GEMINI_API_KEY`, `GEMINI_MODEL`
- `GROQ_API_KEY`, `GROQ_VISION_MODEL`
- `OPENROUTER_API_KEY`, `OPENROUTER_VISION_MODEL`

### Email (SMTP)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`
- `CONTACT_RECIPIENT_EMAIL` — Destination address for contact form submissions

### Push Notifications & WhatsApp
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` — Required for Web Push
- `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` — Optional WhatsApp Cloud API notifications & media downloads
- `WHATSAPP_WEBHOOK_VERIFY_TOKEN` — Token for Meta webhook verification (`/api/whatsapp-webhook`)
- `WHATSAPP_APP_SECRET` — Optional Meta App Secret to verify `X-Hub-Signature-256` webhook signatures
- `WHATSAPP_TEMPLATE_REVIEW`, `WHATSAPP_TEMPLATE_ALERT`, `WHATSAPP_TEMPLATE_LANG` — Optional approved WhatsApp message templates
- `ALERTS_CRON_SECRET` — Optional bearer/header secret for scheduled `/api/alerts-check` runs
- `COOPERATIVE_WHATSAPP_PHONE` — Cooperative contact phone for WhatsApp links

## Database & Backups

```bash
# Sync Prisma schema to MongoDB
npm run db:push

# Back up all MongoDB collections to ./backups/<timestamp>/
npm run db:backup
```

Backups are ignored by Git via `.gitignore`.

## Docker Deployment

The `Dockerfile` installs dependencies with `npm ci`, builds with `npm run build`, and serves the production bundle with `npm run start`.

```bash
docker build -t naturella .
docker run -p 3000:3000 --env-file .env naturella
```
