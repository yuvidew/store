"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOutIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/features/auth/hook/use-current-user";
import { useSignOut } from "@/features/auth/hook/use-sign-out";
import type { MeResponse } from "@/features/auth/types";
import { getInitials } from "@/lib/get-initials";

/**
 * @component UserMenu
 * @description Avatar button opening a dropdown with the user's details and a log out item.
 * While signing out the item shows a spinner and the menu stays open; it closes and redirects on success.
 * @param initialData Server-rendered user so the avatar renders immediately.
 */
export const UserMenu = ({ initialData }: { initialData?: MeResponse }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data, isPending: isUserPending } = useCurrentUser(initialData);
  const { mutate: signOut, isPending: isSigningOut } = useSignOut();

  // Closes the menu and leaves for sign-in only once the server confirmed the logout.
  const handleLogout = () => {
    if (isSigningOut) return;
    signOut(undefined, {
      onSuccess: () => {
        setOpen(false);
        router.replace("/sign-in");
      },
    });
  };

  if (isUserPending || !data) return <Skeleton className="size-8 rounded-full" />;

  const { user, isVerified } = data;

  return (
    <DropdownMenu
      open={open}
      // Ignore close requests (outside click, Escape) while the logout request is in flight.
      onOpenChange={(next) => {
        if (!next && isSigningOut) return;
        setOpen(next);
      }}
    >
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" aria-label="Account menu" />}>
        <Avatar>
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 p-2">
            <Avatar size="lg">
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
              <Badge variant={isVerified ? "secondary" : "outline"} className="w-fit">
                {isVerified ? "Email verified" : "Email not verified"}
              </Badge>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {/* closeOnClick=false keeps the menu open while the request is pending. */}
          <DropdownMenuItem variant="destructive" closeOnClick={false} onClick={handleLogout}>
            {isSigningOut ? <Spinner /> : <LogOutIcon />}
            {isSigningOut ? "Logging out…" : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
