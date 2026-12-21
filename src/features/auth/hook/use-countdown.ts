import { useEffect, useState } from "react";

// Seconds remaining until a target time (ISO string or epoch ms), ticking every second; 0 when null/elapsed.
export const useCountdown = (target: string | number | null) => {
  // Current time, refreshed only from the interval callback (no synchronous setState in the effect).
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (target === null) return;

    const tick = () => setNow(Date.now());
    // Immediate (async) refresh so a new target is corrected right after mount, then once per second.
    const timeout = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    // Timers are cleared on unmount or when the target changes to avoid stray updates.
    return () => {
      clearTimeout(timeout);
      clearInterval(id);
    };
  }, [target]);

  if (target === null) return 0;

  const seconds = Math.ceil((new Date(target).getTime() - now) / 1000);
  // An unparseable target yields NaN; treat it as already elapsed.
  return Number.isNaN(seconds) ? 0 : Math.max(0, seconds);
};
