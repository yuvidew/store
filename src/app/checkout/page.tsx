import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { CheckoutView } from "@/features/orders/_components/checkout-view";
import { StoreHeader } from "@/features/store/_components/store-header";
import { requireAuth } from "@/lib/auth";

export const metadata = { title: "Checkout" };

// Reads the session (dynamic) so it lives inside <Suspense>; signed-out visitors are redirected to /sign-in.
const CheckoutContent = async () => {
  const user = await requireAuth();

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        <CheckoutView />
      </main>
    </>
  );
};

// Protected checkout page: header plus the address picker and order summary.
const Page = () => (
  <Suspense fallback={null}>
    <CheckoutContent />
  </Suspense>
);

export default Page;
