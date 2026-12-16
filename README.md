# 🐍 CatchSnake

> Emergency snake catcher directory for Sri Lanka — find professional snake catchers near you, fast.

Built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL + Auth). Designed to run at **$0/month** on the Vercel + Supabase free tiers.

---

## Features

| Feature | Description |
|---|---|
| **Catcher Directory** | Searchable, filterable list of all registered catchers |
| **Search & Filter** | Filter by city/district; sort by charge (free first, lowest, most experienced) |
| **Public Profile** | Big "Call Now" button + WhatsApp link — optimised for emergency mobile use |
| **Multi-step Registration** | 5-step form: Account → Personal → Location → Experience → Review |
| **Authentication** | Email/Password login via Supabase Auth |
| **Dashboard** | Edit profile, toggle availability, delete listing |
| **Dark Mode** | Default dark theme with toggle (easy on eyes during emergencies) |
| **Mobile First** | Responsive design optimised for phone use under stress |

---

## Tech Stack & Cost

| Layer | Service | Monthly Cost |
|---|---|---|
| Frontend + Hosting | Next.js on **Vercel** free tier | $0 |
| Database + Auth | **Supabase** free tier (500 MB) | $0 |
| Domain | `.com` or `.lk` domain | ~$10–15/year |
| **Total** | | **~$1/month** |

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/AnushkaX/catch-snake.git
cd catch-snake
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → Create a new project
2. In **Authentication → Providers → Email**, turn **OFF** "Confirm email"
3. In the **SQL Editor**, paste and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql)

### 3. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Find these in: **Supabase Dashboard → Your Project → Settings → API**

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your repo
3. Add the two environment variables under **Project Settings → Environment Variables**
4. Deploy — done ✅

---

## Project Structure

```
catch-snake/
├── app/
│   ├── catchers/[id]/      # Public catcher profile page
│   ├── dashboard/          # Protected catcher dashboard
│   ├── login/              # Login page
│   ├── register/           # Multi-step registration (5 steps)
│   ├── icon.svg            # Snake emoji favicon
│   ├── globals.css         # Tailwind v4 + custom nature/safety theme
│   ├── layout.tsx          # Root layout (ThemeProvider, Navbar, footer)
│   └── page.tsx            # Home page (hero + directory)
│
├── components/
│   ├── CatcherCard.tsx     # Directory listing card
│   ├── HomeClient.tsx      # Search, filter & grid (client component)
│   ├── Navbar.tsx          # Sticky nav with auth state + mobile menu
│   ├── ThemeProvider.tsx   # next-themes wrapper
│   └── ThemeToggle.tsx     # Dark/Light mode toggle button
│
├── lib/
│   ├── constants.ts        # Sri Lanka provinces/districts + helper fns
│   ├── types.ts            # TypeScript interfaces
│   └── supabase/
│       ├── client.ts       # Browser Supabase client
│       └── server.ts       # Server-side Supabase client (cookies)
│
├── proxy.ts                # Auth route protection (Next.js 16)
├── supabase/
│   └── schema.sql          # Full DB schema with RLS policies
└── .env.local.example      # Environment variable template
```

---

## Database Schema

Key table: `public.catchers`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | FK → `auth.users` (one profile per user) |
| `name` | `text` | Catcher's full name |
| `phone` | `text` | Publicly displayed for direct calls |
| `city` | `text` | Comma-separated service cities/towns (max 1000 characters) |
| `district` | `text` | Sri Lanka district |
| `province` | `text` | Sri Lanka province |
| `experience_years` | `integer` | 0–50 |
| `charge_type` | `text` | `'free'` or `'paid'` |
| `charge_amount` | `numeric` | LKR amount (null if free) |
| `bio` | `text` | Optional, max 300 characters |
| `is_available` | `boolean` | Toggled on/off from dashboard |
| `created_at` | `timestamptz` | Auto-set on insert |
| `updated_at` | `timestamptz` | Auto-updated via trigger |

**Row Level Security** — all rows are publicly readable; only the owner can insert, update, or delete their own row.

---

## Theme

Nature/Safety colour palette:

- 🌿 **Forest greens** — primary UI, backgrounds, buttons
- ⚡ **Safety yellows** — charge badges, highlights
- 🟢 **Bright green** — the prominent "Call Now" CTA button
- 🌑 **Dark mode default** — optimised for low-light emergency situations

---

## Contributing

Pull requests welcome. For major changes, please open an issue first.

## License

MIT
