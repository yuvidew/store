import Link from "next/link";

import { NAV_LINKS } from "../constants";

/**
 * @component StoreNav
 * @description Main navigation list. Used inline in the header (desktop) and as a scrollable row below it (mobile).
 */
export const StoreNav = ({ className }: { className?: string }) => (
  <nav aria-label="Main" className={className}>
    <ul className="flex items-center gap-1">
      {NAV_LINKS.map((link) => (
        <li key={link.label}>
          <Link
            href={link.href}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);
