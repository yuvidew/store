import { requireUnAuth } from "@/lib/auth";

/**
 * @component UnAuthGuard
 * @description Renders nothing; redirects signed-in users away. Wrap it in <Suspense> next to the
 * static page content so the cookie read doesn't block prerendering (cacheComponents).
 */
export const UnAuthGuard = async () => {
  await requireUnAuth();
  return null;
};
