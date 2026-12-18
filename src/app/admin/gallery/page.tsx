import { GalleryManager } from "@/components/admin/gallery-manager";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { GalleryItem } from "@/types/database";

export default async function AdminGalleryPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const { data } = await db
    .from("gallery")
    .select("*")
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Cloudinary Media
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Manage Photo Gallery
        </h1>
      </div>

      <GalleryManager initialItems={(data as GalleryItem[] | null) ?? []} />
    </div>
  );
}
