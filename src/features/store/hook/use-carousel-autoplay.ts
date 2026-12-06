import { useEffect, useState } from "react";

import type { CarouselApi } from "@/components/ui/carousel";

// Drives an embla carousel: advances on an interval (paused on hover/focus or reduced motion) and exposes the active dot index.
export const useCarouselAutoplay = (api: CarouselApi, delayMs: number) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  // Set by the consumer's pointer/focus handlers to hold autoplay while the user interacts.
  const [paused, setPaused] = useState(false);

  // Keeps the active dot in sync with the carousel, including manual swipes.
  useEffect(() => {
    if (!api) return;
    const sync = () => setSelectedIndex(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  // Auto-advances; honours prefers-reduced-motion by never starting the timer.
  useEffect(() => {
    if (!api || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => api.scrollNext(), delayMs);
    return () => window.clearInterval(id);
  }, [api, paused, delayMs]);

  return { selectedIndex, setPaused };
};
