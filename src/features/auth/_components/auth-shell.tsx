import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/theme-toggle";

/**
 * @component AuthShell
 * @description Two-panel layout for auth pages: a brand panel (desktop only) beside the form column.
 */
export const AuthShell = ({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}) => (
  <main className="grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
      <span className="text-lg font-semibold tracking-tight">Store</span>
      <p className="max-w-sm text-4xl leading-tight font-semibold tracking-tight text-balance">
        Everything you sell, in one tidy place.
      </p>
      {/* Decorative concentric rings. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full border border-primary-foreground/20"
      >
        <div className="absolute inset-12 rounded-full border border-primary-foreground/20" />
        <div className="absolute inset-24 rounded-full border border-primary-foreground/20" />
      </div>
    </aside>

    <section className="relative flex items-center justify-center px-6 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex w-full max-w-sm flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </header>
        {children}
        <p className="text-sm text-muted-foreground">{footer}</p>
      </div>
    </section>
  </main>
);
