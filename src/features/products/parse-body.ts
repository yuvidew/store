import { NextResponse, type NextRequest } from "next/server";

import { productSchema, type ProductFormValues } from "./schema";

// Reads and validates a create/update request body; returns either the values or a ready-made 400 response.
export const parseProductBody = async (req: NextRequest): Promise<{ values: ProductFormValues } | { response: NextResponse }> => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { response: NextResponse.json({ error: "Invalid request body." }, { status: 400 }) };
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return { response: NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid product." }, { status: 400 }) };
  }

  return { values: parsed.data };
};
