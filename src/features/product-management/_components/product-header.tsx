import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * @component ProductHeader
 * @description Page title, short description and the primary Create product button.
 */
export const ProductHeader = ({ onCreate }: { onCreate: () => void }) => (
  <header className="flex flex-wrap items-end justify-between gap-4">
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold tracking-tight">Product Management</h1>
      <p className="max-w-xl text-sm text-muted-foreground">Create, review, update and remove the products in your catalog. Changes appear in the store immediately.</p>
    </div>
    <Button size="lg" onClick={onCreate}>
      <PlusIcon data-icon="inline-start" />
      Create product
    </Button>
  </header>
);
