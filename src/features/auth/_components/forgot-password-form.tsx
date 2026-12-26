"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AUTH_ROUTES } from "../constants";
import { useRequestPasswordReset } from "../hook/use-request-password-reset";
import { writeResetFlow } from "../reset-flow-storage";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schema";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";

/**
 * @component ForgotPasswordForm
 * @description Step 1 of password recovery: collects the email, requests an OTP, stashes the flow in sessionStorage and moves to the verify step.
 */
export const ForgotPasswordForm = () => {
  const router = useRouter();
  const { mutate, isPending } = useRequestPasswordReset();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit((values) =>
        mutate(values, {
          // Email and timers go to sessionStorage (never the URL) so the next step can start its timers.
          onSuccess: ({ expiresAt, resendAvailableAt }) => {
            writeResetFlow({ email: values.email, expiresAt, resendAt: resendAvailableAt });
            router.push(AUTH_ROUTES.verifyOtp);
          },
        }),
      )}
    >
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
        <SubmitButton isPending={isPending} pendingLabel="Sending code…">
          Send code
        </SubmitButton>
      </FieldGroup>
    </form>
  );
};
