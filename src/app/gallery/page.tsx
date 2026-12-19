import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { TravellerMemoriesGallery } from "@/components/home/traveller-memories-gallery";
import { OceanBannerBackdrop, OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";

export const metadata: Metadata = {
  title: "Happy Travellers, Beautiful Memories",
  description:
    "Dedicated to showcasing genuine photographs of Seabound Nomads' Lakshadweep clients and their island travel experiences.",
};

export default async function GalleryPage() {
  const user = await getCurrentNavbarUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
              Client Stories &amp; Visual Showcase
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8] mt-2">
              Happy Travellers, Beautiful Memories
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              Dedicated to showcasing genuine photographs of our Lakshadweep clients
              and their travel experiences across the islands.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <TravellerMemoriesGallery
              eyebrow="GENUINE CLIENT PHOTOGRAPHS"
              heading="Happy Travellers, Beautiful Memories"
              subtitle="Nine real photographs from Seabound Nomads travellers exploring Lakshadweep's lagoons, trails, and coral waters."
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
