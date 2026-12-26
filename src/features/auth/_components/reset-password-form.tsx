"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { FieldGroup } from "@/components/ui/field";
import { AUTH_ROUTES } from "../constants";
import { useResetPassword } from "../hook/use-reset-password";
import { clearResetStorage, readResetToken } from "../reset-flow-storage";
import { resetPasswordFormSchema, type ResetPasswordFormValues } from "../schema";
import { FormField } from "./form-field";
import { PasswordInput } from "./password-input";
import { SubmitButton } from "./submit-button";

/**
 * @component ResetPasswordForm
 * @description Step 3 of password recovery: sets a new password using the reset token held in sessionStorage,
 * then clears all reset data from sessionStorage and sends the user to sign in.
 */
export const ResetPasswordForm = () => {
  const router = useRouter();
  const { mutate, isPending } = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  // No token means the OTP step was skipped, so restart the flow.
  useEffect(() => {
    if (!readResetToken()) router.replace(AUTH_ROUTES.forgotPassword);
  }, [router]);

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit((values) => {
        const token = readResetToken();
        if (!token) {
          router.replace(AUTH_ROUTES.forgotPassword);
          return;
        }
        mutate(
          { ...values, token },
          {
            onSuccess: () => {
              clearResetStorage();
              router.push(AUTH_ROUTES.signIn);
            },
          },
        );
      })}
    >
      <FieldGroup>
        <FormField id="password" label="New password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
        </FormField>
        <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </FormField>
        <SubmitButton isPending={isPending} pendingLabel="Updating…">
          Update password
        </SubmitButton>
      </FieldGroup>
    </form>
  );
};
