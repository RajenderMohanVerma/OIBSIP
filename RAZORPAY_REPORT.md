# Razorpay Integration — Audit & Fix Report

**Project:** Crust & Craft (OIBSIP Level 3 — Pizza Delivery Application)
**Date:** 3 Dec 2026
**Verdict:** The Razorpay integration code was **already fully implemented** — server and client. It only *looked* broken because (1) no real Razorpay keys exist anywhere (both `.env` files hold dummy values), so every online payment failed, and (2) the failure was ugly and misleading (HTTP 401 "Internal server error"), so it seemed like Razorpay "wasn't added at all". The failure-path bugs are now fixed, and the complete flow is verified working with a stubbed Razorpay API. **The one remaining step is Rajender's: add real Razorpay Test Mode keys (see Section E).**

---

## A. What already existed (verified by reading the code — no changes needed)

**Server (`server/`)**
- `razorpay` npm package in `package.json` (`^2.9.4`; installed version 2.9.8 in `node_modules`).
- `src/controllers/paymentController.js` with three endpoints:
  - `POST /api/payments/create-order` — creates a Razorpay order from the **server-side** Order record (amount = `totalAmount × 100` paise, currency INR, receipt = order number), stores `razorpayOrderId` on the order. Owner-only, refuses already-paid and non-razorpay orders.
  - `POST /api/payments/verify` — HMAC-SHA256 signature verification with `RAZORPAY_KEY_SECRET` over `razorpay_order_id|razorpay_payment_id`; only then marks the order `paymentStatus: 'paid'`, `orderStatus: 'confirmed'`, and stores payment id + signature. Includes an idempotency check.
  - `POST /api/payments/webhook` — verifies `x-razorpay-signature`, handles `payment.captured` (with amount cross-check) and `payment.failed`.
- `src/models/Order.js` — stores `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`; `paymentMethod` enum includes `'razorpay'`; orders are created with `paymentStatus: 'pending'` for Razorpay.
- `src/routes/payments.js` — routes mounted (create-order/verify behind JWT auth; webhook public with raw-body parser). `src/app.js` mounts `/api/payments` and pre-parses the webhook body as raw.
- `src/config/validateEnv.js` — treats Razorpay vars as optional and warns (doesn't crash) when missing.
- Existing Jest test: *"POST /api/payments/create-order — returns 503 without Razorpay credentials"* — passes.

**Client (`client/`)**
- `index.html` loads `https://checkout.razorpay.com/v1/checkout.js`.
- `src/services/index.js` — `paymentService.createOrder()` / `paymentService.verify()`.
- `src/pages/CheckoutPage.jsx` — the full correct flow: create app order → `POST /payments/create-order` → open the real Razorpay modal (`new window.Razorpay({...})` with server-returned `keyId`, `order_id`, amount, prefill, theme) → in the success `handler`, send `razorpay_order_id / razorpay_payment_id / razorpay_signature` to `POST /payments/verify` → only after verification clears the cart and shows confirmation. Also handles `payment.failed` and modal-dismiss. COD flow is separate and untouched.

## B. What was missing / broken (found by live testing)

1. **No real keys (root cause).** `server/.env` and `client/.env` contain only dummy values (`rzp_test_dummy1234567890` / `dummysecret...`). With those, the Razorpay API rejects order creation with **401 "Authentication failed"** (confirmed by calling the SDK directly).
2. **Razorpay SDK errors were mangled into a misleading failure.** The SDK throws plain objects `{ statusCode, error: { description } }` with **no `.message`**. The controller passed them to the global error handler, so the API returned **HTTP 401 with "Internal server error"** (a 401 looks like a login/JWT problem!) and the server log printed `Razorpay create-order error: undefined`. In the UI the customer just saw a generic failure — this is why the integration looked absent/broken.
3. **Dummy keys were not recognised as "not configured".** The config check only rejected placeholders containing `your_key` / `your_razorpay`. The shipped dummy values sailed through, so instead of the clean 503 "Razorpay is not configured" response (which the client has a graceful fallback for), users hit the live API and got the mangled 401 above.
4. **Webhook signature verification used re-serialised JSON.** `handleWebhook` verified the HMAC against `JSON.stringify(req.body)` instead of the exact raw payload Razorpay sent; key-order/whitespace differences can make valid webhooks fail verification.
5. **Signature comparison was not constant-time** (`!==` on hex strings) in both verify and webhook handlers. Minor hardening issue.
6. **Local env drift:** `client/.env` pointed `VITE_API_URL` at an expired tunnel URL and `server/.env` `CLIENT_URL` at the same tunnel, so local browser calls would fail CORS/API routing. (Not a code bug — environment state from the earlier demo.)

## C. Files changed (local only — nothing pushed, nothing deployed)

| File | Change |
|---|---|
| `server/src/controllers/paymentController.js` | Added `isPlaceholderValue()` helper (empty / `your_key` / `your_razorpay` / `your_webhook` / `dummy` / `placeholder` ⇒ treated as not configured) and used it in `getRazorpay()`, `verifyPayment()` and `handleWebhook()`. Wrapped `razorpay.orders.create()` in its own try/catch that translates SDK errors into a clear **502** — *"Razorpay could not create a payment order: Authentication failed. Please verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env."* — and logs the real description. Webhook now verifies against `req.rawBody`. Both signature checks now use `crypto.timingSafeEqual` (via a `signaturesMatch()` helper). |
| `server/src/routes/payments.js` | Webhook middleware now stores the exact raw payload on `req.rawBody` before JSON-parsing it, and returns 400 on malformed JSON. |
| `server/.env` | `CLIENT_URL` set back to `http://localhost:5173` for local testing (Razorpay dummy values left as-is — they are Rajender's to replace). |
| `client/.env` | `VITE_API_URL` set back to `http://localhost:5000/api`. |

The COD flow and all other behaviour are unchanged.

## D. How it was tested (all local: MongoDB + backend :5000 + Vite :5173)

1. **Baseline API test (dummy keys, before fix):** login as `customer@demo.com` → create order (paymentMethod `razorpay`) → `POST /payments/create-order` returned **401 "Internal server error"**; direct SDK call confirmed Razorpay itself answers 401 "Authentication failed" for the dummy keys.
2. **After fix (dummy keys):** same call now returns **503 "Razorpay is not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your .env file."** — the graceful path.
3. **Full success path with a stubbed Razorpay module** (the `razorpay` package was replaced in the require cache by a fake whose `orders.create` returns a fixed order; fake-but-real-shaped test keys in env): 
   - create-order → **200**, `razorpayOrderId` returned, amount **33295 paise = ₹332.95 order total — exact match**;
   - verify with a **wrong** signature → **400 "Signature mismatch"**;
   - verify with the **correct** HMAC signature → **200**, order became `paymentStatus: paid`, `orderStatus: confirmed`, `razorpayPaymentId` stored;
   - webhook `payment.captured` with a valid raw-body signature → **200**; with a bad signature → **400**. ✅ (This also proves the raw-body fix.)
4. **Existing test suite:** `npm test` — **12/12 pass**, before and after the changes.
5. **Real UI exercise (Playwright, local stack):** logged in as the demo customer → Menu → Customize → Add → Cart → Proceed to Checkout (Razorpay selected by default, button read **"Pay ₹416.95 via Razorpay"**) → clicked Pay. Because the server has dummy keys, create-order returned 503 and the UI showed the toast *"Razorpay is not yet configured on the server. Falling back to COD order confirmation."* and placed the order, with the confirmation page honestly showing **Payment Status: Payment Pending**. So with dummy keys the app degrades gracefully instead of erroring.
   - **Environment caveat:** inside this sandbox VM, Chromium cannot reach the public internet, so `checkout.razorpay.com/v1/checkout.js` failed to load here (`window.Razorpay` undefined) and the Razorpay modal could not be opened in this environment. The client code handles that case with a clear toast. On a normal machine/browser the script loads fine — **the modal step is the one part that can only be exercised with real test keys on a normal network** (next section).

## E. What Rajender must do to make real test payments work

1. Create a free account at **https://razorpay.com** (sign up → in the Dashboard, stay in **Test Mode** — toggle at the top).
2. In the Razorpay Dashboard (Test Mode): **Settings → API Keys → Generate Key**. You get a **Key ID** (`rzp_test_...`) and a **Key Secret**. Save the secret immediately — it is shown only once.
3. Put them in **`server/.env`**:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=<redacted>
   ```
4. Put the **same Key ID** in **`client/.env`**:
   ```
   VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxx
   ```
5. **Restart both** the backend (`npm run dev` in `server/`) and the frontend (`npm run dev` in `client/`) — Vite reads env only at startup.
6. Test: log in as the demo customer, order a pizza, choose **Razorpay Online Payment**, click Pay — the Razorpay test modal opens. Pay with Razorpay's test instruments (shown on the test checkout itself), e.g. test card `4111 1111 1111 1111`, any future expiry/CVV, and choose the "success" outcome on the simulated bank page; or use the test UPI flow. The app will then verify the signature on the server and mark the order **Paid / Confirmed**.
7. **Optional (webhooks):** not needed for the basic flow — the `/verify` call already confirms payments. To use webhooks later, expose the backend publicly (e.g. a tunnel), add a webhook in the Razorpay Dashboard pointing at `<public-url>/api/payments/webhook` for `payment.captured`/`payment.failed`, and put its secret in `server/.env` as `RAZORPAY_WEBHOOK_SECRET`.

**Safety notes:** never commit real keys to GitHub; the secret belongs only in `server/.env`. Test Mode keys cannot move real money. Go-live (real payments) requires KYC/business activation in Razorpay and `rzp_live_` keys — out of scope for this internship demo.

---

## F. Real keys configured + live API verification (3 Dec 2026, later the same day)

Rajender created his own Razorpay account and supplied **Test Mode** keys. They were written into `server/.env` (`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`) and `client/.env` (`VITE_RAZORPAY_KEY_ID`); key ID in use: `rzp_test_U7...` (secret never printed anywhere). Backend and frontend were restarted, then the integration was verified **against Razorpay's real API** (this VM can reach `api.razorpay.com` — an unauthenticated probe returns Razorpay's 401):

1. **Login** as demo customer `customer@demo.com` → 200, token received.
2. **App order** (Pepperoni Perfection, Small/Thin, paymentMethod `razorpay`) → 201, total **₹332.95**, `paymentStatus: pending`, order number `CC-MX7HU8J7-82F73C`.
3. **`POST /api/payments/create-order`** → **200** with a genuine Razorpay order: **`order_U7Z0Q0mzqppn5V`**, amount **33295 paise** (exact match to the ₹332.95 total), currency INR, and the server returned the configured `keyId` (`rzp_test_U7...`).
4. **Independent confirmation:** fetching that order directly from `https://api.razorpay.com/v1/orders/order_U7Z0Q0mzqppn5V` with the account credentials returned the same order from Razorpay's own servers — `amount 33295`, `currency INR`, `status "created"`, `receipt "CC-MX7HU8J7-82F73C"`. The keys are genuinely accepted; this was not a stub.
5. **`POST /api/payments/verify` with a bad signature** → **400** "Payment verification failed. Signature mismatch." ✅
6. **`POST /api/payments/verify` with the correct HMAC** (computed with the configured secret over `razorpayOrderId|paymentId`, using a test payment id) → **200** "Payment verified successfully"; the order then read back as `paymentStatus: paid`, `orderStatus: confirmed`, with `razorpayOrderId` stored. ✅ (Only the browser checkout-modal step itself remains unexercised — it needs a human completing a test payment in the Razorpay modal; the modal opens with exactly the verified `keyId` + `order_id` above.)
7. **Jest suite:** `npm test` in `server/` → **12/12 passed** (including the "503 without Razorpay credentials" test, which clears the env vars itself).

**Status: the Razorpay integration is fully configured with Rajender's real Test Mode keys and verified end-to-end against the live Razorpay API.** Remaining for a full human test: open the app, order with Razorpay, and pay in the modal with a Razorpay test card/UPI. Nothing was pushed to GitHub or deployed.
