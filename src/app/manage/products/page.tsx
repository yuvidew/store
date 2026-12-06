import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { ProductManagementView } from "@/features/product-management/_components/product-management-view";
import { StoreHeader } from "@/features/store/_components/store-header";
import { requireAuth } from "@/lib/auth";

export const metadata = { title: "Product Management" };

// Reads the session (dynamic) so it lives inside <Suspense>; signed-out visitors are redirected to /sign-in.
const ManageProductsContent = async () => {
  const user = await requireAuth();

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        <ProductManagementView />
      </main>
    </>
  );
};

// Protected product management page: header plus the product CRUD module.
const Page = () => (
  <Suspense fallback={null}>
    <ManageProductsContent />
  </Suspense>
);

export default Page;
