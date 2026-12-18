import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2, MapPin, Star } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { EnquiryModalButton } from "@/components/enquiry/enquiry-modal";
import { OceanBannerBackdrop, OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { getPublishedHotels } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Hotels & Island Resorts",
  description:
    "Explore beachfront cottages, dive resorts, and eco-island stays across Bangaram, Agatti, Kadmat, and Thinnakara.",
};

export default async function HotelsPage() {
  const [user, { data: hotels, fromDatabase }] = await Promise.all([
    getCurrentNavbarUser(),
    getPublishedHotels(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
                Island Accommodations
              </p>
              {!fromDatabase && <Badge variant="sand">Sample Listings</Badge>}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8]">
              Hotels &amp; Beach Resorts
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              Because Lakshadweep limits tourist capacity to protect its coral reefs,
              island cottages and eco-resorts require advance allocation alongside your
              Entry Permit.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-pale-aqua-section">
          <OrganicSectionAura variant="pale-aqua" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-18 space-y-8">
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-sm lg:grid-cols-12"
            >
              <div className="relative aspect-[16/10] lg:aspect-auto lg:col-span-5 min-h-[260px]">
                <Image
                  src={hotel.hero_image}
                  alt={hotel.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge variant="default" className="bg-[#FCF8EE]/95 text-[#173F46] border border-[#D8E0DD]">
                    {hotel.category}
                  </Badge>
                  {hotel.is_sample && <Badge variant="sand">Sample</Badge>}
                </div>
              </div>

              <div className="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {hotel.destination?.name && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#173F46]/80">
                        <MapPin className="h-3.5 w-3.5 text-[#2B7A90]" />
                        {hotel.destination.name}
                      </span>
                    )}
                    {hotel.star_rating && (
                      <div className="flex items-center gap-1 text-[#2B7A90]">
                        {Array.from({ length: hotel.star_rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    )}
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#173F46]">
                    {hotel.name}
                  </h2>
                  <p className="text-sm text-[#222B2C]/80 leading-relaxed">
                    {hotel.description}
                  </p>

                  <div className="pt-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#222B2C]/55 mb-2.5">
                      Key Facilities
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {hotel.facilities.map((fac) => (
                        <span
                          key={fac}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#F7E9C8]/65 border border-[#EAD2AC] px-3 py-1 text-xs font-medium text-[#173F46]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2B7A90]" />
                          {fac}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#D8E0DD] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs font-medium text-[#222B2C]/70">
                    {hotel.price_note}
                  </p>
                  <EnquiryModalButton
                    label="Check Room Availability"
                    variant="default"
                    defaultPackage={{
                      title: `Resort Stay Enquiry: ${hotel.name}`,
                      destinationName: hotel.destination?.name,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
