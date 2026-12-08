// Stripe calls this after a payment. It marks the buyer's account as paid.
import { stripe, admin, json } from './_lib.js';

export async function POST(request) {
  const body = await request.text(); // raw body, needed to check Stripe's signature
  let event;
  try {
    event = await stripe().webhooks.constructEventAsync(
      body,
      request.headers.get('stripe-signature'),
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return json({ error: 'Bad signature' }, 400);
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data.object;
    const userId = s.metadata?.user_id || s.client_reference_id;
    if (userId && s.payment_status === 'paid') {
      const { error } = await admin()
        .from('profiles')
        .update({ paid: true, paid_at: new Date().toISOString(), stripe_session: s.id })
        .eq('id', userId);
      if (error) return json({ error: 'Database update failed' }, 500); // Stripe retries
    }
  }
  return json({ received: true });
}
