import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, LogOut, ShieldCheck, Users } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProfileUpdateForm } from "@/components/dashboard/profile-form";
import { signOutAction } from "@/lib/actions/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateDisplay } from "@/lib/utils";
import type { Booking, Enquiry, Profile } from "@/types/database";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "confirmed":
      return "emerald" as const;
    case "reviewing":
      return "ocean" as const;
    case "rejected":
    case "cancelled":
      return "red" as const;
    default:
      return "amber" as const;
  }
}

export default async function CustomerDashboardPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?notice=supabase_required");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  const [{ data: profileData }, { data: enquiriesData }, { data: bookingsData }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase
        .from("enquiries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

  const profile = (profileData as Profile | null) ?? {
    id: user.id,
    full_name: user.user_metadata?.full_name || "",
    email: user.email || "",
    phone: null,
    city: null,
    role: "customer",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const enquiries = (enquiriesData as Enquiry[] | null) ?? [];
  const bookings = (bookingsData as Booking[] | null) ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F0]">
      <Navbar
        user={{
          id: user.id,
          email: user.email || "",
          fullName: profile.full_name,
          role: profile.role,
        }}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-[#173F46] text-[#FAF8F0] p-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#91BFA9]">
              Customer Portal
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#FFF2C7] mt-1">
              Welcome, {profile.full_name || profile.email}
            </h1>
            <p className="text-sm text-[#FAF8F0]/80 mt-1">
              Review your tour enquiries, live confirmation statuses, and confirmed
              booking history.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {profile.role === "admin" && (
              <Link href="/admin">
                <Button variant="cream" size="sm">
                  <ShieldCheck className="h-4 w-4" />
                  Open Admin Dashboard
                </Button>
              </Link>
            )}
            <Link href="/packages">
              <Button
                variant="outline"
                size="sm"
                className="border-[#91BFA9]/50 bg-[#173F46]/60 text-[#FAF8F0] hover:bg-[#91BFA9] hover:text-[#173F46]"
              >
                New Enquiry
              </Button>
            </Link>
            <form action={signOutAction}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="text-[#FFF2C7] hover:bg-[#91BFA9]/20 hover:text-[#FAF8F0]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Profile Column */}
          <section className="lg:col-span-4 rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs h-fit">
            <h2 className="font-serif text-2xl font-bold text-[#173F46] mb-4">
              Profile Information
            </h2>
            <ProfileUpdateForm profile={profile} />
          </section>

          {/* Enquiries & Booking History Column */}
          <div className="lg:col-span-8 space-y-8">
            <section className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#173F46]">
                    My Enquiries
                  </h2>
                  <p className="text-xs text-[#252C2D]/65 mt-0.5">
                    Enquiries remain pending until reviewed and confirmed by an
                    administrator.
                  </p>
                </div>
                <Badge variant="sand">{enquiries.length} Total</Badge>
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D9DED5] p-8 text-center space-y-3">
                  <p className="text-sm text-[#252C2D]/75">
                    You have not submitted any tour enquiries yet.
                  </p>
                  <Link href="/packages">
                    <Button variant="default" size="sm">
                      Browse Tour Packages
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="rounded-2xl border border-[#D9DED5] bg-[#FFF2C7]/35 p-4 sm:p-5 hover:border-[#91BFA9] transition-colors"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#173F46]">
                            {enq.reference_number}
                          </span>
                          <h3 className="font-semibold text-[#173F46] text-base mt-0.5">
                            {enq.package_title_snapshot}
                          </h3>
                        </div>
                        <Badge
                          variant={getStatusBadgeVariant(enq.status)}
                          className="capitalize"
                        >
                          {enq.status}
                        </Badge>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#252C2D]/75">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#91BFA9]" />
                          Preferred Date: {formatDateDisplay(enq.preferred_date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#91BFA9]" />
                          {enq.adults} Adults
                          {enq.children > 0 ? `, ${enq.children} Children` : ""}
                        </span>
                      </div>

                      {enq.selected_optional_activities &&
                        enq.selected_optional_activities.length > 0 && (
                          <div className="mt-2.5 text-xs text-[#173F46] bg-[#E3F3F8]/70 rounded-xl p-2.5 border border-[#8CCCE2]/50 space-y-1">
                            <p className="font-semibold">
                              Optional Water Sports Selected:
                            </p>
                            <ul className="space-y-0.5 text-[#222B2C]/85">
                              {enq.selected_optional_activities.map((act) => {
                                const effective =
                                  act.quoted_unit_price ?? act.unit_price;
                                const label = act.selected_option_label
                                  ? `${act.activity_name} — ${act.selected_option_label}`
                                  : act.activity_name;
                                const unitSuffix = act.price_unit?.trim()
                                  ? ` ${act.price_unit.trim()}`
                                  : "";
                                return (
                                  <li
                                    key={act.activity_id}
                                    className="flex justify-between gap-2"
                                  >
                                    <span>
                                      {label} × {act.quantity}
                                    </span>
                                    <span className="font-medium text-[#173F46]">
                                      {effective !== null &&
                                      effective !== undefined
                                        ? `₹${(effective * act.quantity).toLocaleString("en-IN")}${unitSuffix}`
                                        : "Price on Request"}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                            {(enq.package_price_label || enq.estimated_total_label) && (
                              <div className="pt-1 border-t border-[#8CCCE2]/40 flex flex-wrap justify-between gap-2 font-semibold text-[#173F46]">
                                {enq.package_price_label && (
                                  <span>Package: {enq.package_price_label}</span>
                                )}
                                {enq.estimated_total_label && (
                                  <span>Estimated Total: {enq.estimated_total_label}</span>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                      {enq.additional_requirements && (
                        <p className="mt-2.5 text-xs text-[#252C2D]/70 bg-[#FAF8F0] rounded-xl p-2.5 border border-[#D9DED5]">
                          Notes: {enq.additional_requirements}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Confirmed Bookings */}
            <section className="rounded-3xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-[#173F46]">
                  Confirmed Booking History
                </h2>
                <Badge variant="emerald">{bookings.length} Confirmed</Badge>
              </div>

              {bookings.length === 0 ? (
                <p className="text-sm text-[#252C2D]/65">
                  Confirmed bookings will appear here once an administrator approves
                  your enquiry.
                </p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((bkg) => (
                    <div
                      key={bkg.id}
                      className="rounded-2xl border border-[#91BFA9] bg-[#EBF3EE]/60 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-mono text-xs font-bold text-[#173F46]">
                          {bkg.booking_reference}
                        </p>
                        <p className="text-sm font-semibold text-[#173F46]">
                          Travel Date: {formatDateDisplay(bkg.travel_date)}
                        </p>
                        {bkg.confirmed_price_note && (
                          <p className="text-xs text-[#252C2D]/75 mt-0.5">
                            Tariff Note: {bkg.confirmed_price_note}
                          </p>
                        )}
                      </div>
                      <Badge variant="emerald" className="capitalize">
                        {bkg.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
