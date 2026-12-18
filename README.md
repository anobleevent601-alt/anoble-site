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
  - `src/lib/rms/current-rms.ts`: the Current RMS mapping, stubbed until the API key arrives.
- `src/data/work.ts`: case studies (placeholders).
- `src/components/QuoteProvider.tsx`: quote list, production shortlist and event dates, saved in the browser.
- API routes: `/api/quote` (validates, re-reads prices from the saved catalogue, emails the team and a confirmation to the customer), `/api/enquiry` (production shortlist and "start a project" briefs).

## Environment variables

| Name | What |
| --- | --- |
| `QUOTE_INBOX` | Team email that receives quote requests and enquiries (Tony) |
| `RESEND_API_KEY` | Email sending. Without it, emails are only logged |
| `EMAIL_FROM` | e.g. `A Noble Event <quotes@anobleevent.com.au>` (domain must be verified in Resend) |
| `CURRENT_RMS_SUBDOMAIN` | Their Current RMS subdomain |
| `CURRENT_RMS_API_KEY` | API key from an admin user |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when a Vercel Blob store is connected to the project |
| `CRON_SECRET` | Any long random string; Vercel sends it to the sync job |
| `NEXT_PUBLIC_SITE_LIVE` | `true` at launch. Until then every page is `noindex` and shows a preview banner |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL |

## Still to do

- Real photos (all images are labelled placeholders) and case study copy.
- Current RMS mapping in `fetchCatalogFromRms()` once the API key arrives; "web" tag to choose online stock.
- File uploads on the quote form are listed by name only; storing them needs blob storage (e.g. Vercel Blob).
- Hire terms, About copy, opening hours, social links.
- Phase 2: accounts, saved quotes, trade pricing.
