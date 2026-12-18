import { Badge } from "@/components/ui/badge";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateDisplay } from "@/lib/utils";
import type { Enquiry, Profile } from "@/types/database";

export default async function AdminCustomersPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const [{ data: profiles }, { data: enquiries }] = await Promise.all([
    db
      .from("profiles")
      .select("*")
      .eq("role", "customer")
      .order("created_at", { ascending: false }),
    db.from("enquiries").select("*").order("created_at", { ascending: false }),
  ]);

  const customers = (profiles as Profile[] | null) ?? [];
  const allEnquiries = (enquiries as Enquiry[] | null) ?? [];

  const enquiriesByUser = new Map<string, Enquiry[]>();
  for (const enq of allEnquiries) {
    if (!enq.user_id) continue;
    const list = enquiriesByUser.get(enq.user_id) ?? [];
    list.push(enq);
    enquiriesByUser.set(enq.user_id, list);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Customer Directory
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Registered Customers
        </h1>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D9DED5] bg-[#FAF8F0] p-12 text-center text-sm text-[#252C2D]/65">
          No registered customers found yet.
        </div>
      ) : (
        <div className="space-y-4">
          {customers.map((c) => {
            const history = enquiriesByUser.get(c.id) ?? [];
            return (
              <div
                key={c.id}
                className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#173F46]">
                      {c.full_name || "Unnamed Customer"}
                    </h2>
                    <p className="text-xs text-[#252C2D]/65">
                      {c.email}
                      {c.phone ? ` • ${c.phone}` : ""}
                      {c.city ? ` • ${c.city}` : ""}
                    </p>
                  </div>
                  <Badge variant="ocean">{history.length} Enquiries</Badge>
                </div>

                {history.length > 0 && (
                  <div className="border-t border-[#D9DED5] pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {history.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-xl bg-[#FFF2C7]/55 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-mono font-bold text-[#173F46]">
                            {enq.reference_number}
                          </p>
                          <p className="truncate font-medium text-[#173F46]">
                            {enq.package_title_snapshot}
                          </p>
                          <p className="text-[#252C2D]/65">
                            {formatDateDisplay(enq.preferred_date)}
                          </p>
                        </div>
                        <Badge
                          variant={
                            enq.status === "confirmed"
                              ? "emerald"
                              : enq.status === "rejected"
                                ? "red"
                                : "amber"
                          }
                          className="capitalize shrink-0"
                        >
                          {enq.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
