# Orchestra plan: forgot-password (spec: plans/forgot-password.md — workers MUST read it)

Rules: const+arrow style, JSDoc on components, `//` on helpers (see CLAUDE.md); DRY; read node_modules/next/dist/docs before Next code; Context7 for bcryptjs/resend; use shadcn-ui, frontend-design, tanstack-query skills (UI/client) and neon skill (DB). NO db:migrate (ask user). No git commit.

## Shared interfaces (all tasks)
- src/features/auth/schema.ts exports: passwordField, forgotPasswordSchema{email}, verifyOtpSchema{email,otp}, resetPasswordSchema{token,password,confirmPassword}; types ForgotPasswordValues, VerifyOtpValues, ResetPasswordValues (z.infer).
- src/features/auth/types.ts: ForgotPasswordResponse{expiresAt:string,resendAvailableAt:string}, VerifyOtpResponse{resetToken:string}, ResetPasswordResponse{success:boolean}.
- src/features/auth/constants.ts: RESET_TOKEN_STORAGE_KEY, AUTH_ROUTES{signIn,forgotPassword,verifyOtp,resetPassword}.
- api/index.ts: requestPasswordReset(ForgotPasswordValues), verifyOtp(VerifyOtpValues), resetPassword(ResetPasswordValues).
- hooks (return useMutation): useRequestPasswordReset, useVerifyOtp, useResetPassword; useCountdown(targetIso|number|null) -> secondsLeft:number.
- Endpoints per spec; errors `{error}`.

## Task A (backend) — files: package.json/bun.lock, .github/workflows/ci.yaml, src/db/schema.ts, drizzle/** (0005_password_reset.sql + meta), src/lib/email.ts, src/features/auth/password-reset.ts, src/features/auth/emails/reset-otp-email.ts, src/features/auth/schema.ts, src/app/api/auth/{forgot-password,verify-otp,reset-password}/route.ts
Acceptance: spec backend sections implemented; tsc passes for these files.
## Task B (client layer) — files: src/features/auth/{types.ts,constants.ts,api/index.ts,hook/use-request-password-reset.ts,hook/use-verify-otp.ts,hook/use-reset-password.ts,hook/use-countdown.ts}
Do not touch schema.ts (A owns it; import the names above).
## Task C (UI) — files: src/features/auth/_components/{forgot-password-form,verify-otp-form,reset-password-form}.tsx, sign-in-form.tsx, src/app/(auth)/{forgot-password,verify-otp,reset-password}/page.tsx
Uses interfaces above only.
