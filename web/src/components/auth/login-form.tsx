"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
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
    router.replace(next);
  });

  return (
    <>
      <form onSubmit={(event) => void onSubmit(event).catch(() => {})} noValidate className="space-y-5">
        <FormField id="email" label="Email" error={errors.email?.message}>
          <IconInput id="email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" invalid={!!errors.email} {...register("email")} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password?.message}>
          <PasswordInput id="password" icon={Lock} autoComplete="current-password" placeholder="Your password" invalid={!!errors.password} {...register("password")} />
        </FormField>

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton pending={isSubmitting || isSubmitSuccessful} label={loginCopy.submit} pendingLabel={loginCopy.submitting} />
      </form>

      <AuthDivider />
      <GoogleButton callbackURL={next} />
    </>
  );
}