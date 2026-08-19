# Furniture Inventory

A minimalist furniture inventory catalog. Grid with filters and near-instant stock
updates; a View/Edit switch reveals controls to sell stock, edit items, delete
items, and add new items with image uploads. There is no login of any kind —
anyone with the link can toggle Edit mode, by design.

**Stack:** Next.js 14 (App Router) + TypeScript + Tailwind · Supabase (Postgres +
Realtime, data store) · Cloudinary (image uploads) · deployed to Cloudflare Workers.

Every piece of this stack is free forever, requires no credit card, and has no
trial period that later starts charging — see "Why this stack" below for the
research behind each choice.

## 1. Prerequisites

- Node.js 18+
- A free [Supabase](https://supabase.com) account
- A free [Cloudinary](https://cloudinary.com) account
- A free [Cloudflare](https://dash.cloudflare.com) account (only needed for deploy)

## 2. Create the Supabase project

1. Go to supabase.com → **New project** → pick a name, database password (save it),
   region, and the **Free** plan.
2. Once it's provisioned, open **Project Settings → API** and copy:
   - `Project URL`
   - `anon public` key
   - `service_role` key (keep this one secret — never put it in client code)
3. Open the **SQL Editor**, and run every file in
   [`supabase/migrations/`](supabase/migrations/), in filename order. This creates
   the `items` table, enables Row Level Security, and turns on Realtime for it.
   (Vendor/category filter and autocomplete options are derived live from the
   items already in the catalog — there's no separate lookup table to keep in
   sync.)

## 3. Create the Cloudinary account

1. Sign up free at cloudinary.com (no credit card).
2. On the dashboard home page, copy `Cloud name`, `API Key`, and `API Secret`.

## 4. Configure environment variables

Copy the example file and fill in the values from steps 2–3:

```bash
cp .env.local.example .env.local
```

| Variable | Where it comes from |
| --- | --- |
| `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (secret, server-only) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary dashboard |

## 5. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The grid should load; flip the **View/Edit** switch
(top right) and you should be able to sell stock, edit items, delete items, and
add new items with an image — no login required.

## 6. Deploy to Cloudflare Workers

The project uses [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare), the
current recommended way to run a full Next.js app (Node.js runtime, App Router,
ISR, image optimization) on Cloudflare Workers.

```bash
npx wrangler login          # once, opens a browser to log into your Cloudflare account
npm run cf:deploy           # builds with OpenNext and deploys to Workers
```

Load the environment variables as encrypted secrets (never commit real values):

```bash
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_ANON_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put CLOUDINARY_CLOUD_NAME
npx wrangler secret put CLOUDINARY_API_KEY
npx wrangler secret put CLOUDINARY_API_SECRET
```

`NEXT_PUBLIC_*` variables are baked in at build time, so set them in your shell (or
a `.env` picked up by the build) before running `npm run cf:deploy`.

You can also connect the GitHub repo to Cloudflare's dashboard for automatic
deploys on every push instead of deploying manually.

**Cloudflare Workers free-plan note:** requests default to a small CPU-time budget
per request (waiting on network calls to Supabase/Cloudinary doesn't count against
it, only actual JS computation does). If you ever see `Worker exceeded CPU limit`
errors under real usage, raise `limits.cpu_ms` in `wrangler.jsonc` — this is still
free, just needs to be requested explicitly.

## 7. Supabase free-project pausing

Free Supabase projects pause automatically after 7 days with no activity. If the
app stops loading data after a quiet week, go to your Supabase dashboard and click
**Resume project** — no data is lost, it just needs a manual wake-up. A free
uptime pinger (e.g. UptimeRobot) hitting your Supabase URL periodically can prevent
this if it becomes annoying.

## 8. Alternative: running with Docker

A `Dockerfile` is included as a portability option if you ever want to self-host
this on your own server instead of Cloudflare:

```bash
docker build -t furniture-inventory .
docker run -p 3000:3000 --env-file .env.local furniture-inventory
```

Supabase itself can also be fully self-hosted via its official
[docker-compose setup](https://supabase.com/docs/guides/self-hosting/docker) if you
ever want to stop depending on Supabase Cloud entirely. Neither of these are
required for the recommended Cloudflare + Supabase Cloud path above.

## 9. Security notes

- `SUPABASE_SERVICE_ROLE_KEY` and `CLOUDINARY_API_SECRET` are only ever read
  server-side (`src/lib/supabase/server.ts`, `src/lib/cloudinary.ts`), imported
  exclusively from API route handlers — never from client components.
- **There is no access control on writes.** The View/Edit switch is a display-only
  toggle with no login behind it — anyone who can reach the site's API routes can
  create, edit, sell, or delete items. This was a deliberate choice for this
  deployment; add a real auth check in the `/api/*` route handlers before this
  goes anywhere the public shouldn't be able to write.

## Manual verification checklist

Once your own Supabase/Cloudinary projects are wired up, verify:

- [ ] Public grid loads items with image, vendor, SKU, category, quantity, finish
- [ ] Vendor/Category filters and SKU/description search work
- [ ] Selling stock or editing an item in one browser tab reflects in another tab
      within a couple seconds (Realtime)
- [ ] The View/Edit switch toggles the sell/edit/delete controls, no login needed
- [ ] The +/− steppers bump quantity by 1, and typing a new number in the field
      saves it as the absolute stock count on blur
- [ ] Editing an item updates its fields, including suggested sell price (KYD)
- [ ] Deleting an item asks for confirmation before it disappears
- [ ] Adding an item with a brand-new vendor/category adds it to the filter list
- [ ] Adding an item uploads and displays an image via drag/drop and via file picker

## Why this stack (free-tier research)

Every service here was chosen after actively ruling out ones with hidden costs:

- **Vercel** and **GitHub Pages** were ruled out for hosting — both explicitly
  restrict their free tiers to personal/non-commercial use.
- **Firebase Storage**, **Google Cloud Storage**, and **Cloudflare R2** were ruled
  out for images — as of February 2026 all three require a linked credit card to
  enable, even within their free quotas.
- **Render's free Postgres** was ruled out — it's deleted after 30 days (+ 14-day
  grace period) unless upgraded, which is a trial in disguise.
- **Supabase**, **Cloudinary**, **Cloudflare Workers**, and **GitHub** all confirmed:
  free forever, no credit card, explicit permission for commercial/production use.
