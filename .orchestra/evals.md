# Evals: forgot-password

Constraints for the judge: do NOT run `db:migrate` (live Neon) and do not send real email. Evals marked [LIVE] need a migrated DB plus a Resend key; mark them SKIPPED (not PASS) if they can't run, and explain why. Use CI placeholder env vars from .github/workflows/ci.yaml.

## Correctness
1. **Static gates** — run `bun run lint`, `bunx tsc --noEmit`, `bun run build`. Expected: 0 errors (1 pre-existing warning in products/route.ts is OK); build lists /forgot-password, /verify-otp, /reset-password and the 3 API routes.
2. **Schemas** — script (`bun -e`) importing src/features/auth/schema.ts: `forgotPasswordSchema` accepts a valid email and rejects "x"; `verifyOtpSchema` accepts "123456" and rejects "12345", "abcdef", "1234567"; `resetPasswordSchema` rejects mismatched passwords and accepts matching strong ones; `resetPasswordFormSchema` has no `token` key and doesn't throw on import; sign-up schema still behaves as before.
3. **Migration** — drizzle/0005_password_reset.sql adds `reset_token_hash` (text, unique, nullable) to `otps`; `drizzle/meta/_journal.json` has a matching `0005_password_reset` entry; `bunx drizzle-kit check` (if available) passes.
4. **Hashing rules (code read)** — password-reset.ts: OTP generated via `crypto.randomInt`, stored with `bcrypt.hash(code, 10)`; the reset token is 32 random bytes stored as sha256 in `resetTokenHash`; constants are OTP 5 min, token 10 min, 5 attempts, 60 s cooldown, 6 digits. Plain code/token is never stored or logged.
5. **Reset logic (code read)** — reset-password updates `users.passwordHash` via the existing `hashPassword`, deletes the OTP row, and deletes all of the user's sessions in one atomic `db.batch`.
6. **Sign-in link** — sign-in-form.tsx contains a "Forgot password?" link to AUTH_ROUTES.forgotPassword.

## Edge cases
7. **Invalid bodies** — with `next start`/dev and placeholder env, POST each of the 3 routes with `{}`, malformed JSON, and a wrong type (e.g. `otp: 123456` as a number). Expected: 400 `{error}`, never 500 or an unhandled throw. (Handlers must validate before touching the DB.)
8. **Unknown/inactive email** [LIVE] — POST /api/auth/forgot-password with an unregistered email. Expected: 404 "No account found with this email."
9. **Cooldown** [LIVE] — two forgot-password requests within 60 s. Expected: the second returns 429 with seconds left.
10. **Wrong OTP ×5** [LIVE] — four wrong codes return 400 and `attempts++`; the fifth returns 429 and the row is deleted.
11. **Expired OTP** [LIVE] — set `expires_at` in the past; verify returns 400 "Code expired, request a new one" and the row is deleted.
12. **Token reuse / bad token** [LIVE] — reset twice with the same token: the second returns 400 "Reset link expired, start again". A random token returns 400.
13. **Email failure** [LIVE or mocked] — if sending fails, the OTP row is deleted and the response is 500 `{error}`.
14. **Stale sweep** — code read: forgot-password calls `deleteExpiredOtps()` (DELETE WHERE expires_at < now()) on every request.
15. **Concurrency (runnable, strict)** — local PGlite harness (scratchpad flow-test.ts pattern; no Neon): fire 99 wrong guesses + the correct code in parallel. Expected: at most 5 guesses are evaluated, the rest return 429, and the correct code is rejected if it was not among the first 5. FAIL if the cap is bypassable. Also: two simultaneous resets with the same token — exactly one succeeds.
16. **UI guards (code read)** — /verify-otp with no `email` param redirects to /forgot-password; /reset-password with no sessionStorage token redirects to /forgot-password; sessionStorage is read only in effects/handlers; `useSearchParams` sits inside Suspense.
17. **Countdown** — use-countdown.ts: returns 0 for null target, never goes negative, clears timers on unmount.
18. **No enumeration leak in verify-otp** — an unknown email on verify-otp returns the same message as an expired code.

## End to end (as a user would run it)
19. **Happy path** [LIVE] — `bun dev`; /sign-in → "Forgot password?" → enter a registered email → the email arrives → enter the OTP (the timer counts down) → /reset-password → set a new password → redirected to /sign-in with a toast → the old password fails and the new one works; the `otps` row is gone; `code_hash` in the DB started with `$2b$`.
20. **Multi-device sign-out** [LIVE] — a second session for the same user is invalid after the reset.
21. **Dev server smoke (no DB)** — start `bun dev` (stop only the process you started), GET /forgot-password, /verify-otp?email=a@b.co, /reset-password: each returns 200 and renders without console/server errors; /sign-in HTML contains "Forgot password?".

## Added after judge round 1
22. **Cooldown after lockout** (harness) — after 5 wrong OTPs, an immediate forgot-password returns 429 (cooldown still applies).
23. **Expired UI** (code read/headless) — at 0:00 both the OTP input and the submit button are disabled.
24. **Bad URL params** — /verify-otp with missing/invalid `expiresAt`/`resendAt` doesn't show "Code expired"; an invalid `email` param redirects to /forgot-password.
25. **Error logging** — route catch blocks log via console.error without secrets.
Note: eval 21 may use `next start` or the already-running dev server (Next refuses a second dev server).

## Added after judge round 2
26. **Parallel forgot-password** (harness) — 10 parallel POSTs for one user => exactly 1 email sent, 1 `otps` row, the rest 429.
27. **Log hygiene** (harness, forced DB failure on each route) — captured console output contains no email, bcrypt/password hash, OTP or token.
28. **Batch failure injection** — if the reset batch fails, the token is not burned (retry succeeds) OR the code documents why not; password and sessions stay consistent.
29. **Parseable-but-wrong params** — `/verify-otp?expiresAt=123` shows no "Code expired"; `useCountdown("garbage")` returns 0, not NaN.
30. **Sweep on every request** — forgot-password for an unknown email still runs the expired-row sweep.
Eval 10 is amended: after the 5th wrong attempt the row is KEPT (locked, attempts=5) so the cooldown still applies; further verify returns 429 even for the correct code.
Eval 5 amended: the password update + session delete are atomic; OTP consumption is atomic with them or its limitation is documented.
