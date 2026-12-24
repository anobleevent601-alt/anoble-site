# A Noble Event website

Custom Next.js site with a built-in hire shop (quote requests, no online payment). Deploys on Vercel; the client's GoDaddy domain points at it at launch.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build check
```

## How it fits together

Client decisions (17 Dec 2026): no stock availability is shown anywhere, every item is quotable; quote requests go by email to the team, who negotiate, book and invoice themselves; nothing is written into Current RMS.

- `src/config/site.ts`: business details and **every unconfirmed client rule** (prices shown, "Price on request" label, GST, damage waiver, delivery zones and postcodes, quote turnaround, launch). Search for `TODO(client)`.
- **Catalogue (stock, prices, images, tags)** comes from Current RMS, but pages never call Current RMS directly, so the site stays up when Current RMS is down:
  - `/api/cron/sync-catalog` copies the catalogue out of Current RMS into one JSON file in Vercel Blob (`catalog/latest.json`). It runs daily from `vercel.json` (Hobby plan limit; hourly on Pro), or by hand with `curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/sync-catalog`.
  - If Current RMS is down, or returns an empty or much smaller list, the sync stops and the last good copy stays.
  - `src/lib/catalog/` reads that saved copy (cached 15 minutes). Until the first sync, it uses the sample catalogue in `src/data/catalog.ts`.
  - `src/lib/rms/current-rms.ts`: reads products from Current RMS (GET only, the site never writes to Current RMS) and maps them to the site's catalogue: product group -> category, rental rate -> price ($0 = price on request), tags -> themes/colours/featured, icon -> image, default accessories.
  - On a preview deployment, open `/api/rms-check` for a read-only test (counts, groups, sample products). It is switched off on production.
  - Check a connection without saving anything: `curl -H "Authorization: Bearer $CRON_SECRET" "https://<site>/api/cron/sync-catalog?dry=1"`.
  - `CATALOG_RULES` in `src/config/site.ts` hides set build stock (whole RMS groups, or products tagged `no-web` / `set-build`). Tag convention in RMS: `web`, `theme:<Name>`, `colour:<Name>`, `featured`, `no-web`.
  - `SEASONS` in `src/config/site.ts` pushes a theme to the front for a date window (Easter, EOFY, Halloween, Melbourne Cup, Christmas).
- `src/data/copy.ts`: site copy from Jodie's notes (services, about, team, clients, sustainability, anti-slavery).
- `src/data/partners.ts`: partner and client logos (files in `public/partners/`). Add a logo by dropping the file in and adding one line.
- `src/data/work.ts`: case studies (placeholders).
- `HOME_HERO` in `src/config/site.ts`: the full-size home page photo (to come).
- `src/components/QuoteProvider.tsx`: quote list, production shortlist and event dates, saved in the browser.
- API routes: `/api/quote` (validates, re-reads prices from the saved catalogue, emails the team and a confirmation to the customer), `/api/enquiry` (production shortlist, "start a project" briefs and activation custom quotes).
- Bot check: Cloudflare Turnstile on every form (`src/components/Turnstile.tsx`, verified in `src/lib/turnstile.ts`). Off until both Turnstile keys are set.
- Unfinished quote reminder: when a customer types their email on the quote form (box ticked by default, they can untick), `/api/quote/draft` saves their list to Blob `drafts/`. `/api/cron/quote-reminders` (daily, 9am Brisbane) sends one reminder email after 24 hours with a restore link (`/quote?restore=<id>`). Sending the quote deletes the draft; drafts are removed after 14 days.
- Instagram: `src/components/InstagramFeed.tsx` under Our work. Reads `INSTAGRAM_FEED_URL` (a JSON feed from a service such as Behold.so), refreshed hourly; placeholder tiles link to the profile until it's set.
- SEO: keyword titles and canonicals per page, Organization/LocalBusiness JSON-LD in the layout, Product + Breadcrumb JSON-LD on item pages, `og.png`, sitemap.

## Environment variables

| Name | What |
| --- | --- |
| `QUOTE_INBOX` | Overrides the team inbox for quotes and enquiries (default info@anobleevent.com.au) |
| `RESEND_API_KEY` | Email sending. Without it nothing is delivered and the forms say so (only `npm run dev` logs emails and carries on) |
| `EMAIL_FROM` | e.g. `A Noble Event <quotes@anobleevent.com.au>` (domain must be verified in Resend) |
| `CURRENT_RMS_SUBDOMAIN` | `anobleevent` |
| `CURRENT_RMS_API_KEY` | API key from an admin user |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when a Vercel Blob store is connected to the project |
| `CRON_SECRET` | Any long random string; Vercel sends it to the sync job |
| `NEXT_PUBLIC_SITE_LIVE` | `true` at launch. Until then every page is `noindex` and shows a preview banner |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (bot check on forms) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key |
| `INSTAGRAM_FEED_URL` | JSON feed URL for the Instagram grid (e.g. Behold.so) |

## Still to do

- Real photos (all images are labelled placeholders) and case study copy.
- Check the Current RMS mapping against real data (first dry run); tag online stock `web` in Current RMS; confirm group -> department mapping (`CATALOG_RULES.departmentByGroup`).
- Files on the quote form go to the team as email attachments (up to 5, 4 MB in total; big photos are shrunk in the browser). The site keeps no copy.
- Hire terms, opening hours, home hero photo, team headshots, bios for Amy and Darryn.
- Logos for AWS, Dark Horse and Coca-Cola; transparent versions of logos with solid backgrounds.
- Phase 2: accounts, saved quotes, trade pricing.
