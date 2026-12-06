import { ThemeToggle } from "@/components/theme-toggle";
import type { MeResponse } from "@/features/auth/types";
import { CartSheet } from "@/features/cart/_components/cart-sheet";
import { StoreLogo } from "./store-logo";
import { StoreNav } from "./store-nav";
import { UserMenu } from "./user-menu";

/**
 * @component StoreHeader
 * @description Sticky site header in three sections: logo, navigation list, and user actions (avatar menu + basket).
 * On small screens the navigation drops to a scrollable second row.
 */
export const StoreHeader = ({ initialUser }: { initialUser: MeResponse }) => (
  <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70">
    <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
      <StoreLogo />
      <StoreNav className="hidden md:block" />
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <CartSheet />
        <UserMenu initialData={initialUser} />
      </div>
    </div>
    <StoreNav className="overflow-x-auto border-t px-4 py-1 md:hidden" />
  </header>
);
