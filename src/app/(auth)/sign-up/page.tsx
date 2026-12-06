import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/_components/auth-shell";
import { SignUpForm } from "@/features/auth/_components/sign-up-form";
import { UnAuthGuard } from "@/features/auth/_components/un-auth-guard";

export const metadata = { title: "Create account" };

const Page = () => (
  <>
    {/* Signed-in users have no business here — the guard redirects them home. */}
    <Suspense fallback={null}>
      <UnAuthGuard />
    </Suspense>
    <AuthShell
      title="Create your account"
      description="It takes less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-foreground underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  </>
);

export default Page;
