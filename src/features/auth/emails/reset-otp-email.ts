import { OTP_TTL_MS } from "../password-reset";

// Builds the HTML body of the password-reset code email.
export const resetOtpEmail = (code: string) => ({
  subject: "Your password reset code",
  html: `<div style="font-family:sans-serif;max-width:420px;margin:auto">
  <h2>Reset your password</h2>
  <p>Use this code to reset your password:</p>
  <p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p>
  <p>This code expires in ${OTP_TTL_MS / 60000} minutes. If you didn't request it, you can ignore this email.</p>
</div>`,
});
