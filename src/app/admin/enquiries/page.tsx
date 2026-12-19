import { EnquiriesManager } from "@/components/admin/enquiries-manager";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { Booking, Enquiry, NotificationLog } from "@/types/database";

export default async function AdminEnquiriesPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const [{ data: enquiries }, { data: logs }, { data: bookings }] = await Promise.all([
    db.from("enquiries").select("*").order("created_at", { ascending: false }),
    db.from("notification_logs").select("*").order("created_at", { ascending: false }),
    db
      .from("bookings")
      .select("id, enquiry_id, booking_reference, confirmed_price_note, status"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Enquiry-First Workflow
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Enquiries &amp; Bookings Management
        </h1>
        <p className="text-sm text-[#252C2D]/75 mt-1">
          Search enquiries, verify availability, add internal notes, confirm or reject
          bookings, and monitor Resend/WhatsApp notifications.
        </p>
      </div>

      <EnquiriesManager
        initialEnquiries={(enquiries as Enquiry[] | null) ?? []}
        initialLogs={(logs as NotificationLog[] | null) ?? []}
        initialBookings={(bookings as Array<Pick<Booking, "id" | "enquiry_id" | "booking_reference" | "confirmed_price_note" | "status">> | null) ?? []}
      />
    </div>
  );
}
