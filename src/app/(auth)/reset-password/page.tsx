import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/_components/auth-shell";
import { ResetPasswordForm } from "@/features/auth/_components/reset-password-form";
import { UnAuthGuard } from "@/features/auth/_components/un-auth-guard";
import { AUTH_ROUTES } from "@/features/auth/constants";

export const metadata = { title: "Set a new password" };

const Page = () => (
  <>
    {/* Signed-in users have no business here — the guard redirects them home. */}
    <Suspense fallback={null}>
      <UnAuthGuard />
    </Suspense>
    <AuthShell
      title="Set a new password"
      description="Choose a new password for your account."
      footer={
        <Link href={AUTH_ROUTES.signIn} className="font-medium text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  </>
);

export default Page;
