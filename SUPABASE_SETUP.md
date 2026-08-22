# AePS Float Network — Supabase setup

This prototype includes a merchant sign-in screen at `/` and a local liquidity dashboard at `/dashboard`. The dashboard still uses a configurable test merchant UUID for the requested demonstration flow; a production rollout should map each signed-in user to its merchant record.

## 1. Add your project values

For local development, add the following values to a project-root `.env` file. In a managed environment, add the same values to the project’s environment configuration.

| Variable | Where to find it | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase dashboard → Project Settings → API | Your project URL. |
| `VITE_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API | The public anon/publishable key used by the browser client. |
| `VITE_DEMO_MERCHANT_ID` | An existing `merchants.id` UUID | The merchant linked to each test float request. |

> The anon key is a browser-facing key. **Keep your service-role key out of this frontend.** Protect data with Row Level Security policies before deploying beyond a controlled prototype.

## 2. Enable merchant sign-in and account recovery

In Supabase, enable the **Email** provider under Authentication → Providers. The app now provides `/signup` for merchant enrolment, `/forgot-password` for recovery-link requests, and `/reset-password` for choosing a new password.

Under Authentication → URL Configuration, add the appropriate application URLs to the redirect allow-list. The final redirect path must be `/dashboard` for email confirmation and `/reset-password` for password recovery. Add both your development origin and your published application origin before asking real merchants to use these flows.

## 3. Confirm the test merchant exists

The value selected for `VITE_DEMO_MERCHANT_ID` must reference a row in `public.merchants`. For example, create a test merchant through the Supabase Table Editor or insert one using your normal data-loading process, then copy its `id` into `.env`.

## 4. Enable Realtime for request updates

`public.float_requests` has been added to the `supabase_realtime` publication for this prototype. The dashboard can now react immediately when a request row changes to `matched` or `completed`.

The table now uses full replica identity so that update payloads contain the values needed by the client-side state machine:

```sql
alter table public.float_requests replica identity full;
```

## 5. Configure minimal prototype permissions

Your policies must permit the anonymous browser client to insert and read the test request. For a temporary demo only, create deliberately narrow policies that target your test merchant and data. Do **not** use unrestricted anonymous access in production; replace it with authenticated, merchant-scoped policies.

## 6. Demonstrate the golden path

Sign in with the temporary demo merchant created for this project, then click **Request ₹10,000 Float**. The app inserts a `pending` row and subscribes to updates for that exact request ID. In the Table Editor, change the new row’s `status` to `matched`. The dashboard should immediately turn emerald and reveal the generated four-digit `otp`.

To mark the example handover as complete, set the same row’s `status` to `completed`.

## Important prototype note

This app calls Supabase directly from a static React frontend, which is appropriate for the requested demo flow. A production version should map the authenticated merchant identity to a merchant record and apply robust, least-privilege Row Level Security rules for both `merchants` and `float_requests`.
