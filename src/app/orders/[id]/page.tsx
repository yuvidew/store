import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { OrderDetailView } from "@/features/orders/_components/order-detail-view";
import { StoreHeader } from "@/features/store/_components/store-header";
import { requireAuth } from "@/lib/auth";

export const metadata = { title: "Order" };

// Reads the session and route params (both request-time data) so it lives inside <Suspense>; signed-out visitors go to /sign-in.
const OrderContent = async ({ params }: { params: PageProps<"/orders/[id]">["params"] }) => {
  const [user, { id }] = await Promise.all([requireAuth(), params]);

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        {/* Keyed so the polling timer starts fresh for each order. */}
        <OrderDetailView key={id} id={id} />
      </main>
    </>
  );
};

// Protected order detail page: header plus the order's status, items and address.
const Page = (props: PageProps<"/orders/[id]">) => (
  <Suspense fallback={null}>
    <OrderContent params={props.params} />
  </Suspense>
);

export default Page;
