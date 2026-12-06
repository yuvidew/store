import { useState } from "react";

// Tracks wishlisted product ids for this session.
export const useWishlist = () => {
  const [ids, setIds] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setIds((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return { has: (id: string) => ids.has(id), toggle };
};
