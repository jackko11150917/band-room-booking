# Tiny Band Room — Band Room Booking

Next.js booking web app for **Tiny Band Room**, an independent rehearsal / band room in Hong Kong.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`:
- `/` — Interactive timetable & booking form (Hong Kong time `Asia/Hong_Kong`)
- `/login` — Google sign-in
- `/my-bookings` — Signed-in customers can view their booking status and cancel pending requests
- `/admin` — Admin dashboard for PayMe verification, confirmation/rejection/cancellation, search & KPIs

## Run tests

```bash
npm test
```

## Deploy on Vercel

1. Import the GitHub repository into Vercel.
2. Add a Vercel Postgres / Neon integration. Its `POSTGRES_URL` variable is used automatically.
3. Create a Google OAuth web application and set the authorised redirect URI to `https://YOUR-DOMAIN/api/auth/callback/google`.
4. Add these Vercel environment variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXTAUTH_SECRET` (a long random value)
   - `NEXTAUTH_URL` (your production URL)
   - `ADMIN_EMAILS` (comma-separated Google email addresses allowed into `/admin`)
   - `GMAIL_USER` & `GMAIL_APP_PASSWORD` (recommended — sends instant booking confirmation emails and admin notifications via Gmail SMTP; spaces in the 16-char App Password are stripped automatically)
   - `EMAIL_FROM` (optional — custom display name, e.g. `Tiny Band Room <your-gmail@gmail.com>`)
   - `RESEND_API_KEY` (optional fallback if not using Gmail SMTP)
   - `NEXT_PUBLIC_PAYME_PAYMENT_URL` (your HTTPS PayMe PayLink, e.g. `https://payme.hsbc/xxxx` — renders a scannable QR code on desktop and a direct PayMe App link on mobile)
   - `NEXT_PUBLIC_PAYME_ACCOUNT_NAME` & `NEXT_PUBLIC_PAYME_PHONE` (optional — displayed alongside the PayMe instructions)
5. Redeploy after saving the variables.

The first request/login automatically initializes/migrates the `app_users` and `bookings` tables. New bookings enter `PENDING_REVIEW` and immediately email both the customer (with PayMe details) and studio admins. Verify the PayMe payment in your account, then confirm or reject the booking in `/admin` to send the final confirmation email.

## Clear test bookings

To delete all booking records while keeping user accounts, run this in the connected Postgres database SQL editor:

```sql
TRUNCATE TABLE bookings RESTART IDENTITY;
```

## Product defaults

- Single independent studio: **Tiny Band Room** (`HK$180 / hour`)
- Operating hours: **24/7** (start times `00:00` – `23:00`, supports cross-midnight bookings)
- Booking duration: **1 – 6 consecutive hours**
- Currency: **Hong Kong Dollars (HKD)**
- Timezone: **Asia/Hong_Kong (UTC+8)**
