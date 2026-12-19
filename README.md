# Myidea_BackEnd

## EcoPulse AI chat

The frontend's AI chat calls `POST /api/ai/chat` on this Express server. The server sends requests to the Gemini API, so the API key stays out of browser code.

1. Copy `.env.example` to `.env`. Keep `.env` private; it is ignored by Git.
2. Set `GEMINI_API_KEY` to a Google AI Studio API key.
3. Run `npm install`, then `npm run dev` (server, port 3000).
4. In a second terminal run `npm run dev:web` (page). Vite proxies `/api` requests to the server.

`GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash`. The chat also lets you switch between `gemini-3.5-flash` and `gemini-3.5-flash-lite`.

## Local test accounts

After setting a valid `MONGO_URI`, run `npm run setup:test-accounts` from this backend folder. It creates the test profile and admin only if those email addresses do not already exist; it does not clear or change existing records. The email addresses and passwords are in the ignored local `.env` file.

## Stripe Checkout

Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLIENT_URL`, `STRIPE_CURRENCY`, `STRIPE_PRICE_AMOUNT`, and `ECOPULSE_INITIAL_STOCK` in the backend environment. `STRIPE_CURRENCY` defaults to `gel`; use a supported alternative such as `usd` if your Stripe account cannot process GEL. Keep `VITE_CHECKOUT_CURRENCY` and `VITE_CHECKOUT_PRICE` on the frontend display in sync with the backend amount/currency. The checkout endpoint is `POST /api/payments/create-checkout-session`; Stripe returns customers to the frontend home page. Configure the Stripe endpoint `POST /api/payments/webhook` for `checkout.session.completed`. Signed, paid sessions create an order and update inventory in one MongoDB transaction; the event is idempotent by Stripe Checkout Session ID. The authenticated purchase-history endpoint is `GET /api/orders/me`.

## Deploy to Vercel

Import this repository as one project; `vercel.json` builds the page and serves the API from the same address. Add the variables from `.env.example` in the project settings (`PORT` and `TEST_*` are not needed), with `CLIENT_URL` set to the project's address. Use a replica-set MongoDB deployment such as Atlas, because payment recording uses a database transaction. In Stripe, add a webhook for `checkout.session.completed` pointing to `https://<your-domain>/api/payments/webhook`.
