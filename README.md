# Tiny Band Room — Band Room Booking

Next.js booking frontend for Tiny Band Room, a rehearsal / band room business.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The booking form validates date, time and email and shows a confirmation state. `/admin` contains the admin dashboard UI.

## Deploy on Vercel

1. Import the GitHub repository into Vercel.
2. Add a Vercel Postgres/Neon integration. Its `POSTGRES_URL` variable is used automatically.
3. Create a Google OAuth web application. Set the authorised redirect URI to `https://YOUR-DOMAIN/api/auth/callback/google`.
4. Add these Vercel environment variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXTAUTH_SECRET` (a long random value)
   - `NEXTAUTH_URL` (your production URL)
   - `ADMIN_EMAILS` (comma-separated Google email addresses allowed into `/admin`)
5. Redeploy after saving the variables.

6. Add `RESEND_API_KEY` and `EMAIL_FROM` if booking status emails are required.
7. Add `NEXT_PUBLIC_PAYME_PAYMENT_URL` with your official HTTPS PayMe payment link to show a payment button after booking.

The first request/login automatically creates the `app_users` and `bookings` tables. New bookings enter `PENDING_REVIEW`; verify the PayMe payment in your account, then confirm or reject the booking in `/admin`. Resend emails the customer after the status changes.

## Clear test bookings

To delete all booking records while keeping user accounts, run this in the connected Postgres database SQL editor:

```sql
TRUNCATE TABLE bookings RESTART IDENTITY;
```

This permanently removes every booking record.

## Product defaults

- Rooms A, B and C with hourly pricing.
- One Tiny Band Room with hourly start times.
- Sessions from 10:00 to 00:00.
- Booking duration from 1–4 hours.
- Hong Kong dollars (HKD).
- Admin dashboard at `/admin`.
