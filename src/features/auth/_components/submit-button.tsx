import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/**
 * @component SubmitButton
 * @description Full-width submit button that shows a spinner and the pending label while submitting.
 */
export const SubmitButton = ({
  isPending,
  pendingLabel,
  children,
}: {
  isPending: boolean;
  pendingLabel: string;
  children: ReactNode;
}) => (
  <Button type="submit" size="lg" className="w-full" disabled={isPending}>
    {isPending && <Spinner data-icon="inline-start" />}
    {isPending ? pendingLabel : children}
  </Button>
);
