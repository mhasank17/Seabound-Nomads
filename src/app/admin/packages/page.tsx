import { PackagesManager } from "@/components/admin/packages-manager";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { Destination, TourPackage } from "@/types/database";

export default async function AdminPackagesPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const [{ data: packages }, { data: destinations }] = await Promise.all([
    db
      .from("packages")
      .select("*, destination:destinations(id, slug, name), package_images(*), itineraries(*)")
      .order("created_at", { ascending: false }),
    db.from("destinations").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Package Catalog &amp; Itineraries
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Manage Tour Packages
        </h1>
      </div>

      <PackagesManager
        initialPackages={(packages as TourPackage[] | null) ?? []}
        destinations={(destinations as Destination[] | null) ?? []}
      />
    </div>
  );
}
