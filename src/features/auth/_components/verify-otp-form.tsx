"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { AUTH_ROUTES } from "../constants";
import { useCountdown } from "../hook/use-countdown";
import { useRequestPasswordReset } from "../hook/use-request-password-reset";
import { useVerifyOtp } from "../hook/use-verify-otp";
import { parseResetFlow, readResetFlowRaw, storeResetToken, writeResetFlow, type ResetFlow } from "../reset-flow-storage";
import { verifyOtpSchema, type VerifyOtpValues } from "../schema";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";

// Large standalone OTP box: overrides the joined-strip shadcn defaults (borders/radii on first/last) so every
// slot is its own rounded tile; the active slot gets a primary ring and a slight lift.
const OTP_SLOT_CLASS =
  "size-11 sm:size-14 rounded-xl border border-input bg-muted/30 text-2xl sm:text-3xl font-semibold tabular-nums shadow-sm first:rounded-xl last:rounded-xl first:border last:border data-[active=true]:-translate-y-0.5 data-[active=true]:border-primary data-[active=true]:bg-background data-[active=true]:ring-4 data-[active=true]:ring-primary/25";

// Formats whole seconds as m:ss for the expiry and resend timers.
const formatSeconds = (total: number) => `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;

// The flow lives in sessionStorage, which never changes while this page is open, so there is nothing to subscribe to.
const subscribeNoop = () => () => {};

// Server snapshot is undefined ("not read yet") so SSR and the hydration pass render identically.
const getServerFlowRaw = () => undefined;

/**
 * @component VerifyOtpForm
 * @description Step 2 of password recovery. Reads the flow (email + timers) from sessionStorage on the client only,
 * restarts the flow when it is missing or invalid, and renders the OTP form once it is available.
 */
export const VerifyOtpForm = () => {
  const router = useRouter();
  // undefined during SSR/hydration, then the stored string (or null when absent).
  const raw = useSyncExternalStore(subscribeNoop, readResetFlowRaw, getServerFlowRaw);
  const flow = useMemo(() => (raw === undefined ? undefined : parseResetFlow(raw)), [raw]);

  // A missing or malformed flow can't be verified, so restart it (only once the client has read storage).
  useEffect(() => {
    if (flow === null) router.replace(AUTH_ROUTES.forgotPassword);
  }, [flow, router]);

  if (!flow) return null;

  // Next keeps this page mounted (hidden) after navigation, so key by flow: a new request must not reuse the old email/timers.
  return <OtpEntry key={`${flow.email}|${flow.expiresAt}`} flow={flow} />;
};

/**
 * @component OtpEntry
 * @description 6-digit OTP entry with an expiry countdown and a cooldown-gated resend. Stores the reset token in
 * sessionStorage on success and drops the stored email/timers.
 * @param flow Validated reset flow read from sessionStorage.
 */
const OtpEntry = ({ flow }: { flow: ResetFlow }) => {
  const router = useRouter();
  const { email } = flow;

  // Timer targets start from the stored flow and are replaced when a fresh code is requested.
  const [expiresAt, setExpiresAt] = useState(flow.expiresAt);
  const [resendAt, setResendAt] = useState(flow.resendAt);
  const expiresIn = useCountdown(expiresAt);
  const resendIn = useCountdown(resendAt);
  // Only expired when a valid expiry is known and has elapsed.
  const isExpired = expiresAt !== null && expiresIn <= 0;

  const verify = useVerifyOtp();
  const resend = useRequestPasswordReset();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VerifyOtpValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email, otp: "" },
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit((values) =>
        verify.mutate(values, {
          onSuccess: ({ resetToken }) => {
            storeResetToken(resetToken);
            router.push(AUTH_ROUTES.resetPassword);
          },
        }),
      )}
    >
      <FieldGroup>
        <FormField id="otp" label="" error={errors.otp}>
          <Controller
            control={control}
            name="otp"
            render={({ field }) => (
              <InputOTP
                id="otp"
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                inputMode="numeric"
                autoComplete="one-time-code"
                disabled={isExpired}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                containerClassName="justify-center"
              >
                {/* Six detached boxes: gap instead of a joined strip so each digit reads on its own. */}
                <InputOTPGroup className="gap-2 sm:gap-3">
                  {Array.from({ length: 6 }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      aria-invalid={!!errors.otp}
                      className={OTP_SLOT_CLASS}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            )}
          />
        </FormField>
        {expiresAt !== null && (
          <p className="text-center text-sm text-muted-foreground" aria-live="polite">
            {isExpired ? "Code expired" : `Code expires in ${formatSeconds(expiresIn)}`}
          </p>
        )}
        <SubmitButton isPending={verify.isPending} pendingLabel="Verifying…" disabled={isExpired}>
          Verify code
        </SubmitButton>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          disabled={resendIn > 0 || resend.isPending}
          onClick={() =>
            resend.mutate(
              { email },
              {
                onSuccess: (data) => {
                  setExpiresAt(data.expiresAt);
                  setResendAt(data.resendAvailableAt);
                  writeResetFlow({ email, expiresAt: data.expiresAt, resendAt: data.resendAvailableAt });
                  reset({ email, otp: "" });
                },
              },
            )
          }
        >
          {resendIn > 0 ? `Resend in ${formatSeconds(resendIn)}` : "Resend code"}
        </Button>
      </FieldGroup>
    </form>
  );
};
