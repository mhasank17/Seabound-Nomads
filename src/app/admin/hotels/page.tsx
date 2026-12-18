import { HotelsManager } from "@/components/admin/hotels-manager";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { Destination, Hotel } from "@/types/database";

export default async function AdminHotelsPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const [{ data: hotels }, { data: destinations }] = await Promise.all([
    db
      .from("hotels")
      .select("*, destination:destinations(id, slug, name)")
      .order("created_at", { ascending: false }),
    db.from("destinations").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Accommodations
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Manage Hotels &amp; Resorts
        </h1>
      </div>

      <HotelsManager
        initialHotels={(hotels as Hotel[] | null) ?? []}
        destinations={(destinations as Destination[] | null) ?? []}
      />
    </div>
  );
}
