import { NextResponse } from "next/server";

import { queryProductFacets } from "@/features/products/query";
import { getCurrentUser } from "@/lib/session";

// Returns the filter counts (categories, brands, ratings) and price range for the signed-in user.
export const GET = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    return NextResponse.json(await queryProductFacets());
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
