// Shared helpers for the server functions. Secrets come from environment variables set in Vercel.
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const PRICE_CENTS = 100; // $1.00, one time

export function stripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

// Server-side Supabase client with the service role key: bypasses row level security.
// Only ever used inside these functions, never sent to the browser.
export function admin() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
