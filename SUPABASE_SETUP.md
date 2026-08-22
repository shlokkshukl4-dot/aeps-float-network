# AePS Float Network — Supabase setup

This prototype intentionally has **no login screen**. It uses a single hard-coded test merchant UUID so you can demonstrate the request and live-match path without an authentication flow.

## 1. Add your project values

Copy the provided environment template to a local `.env` file in the project root, then replace the placeholders:

```bash
cp .env.example .env
```

| Variable | Where to find it | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase dashboard → Project Settings → API | Your project URL. |
| `VITE_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API | The public anon/publishable key used by the browser client. |
| `VITE_DEMO_MERCHANT_ID` | An existing `merchants.id` UUID | The merchant linked to each test float request. |

> The anon key is a browser-facing key. **Keep your service-role key out of this frontend.** Protect data with Row Level Security policies before deploying beyond a controlled prototype.

## 2. Confirm the test merchant exists

The value selected for `VITE_DEMO_MERCHANT_ID` must reference a row in `public.merchants`. For example, create a test merchant through the Supabase Table Editor or insert one using your normal data-loading process, then copy its `id` into `.env`.

## 3. Enable Realtime for request updates

In the Supabase dashboard, open **Database → Replication**, then add `public.float_requests` to the `supabase_realtime` publication. This is required for the card to react immediately when you change a row’s `status` to `matched`.

For filterable update payloads in a prototype, set the table’s replica identity to full:

```sql
alter table public.float_requests replica identity full;
```

## 4. Configure minimal prototype permissions

Your policies must permit the anonymous browser client to insert and read the test request. For a temporary demo only, create deliberately narrow policies that target your test merchant and data. Do **not** use unrestricted anonymous access in production; replace it with authenticated, merchant-scoped policies.

## 5. Demonstrate the golden path

Start the development server after `.env` is configured. Click **Request ₹10,000 Float**. The app inserts a `pending` row and subscribes to updates for that exact request ID. In the Table Editor, change the new row’s `status` to `matched`. The dashboard should immediately turn emerald and reveal the generated four-digit `otp`.

To mark the example handover as complete, set the same row’s `status` to `completed`.

## Important prototype note

This app calls Supabase directly from a static React frontend, which is appropriate for the requested demo flow. A production version should replace the hard-coded ID with authenticated merchant identity and apply robust, least-privilege Row Level Security rules for both `merchants` and `float_requests`.

