// Starts a $1 one-time Stripe Checkout for the signed-in user.
import { stripe, admin, json, PRICE_CENTS } from './_lib.js';

export async function POST(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Not signed in' }, 401);

  const db = admin();
  const { data: { user }, error } = await db.auth.getUser(token);
  if (error || !user) return json({ error: 'Not signed in' }, 401);

  const { data: profile } = await db.from('profiles').select('paid').eq('id', user.id).maybeSingle();
  if (profile?.paid) return json({ error: 'Already unlocked' }, 400);

  const origin = new URL(request.url).origin;
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: PRICE_CENTS,
        product_data: {
          name: 'Handy Quote: lifetime access',
          description: 'One payment. Unlimited quotes, saved to your account.'
        }
      }
    }],
    customer_email: user.email,
    client_reference_id: user.id,
    metadata: { user_id: user.id },
    success_url: `${origin}/app.html?paid=1`,
    cancel_url: `${origin}/app.html`
  });

  return json({ url: session.url });
}
