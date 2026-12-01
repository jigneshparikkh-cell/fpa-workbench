# Launch plan

## Step 1: real website project ✅ (this repository)

## Step 1b: free hosting (next)

Recommended: **Cloudflare Pages**, free plan.

- Connect this GitHub repository in the Cloudflare dashboard.
- Build command `npm run build`, output folder `dist`, Node 22.
- Every push to `main` deploys; every pull request gets its own preview link.
- Add a custom domain later (domain not chosen yet; avoid "Excel" in it).

Why not the others: Vercel's free Hobby plan is for non-commercial use only, so
it would have to be paid before Pro goes on sale. Netlify's free plan works but
meters usage with credits. GitHub Pages can't run the server functions step 2 needs.

## Step 2: accounts and the $24 one-time Pro

Blockers before taking money:

- [ ] Engine licence decided and applied (docs/LICENSING.md)
- [ ] Checkout: Lemon Squeezy (handles sales tax/VAT for you as merchant of record) or Stripe (lower fees, you handle tax)
- [ ] Accounts: sign-in by email link (e.g. Clerk, Supabase Auth or Cloudflare Access) so a purchase is tied to a person
- [ ] Webhook in `functions/` (docs/SERVER-FUNCTIONS.md) that records Pro after payment, and `GET /api/me`
- [ ] `src/pro/pro-gate.js`: `isPro()` asks the server; set `VITE_PRO_TEST_UNLOCK=false`
- [ ] Privacy policy, terms, refund policy pages
- [ ] Move lessons to real URLs for search (docs/ARCHITECTURE.md, "Known limits")

## Bundle: Pro for all three products ($49 one-time, agreed 2026-12-01)

Formula Workbench Pro ($24), FP&A Workbench Pro ($24) and Valuation Workbench
Pro ($24) together for $49, about 32% off buying all three ($72). This
replaces the earlier $39 Excel + FP&A bundle, which is no longer offered.
The Pro dialog on every site shows a "Get all three" option (`VITE_BUNDLE_*`
in `.env.example`); it says "coming soon" until a checkout link is set.

Upgrades (agreed 2026-12-01): the upgrade price is whatever is left of $49
after what the person has already paid, so nobody pays more than $49 in total.

| Already owns | Already paid | Upgrade to all three |
|---|---|---|
| One product | $24 | $25 |
| Two products, bought separately | $48 | $1 |
| The old $39 Excel + FP&A bundle | $39 | $10 |

Before selling it:

- [ ] One account system shared by all three sites (same sign-in provider and user id)
- [ ] The webhook records which products a purchase covers (`excel`, `fpa`, `valuation`) and the amount paid
- [ ] `isPro()` on each site asks the shared server whether this user owns that product
- [ ] Bundle checkout product in Lemon Squeezy or Stripe, with its link in `VITE_BUNDLE_CHECKOUT_URL`
- [ ] Upgrade checkout that charges $49 minus what the buyer has already paid

## Commentary coach AI feedback (Pro)

- [ ] Deploy the grading service from [AI-GRADING.md](AI-GRADING.md) with the API key on the server only
- [ ] Set `VITE_COACH_API_URL`
- [ ] The service checks the Pro licence and rate-limits each user
- [ ] Privacy policy says commentary text is sent to an AI provider for grading

## Step 3: more templates

Add an entry to `src/builder/templates.js`; the builder, preview and `.xlsx`
export pick it up automatically.
