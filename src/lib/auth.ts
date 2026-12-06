import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/session";

// Server-side guard for protected pages: sends signed-out visitors to /sign-in, otherwise returns the user.
export const requireAuth = async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
};

// Server-side guard for sign-in/sign-up pages: sends already signed-in users to the home page.
export const requireUnAuth = async () => {
  const user = await getCurrentUser();

  if (user) {
    redirect("/");
  }
};
