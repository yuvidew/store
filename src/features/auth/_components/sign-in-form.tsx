"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AUTH_ROUTES } from "../constants";
import { useSignIn } from "../hook/use-sign-in";
import { signInSchema, type SignInValues } from "../schema";
import { FormField } from "./form-field";
import { PasswordInput } from "./password-input";
import { SubmitButton } from "./submit-button";

/**
 * @component SignInForm
 * @description Validated sign-in form (email, password) that submits via useSignIn.
 */
export const SignInForm = () => {
  const router = useRouter();
  const { mutate, isPending } = useSignIn();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form method="post" noValidate onSubmit={handleSubmit((values) => mutate(values, { onSuccess: () => router.push("/") }))}>
      <FieldGroup>
        <FormField id="email" label="Email" error={errors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>
        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <Link
            href={AUTH_ROUTES.forgotPassword}
            className="self-end text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot password?
          </Link>
        </FormField>
        <SubmitButton isPending={isPending} pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </FieldGroup>
    </form>
  );
};
