import { TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/**
 * @component LoadError
 * @description Dashed "couldn't load" box with a retry button, for a failed first fetch.
 * @param showIcon Turn off where the box sits inside a section rather than filling the page.
 */
export const LoadError = ({ title, onRetry, showIcon = true }: { title: string; onRetry: () => void; showIcon?: boolean }) => (
  <Empty className="rounded-xl border border-dashed">
    <EmptyHeader>
      {showIcon && (
        <EmptyMedia variant="icon">
          <TriangleAlertIcon />
        </EmptyMedia>
      )}
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyDescription>Check your connection and try again.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </EmptyContent>
  </Empty>
);
