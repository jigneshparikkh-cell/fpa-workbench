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

## Step 3: more templates

Add an entry to `src/builder/templates.js`; the builder, preview and `.xlsx`
export pick it up automatically.
