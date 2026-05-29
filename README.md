# PulseFit 🏋️ — Neo-Brutalism Fitness Tracker

A log-first, full-stack fitness tracker built with **Next.js 16**, **Drizzle ORM**, **PostgreSQL**, **Clerk Auth**, and a bold **Neo-Brutalism** design system.

## Features
- 🏋️ **Live Session Tracker** — plates keyboard, auto rest timer, last-session comparison
- 📋 **Exercise Library** — 40 built-in + custom exercises
- 📂 **AI Workout Generator** — goal-based routine builder
- 📊 **Analytics** — 1RM calculator (Epley/Brzycki/Lander), percentage table, strength graphs
- 🥗 **Nutrition Tracking** — macros, calorie balance, meal templates
- ⚖️ **Body Metrics** — BMI, ideal weight range, weight history chart
- 🔥 **Community Feed** — share workouts, cheer each other on
- 📱 **Sensor Integration** — Screen Wake Lock, Vibration API, Web Notifications
- 👤 **Multi-User** — every person gets their own private data via Clerk auth

---

## 🚀 Deploy to Vercel (Step-by-Step)

### Step 1 — Set up Neon PostgreSQL (Free)

1. Go to [neon.tech](https://neon.tech) and create a free account
2. Click **New Project** → name it `pulsefit`
3. On the project dashboard, click **Connection string**
4. Copy the connection string — it looks like:
   ```
   postgresql://username:password@ep-something.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```
5. In the Neon **SQL Editor**, run the schema push (see Step 4)

### Step 2 — Set up Clerk Auth (Free)

1. Go to [clerk.com](https://clerk.com) and create a free account
2. Click **Add Application** → name it `PulseFit`
3. Enable **Google** and/or **Email** sign-in (your choice)
4. Go to **API Keys** → copy:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`

### Step 3 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo: `bhar7av/fitness-freaks-app`
3. **Before clicking Deploy**, go to **Environment Variables** and add all of these:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon connection string from Step 1 |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | From Clerk Step 2 |
   | `CLERK_SECRET_KEY` | From Clerk Step 2 |
   | `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
   | `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
   | `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/` |
   | `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/` |

4. Click **Deploy** — Vercel builds and deploys automatically

### Step 4 — Push the Database Schema to Neon

After deployment, run this once from your local machine to create all tables in Neon:

```bash
# In your project directory
DATABASE_URL="your-neon-connection-string" npx drizzle-kit push
```

That's it! The exercise library seeds automatically on first visit.

### Step 5 — Set Clerk Redirect URLs

1. In Clerk Dashboard → **Domains** → Add your Vercel URL (e.g. `https://pulsefit.vercel.app`)
2. The app is now live for anyone to sign up!

---

## 💻 Local Development

```bash
# 1. Clone
git clone https://github.com/bhar7av/fitness-freaks-app.git
cd fitness-freaks-app

# 2. Install dependencies
npm install

# 3. Copy env template and fill in values
cp .env.example .env.local

# 4. Start local PostgreSQL and set DATABASE_URL in .env.local

# 5. Push schema
npx drizzle-kit push

# 6. Run dev server
npm run dev
# → http://localhost:3000
```

> **Note:** For local dev without Clerk keys, leave the `CLERK_*` vars empty — the app falls back to a single seed profile automatically.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | PostgreSQL (Neon for production) |
| ORM | Drizzle ORM |
| Auth | Clerk |
| Styling | Tailwind CSS v4 + Custom Neo-Brutalism CSS |
| Font | Space Grotesk (Google Fonts) |
| Icons | Lucide React |
| Deployment | Vercel |
