import { Badge } from "@/components/ui/badge";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { Booking, Enquiry } from "@/types/database";

export default async function AdminReportsPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;
  if (!db) return null;

  const [{ data: enquiriesData }, { data: bookingsData }] = await Promise.all([
    db.from("enquiries").select("*").order("created_at", { ascending: false }),
    db.from("bookings").select("*").order("created_at", { ascending: false }),
  ]);

  const enquiries = (enquiriesData as Enquiry[] | null) ?? [];
  const bookings = (bookingsData as Booking[] | null) ?? [];

  const statusCounts = {
    pending: 0,
    reviewing: 0,
    confirmed: 0,
    rejected: 0,
    cancelled: 0,
  };
  const packagePopularity = new Map<string, number>();
  const monthlyEnquiries = new Map<string, { enquiries: number; confirmed: number }>();

  for (const enq of enquiries) {
    statusCounts[enq.status] = (statusCounts[enq.status] ?? 0) + 1;
    packagePopularity.set(
      enq.package_title_snapshot,
      (packagePopularity.get(enq.package_title_snapshot) ?? 0) + 1
    );

    const monthKey = enq.created_at.slice(0, 7);
    const entry = monthlyEnquiries.get(monthKey) ?? { enquiries: 0, confirmed: 0 };
    entry.enquiries += 1;
    if (enq.status === "confirmed") entry.confirmed += 1;
    monthlyEnquiries.set(monthKey, entry);
  }

  const popularPackages = Array.from(packagePopularity.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const months = Array.from(monthlyEnquiries.entries()).sort((a, b) =>
    b[0].localeCompare(a[0])
  );

  const maxPkgCount = Math.max(1, ...popularPackages.map((p) => p[1]));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
          Analytics &amp; Insights
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
          Enquiry &amp; Booking Reports
        </h1>
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div
            key={status}
            className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-5 shadow-xs"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[#252C2D]/55">
              {status}
            </p>
            <p className="font-serif text-3xl font-bold text-[#173F46] mt-2">
              {count}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Package Popularity */}
        <div className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#173F46]">
            Package Popularity
          </h2>
          {popularPackages.length === 0 ? (
            <p className="text-sm text-[#252C2D]/65">No enquiry data recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {popularPackages.map(([pkgTitle, count]) => (
                <div key={pkgTitle} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#173F46] truncate pr-3">
                      {pkgTitle}
                    </span>
                    <span className="font-semibold text-[#173F46] shrink-0">
                      {count} enquiries
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#D9DED5]/60 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#91BFA9]"
                      style={{ width: `${Math.round((count / maxPkgCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Monthly Booking Summary */}
        <div className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[#173F46]">
              Monthly Booking Report
            </h2>
            <Badge variant="emerald">{bookings.length} Confirmed Bookings</Badge>
          </div>

          {months.length === 0 ? (
            <p className="text-sm text-[#252C2D]/65">No monthly activity recorded yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#D9DED5] text-xs uppercase text-[#252C2D]/55">
                  <th className="pb-2">Month</th>
                  <th className="pb-2">Enquiries</th>
                  <th className="pb-2">Confirmed</th>
                  <th className="pb-2">Conversion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9DED5]/60">
                {months.map(([month, data]) => (
                  <tr key={month}>
                    <td className="py-3 font-medium text-[#173F46]">{month}</td>
                    <td className="py-3">{data.enquiries}</td>
                    <td className="py-3 text-[#173F46] font-semibold">
                      {data.confirmed}
                    </td>
                    <td className="py-3 text-[#252C2D]/65">
                      {data.enquiries > 0
                        ? `${Math.round((data.confirmed / data.enquiries) * 100)}%`
                        : "0%"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
