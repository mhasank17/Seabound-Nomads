import { MessagesManager } from "@/components/admin/messages-manager";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { ContactMessage } from "@/types/database";

export default async function AdminMessagesPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const { data: messages } = await db
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Customer Communications
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Contact Messages
        </h1>
        <p className="text-sm text-[#252C2D]/75 mt-1">
          Review general enquiries submitted through the Contact page and track response
          status.
        </p>
      </div>

      <MessagesManager
        initialMessages={(messages as ContactMessage[] | null) ?? []}
      />
    </div>
  );
}
