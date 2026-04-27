import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2025-08-27.basil' });
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://shop.pixiespantryshop.com';
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || '';
const allowedOrigins = (process.env.ALLOWED_ORIGINS || FRONTEND_URL).split(',').map(s => s.trim());

app.use((req, res, next) => {
  if (req.originalUrl === '/stripe-webhook') return next();
  express.json({ limit: '1mb' })(req, res, next);
});
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)), credentials: false }));

function cleanCart(cart) {
  if (!Array.isArray(cart) || cart.length === 0) throw new Error('Cart is empty.');
  return cart.map(item => {
    const name = String(item.name || '').slice(0, 120);
    const sku = String(item.sku || '').slice(0, 80);
    const quantity = Math.max(1, Math.min(99, Number(item.quantity || 1)));
    const price = Math.round(Number(item.price || 0));
    if (!name || !sku || price < 50) throw new Error('Invalid cart item.');
    return { name, sku, quantity, price };
  });
}

app.get('/health', (_, res) => res.json({ ok: true, service: 'pixies-stripe-discord-backend' }));

app.post('/create-checkout-session', async (req, res) => {
  try {
    const customer = req.body.customer || {};
    const cart = cleanCart(req.body.cart);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: customer.email,
      phone_number_collection: { enabled: true },
      shipping_address_collection: { allowed_countries: ['US'] },
      line_items: cart.map(item => ({
        quantity: item.quantity,
        price_data: {
          currency: 'usd',
          unit_amount: item.price,
          product_data: { name: item.name, metadata: { sku: item.sku } }
        }
      })),
      metadata: {
        customer_name: String(customer.name || '').slice(0, 120),
        customer_phone: String(customer.phone || '').slice(0, 40),
        discord_username: String(customer.discord || 'Not provided').slice(0, 80),
        preferred_payment: String(customer.preferred_payment || 'Stripe Secure Checkout').slice(0, 80),
        shipping_address_note: String(customer.address || '').slice(0, 450),
        cart_summary: cart.map(i => `${i.quantity}x ${i.sku}`).join(', ').slice(0, 450),
        source: 'Pixies Pantry Full Storefront'
      },
      success_url: `${FRONTEND_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${FRONTEND_URL}/cancel.html`
    });
    res.json({ url: session.url });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || '');
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    await sendDiscordOrder(event.data.object);
  }
  res.json({ received: true });
});

async function sendDiscordOrder(session) {
  if (!DISCORD_WEBHOOK_URL) return;
  const payload = {
    username: 'Pixie’s Pantry Orders',
    embeds: [{
      title: 'New Paid Order',
      color: 2447851,
      fields: [
        { name: 'Customer', value: session.metadata?.customer_name || 'Unknown', inline: true },
        { name: 'Email', value: session.customer_email || 'Unknown', inline: true },
        { name: 'Phone', value: session.metadata?.customer_phone || 'Not provided', inline: true },
        { name: 'Discord', value: session.metadata?.discord_username || 'Not provided', inline: true },
        { name: 'Amount Paid', value: `$${((session.amount_total || 0) / 100).toFixed(2)}`, inline: true },
        { name: 'Cart', value: session.metadata?.cart_summary || 'Not provided', inline: false },
        { name: 'Stripe Session', value: session.id, inline: false }
      ],
      footer: { text: 'Pixie’s Pantry | Clinical Hardware Registry' }
    }]
  };
  await fetch(DISCORD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Pixie’s backend running on ${port}`));
