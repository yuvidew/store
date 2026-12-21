# Plan: Forgot password (3 steps: email → OTP → new password)

## Context
Authentication is missing password recovery. The `otps` table exists (migration `0001`), but nothing uses it, and the app has no email provider. Decisions from the user:
- **No email verification on sign-up.** Sign-up stays as it is, and `emailVerifiedAt` remains unused.
- **Forgot password** is 3 pages: `/forgot-password` (enter email) → `/verify-otp` (enter the 6-digit OTP, with a countdown timer) → `/reset-password` (new + confirm password, sent with a reset token) → redirect to `/sign-in`.
- The OTP is hashed with **bcryptjs**, lives **5 minutes**, and the expired or spent row is **deleted**.
- Email goes through **Resend**. An **unknown email shows an error** ("No account found…"). The **reset token travels in sessionStorage**, never in the URL.

Out of scope: the empty write branch in [cache.ts](../src/lib/cache.ts) (`try {}`), which means Redis caching never stores anything. That is a separate fix to do after this one.

## Flow and rules
| Step | Endpoint | Server logic |
|---|---|---|
| 1. Request OTP | `POST /api/auth/forgot-password` `{ email }` | Find the user; if missing or inactive, return **404** "No account found with this email." **Resend cooldown**: if this user's latest reset OTP was created less than 60 s ago, return **429** with the seconds left. Delete the user's old `password_reset` rows, generate a 6-digit code with `crypto.randomInt`, store `bcrypt.hash(code, 10)` with `expiresAt = now + 5 min`, and email the code through Resend. If the email fails, delete the row and return 500. Respond `{ expiresAt, resendAvailableAt }`. |
| 2. Verify OTP | `POST /api/auth/verify-otp` `{ email, otp }` | Load the user's latest unverified reset OTP. Missing or expired: delete it and return **400** "Code expired, request a new one". Wrong code: `attempts++`, and at 5 attempts delete the row and return **429** "Too many attempts". Correct code: set `verifiedAt`, create a random 32-byte reset token, store `sha256(token)` in a new `resetTokenHash` column, set `expiresAt = now + 10 min`, and respond `{ resetToken }`. |
| 3. Reset password | `POST /api/auth/reset-password` `{ token, password, confirmPassword }` | Find the row by `sha256(token)` where `verifiedAt` is set and `expiresAt > now`. If none, return **400** "Reset link expired, start again". Otherwise, in one transaction: update `users.passwordHash` (existing `hashPassword`), **delete the OTP row**, and **delete all of the user's sessions** so every device signs out. Respond `{ success: true }`. |

**OTP cleanup** (the "delete after 5 min" rule): the row's `expiresAt` enforces the 5-minute limit, and rows are deleted:
- when a new OTP is requested (the user's old rows),
- on expiry or the 5th wrong attempt (that row),
- on successful reset (that row),
- and on every forgot-password request, which also runs `DELETE FROM otps WHERE expires_at < now()` to sweep everyone's stale rows. No cron job is needed.

**Hashing:** the OTP uses bcryptjs, as the user asked. The reset token uses sha256, like `sessions.tokenHash` in [session.ts](../src/lib/session.ts): it is a high-entropy random value, so it has to be looked up by hash, which bcrypt can't do.

## Changes

### Dependencies and environment
- `bun add bcryptjs resend`. bcryptjs v3 ships its own types; add `@types/bcryptjs` only if `tsc` complains.
- New env vars: `RESEND_API_KEY` and `EMAIL_FROM` (for example `Store <onboarding@resend.dev>`). The user adds them to `.env` and to Vercel.
- [ci.yaml](../.github/workflows/ci.yaml): add placeholder `RESEND_API_KEY` and `EMAIL_FROM`, matching the existing placeholder pattern.

### Database: [schema.ts](../src/db/schema.ts) + migration `0005_password_reset.sql`
- `otps`: add `resetTokenHash: text("reset_token_hash").unique()` (nullable). Update the column comments to describe the new flow (bcrypt code hash, 5-minute life).
- Run `bun run db:generate` and rename the output to `0005_password_reset.sql`, matching the existing naming and `_journal.json` steps in [comments-schema.md](comments-schema.md). **Ask before `db:migrate`**, because it changes the live Neon DB.

### Server helpers (new)
- `src/lib/email.ts`: `sendEmail({ to, subject, html })`. It creates the Resend client lazily, inside the function, so a missing key doesn't break `next build`, and it throws on `{ error }`.
- `src/features/auth/password-reset.ts`, the DB logic, so route handlers stay thin (like [query.ts](../src/features/cart/query.ts)):
  - `createResetOtp(userId)`
  - `verifyResetOtp(userId, otp)`
  - `resetPasswordWithToken(token, password)`
  - `deleteExpiredOtps()`
  - Constants: `OTP_TTL_MS = 5 min`, `RESET_TOKEN_TTL_MS = 10 min`, `OTP_MAX_ATTEMPTS = 5`, `OTP_RESEND_COOLDOWN_MS = 60 s`, `OTP_LENGTH = 6`.
- `src/features/auth/emails/reset-otp-email.ts`: a small HTML template with the code and "expires in 5 minutes".

### Schemas: [schema.ts](../src/features/auth/schema.ts)
- Extract the existing sign-up password rules into a shared `passwordField`, used by both sign-up and reset (DRY).
- Reuse `emailField` in these new schemas:
  - `forgotPasswordSchema { email }`
  - `verifyOtpSchema { email, otp: 6 digits }`
  - `resetPasswordSchema { token, password, confirmPassword }` with the same match refine as sign-up.
- The form uses `resetPasswordSchema.omit({ token })` and adds the token at submit time. Types come from `z.infer`.

### Route handlers (new)
- `src/app/api/auth/forgot-password/route.ts`
- `src/app/api/auth/verify-otp/route.ts`
- `src/app/api/auth/reset-password/route.ts`

All three follow the [sign-in route](../src/app/api/auth/sign-in/route.ts) pattern: `safeParse` → `{ error }` with 400, 404, 429 or 500 → try/catch.

### Client layer: `src/features/auth/`
- `types.ts`: `ForgotPasswordResponse { expiresAt, resendAvailableAt }`, `VerifyOtpResponse { resetToken }`, `ResetPasswordResponse`.
- `api/index.ts`: `requestPasswordReset`, `verifyOtp`, `resetPassword`.
- `constants.ts`: `RESET_TOKEN_STORAGE_KEY`, plus `AUTH_ROUTES` (sign-in, forgot-password, verify-otp, reset-password) so paths aren't repeated.
- Hooks, each a mutation with success and error toasts (using `getErrorMessage`):
  - `hook/use-request-password-reset.ts`
  - `hook/use-verify-otp.ts`
  - `hook/use-reset-password.ts`
- `hook/use-countdown.ts`: seconds left until a target time, ticking every second. It powers the OTP expiry timer and the resend cooldown.

### UI: `src/features/auth/_components/` and pages under `src/app/(auth)/`
Every page reuses `AuthShell`, `UnAuthGuard` inside `<Suspense>`, `FormField`, `SubmitButton` and `PasswordInput`.
- **`forgot-password-form.tsx`, page `/forgot-password`:** email field. On success it goes to `/verify-otp?email=…&expiresAt=…&resendAt=…`. The footer has "Back to sign in".
- **`verify-otp-form.tsx`, page `/verify-otp`:**
  - Input: the shadcn `InputOTP` (6 slots, already in `components/ui/input-otp.tsx`), wired with `Controller`.
  - Timer: "Code expires in 4:59". At 0:00 the form disables and shows "Code expired".
  - "Resend code" button: disabled during the 60 s cooldown ("Resend in 0:42"). It calls the request mutation again and resets both timers.
  - On success it saves `resetToken` to sessionStorage and goes to `/reset-password`.
  - With no `email` param it redirects to `/forgot-password`.
  - Reads `searchParams` in the client with `useSearchParams` inside Suspense. Check the Next 16 docs first.
- **`reset-password-form.tsx`, page `/reset-password`:**
  - Fields: new password and confirm password.
  - It reads the token from sessionStorage, and with no token it redirects to `/forgot-password`.
  - On success it removes the token and goes to `/sign-in`, with a "Password updated, sign in with your new password" toast.
- [sign-in-form.tsx](../src/features/auth/_components/sign-in-form.tsx): add a "Forgot password?" link next to the Password label, pointing to `/forgot-password`.

### Before coding
Read `node_modules/next/dist/docs/` for route handlers and for `useSearchParams` with Suspense and cacheComponents (as AGENTS.md requires), and check the bcryptjs API on Context7. Follow `.claude/docs/code-style.md`: `const` arrow functions, JSDoc on components, `//` comments on helpers.

## Verification
1. `bun run lint`, `bunx next typegen`, `bunx tsc --noEmit` and `bun run build` all pass (the same as CI).
2. After the migration is approved, test the full happy path: run `bun dev`, open `/sign-in`, click "Forgot password?" and enter a registered email. The email arrives. Enter the OTP: the timer counts down, and a correct code leads to `/reset-password`. Set a new password: it redirects to `/sign-in`. The old password now fails and the new one works.
3. Test the edge cases:
   - Unknown email gives the 404 message.
   - A second request within 60 s gives 429, and the resend button shows its countdown.
   - Five wrong OTPs give "Too many attempts", and the row is gone (check in `bun run db:studio`).
   - Wait more than 5 minutes: "Code expired", and the row is gone.
   - Reuse the same token after a reset: 400.
   - Open `/reset-password` directly with no token: redirect to `/forgot-password`.
   - Another browser that was signed in as that user is signed out.
4. In the DB the `otps.code_hash` column holds `$2b$…` bcrypt hashes, never the plain code.
