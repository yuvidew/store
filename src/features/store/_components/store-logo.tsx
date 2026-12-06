import Link from "next/link";
import { StoreIcon } from "lucide-react";

import { BRAND_NAME } from "../constants";

/**
 * @component StoreLogo
 * @description Brand mark and name linking back to the home page.
 */
export const StoreLogo = () => (
  <Link href="/" className="flex items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
      <StoreIcon className="size-4" />
    </span>
    <span className="text-lg">{BRAND_NAME}</span>
  </Link>
);
