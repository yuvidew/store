import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

// Shared Drizzle client over Neon's HTTP driver (pooled DATABASE_URL); import `db` wherever queries are needed.
export const db = drizzle({ client: neon(process.env.DATABASE_URL!), schema });
