"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Mail, Phone, UserRound } from "lucide-react";
import { authErrorMessage } from "@/components/auth/auth-errors";
import { AvatarPicker } from "@/components/auth/avatar-picker";
import { FormAlert, FormField, IconInput, SubmitButton } from "@/components/auth/form-parts";
import { profileCopy } from "@/content/auth";
import { authClient } from "@/lib/auth/auth-client";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { uploadAvatar } from "@/lib/images/upload-avatar";
import { adminProfileSchema, profileSchema } from "@/lib/validations/auth";

type Props = {
  user: {
    name: string;
    email: string;
    image: string | null;
    role: Role;
    phone: string | null;
    institution: string | null;
  };
};

export function ProfileForm({ user }: Props) {
  const router = useRouter();
  const isAdmin = user.role === "admin";
  const [photo, setPhoto] = useState<File | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "success" | "info"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    // profileSchema's result always fits adminProfileSchema, so one form type works for both.
    resolver: zodResolver(isAdmin ? adminProfileSchema : (profileSchema as unknown as typeof adminProfileSchema)),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? undefined,
      institution: user.institution ?? undefined,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setMessage(null);
    const { error } = await authClient.updateUser(
      isAdmin ? { name: values.name } : { name: values.name, phone: values.phone, institution: values.institution },
    );
    if (error) {
      setMessage({ tone: "error", text: authErrorMessage(error) });
      toast.error("Couldn't save your profile", { description: authErrorMessage(error) });
      return;
    }

    if (photo) {
      const upload = await uploadAvatar(photo);
      if (!upload.ok) {
        setMessage({ tone: "info", text: profileCopy.photoFailed });
        toast.warning("Profile saved, photo not uploaded", { description: profileCopy.photoFailed });
        router.refresh();
        return;
      }
      setPhoto(null);
    }

    toast.success(profileCopy.saved);
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <AvatarPicker file={photo} onChange={setPhoto} currentImage={user.image} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="name" label="Full name" error={errors.name?.message}>
          <IconInput id="name" icon={UserRound} autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </FormField>
        <FormField id="email" label="Email" hint={profileCopy.lockedNote}>
          <IconInput id="email" icon={Mail} value={user.email} readOnly disabled className="opacity-80" />
        </FormField>
        {!isAdmin && (
          <>
            <FormField id="phone" label="Contact number" error={errors.phone?.message}>
              <IconInput id="phone" icon={Phone} type="tel" autoComplete="tel" inputMode="tel" invalid={!!errors.phone} {...register("phone")} />
            </FormField>
            <FormField id="institution" label="Institution name" error={errors.institution?.message}>
              <IconInput id="institution" icon={Building2} autoComplete="organization" invalid={!!errors.institution} {...register("institution")} />
            </FormField>
          </>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        Role: <span className="font-semibold text-foreground">{roleLabels[user.role]}</span>
      </p>

      {message && <FormAlert tone={message.tone}>{message.text}</FormAlert>}

      <div className="sm:max-w-xs">
        <SubmitButton pending={isSubmitting} label={profileCopy.submit} pendingLabel={profileCopy.submitting} />
      </div>
    </form>
  );
}
