# Glass Skin Coach — Setup Guide

## 1. Supabase

1. Create a new Supabase project at https://app.supabase.com
2. Open the SQL Editor and run `supabase/schema.sql`
3. Copy your **Project URL** and **anon key** from Project Settings → API

## 2. OneSignal

1. Create a new **Web Push** app at https://app.onesignal.com
2. Under **Keys & IDs**, copy your **App ID** and **REST API Key**
3. Set the **Site URL** to your Vercel deployment URL
4. Download the `OneSignalSDKWorker.js` file and place it in `/public/`

## 3. Environment Variables

Copy `.env.example` → `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_ONESIGNAL_APP_ID=
ONESIGNAL_REST_API_KEY=
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
CRON_SECRET=any-random-string-you-choose
```

## 4. Local Development

```bash
cd glass-skin-coach
npm install
npm run dev
```

## 5. Deploy to Vercel

```bash
npx vercel --prod
```

Set all environment variables in Vercel Dashboard → Settings → Environment Variables.

Vercel Cron Jobs (defined in `vercel.json`):
- `0 0 * * 0`  → Weekly schedule generation (Sunday midnight UTC)
- `0 6 * * *`  → Morning AM notification (6:00 AM UTC)
- `30 20 * * *` → Evening PM notification (8:30 PM UTC)

> Vercel Cron requires a Pro plan or higher for production scheduling.

## 6. Seed Initial Schedule

After deploying, call the generate endpoint manually once:

```bash
curl -X POST https://your-app.vercel.app/api/generate-schedule \
  -H "x-cron-secret: YOUR_CRON_SECRET"
```

## Weekly Schedule (canonical)

| Day       | PM Active       |
|-----------|----------------|
| Monday    | Retinol         |
| Tuesday   | Recovery        |
| Wednesday | Salicylic Acid  |
| Thursday  | Recovery        |
| Friday    | Retinol         |
| Saturday  | Recovery        |
| Sunday    | Retinol         |

Rules satisfied:
- Retinol ≤ 3× / week ✓ (Mon, Fri, Sun)
- Salicylic Acid ≤ 2× / week ✓ (Wed × 1)
- No Retinol ↔ Salicylic Acid on consecutive nights ✓
