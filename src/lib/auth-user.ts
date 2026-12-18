import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { NavbarUser } from "@/components/layout/navbar";

export async function getCurrentNavbarUser(): Promise<NavbarUser | null> {
  if (!isSupabaseServerConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", user.id)
      .single();

    return {
      id: user.id,
      email: user.email || "",
      fullName: profile?.full_name || undefined,
      role: profile?.role === "admin" ? "admin" : "customer",
    };
  } catch {
    return null;
  }
}
