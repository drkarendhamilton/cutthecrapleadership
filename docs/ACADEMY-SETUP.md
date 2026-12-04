# Cut the CRAP Leadership™ Academy: Phase One setup

The public website stays on GitHub Pages (free). The Academy adds a secure
back end on Supabase (database, sign-in, file storage, server functions) and
Stripe (payments). Every account below is created by Karen, in Karen's name.

## What's in this branch (`academy-staging`)

| Path | What it is |
|---|---|
| `academy/assets/brand.css` | Design system extracted from the live site (colors, type, buttons, cards, sidebar, light/dark) |
| `academy/login.html`, `reset.html` | Student and administrator sign-in, account creation, password reset |
| `academy/dashboard.html` | Student dashboard: my courses with progress, my purchases |
| `academy/store.html` | Course and product store with search and filters; discount codes; YouTube `?ref=` tracking |
| `academy/thank-you.html` | After-payment page |
| `academy/admin/index.html` | Business Portal: overview, products and pricing, orders, students, discount codes, profit and expenses, settings |
| `supabase/migrations/0001_core.sql` | Database tables and security rules |
| `supabase/migrations/0002_starter_catalog.sql` | Proposed products, all as drafts; flagship course with its 8 modules |
| `supabase/functions/create-checkout` | Starts a Stripe Checkout using prices from the database |
| `supabase/functions/stripe-webhook` | Grants access only after Stripe verifies payment; handles refunds and cancelled memberships |

## Setup steps (about 45 minutes, once)

1. **Supabase** (supabase.com, sign up with drkarendhamilton@gmail.com). New project "cut-the-crap-academy", region US East.
   - SQL Editor: run `0001_core.sql`, then `0002_starter_catalog.sql`.
   - Authentication > URL configuration: Site URL `https://cutthecrapleadership.com`; add `https://cutthecrapleadership.com/academy/*` to Redirect URLs.
   - Project Settings > API: copy the Project URL and the **anon public** key into `academy/config.js`.
2. **Stripe** (stripe.com, Karen's account, business details and bank for payouts). Stay in **Test mode** until launch approval.
   - Developers > API keys: copy the secret key (test) into Supabase secrets (step 3), never into the website.
   - Developers > Webhooks: endpoint `https://<project>.supabase.co/functions/v1/stripe-webhook`, events `checkout.session.completed`, `charge.refunded`, `customer.subscription.deleted`. Copy the signing secret.
3. **Deploy functions** (Claude can do this with an access token, or from the Supabase CLI):
   ```
   supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_... SITE_URL=https://cutthecrapleadership.com
   supabase functions deploy create-checkout
   supabase functions deploy stripe-webhook --no-verify-jwt
   ```
4. Create your own account at `/academy/login.html`, then in the SQL Editor:
   `update public.profiles set role = 'admin' where email = 'drkarendhamilton@gmail.com';`
5. Test with Stripe test cards, review, then approve going live (switch to live keys; open the store in Settings).

## Security notes

- The repository is public (GitHub Pages). Only the public anon key lives in the site. Secret keys live only in Supabase secrets.
- Row-level security is on for every table and was tested: students cannot see other people's data, change their role, or grant themselves access; paid lessons open only after a verified purchase.
- No card data touches this site; Stripe Checkout handles it.

## Backups and export

- Supabase Pro includes daily backups (7 days). The Free plan has none, so before launch either upgrade or run a weekly export.
- Export any table: Supabase > Table Editor > Export to CSV. Full export: `pg_dump` with the database connection string.
