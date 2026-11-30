# Server code (step 2, not built yet)

A `functions/` folder will hold small server functions once payments and
accounts are added. Cloudflare Pages runs any file there as an API endpoint
(e.g. `functions/api/me.js` answers `/api/me`), so no separate server is needed.

Planned endpoints:

| Endpoint | Purpose |
|---|---|
| `POST /api/checkout-webhook` | Stripe / Lemon Squeezy calls this after a payment. Verifies the signature and records "this account has Pro". |
| `GET /api/me` | Returns the signed-in user and whether they have Pro. `src/pro/pro-gate.js` calls this instead of reading localStorage. |
| `POST /api/progress` | Optional: save lesson progress to the account so it follows the user between devices. |

Secrets (Stripe secret key, webhook signing secret) go in the host's encrypted
environment settings, never in this repository or in a `VITE_` variable.
