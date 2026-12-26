import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { OrdersView } from "@/features/orders/_components/orders-view";
import { StoreHeader } from "@/features/store/_components/store-header";
import { requireAuth } from "@/lib/auth";

export const metadata = { title: "My orders" };

// Reads the session (dynamic) so it lives inside <Suspense>; signed-out visitors are redirected to /sign-in.
const OrdersContent = async () => {
  const user = await requireAuth();

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        <OrdersView />
      </main>
    </>
  );
};

// Protected order history page.
const Page = () => (
  <Suspense fallback={null}>
    <OrdersContent />
  </Suspense>
);

export default Page;
