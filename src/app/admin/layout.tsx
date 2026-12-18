import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?redirect=/admin&notice=supabase_required");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <AdminShell
      adminName={profile.full_name || "Administrator"}
      adminEmail={profile.email || user.email || ""}
    >
      {children}
    </AdminShell>
  );
}
