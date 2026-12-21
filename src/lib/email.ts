import { Resend } from "resend";

// Sends a transactional email through Resend. The client is created lazily so a missing key doesn't break `next build`.
export const sendEmail = async ({ to, subject, html }: { to: string; subject: string; html: string }) => {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({ from: process.env.EMAIL_FROM!, to, subject, html });
  if (error) throw new Error(error.message);
};
