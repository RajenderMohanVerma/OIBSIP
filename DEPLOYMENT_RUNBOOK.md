# Crust & Craft — Free Deployment Runbook

**Status (3 Dec 2026, ~5:35 PM IST):** Everything is prepared and verified locally.
Deployment itself is blocked on **two things only Rajender can clear** (see Blockers).
Once both are cleared, the remaining deploy takes ~15 minutes following the steps below.

---

## Blockers

### Blocker 1 — Vercel connector has no team-scope access
Every Vercel project operation (list/create/deploy) via the connected MCP connector
returns **403: "Not authorized: Trying to access resource under scope
rajendermohans-projects"**. The API's own remediation is an `authorize_team_access`
approval link, but that tool is **not exposed** by this MCP server build, and the
real Vercel CLI has no saved login on this machine.
**Rajender must:** approve Vercel team access when Muse presents the authorization
link in chat (or reconnect/approve the Vercel connection's team scope). No token
should ever be pasted into chat.

### Blocker 2 — No hosted MongoDB connection string exists
Searched exhaustively: working tree, full git history, `.env.example` files, README,
docs — the only `MONGODB_URI` anywhere is `mongodb://localhost:27017/crust-and-craft`.
No Atlas account/cluster is reachable from here, and creating one needs Rajender's
own signup + email verification.
**Rajender must:** on his Windows machine, open
`D:\RajenderMohan_MCA\...\Web-Development-and-Designing-Level-3-Pizza-Delivery\server\.env`
— his copy already talks to Atlas (it produced the Atlas IP-whitelist error on
3 Dec) — and share that `MONGODB_URI`. In Atlas → **Network Access**, add
`0.0.0.0/0` (Vercel functions have no fixed IP). If his copy has no Atlas URI either,
create a free M0 cluster at mongodb.com/atlas (10 min) and share its URI instead.

---

## What was prepared & verified locally (3 Dec 2026)

| Item | Result |
|---|---|
| `server/api/index.js` (NEW) | Vercel serverless entry wrapping the Express app, with cached mongoose connection; returns 500 JSON instead of `process.exit()` on DB failure |
| `server/vercel.json` (NEW) | Rewrites all routes to `/api/index.js` |
| `server/src/utils/logger.js` (1 guard) | File log transports skipped when `process.env.VERCEL` is set (serverless FS is read-only); local behaviour unchanged |
| Serverless wrapper end-to-end test (local MongoDB + harness on :5055, `NODE_ENV=production`, `VERCEL=1`) | `/health` ✅ · login `customer@demo.com` → JWT ✅ · `GET /api/pizzas` → 12 pizzas ✅ · create order ✅ · `POST /api/payments/create-order` → **real Razorpay order `order_U7ZGF10mw7YQXF`**, 24895 paise, INR ✅ |
| Seed against local DB | 12 pizzas, 5 coupons, admin + demo customer ✅ (same script runs against Atlas) |
| Server Jest suite | **12/12 pass** (after the logger guard) |
| Client production build | `npm run build` ✅ (dist ~370 KB JS); `VITE_API_URL` bakes in correctly |

No `.env` file was committed or uploaded anywhere. Nothing was pushed to GitHub.

---

## Deploy steps (once both blockers clear)

### 1. Backend → Vercel (project: `crust-and-craft-api`, root = `server/`)
Env vars (production), values from `server/.env` — never paste the Razorpay secret in chat:
- `MONGODB_URI` = the Atlas URI from Blocker 2
- `JWT_SECRET`, `JWT_EXPIRES_IN=7d`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- `CLIENT_URL` = the frontend URL from step 2 (set after the frontend exists; redeploy backend after setting)
- `NODE_ENV=production`

Deploy, note the URL, e.g. `https://crust-and-craft-api.vercel.app`, check `/health`.

### 2. Frontend → Vercel (project: `crust-and-craft`, root = `client/`, framework Vite)
Env vars (production):
- `VITE_API_URL` = `https://crust-and-craft-api.vercel.app/api`
- `VITE_RAZORPAY_KEY_ID` = same Key ID as the server (public, safe in frontend)

Deploy → `https://crust-and-craft.vercel.app`. Then set backend `CLIENT_URL` to this
URL and redeploy the backend (CORS whitelist depends on it).

### 3. Seed the production database
From `server/` with `MONGODB_URI` pointed at Atlas: `npm run seed`
(creates 12 pizzas, 5 coupons, admin from ADMIN_EMAIL/ADMIN_PASSWORD, demo customer
`customer@demo.com / Customer@123`).

### 4. Verify live
Home loads → demo customer login → menu shows 12 pizzas → add to cart → checkout →
Razorpay create-order returns a real `order_...` id → (human) pay in the modal with a
Razorpay test card to see Paid/Confirmed.

### Notes
- Atlas free M0 + Vercel Hobby = ₹0. Hobby functions time out at 10s by default —
  the app's calls are all well under that.
- `express-rate-limit` uses in-memory counters per function instance — fine for a demo.
- Webhooks are optional; to enable, add a Razorpay dashboard webhook pointing at
  `https://crust-and-craft-api.vercel.app/api/payments/webhook`.
