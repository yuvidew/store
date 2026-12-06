"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { QueryProvider } from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * @component AppProviders
 * @description Wraps the app with the context providers it relies on:
 * ThemeProvider (light/dark/system via the `.dark` class), QueryProvider (TanStack Query),
 * TooltipProvider (Tooltip) and Toaster (Base UI toast provider + viewport).
 */
export const AppProviders = ({ children }: { children: ReactNode }) => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <QueryProvider>
      <TooltipProvider>
        <Toaster>{children}</Toaster>
      </TooltipProvider>
    </QueryProvider>
  </ThemeProvider>
);
