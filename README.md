# Scoot

Shared scooters for four cities: find one on the map, unlock it, ride it and park it.

**Live:** https://scoot-rho-seven.vercel.app

## What it does

- Four pages from a design by Frontend Mentor, matched at three sizes, in English and Arabic, light and dark
- A map for each city: the scooters that are free, how full they are and how far to walk
- A ride you can take: pick a corner, watch the speed, the distance and the price, park, and keep the receipt
- Jobs to apply for, and a count of the cities people ask for
- No account needed: a visitor becomes a guest, and keeps the rides if they sign up later

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- `unlock()` locks the scooter’s row, so two people pressing at once can’t both have it
- The distance and the price are worked out by `park()` in the database, never taken from the page
- The design’s files are not in this repository, and some of its photos were swapped for others from Unsplash

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `scoot` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
