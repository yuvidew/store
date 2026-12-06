import { NextResponse, type NextRequest } from "next/server";

import { parseProductBody } from "@/features/products/parse-body";
import { insertProduct, queryProducts } from "@/features/products/query";
import { productsQuerySchema } from "@/features/products/schema";
import { getCurrentUser } from "@/lib/session";
import { PRODUCTS_CACHE_PREFIX, PRODUCTS_CACHE_TTL } from "@/features/products/constants";
import { getOrSetCache } from "@/lib/cache";

// Splits a comma-separated query value into a list ("a,b" -> ["a", "b"]).
const toList = (value: string | null) => (value ? value.split(",").filter(Boolean) : []);

// Returns one filtered, sorted page of products for the signed-in user.
export const GET = async (req: NextRequest) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    };


    const params = req.nextUrl.searchParams;

    const page = params.get("page") ?? '1';
    const search = params.get("search") ?? "";

    const parsed = productsQuerySchema.safeParse({
      categories: toList(params.get("categories")),
      brands: toList(params.get("brands")),
      minPrice: params.get("minPrice") ?? undefined,
      maxPrice: params.get("maxPrice") ?? undefined,
      rating: params.get("rating") ?? undefined,
      q: params.get("q") ?? undefined,
      badge: params.get("badge") ?? undefined,
      sort: params.get("sort") ?? undefined,
      page,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid filters" }, { status: 400 });
    }

    // Key is built from the parsed filters, so every filter that changes the result is included.
    // Arrays are sorted so ?brands=a,b and ?brands=b,a share one cache entry.

    const { categories, brands, ...rest } = parsed.data;

    const key = `${PRODUCTS_CACHE_PREFIX}:list:${JSON.stringify({
      ...rest,
      categories: [...(categories ?? [])].sort(),
      brands: [...(brands ?? [])].sort(),
      userId: user.id, // add only if queryProducts is user-specific
    })}`;

    const data = await getOrSetCache(key, PRODUCTS_CACHE_TTL, () => queryProducts(parsed.data))


    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};

// Creates a product from the validated form body; any signed-in user may manage the catalog (the schema has no roles).
export const POST = async (req: NextRequest) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    const result = await parseProductBody(req);
    if ("response" in result) return result.response;

    return NextResponse.json(await insertProduct(result.values), { status: 201 });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
