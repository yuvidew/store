import { NextResponse, type NextRequest } from "next/server";

import { MAX_ADDRESSES } from "@/features/addresses/constants";
import { insertAddress, queryAddresses } from "@/features/addresses/query";
import { addressSchema } from "@/features/addresses/schema";
import { fail, parseBody, withUser } from "@/lib/api-route";

// Returns the signed-in user's saved addresses, newest first.
export const GET = () => withUser("addresses", async (user) => NextResponse.json({ addresses: await queryAddresses(user.id) }));

// Saves a new address.
export const POST = (req: NextRequest) =>
  withUser("addresses", async (user) => {
    const parsed = await parseBody(req, addressSchema);
    if ("response" in parsed) return parsed.response;

    const address = await insertAddress(user.id, parsed.data);
    return address ? NextResponse.json({ address }, { status: 201 }) : fail(`You can save up to ${MAX_ADDRESSES} addresses.`, 400);
  });
