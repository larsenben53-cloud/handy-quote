# Handy Quote

Job quotes for small trades businesses. Anyone can try it; a one-time **$1** payment unlocks saving, copying, printing and downloading.

## What's in here

| File | What it is |
|---|---|
| `index.html` | Home page (what it is, price, FAQ) |
| `app.html` | The quote app |
| `legal.html` | Terms, privacy and refunds |
| `api/checkout.js` | Starts the $1 Stripe checkout |
| `api/stripe-webhook.js` | Stripe calls this after payment; marks the account as paid |
| `api/config.js` | Gives the browser the public Supabase settings |
| `supabase/schema.sql` | Database tables and security rules |
| `vendor/supabase.js` | Supabase browser library, served from the site itself |
| `artifact/index.html` | The original Claude artifact version, kept for reference |

The paywall is enforced in the database, not just in the page: only accounts marked paid (by the Stripe webhook) can save quotes.

## Setting it up (about 30–45 minutes, all free to start)

### 1. Supabase (accounts and database)
1. Sign up at supabase.com and create a new project. Save the database password somewhere safe.
2. Open **SQL Editor > New query**, paste everything from `supabase/schema.sql`, and click **Run**.
3. Open **Project Settings > API** and note:
   - Project URL → `SUPABASE_URL`
   - `anon` `public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (secret, never share it)

### 2. Stripe (payments)
1. Sign up at stripe.com. You can do everything in **test mode** first.
2. Open **Developers > API keys** and copy the **Secret key** → `STRIPE_SECRET_KEY`.
3. To take real money later, finish Stripe's account activation (business and bank details) and switch to the live keys.

### 3. Vercel (hosting)
1. Sign up at vercel.com with your GitHub account.
2. **Add New > Project**, pick this GitHub repository, and click **Deploy** (no build settings needed).
3. In the project's **Settings > Environment Variables**, add:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET` (from step 4)
   - `CONTACT_EMAIL`: the email customers should write to (shown on the site; Stripe requires contact details)
4. Redeploy so the variables take effect (**Deployments > ... > Redeploy**).

### 4. Connect Stripe to the site
1. In Stripe, open **Developers > Webhooks > Add endpoint**.
2. Endpoint URL: `https://YOUR-SITE.vercel.app/api/stripe-webhook`
3. Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
4. Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET` in Vercel, then redeploy.

### 5. Connect Supabase sign-in links to the site
In Supabase, open **Authentication > URL Configuration**:
- Site URL: `https://YOUR-SITE.vercel.app`
- Redirect URLs: add `https://YOUR-SITE.vercel.app/app.html`

Supabase's built-in email is limited to a few sign-in emails an hour. Before launching, connect your own email sender under **Authentication > Emails > SMTP** (Resend, Postmark or similar; most have a free tier).

### 6. Test it
1. Open the site, click **Try it free**, then **Save quote**.
2. Sign in with your email, then pay with Stripe's test card `4242 4242 4242 4242` (any future date, any CVC).
3. You should land back in the app, unlocked, and saving should work.

### 7. Your own domain (optional, about $10–15/year)
Buy a domain and add it in Vercel under **Settings > Domains**. Then update the Stripe webhook URL and the Supabase URLs to the new domain.

## About the $1 price
Stripe's US fee is 2.9% + 30¢, so each $1 sale keeps about **67¢**. The price is set in one place: `PRICE_CENTS` in `api/_lib.js`.
