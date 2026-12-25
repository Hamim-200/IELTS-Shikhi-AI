"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { authErrorMessage } from "@/components/auth/auth-errors";
import { FormAlert, FormField, IconInput, PasswordInput, SubmitButton } from "@/components/auth/form-parts";
import { forgotCopy, resetCopy } from "@/content/auth";
import { authClient } from "@/lib/auth/auth-client";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validations/auth";

/** Step 1: ask for the email with the link. */
export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);
    const { error } = await authClient.requestPasswordReset({ email });
    if (error) setFormError(authErrorMessage(error));
    else setSent(true);
  });

  // The same answer for every email, so nobody can find out who has an account.
  if (sent) return <FormAlert tone="success">{forgotCopy.sent}</FormAlert>;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormField id="email" label="Email" error={errors.email?.message}>
        <IconInput id="email" type="email" autoComplete="email" placeholder="name@email.com" invalid={!!errors.email} {...register("email")} />
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <SubmitButton pending={isSubmitting} label={forgotCopy.submit} pendingLabel={forgotCopy.submitting} />
    </form>
  );
}

/** Step 2: the page behind the link in the email. */
export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "", confirmPassword: "" } });

  const onSubmit = handleSubmit(async ({ password }) => {
    setFormError(null);
    const { error } = await authClient.resetPassword({ newPassword: password, token: token ?? "" });
    if (error) return setFormError(authErrorMessage(error));
    toast.success(resetCopy.saved);
    router.replace("/login");
  });

  if (!token) {
    return (
      <FormAlert>
        {resetCopy.badLink}{" "}
        <Link href="/forgot-password" className="font-semibold underline underline-offset-4">Ask for a new link</Link>
      </FormAlert>
    );
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormField id="password" label="New password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
        <PasswordInput id="password" autoComplete="new-password" placeholder="Create a password" invalid={!!errors.password} {...register("password")} />
      </FormField>
      <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
        <PasswordInput id="confirmPassword" autoComplete="new-password" placeholder="Type it again" invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <SubmitButton pending={isSubmitting} label={resetCopy.submit} pendingLabel={resetCopy.submitting} />
    </form>
  );
}
