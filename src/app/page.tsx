import { Suspense } from "react";

import { toMeResponse } from "@/features/auth/me";
import { HeroBanner } from "@/features/store/_components/hero-banner";
import { ProductsView } from "@/features/products/_components/products-view";
import { StoreHeader } from "@/features/store/_components/store-header";
import { requireAuth } from "@/lib/auth";

// Reads the session (dynamic) so it lives inside <Suspense>; signed-out visitors are redirected to /sign-in.
const HomeContent = async () => {
  const user = await requireAuth();

  return (
    <>
      <StoreHeader initialUser={toMeResponse(user)} />
      <main className="flex flex-1 flex-col">
        <HeroBanner />
        <ProductsView />
      </main>
    </>
  );
};

// Protected home page: header, brand hero and product listing.
const Home = () => (
  <Suspense fallback={null}>
    <HomeContent />
  </Suspense>
);

export default Home;
