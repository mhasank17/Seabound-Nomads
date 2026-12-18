import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { OceanBannerBackdrop, OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { getPublishedGallery } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Lakshadweep Photo Gallery",
  description:
    "Browse curated photography of Lakshadweep's lagoons, beaches, coral reefs, island resorts, and water adventures.",
};

export default async function GalleryPage() {
  const [user, { data: items }] = await Promise.all([
    getCurrentNavbarUser(),
    getPublishedGallery(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
              Visual Showcase
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8] mt-2">
              Island Photo Gallery
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              Filter by islands, turquoise lagoons, water sports, beachfront stays, and
              coastal heritage.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-aqua-sand-section">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <GalleryGrid items={items} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
