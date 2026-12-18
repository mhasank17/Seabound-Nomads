import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DestinationCard } from "@/components/cards/destination-card";
import {
  OceanBannerBackdrop,
  OrganicSectionAura,
} from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { getPublishedDestinations } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Explore Lakshadweep Islands",
  description:
    "Discover Agatti, Bangaram, Kavaratti, Kadmat, Minicoy, Kalpeni, and Thinnakara with verified travel, permit, and lagoon guides.",
};

export default async function DestinationsPage() {
  const [user, { data: destinations }] = await Promise.all([
    getCurrentNavbarUser(),
    getPublishedDestinations(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
              Archipelago Guide
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8] mt-2">
              Explore Lakshadweep&apos;s Islands
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              Each coral atoll in Lakshadweep offers its own rhythm—from Agatti&apos;s
              aviation lagoon and Bangaram&apos;s secluded reefs to Minicoy&apos;s 1885
              lighthouse and Thinnakara&apos;s quiet sandbars.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-aqua-sand-section">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((destination) => (
                <DestinationCard key={destination.id} destination={destination} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
