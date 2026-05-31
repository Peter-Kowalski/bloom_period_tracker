# Bloom — Cute Period Tracker PWA

A progressive web app for tracking periods, cravings, mood, and symptoms — with partner notifications, cycle predictions, and gentle reminders.

## Features

- Cute calendar with period and predicted window highlighting
- Daily log: period flow, mood, symptoms, cravings
- Cycle prediction (median length + confidence band)
- Craving patterns by cycle phase
- Partner linking via invite code + Web Push notifications
- Hydration and wellness reminders
- Food delivery stub (Blinkit / Zomato deep links — API ready)

## Setup

### 1. Install dependencies

```bash
npm install
node scripts/generate-icons.mjs
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in `supabase/migrations/001_initial_schema.sql` (SQL Editor)
3. Enable Email auth (magic link) in Authentication → Providers
4. Add redirect URL: `http://localhost:3000/auth/callback` (and your production URL)

### 3. Environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in Supabase URL/keys and generate VAPID keys:

```bash
npx web-push generate-vapid-keys
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Deploy

- **Frontend:** Vercel — set env vars from `.env.example`
- **Database:** Supabase (migration already applied)
- **Push:** VAPID keys on Vercel; both users install PWA and enable notifications

## Partner flow

1. She signs up as **Tracking my cycle**
2. Partner page → Generate invite code → share with partner
3. Partner signs up as **Supportive partner** → enters code
4. Both: Settings → Enable push notifications
5. She controls which events notify partner (period, craving, mood)

## PWA install

- **Android:** Chrome → Install app
- **iOS 16.4+:** Safari → Share → Add to Home Screen → allow notifications

## Not medical advice

Bloom is for personal wellness tracking only. Consult a healthcare provider for medical concerns.
