import type { Metadata } from "next";
import Image from "next/image";
import { Clock, MapPin, Shield } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { EnquiryModalButton } from "@/components/enquiry/enquiry-modal";
import { OceanBannerBackdrop, OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { getPublishedActivities } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Activities & Water Sports",
  description:
    "Explore scuba diving, lagoon snorkelling, kayaking, glass-bottom boat rides, island hopping, fishing, and beach experiences in Lakshadweep.",
};

export default async function ActivitiesPage() {
  const [user, { data: activities }] = await Promise.all([
    getCurrentNavbarUser(),
    getPublishedActivities(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
              Lagoon &amp; Reef Adventures
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8] mt-2">
              Lakshadweep Activities
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              From certified PADI scuba diving and shallow coral snorkelling to glassy
              sunrise kayaking and family-friendly glass-bottom boat rides.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-aqua-sand-section">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-xs transition-all hover:-translate-y-1 hover:border-[#8CCCE2] hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#E3F3F8]">
                  <Image
                    src={activity.image_url}
                    alt={activity.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="default" className="bg-[#FCF8EE]/95 text-[#173F46] border border-[#D8E0DD]">
                      {activity.category}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-serif text-2xl font-bold text-[#173F46]">
                    {activity.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#222B2C]/80 leading-relaxed flex-1">
                    {activity.description}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#D8E0DD] pt-4 text-xs text-[#222B2C]/75">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#2B7A90]" />
                      {activity.duration_label}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Shield className="h-3.5 w-3.5 text-[#2B7A90]" />
                      {activity.difficulty}
                    </span>
                    {activity.destination?.name && (
                      <span className="col-span-2 inline-flex items-center gap-1.5 font-medium text-[#173F46]">
                        <MapPin className="h-3.5 w-3.5 text-[#2B7A90]" />
                        Featured at {activity.destination.name} • {activity.best_season}
                      </span>
                    )}
                  </div>

                  <div className="mt-5">
                    <EnquiryModalButton
                      label="Enquire About Activity"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      defaultPackage={{
                        title: `Activity Enquiry: ${activity.title}`,
                        destinationName: activity.destination?.name,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
