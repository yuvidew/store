import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { ProductDetailView } from "@/features/products/_components/product-detail-view";
import { StoreHeader } from "@/features/store/_components/store-header";
import { requireAuth } from "@/lib/auth";

export const metadata = { title: "Product" };

// Reads the session and route params (both request-time data) so it lives inside <Suspense>; signed-out visitors go to /sign-in.
const ProductContent = async ({ params }: { params: PageProps<"/products/[id]">["params"] }) => {
  const [user, { id }] = await Promise.all([requireAuth(), params]);

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        <ProductDetailView id={id} />
      </main>
    </>
  );
};

// Protected product detail page: header plus the product's gallery and purchase panel.
const Page = (props: PageProps<"/products/[id]">) => (
  <Suspense fallback={null}>
    <ProductContent params={props.params} />
  </Suspense>
);

export default Page;
