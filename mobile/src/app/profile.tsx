import { useState } from "react";
import { View } from "react-native";
import { File } from "expo-file-system";
import { Camera, LogOut } from "lucide-react-native";
import { Avatar, Button, Card, Field, Screen, Tag, Text } from "@/components/ui";
import { authPost, upload } from "@/lib/api";
import { confirm, tell } from "@/lib/dialogs";
import { avatarPhoto } from "@/lib/photo";
import { useSession } from "@/lib/session";
import { useTask } from "@/lib/use-task";
import { checkProfile, type Errors } from "@/lib/validate";

export default function Profile() {
  const { me, refresh, signOut } = useSession();
  const user = me?.user;
  const [values, setValues] = useState({ name: user?.name ?? "", phone: user?.phone ?? "", institution: user?.institution ?? "" });
  const [errors, setErrors] = useState<Errors>({});
  const save = useTask();
  const photo = useTask();
  if (!user) return null;
  const admin = user.role === "admin";
  const field = (key: keyof typeof values) => ({ value: values[key], error: errors[key], onChangeText: (text: string) => setValues((old) => ({ ...old, [key]: text })) });

  function submit() {
    const found = checkProfile(values);
    // The admin has no contact number or institution.
    if (admin && !values.phone.trim()) delete found.phone;
    if (admin && !values.institution.trim()) delete found.institution;
    setErrors(found);
    if (Object.keys(found).length) return;
    void save.run(async () => {
      const entries = Object.entries(values).map(([key, value]) => [key, value.trim()] as const).filter(([, value]) => value);
      await authPost("/update-user", Object.fromEntries(entries));
      await refresh();
      tell("Profile saved");
    });
  }
  const changePhoto = () => void photo.run(async () => {
    const uri = await avatarPhoto();
    if (!uri) return;
    const form = new FormData();
    form.append("image", new File(uri) as unknown as Blob);
    await upload("/api/profile/avatar", form);
    await refresh();
  });
  return (
    <Screen back title="Profile">
      <Card>
        <View style={{ alignItems: "center", gap: 10 }}>
          <Avatar name={user.name} image={user.image} size={92} />
          <Text soft>{user.email}</Text>
          {user.role && <Tag tone="blue" label={user.role[0].toUpperCase() + user.role.slice(1)} />}
          <Button small look="quiet" icon={Camera} label="Change photo" busy={photo.busy} onPress={changePhoto} />
        </View>
      </Card>
      <Field label="Full name" autoComplete="name" {...field("name")} />
      <Field label="Contact number" keyboardType="phone-pad" {...field("phone")} />
      <Field label="Institution" {...field("institution")} />
      <Button label="Save" busy={save.busy} onPress={submit} />
      <Button look="danger" icon={LogOut} label="Log out" onPress={() => confirm("Log out?", "You can log in again with the same email.", "Log out", () => void signOut())} />
    </Screen>
  );
}
