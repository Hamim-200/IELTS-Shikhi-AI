import { redirect } from "next/navigation";

// Teachers are on the Users page now. This keeps old links working. Users checks that the visitor is the admin.
export default function TeachersPage() {
  redirect("/dashboard/users?role=teacher");
}
