"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBasketIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format-price";
import { useGetCart } from "../hook/use-get-cart";
import { CartItemRow } from "./cart-item-row";

// Placeholder rows shown while the cart loads, shaped like real lines to avoid layout jump.
const CartSkeleton = () => (
  <div className="flex flex-col gap-4 px-4" aria-hidden>
    {[0, 1, 2].map((key) => (
      <div key={key} className="flex gap-3">
        <Skeleton className="size-20 shrink-0 rounded-lg" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-1/4" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * @component CartSheet
 * @description Header basket button with an item-count badge. Opens a side sheet listing everything the user added
 * to their cart (stored in Neon), with quantity controls, remove buttons and the subtotal.
 */
export const CartSheet = () => {
  // Controlled so the Checkout link can close the sheet as it navigates.
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, refetch } = useGetCart();
  const itemCount = data?.itemCount ?? 0;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="relative" aria-label={itemCount > 0 ? `Open basket, ${itemCount} items` : "Open basket"} />}>
        <ShoppingBasketIcon />
        {itemCount > 0 && (
          <Badge className="pointer-events-none absolute -top-0.5 -right-0.5 h-4 min-w-4 justify-center px-1 text-[0.625rem] tabular-nums" aria-hidden>
            {itemCount > 99 ? "99+" : itemCount}
          </Badge>
        )}
      </SheetTrigger>

      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b pr-14">
          <SheetTitle>Your basket</SheetTitle>
          <SheetDescription>{itemCount > 0 ? `${itemCount} ${itemCount === 1 ? "item" : "items"} in your basket` : "Items you add will show up here."}</SheetDescription>
        </SheetHeader>

        {isPending ? (
          <div className="py-4">
            <CartSkeleton />
          </div>
        ) : isError ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Couldn&apos;t load your basket</EmptyTitle>
              <EmptyDescription>Check your connection and try again.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </EmptyContent>
          </Empty>
        ) : data.items.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ShoppingBasketIcon />
              </EmptyMedia>
              <EmptyTitle>Your basket is empty</EmptyTitle>
              <EmptyDescription>Add a product and it will appear here.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <SheetClose render={<Button variant="outline" />}>Continue shopping</SheetClose>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            {/* min-h-0 lets the list shrink and scroll instead of pushing the footer off-screen. */}
            <ScrollArea className="min-h-0 flex-1">
              <ul className="flex flex-col divide-y px-4">
                {data.items.map((item) => (
                  <CartItemRow key={item.id} item={item} />
                ))}
              </ul>
            </ScrollArea>
            <Separator />
            <SheetFooter>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-base font-semibold tabular-nums">{formatPrice(data.subtotalInCents)}</span>
              </div>
              <Link href="/checkout" className={buttonVariants()} onClick={() => setOpen(false)}>
                Checkout
              </Link>
              <SheetClose render={<Button variant="outline" />}>Continue shopping</SheetClose>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
