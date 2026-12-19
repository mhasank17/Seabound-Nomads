import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { PackageCatalog } from "@/components/packages/package-catalog";
import { OceanBannerBackdrop, OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { getActivePackages, getPublishedDestinations } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Lakshadweep Tour Packages",
  description:
    "Browse curated Lakshadweep island tour packages, diving retreats, and cruise circuits. Submit an enquiry with zero upfront payment.",
};

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{
    destination?: string;
    category?: string;
    date?: string;
    travellers?: string;
  }>;
}) {
  const sp = await searchParams;
  const safeDate =
    sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : "";
  const parsedTravellers = sp.travellers ? Number(sp.travellers) : NaN;
  const safeTravellers =
    Number.isInteger(parsedTravellers) &&
    parsedTravellers >= 1 &&
    parsedTravellers <= 30
      ? String(parsedTravellers)
      : "";

  const [user, packagesRes, destinationsRes] = await Promise.all([
    getCurrentNavbarUser(),
    getActivePackages(),
    getPublishedDestinations(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
                Tour Packages
              </p>
              {!packagesRes.fromDatabase && (
                <Badge variant="sand">Sample Catalog Mode</Badge>
              )}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8]">
              Lakshadweep Tour Packages
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              Explore island stays, water-sports retreats, and multi-island itineraries.
              Every booking starts as an enquiry—confirmed only after our team verifies
              permits, vessels, and resort availability.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-pale-aqua-section">
          <OrganicSectionAura variant="pale-aqua" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <PackageCatalog
              packages={packagesRes.data}
              destinations={destinationsRes.data}
              initialDestination={sp.destination ?? ""}
              initialCategory={sp.category ?? "All"}
              initialDate={safeDate}
              initialTravellers={safeTravellers}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
