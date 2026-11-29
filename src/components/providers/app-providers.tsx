"use client";

import type { ReactNode } from "react";

import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * @component AppProviders
 * @description Wraps the app with the context providers shadcn components rely on:
 * TooltipProvider (Tooltip) and Toaster (Base UI toast provider + viewport).
 */
export const AppProviders = ({ children }: { children: ReactNode }) => (
  <TooltipProvider>
    <Toaster>{children}</Toaster>
  </TooltipProvider>
);
