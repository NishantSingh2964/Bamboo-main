import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AdminAccessGuard } from "@/components/admin-access-guard";
import { AdminShell } from "@/components/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  return (
    <AdminAccessGuard>
      <AdminShell>{children}</AdminShell>
    </AdminAccessGuard>
  );
}
