"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useSignUp } from "../hook/use-sign-up";
import { signUpSchema, type SignUpValues } from "../schema";
import { FormField } from "./form-field";
import { PasswordInput } from "./password-input";
import { SubmitButton } from "./submit-button";

/**
 * @component SignUpForm
 * @description Validated sign-up form (name, email, password, confirm password) that submits via useSignUp.
 */
export const SignUpForm = () => {
  const router = useRouter();
  const { mutate, isPending } = useSignUp();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  return (
    <form method="post" noValidate onSubmit={handleSubmit((values) => mutate(values, { onSuccess: () => router.push("/") }))}>
      <FieldGroup>
        <FormField id="name" label="Name" error={errors.name}>
          <Input id="name" autoComplete="name" placeholder="Jane Doe" aria-invalid={!!errors.name} {...register("name")} />
        </FormField>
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
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>
        <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </FormField>
        <SubmitButton isPending={isPending} pendingLabel="Creating account…">
          Create account
        </SubmitButton>
      </FieldGroup>
    </form>
  );
};
