"use client";

import { ThemeProvider } from "next-themes";
import { useEffect, type ReactNode } from "react";

import { QueryProvider } from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * @component AppProviders
 * @description Wraps the app with the context providers it relies on:
 * ThemeProvider (light/dark/system via the `.dark` class), QueryProvider (TanStack Query),
 * TooltipProvider (Tooltip) and Toaster (Base UI toast provider + viewport).
 * Also reloads any page restored from the back/forward cache.
 */
export const AppProviders = ({ children }: { children: ReactNode }) => {
  // A restored page may still show the previous account's data, so hide it and load it afresh.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      document.body.hidden = true;
      window.location.reload();
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryProvider>
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </QueryProvider>
    </ThemeProvider>
  );
};
