import type { ReactNode } from "react";
import { ChevronDownIcon } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

/**
 * @component FilterGroup
 * @description Collapsible section with a title; wraps every filter (categories, price, brand, rating).
 */
export const FilterGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <Collapsible defaultOpen className="border-b py-4 first:pt-0 last:border-b-0 last:pb-0">
    <CollapsibleTrigger className="group flex w-full items-center justify-between rounded-md text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      {title}
      <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
    </CollapsibleTrigger>
    <CollapsibleContent>
      <div className="pt-3">{children}</div>
    </CollapsibleContent>
  </Collapsible>
);
