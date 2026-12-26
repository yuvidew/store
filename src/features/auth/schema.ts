import { z } from "zod";

// Email rule shared by sign in and sign up; trimmed + lowercased to match how it is stored.
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email")
  .pipe(z.email("Enter a valid email address"));

// Password rules shared by sign up and password reset.
export const passwordField = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use at most 72 characters")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[0-9]/, "Add a number");

// Shared confirm-password check (used by sign up and reset password).
const passwordsMatch = (v: { password: string; confirmPassword: string }) => v.password === v.confirmPassword;
const passwordsMatchIssue = { path: ["confirmPassword"], message: "Passwords don't match" };

// Sign-in form + route handler schema.
export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password"),
});

// Sign-up form + route handler schema (confirm password is checked client- and server-side).
export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine(passwordsMatch, passwordsMatchIssue);

// Forgot-password step 1: the account email.
export const forgotPasswordSchema = z.object({ email: emailField });

// Forgot-password step 2: the email plus the 6-digit code.
export const verifyOtpSchema = z.object({
  email: emailField,
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

// Forgot-password step 3: the reset token (added at submit time) plus the new password.
// Unrefined base so `.omit()` stays possible (zod throws on omit of refined schemas).
const resetPasswordBase = z.object({
  token: z.string().min(1, "Reset link expired, start again"),
  password: passwordField,
  confirmPassword: z.string().min(1, "Confirm your password"),
});

// Route handler schema: token + password + confirmation.
export const resetPasswordSchema = resetPasswordBase.refine(passwordsMatch, passwordsMatchIssue);

// Form schema: the token is injected at submit time, so the form omits it.
export const resetPasswordFormSchema = resetPasswordBase
  .omit({ token: true })
  .refine(passwordsMatch, passwordsMatchIssue);

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type VerifyOtpValues = z.infer<typeof verifyOtpSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;
