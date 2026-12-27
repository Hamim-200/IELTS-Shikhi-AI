"use client";

import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authErrorMessage } from "@/components/auth/auth-errors";
import { AuthDivider, FormAlert, FormField, IconInput, PasswordInput, SubmitButton } from "@/components/auth/form-parts";
import { GoogleButton } from "@/components/auth/google-button";
import { loginCopy, oauthErrors } from "@/content/auth";
import { signIn } from "@/lib/auth/auth-client";
import { safeNextPath } from "@/lib/auth/redirect";
import { loginSchema } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const oauthError = searchParams.get("error");
  const [formError, setFormError] = useState<string | null>(
    oauthError ? (oauthErrors[oauthError] ?? oauthErrors.default) : null,
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { error } = await signIn.email({ email: values.email, password: values.password });
    if (error) {
      setFormError(authErrorMessage(error));
      throw error;
    }
    toast.success("Welcome back!");
    router.replace(next);
    // Pages opened before the login are kept in the browser. Without this, a game would still show "Log in to play".
    router.refresh();
  });

  return (
    <>
      <form onSubmit={(event) => void onSubmit(event).catch(() => {})} noValidate className="space-y-5">
        <FormField id="email" label="Email" error={errors.email?.message}>
          <IconInput id="email" type="email" autoComplete="email" placeholder="name@email.com" invalid={!!errors.email} {...register("email")} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="current-password" placeholder="Your password" invalid={!!errors.password} {...register("password")} />
        </FormField>
        <p className="text-right text-xs">
          <Link href="/forgot-password" className="font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Forgot your password?</Link>
        </p>

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton pending={isSubmitting || isSubmitSuccessful} label={loginCopy.submit} pendingLabel={loginCopy.submitting} />
      </form>

      <AuthDivider />
      <GoogleButton callbackURL={next} />
    </>
  );
}
