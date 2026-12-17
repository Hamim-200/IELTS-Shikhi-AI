"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormAlert, FormField, IconInput, SubmitButton } from "@/components/auth/form-parts";
import { RolePicker } from "@/components/auth/role-picker";
import { TermsCheckbox } from "@/components/auth/terms-checkbox";
import { completeProfile } from "@/app/complete-profile/actions";
import { completeProfileCopy } from "@/content/auth";
import { authClient } from "@/lib/auth/auth-client";
import { completeProfileSchema } from "@/lib/validations/auth";

type Props = { name: string; email: string; image: string | null };

export function CompleteProfileForm({ name, email, image }: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: { phone: "", institution: "", acceptTerms: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await completeProfile(values);
    if (!result.ok) {
      setFormError(result.error);
      throw new Error(result.error);
    }
    authClient.$store.notify("$sessionSignal");
    toast.success("Profile complete", { description: "The admin will check your account soon. We'll email you." });
    router.replace("/dashboard");
  });

  return (
    <form onSubmit={(event) => void onSubmit(event).catch(() => {})} noValidate className="space-y-5">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" referrerPolicy="no-referrer" className="size-11 rounded-full object-cover" />
        ) : (
          <span className="flex size-11 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </div>

      <Controller
        control={control}
        name="role"
        render={({ field }) => <RolePicker value={field.value} onChange={field.onChange} error={errors.role?.message} />}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="phone" label="Contact number" error={errors.phone?.message}>
          <IconInput id="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" invalid={!!errors.phone} {...register("phone")} />
        </FormField>
        <FormField id="institution" label="Institution name" error={errors.institution?.message}>
          <IconInput id="institution" autoComplete="organization" placeholder="School or university" invalid={!!errors.institution} {...register("institution")} />
        </FormField>
      </div>

      <TermsCheckbox error={errors.acceptTerms?.message} {...register("acceptTerms")} />

      {formError && <FormAlert>{formError}</FormAlert>}

      <SubmitButton
        pending={isSubmitting || isSubmitSuccessful}
        label={completeProfileCopy.submit}
        pendingLabel={completeProfileCopy.submitting}
      />
    </form>
  );
}
