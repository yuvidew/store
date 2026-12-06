import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { parseProductBody } from "@/features/products/parse-body";
import { deleteProductById, queryProductById, updateProductById } from "@/features/products/query";
import { getCurrentUser } from "@/lib/session";

// Postgres would throw on a non-uuid, so a malformed id is treated the same as an unknown one.
const isValidId = (id: string) => z.string().uuid().safeParse(id).success;

// Returns one product for the signed-in user.
export const GET = async (_req: NextRequest, ctx: RouteContext<"/api/products/[id]">) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    const { id } = await ctx.params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const product = await queryProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};

// Replaces a product's editable fields with the validated form body.
export const PATCH = async (req: NextRequest, ctx: RouteContext<"/api/products/[id]">) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    const { id } = await ctx.params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const result = await parseProductBody(req);
    if ("response" in result) return result.response;

    const product = await updateProductById(id, result.values);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};

// Deletes a product; cart lines that reference it are removed by the DB cascade.
export const DELETE = async (_req: NextRequest, ctx: RouteContext<"/api/products/[id]">) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    const { id } = await ctx.params;
    if (!isValidId(id) || !(await deleteProductById(id))) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
