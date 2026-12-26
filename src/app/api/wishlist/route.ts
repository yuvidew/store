import { NextResponse, type NextRequest } from "next/server";

import { addWishlistItem, queryWishlist, removeWishlistItem } from "@/features/wishlist/query";
import { wishlistItemSchema } from "@/features/wishlist/schema";
import { fail, parseBody, withUser } from "@/lib/api-route";

// Returns the signed-in user's wishlist.
export const GET = () => withUser("wishlist", async (user) => NextResponse.json(await queryWishlist(user.id)));

// Saves a product; saving it again changes nothing.
export const POST = (req: NextRequest) =>
  withUser("wishlist", async (user) => {
    const parsed = await parseBody(req, wishlistItemSchema);
    if ("response" in parsed) return parsed.response;

    const added = await addWishlistItem(user.id, parsed.data.productId);
    return added ? NextResponse.json({ ok: true }) : fail("Product not found.", 404);
  });

// Removes a product.
export const DELETE = (req: NextRequest) =>
  withUser("wishlist", async (user) => {
    const parsed = await parseBody(req, wishlistItemSchema);
    if ("response" in parsed) return parsed.response;

    await removeWishlistItem(user.id, parsed.data.productId);
    return NextResponse.json({ ok: true });
  });
