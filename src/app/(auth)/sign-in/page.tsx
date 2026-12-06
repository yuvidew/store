import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/_components/auth-shell";
import { SignInForm } from "@/features/auth/_components/sign-in-form";
import { UnAuthGuard } from "@/features/auth/_components/un-auth-guard";

export const metadata = { title: "Sign in" };

const Page = () => (
  <>
    {/* Signed-in users have no business here — the guard redirects them home. */}
    <Suspense fallback={null}>
      <UnAuthGuard />
    </Suspense>
    <AuthShell
      title="Sign in"
      description="Enter your email and password to continue."
      footer={
        <>
          New here?{" "}
          <Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  </>
);

export default Page;
