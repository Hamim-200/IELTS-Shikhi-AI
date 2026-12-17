"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Lock, Mail, Phone, UserRound } from "lucide-react";
import { AvatarPicker } from "@/components/auth/avatar-picker";
import { authErrorMessage } from "@/components/auth/auth-errors";
import { AuthDivider, FormAlert, FormField, IconInput, PasswordInput, SubmitButton } from "@/components/auth/form-parts";
import { GoogleButton } from "@/components/auth/google-button";
import { RolePicker } from "@/components/auth/role-picker";
import { TermsCheckbox } from "@/components/auth/terms-checkbox";
import { registerCopy } from "@/content/auth";
import { signUp } from "@/lib/auth/auth-client";
import { uploadAvatar } from "@/lib/images/upload-avatar";
import { registerSchema } from "@/lib/validations/auth";

export function RegisterForm() {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      institution: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { error } = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
      phone: values.phone,
      institution: values.institution,
    });
    if (error) {
      setFormError(authErrorMessage(error));
      // Throwing keeps the button usable again (isSubmitSuccessful stays false).
      throw error;
    }

    // The account exists and the user is signed in. Now the photo, if one was chosen.
    let photoFailed = false;
    if (photo) photoFailed = !(await uploadAvatar(photo)).ok;

    router.replace(photoFailed ? "/dashboard?photo=failed" : "/dashboard");
  });

  const pending = isSubmitting || isSubmitSuccessful;

  return (
    <>
      <form onSubmit={(event) => void onSubmit(event).catch(() => {})} noValidate className="space-y-5">
        <AvatarPicker file={photo} onChange={setPhoto} />

        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <RolePicker value={field.value} onChange={field.onChange} error={errors.role?.message} />
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="name" label="Full name" error={errors.name?.message}>
            <IconInput id="name" icon={UserRound} autoComplete="name" placeholder="Your full name" invalid={!!errors.name} {...register("name")} />
          </FormField>
          <FormField id="email" label="Email" error={errors.email?.message}>
            <IconInput id="email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" invalid={!!errors.email} {...register("email")} />
          </FormField>
          <FormField id="phone" label="Contact number" error={errors.phone?.message}>
            <IconInput id="phone" icon={Phone} type="tel" autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" invalid={!!errors.phone} {...register("phone")} />
          </FormField>
          <FormField id="institution" label="Institution name" error={errors.institution?.message}>
            <IconInput id="institution" icon={Building2} autoComplete="organization" placeholder="School, college or university" invalid={!!errors.institution} {...register("institution")} />
          </FormField>
          <FormField id="password" label="Password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
            <PasswordInput id="password" icon={Lock} autoComplete="new-password" placeholder="Create a password" invalid={!!errors.password} {...register("password")} />
          </FormField>
          <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
            <PasswordInput id="confirmPassword" icon={Lock} autoComplete="new-password" placeholder="Type it again" invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
          </FormField>
        </div>

        <TermsCheckbox error={errors.acceptTerms?.message} {...register("acceptTerms")} />

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton pending={pending} label={registerCopy.submit} pendingLabel={registerCopy.submitting} />

        <p className="text-center text-xs leading-relaxed text-muted-foreground">{registerCopy.approvalNote}</p>
      </form>

      <AuthDivider />
      <GoogleButton label="Sign up with Google" />
    </>
  );
}