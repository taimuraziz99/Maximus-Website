# maximuspk.com

The Maximus website. Static site built with [Astro](https://astro.build), designed for Cloudflare Pages (free tier).

Brand: Arcade v1.0 (December 2026). Source kit lives in the project files under `brand/maximus-brand-v1/`.

## Run it

```bash
npm install
npm run dev      # local dev server at http://localhost:4321
npm run build    # static output in dist/
npm run preview  # serve dist/ locally
```

Requires Node 22 or later.

## Where things live

| What | File |
| --- | --- |
| Brand colours, type, shape | `src/styles/brand-tokens.css` (brand values on top, semantic names below; components only use the semantic names) |
| Phone, email, address, form key, PDF link | `src/data/site.ts` |
| Proof stats and client logos | `src/data/site.ts` |
| The twelve categories, their pages and FAQs | `src/data/categories.ts` |
| Case studies | `src/data/caseStudies.ts` |
| Logo and symbol | `public/brand/` (always the drawn SVG, never typed text) |
| Old WordPress URL redirects | `public/_redirects` |
| Security and cache headers | `public/_headers` |

To give another category its own page, fill in its page fields in `categories.ts` and set `page: true`.

To use real photos, pass `src` to `<ArchFrame>`. Photos are shown black and white in an arch crop, per the brand rules.

## Deploy on Cloudflare Pages

1. Cloudflare dashboard, Workers and Pages, Create, Pages, Connect to Git, pick this repo.
2. Framework preset: Astro. Build command `npm run build`. Output directory `dist`.
3. Environment variable `NODE_VERSION` = `22`.
4. Every pull request gets its own preview URL automatically.
5. Custom domain: add `maximuspk.com` and `www.maximuspk.com` in the Pages project. Easiest path is moving the domain's nameservers from Hostinger to Cloudflare (free plan); email records (MX) must be copied across first so hello@ keeps working.

## Forms

Quote and contact forms post to [Web3Forms](https://web3forms.com) (free, 250 submissions a month). Create an access key for hello@maximuspk.com and put it in `web3formsKey` in `src/data/site.ts`. The key is public by design.

## Writing rules

- No em-dashes or en-dashes anywhere in copy.
- Headlines in sentence case.
- No savings percentages. Use "measurable savings, documented quarterly".
