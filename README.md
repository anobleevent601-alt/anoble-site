# A Noble Event website

Custom Next.js site with a built-in hire shop (quote requests, no online payment). Deploys on Vercel; the client's GoDaddy domain points at it at launch.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build check
```

## How it fits together

- `src/config/site.ts`: business details and **every unconfirmed client rule** (prices shown, "Price on request" label, GST, damage waiver, delivery zones and postcodes, quote turnaround, launch). Search for `TODO(client)`.
- `src/lib/rms/`: the stock system layer. Pages only use `rms()` and the types in `types.ts`.
  - `mock.ts`: sample stock and fake availability (default).
  - `current-rms.ts`: Current RMS (OnRent Events) client, stubbed until we have an API key and docs. Set `RMS_PROVIDER=current-rms` to switch.
- `src/data/catalog.ts`, `src/data/work.ts`: sample products and case studies (placeholders, not real stock).
- `src/components/QuoteProvider.tsx`: quote list, production shortlist and event dates, saved in the browser.
- API routes: `/api/availability`, `/api/quote` (validates, re-reads prices server-side, creates the draft opportunity, emails team + customer), `/api/enquiry` (production shortlist and "start a project" briefs).

## Environment variables

| Name | What |
| --- | --- |
| `RMS_PROVIDER` | `mock` (default) or `current-rms` |
| `CURRENT_RMS_SUBDOMAIN` | Their Current RMS subdomain (`anobleevent`) |
| `CURRENT_RMS_API_KEY` | API key from an admin user |
| `RESEND_API_KEY` | Optional. Without it, emails are only logged |
| `EMAIL_FROM` | e.g. `A Noble Event <quotes@anobleevent.com.au>` |
| `QUOTE_INBOX` | Where quote requests go (defaults to the site email) |
| `NEXT_PUBLIC_SITE_LIVE` | `true` at launch. Until then every page is `noindex` and shows a preview banner |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL |

## Still to do

- Real photos (all images are labelled placeholders) and case study copy.
- Current RMS mapping once the API key and docs arrive; "web" tag to choose online stock.
- File uploads on the quote form are listed by name only; storing them needs blob storage (e.g. Vercel Blob).
- Hire terms, About copy, opening hours, social links.
- Phase 2: accounts, saved quotes, trade pricing.
