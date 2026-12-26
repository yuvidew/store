import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { StoreHeader } from "@/features/store/_components/store-header";
import { WishlistView } from "@/features/wishlist/_components/wishlist-view";
import { requireAuth } from "@/lib/auth";

export const metadata = { title: "Wishlist" };

// Reads the session (dynamic) so it lives inside <Suspense>; signed-out visitors are redirected to /sign-in.
const WishlistContent = async () => {
  const user = await requireAuth();

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        <WishlistView />
      </main>
    </>
  );
};

// Protected wishlist page: header plus the saved products.
const Page = () => (
  <Suspense fallback={null}>
    <WishlistContent />
  </Suspense>
);

export default Page;
