import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/_components/auth-shell";
import { ForgotPasswordForm } from "@/features/auth/_components/forgot-password-form";
import { UnAuthGuard } from "@/features/auth/_components/un-auth-guard";
import { AUTH_ROUTES } from "@/features/auth/constants";

export const metadata = { title: "Forgot password" };

const Page = () => (
  <>
    {/* Signed-in users have no business here — the guard redirects them home. */}
    <Suspense fallback={null}>
      <UnAuthGuard />
    </Suspense>
    <AuthShell
      title="Forgot password"
      description="Enter your email and we'll send you a 6-digit code."
      footer={
        <Link href={AUTH_ROUTES.signIn} className="font-medium text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  </>
);

export default Page;
