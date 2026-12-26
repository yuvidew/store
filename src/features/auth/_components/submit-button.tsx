import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/**
 * @component SubmitButton
 * @description Full-width submit button that shows a spinner and the pending label while submitting.
 * @param disabled Extra disable condition (e.g. an expired code) that does not show the pending label.
 */
export const SubmitButton = ({
  isPending,
  pendingLabel,
  disabled = false,
  children,
}: {
  isPending: boolean;
  pendingLabel: string;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <Button type="submit" size="lg" className="w-full" disabled={isPending || disabled}>
    {isPending && <Spinner data-icon="inline-start" />}
    {isPending ? pendingLabel : children}
  </Button>
);
