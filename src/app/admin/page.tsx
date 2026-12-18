import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  Inbox,
  Users,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateDisplay } from "@/lib/utils";
import type { Enquiry } from "@/types/database";

export default async function AdminOverviewPage() {
  const serverClient = await createServerSupabaseClient();
  const db = createAdminSupabaseClient() ?? serverClient;

  if (!db) {
    return null;
  }

  const [
    { count: totalEnquiries },
    { count: pendingEnquiries },
    { count: confirmedBookings },
    { count: rejectedEnquiries },
    { count: totalCustomers },
    { data: recentEnquiries },
  ] = await Promise.all([
    db.from("enquiries").select("*", { count: "exact", head: true }),
    db.from("enquiries").select("*", { count: "exact", head: true }).eq("status", "pending"),
    db.from("bookings").select("*", { count: "exact", head: true }).eq("status", "confirmed"),
    db.from("enquiries").select("*", { count: "exact", head: true }).eq("status", "rejected"),
    db.from("profiles").select("*", { count: "exact", head: true }).eq("role", "customer"),
    db
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const stats = [
    {
      label: "Total Enquiries",
      value: totalEnquiries ?? 0,
      icon: Inbox,
      tone: "bg-[#EBF3EE] text-[#173F46]",
    },
    {
      label: "Pending Review",
      value: pendingEnquiries ?? 0,
      icon: Clock3,
      tone: "bg-[#FFF2C7] text-[#173F46]",
    },
    {
      label: "Confirmed Bookings",
      value: confirmedBookings ?? 0,
      icon: CheckCircle2,
      tone: "bg-[#91BFA9]/30 text-[#173F46]",
    },
    {
      label: "Rejected Enquiries",
      value: rejectedEnquiries ?? 0,
      icon: XCircle,
      tone: "bg-red-50 text-red-700",
    },
    {
      label: "Registered Customers",
      value: totalCustomers ?? 0,
      icon: Users,
      tone: "bg-[#FFF2C7]/70 text-[#173F46]",
    },
  ];

  const recent = (recentEnquiries as Enquiry[] | null) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46]/75">
            Business Operations
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#173F46] mt-1">
            Dashboard Overview
          </h1>
        </div>
        <Link href="/admin/enquiries">
          <Button variant="default" size="sm">
            Review Enquiries
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-5 shadow-xs"
            >
              <div className={`inline-flex rounded-xl p-2.5 ${stat.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 font-serif text-3xl font-bold text-[#173F46]">
                {stat.value}
              </p>
              <p className="text-xs font-medium text-[#252C2D]/65 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Enquiries */}
      <div className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-[#173F46]">
            Recent Enquiries
          </h2>
          <Link
            href="/admin/enquiries"
            className="text-xs font-semibold text-[#173F46] hover:underline"
          >
            View All →
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="text-sm text-[#252C2D]/65 py-6 text-center">
            No enquiries submitted yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#D9DED5] text-xs uppercase tracking-wider text-[#252C2D]/55">
                  <th className="pb-3 pr-4">Reference</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Package</th>
                  <th className="pb-3 pr-4">Travel Date</th>
                  <th className="pb-3 pr-4">Guests</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9DED5]/60">
                {recent.map((enq) => (
                  <tr key={enq.id} className="hover:bg-[#FFF2C7]/45">
                    <td className="py-3.5 pr-4 font-mono text-xs font-bold text-[#173F46]">
                      {enq.reference_number}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#173F46]">{enq.full_name}</p>
                      <p className="text-xs text-[#252C2D]/65">{enq.phone}</p>
                    </td>
                    <td className="py-3.5 pr-4 max-w-[240px] truncate">
                      {enq.package_title_snapshot}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      {formatDateDisplay(enq.preferred_date)}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      {enq.adults}A{enq.children > 0 ? ` + ${enq.children}C` : ""}
                    </td>
                    <td className="py-3.5">
                      <Badge
                        variant={
                          enq.status === "confirmed"
                            ? "emerald"
                            : enq.status === "rejected" || enq.status === "cancelled"
                              ? "red"
                              : enq.status === "reviewing"
                                ? "ocean"
                                : "amber"
                        }
                        className="capitalize"
                      >
                        {enq.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
