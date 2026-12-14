# maximuspk.com

The Maximus website. Static site built with [Astro](https://astro.build), designed for Cloudflare Pages (free tier). Interactive parts are React islands (Motion for animation) with Tailwind CSS v4 and the shadcn folder conventions, so 21st.dev components can be dropped into `src/components/ui/`.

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
| Interactive components (hero, shader, arcade, proof, vendor collapse, client wall, order journey) | `src/components/ui/*.tsx` |
| Tailwind theme mapped to brand tokens | `src/styles/tailwind.css` |
| Old WordPress URL redirects | `public/_redirects` |
| Security and cache headers | `public/_headers` |

To give another category its own page, fill in its page fields in `categories.ts` and set `page: true`.

To use real photos, pass `src` to `<ArchFrame>`. Photos are shown black and white in an arch crop, per the brand rules.

## Adding a 21st.dev component

1. Paste it into `src/components/ui/` and install its npm dependencies.
2. Swap its colours for brand names (`bg-lapis`, `text-limestone`, `bg-primary` is Terracotta) and its fonts for the default sans (Manrope).
3. Use it in an `.astro` page with a client directive, for example `<MyThing client:visible />`.
4. Honour reduced motion (`useReducedMotion` from `motion/react`).

## Deploy on Cloudflare Pages

1. Cloudflare dashboard, Workers and Pages, Create, Pages, Connect to Git, pick this repo.
2. Framework preset: Astro. Build command `npm run build`. Output directory `dist`.
3. Environment variable `NODE_VERSION` = `22`.
4. Every pull request gets its own preview URL automatically.
5. Custom domain: add `maximuspk.com` and `www.maximuspk.com` in the Pages project. Easiest path is moving the domain's nameservers from Hostinger to Cloudflare (free plan); email records (MX) must be copied across first so hello@ keeps working.

## Forms

Quote and contact forms post to [Web3Forms](https://web3forms.com) (free, 250 submissions a month). Create an access key for hello@maximuspk.com and put it in `web3formsKey` in `src/data/site.ts`. The key is public by design.

### RFQ attachments

Web3Forms only accepts files on its paid plan, so the RFQ builder uploads attachments to Cloudflare R2 instead (free up to 10 GB) and puts download links in the RFQ email. The code is in `functions/api/`. To switch it on:

1. In Cloudflare, create an R2 bucket called `maximus-rfq-files`.
2. In the Pages project, go to Settings, Bindings, add an R2 binding named `RFQ_FILES` pointing to that bucket, and redeploy.
3. Optional: add a lifecycle rule on the bucket to delete files after 180 days.

Until the binding exists, the builder tells the buyer their files did not upload and asks them to email them with their RFQ reference.

## Writing rules

- No em-dashes or en-dashes anywhere in copy.
- Headlines in sentence case.
- No savings percentages. Use "measurable savings, documented quarterly".
