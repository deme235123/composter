# Myidea_BackEnd

## EcoPulse AI chat

The frontend's AI chat calls `POST /api/ai/chat` on this Express server. The server sends requests to the Gemini API, so the API key stays out of browser code.

1. Copy `.env.example` to `.env` in this backend folder.
2. Set `GEMINI_API_KEY` to a Google AI Studio API key. Keep `.env` private; it is ignored by Git.
3. Start this server with `npm run dev`.
4. Start the frontend with `npm run dev`. Vite proxies `/api` requests to `http://localhost:5000` by default; change the proxy target in `vite.config.js` if your backend uses another port.

`GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash`. The chat also lets you switch between `gemini-3.5-flash` and `gemini-3.5-flash-lite`.

## Local test accounts

After setting a valid `MONGO_URI`, run `npm run setup:test-accounts` from this backend folder. It creates the test profile and admin only if those email addresses do not already exist; it does not clear or change existing records. The email addresses and passwords are in the ignored local `.env` file.

## Stripe Checkout

Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLIENT_URL`, `STRIPE_CURRENCY`, `STRIPE_PRICE_AMOUNT`, and `ECOPULSE_INITIAL_STOCK` in the backend environment. `STRIPE_CURRENCY` defaults to `gel`; use a supported alternative such as `usd` if your Stripe account cannot process GEL. Keep `VITE_CHECKOUT_CURRENCY` and `VITE_CHECKOUT_PRICE` on the frontend display in sync with the backend amount/currency. The checkout endpoint is `POST /api/payments/create-checkout-session`; Stripe returns customers to the frontend home page. Configure the Stripe endpoint `POST /api/payments/webhook` for `checkout.session.completed`. Signed, paid sessions create an order and update inventory in one MongoDB transaction; the event is idempotent by Stripe Checkout Session ID. The authenticated purchase-history endpoint is `GET /api/orders/me`.

For Vercel, deploy this folder as a separate project and use its included `vercel.json`. Configure a replica-set MongoDB deployment such as Atlas because payment recording uses a database transaction.
