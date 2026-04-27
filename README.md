# Pixie's Pantry Full Storefront + Stripe/Discord Automation

This package includes a complete static storefront page system plus a Node/Express backend for Stripe Checkout and Discord order notifications.

## What is included

### Frontend pages
- index.html
- clinical-index.html
- shop.html
- bundles.html
- checkout.html
- success.html
- cancel.html
- audit.html
- dme-standards.html
- cleaning.html
- compatibility.html
- build-a-bong.html
- partners.html
- brands.html
- authorized-dealer.html
- education.html
- support.html
- faq.html
- warranty.html
- contact.html
- compliance.html
- shipping.html
- returns.html
- privacy.html
- affiliate-disclosure.html
- cart.html
- 10 cluster pages
- sample bundle detail pages

### Backend
- backend/server.js
- backend/package.json
- backend/.env.example
- backend/vercel.json

## Frontend deployment
Upload everything in `frontend/` to your static host or GitHub Pages repo.

Set the checkout API base in `frontend/config.example.js`:

```js
window.PIXIES_API_BASE = 'https://checkout.pixiespantryshop.com';
```

Rename it to `config.js` if desired and update the script references, or keep the included file name.

## Backend deployment
Deploy `backend/` to Vercel, Render, Railway, or another Node host.

Install locally:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Required environment variables:

```env
STRIPE_SECRET_KEY=sk_live_or_test_key
STRIPE_WEBHOOK_SECRET=whsec_from_stripe
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
FRONTEND_URL=https://shop.pixiespantryshop.com
ALLOWED_ORIGINS=https://shop.pixiespantryshop.com,https://pixiespantryshop.com
```

## Stripe webhook
Create a Stripe webhook endpoint pointing to:

```text
https://checkout.pixiespantryshop.com/stripe-webhook
```

Listen for:

```text
checkout.session.completed
```

Paste the webhook signing secret into `STRIPE_WEBHOOK_SECRET`.

## Important
This is not a WooCommerce plugin ZIP. It is a static storefront + standalone secure checkout backend. You can link to it from WordPress/WooCommerce, or it can replace the GitHub static storefront.

For direct WordPress plugin upload, the code needs to be converted into a WooCommerce plugin.
