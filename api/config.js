// Public settings the browser needs. The anon key is safe to share: row level security protects the data.
import { json } from './_lib.js';

export function GET() {
  return json({
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    contactEmail: process.env.CONTACT_EMAIL || ''
  });
}
