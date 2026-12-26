import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/_components/auth-shell";
import { VerifyOtpForm } from "@/features/auth/_components/verify-otp-form";
import { UnAuthGuard } from "@/features/auth/_components/un-auth-guard";
import { AUTH_ROUTES } from "@/features/auth/constants";

export const metadata = { title: "Verify your email" };

const Page = () => (
  <>
    {/* Signed-in users have no business here — the guard redirects them home. */}
    <Suspense fallback={null}>
      <UnAuthGuard />
    </Suspense>
    <AuthShell
      title="Verify your email"
      description="Enter the 6-digit code we sent to your email."
      footer={
        <Link href={AUTH_ROUTES.forgotPassword} className="font-medium text-foreground underline underline-offset-4">
          Use a different email
        </Link>
      }
    >
      <VerifyOtpForm />
    </AuthShell>
  </>
);

export default Page;
