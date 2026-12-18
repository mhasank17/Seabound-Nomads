import { DestinationsManager } from "@/components/admin/destinations-manager";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { Destination } from "@/types/database";

export default async function AdminDestinationsPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const { data } = await db
    .from("destinations")
    .select("*")
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Island Catalog
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Manage Destinations
        </h1>
      </div>

      <DestinationsManager
        initialDestinations={(data as Destination[] | null) ?? []}
      />
    </div>
  );
}
