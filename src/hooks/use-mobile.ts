import * as React from "react";

const MOBILE_BREAKPOINT = 768;

// Media query that matches viewports below the mobile breakpoint.
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

// Subscribes to media-query changes; returns the unsubscribe function React expects.
const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
};

// Reads the current viewport state on the client.
const getSnapshot = () => window.matchMedia(MOBILE_QUERY).matches;

// The server has no viewport, so it always renders the desktop layout first.
const getServerSnapshot = () => false;

// Tracks whether the viewport is below the mobile breakpoint (no setState-in-effect needed).
export const useIsMobile = () => React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
