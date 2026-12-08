import { neon } from "@neondatabase/serverless";

export async function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<{ rows: T[] }> {
  const connectionString =
    process.env.POSTGRES_URL ?? process.env.DATABASE_URL ?? "";
  if (!connectionString) {
    throw new Error("Missing POSTGRES_URL or DATABASE_URL environment variable.");
  }
  const query = neon(connectionString);
  const rows = (await query(strings, ...values)) as T[];
  return { rows };
}

let schemaReady: Promise<void> | undefined;

export function ensureSchema() {
  schemaReady ??= (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS app_users (
        id BIGSERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        image TEXT,
        is_admin BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS bookings (
        id BIGSERIAL PRIMARY KEY,
        room_id TEXT NOT NULL,
        booking_date DATE NOT NULL,
        start_time TEXT NOT NULL,
        duration_hours INTEGER NOT NULL CONSTRAINT bookings_duration_hours_1_6_check CHECK (duration_hours BETWEEN 1 AND 6),
        contact_email TEXT NOT NULL,
        contact_name TEXT,
        contact_phone TEXT,
        notes TEXT,
        status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS bookings_schedule_idx
      ON bookings (booking_date, room_id, start_time)
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS bookings_contact_email_idx
      ON bookings (LOWER(contact_email), booking_date DESC)
    `;
    await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS stripe_session_id TEXT UNIQUE`;
    await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ`;
    await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contact_name TEXT`;
    await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contact_phone TEXT`;
    await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS notes TEXT`;
    await sql`
      DO $$
      BEGIN
        PERFORM pg_advisory_xact_lock(hashtext('bookings_duration_constraint_v2'));
        IF NOT EXISTS (
          SELECT 1
          FROM pg_constraint
          WHERE conrelid = 'bookings'::regclass
            AND conname = 'bookings_duration_hours_1_6_check'
        ) THEN
          ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_duration_hours_check;
          ALTER TABLE bookings ADD CONSTRAINT bookings_duration_hours_1_6_check CHECK (duration_hours BETWEEN 1 AND 6);
        END IF;
      END $$;
    `;
  })().catch((error) => {
    schemaReady = undefined;
    throw error;
  });
  return schemaReady;
}

export function configuredAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
