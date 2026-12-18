import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileCheck2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Waves,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "@/components/motion/reveal";
import { ExpandableGallery } from "@/components/home/expandable-gallery";
import { TravellerMemoriesGallery } from "@/components/home/traveller-memories-gallery";
import { PackageCard } from "@/components/cards/package-card";
import { HeroSearchBar } from "@/components/home/hero-search-bar";
import { AbstractOceanHeroBg } from "@/components/home/abstract-ocean-hero-bg";
import {
  OceanBannerBackdrop,
  OrganicSectionAura,
} from "@/components/ui/ocean-decor";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { businessConfig, getWhatsAppDirectLink } from "@/config/business";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import {
  getActivePackages,
  getPublishedActivities,
  getPublishedDestinations,
} from "@/lib/data/queries";

const SAMPLE_TESTIMONIALS = [
  {
    name: "Ananya & Karthik R.",
    trip: "Sample Review — Agatti & Bangaram",
    quote:
      "Having our Lakshadweep e-permit timeline, Kochi flight alignment, and Bangaram lagoon boat transfers coordinated in one place made the whole trip effortless.",
  },
  {
    name: "Dr. Suresh Menon",
    trip: "Sample Review — Kadmat & Kavaratti",
    quote:
      "Clear, honest communication with zero hidden charges. Our family loved the glass-bottom coral tour and calm lagoon kayaking.",
  },
  {
    name: "Meera Nair",
    trip: "Sample Review — Minicoy & Kalpeni",
    quote:
      "From port embarkation guidelines in Kochi to seeing the 1885 Minicoy Lighthouse, every practical detail was explained accurately ahead of time.",
  },
];

export default async function HomePage() {
  const [user, destinationsRes, packagesRes, activitiesRes] =
    await Promise.all([
      getCurrentNavbarUser(),
      getPublishedDestinations(),
      getActivePackages(),
      getPublishedActivities(),
    ]);

  const destinations = destinationsRes.data;
  const POPULAR_ISLAND_SLUGS = ["agatti", "bangaram", "kavaratti", "kadmat"];
  const orderedPopular = POPULAR_ISLAND_SLUGS.map((slug) =>
    destinations.find((d) => d.slug === slug)
  ).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const featuredDestinations =
    orderedPopular.length === 4 ? orderedPopular : destinations.slice(0, 4);
  const expandableIslands = featuredDestinations.map((dest) => ({
    src: dest.hero_image,
    title: dest.name,
    tagline: dest.tagline,
    href: `/destinations/${dest.slug}`,
  }));
  const packages = packagesRes.data;
  const featuredPackages = packages.slice(0, 3);
  const activities = activitiesRes.data.slice(0, 4);
  const whatsappUrl = getWhatsAppDirectLink(
    `Hello ${businessConfig.agencyName}, I would like help planning a Lakshadweep trip.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <AbstractOceanHeroBg>
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-32 lg:pt-24 lg:pb-36">
            <div className="max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#173F46]/15 bg-[#FCF8EE]/85 backdrop-blur-md px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46] shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#2B7A90]" />
                Union Territory of Lakshadweep • India
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#173F46]">
                Discover India&apos;s Untouched Coral Atolls
              </h1>

              <p className="text-base sm:text-lg text-[#1D2D30] leading-relaxed max-w-xl font-medium">
                Thoughtfully planned island stays, scuba and lagoon adventures, and
                transparent entry permit guidance across Agatti, Bangaram, Kadmat,
                Kavaratti, Minicoy, Kalpeni, and Thinnakara.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link href="/destinations">
                  <Button
                    variant="default"
                    size="lg"
                    className="shadow-md hover:bg-[#102E33]"
                  >
                    Explore Destinations
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/packages">
                  <Button
                    variant="cream"
                    size="lg"
                    className="border border-[#173F46]/15 bg-[#FCF8EE]/90 hover:bg-[#F7E9C8]"
                  >
                    Browse Packages
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs sm:text-sm font-medium text-[#173F46]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90]" />
                  Official e-Permit Guidance
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90]" />
                  Kochi Flight &amp; Ship Coordination
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90]" />
                  Enquiry-First Personal Concierge
                </span>
              </div>
            </div>
          </div>
        </AbstractOceanHeroBg>

        {/* FLOATING QUICK FINDER BAR */}
        <div className="px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 lg:pb-12">
          <HeroSearchBar destinations={destinations} />
        </div>

        {/* DISCOVER THE ISLANDS */}
        <section className="relative overflow-hidden">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-12 lg:pb-20">
          <FadeIn>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B7A90]">
                  Archipelago Islands
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#173F46] mt-1.5">
                  Discover the Islands
                </h2>
                <p className="text-[#222B2C]/80 mt-2 max-w-xl leading-relaxed">
                  Seven breathtaking coral islands, each offering crystal-clear lagoons,
                  pristine beaches and unforgettable experiences.
                </p>
              </div>
              <Link
                href="/destinations"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F46] hover:text-[#2B7A90] transition-colors"
              >
                View All 7 Islands
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeIn>

          <ExpandableGallery items={expandableIslands} />
          </div>
        </section>

        {/* FEATURED TOUR PACKAGES */}
        <section className="relative overflow-hidden bg-pale-aqua-section py-16 lg:py-22 border-y border-[#D8E0DD]">
          <OrganicSectionAura variant="pale-aqua" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeIn>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B7A90]">
                      Curated Journeys
                    </p>
                    {!packagesRes.fromDatabase && (
                      <Badge variant="sand">Sample Catalog</Badge>
                    )}
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#173F46] mt-1.5">
                    Featured Tour Packages
                  </h2>
                  <p className="text-[#222B2C]/80 mt-2 max-w-xl">
                    Submit a non-binding enquiry on any package—our team verifies seasonal
                    island permits, boat transfers, and final pricing before confirmation.
                  </p>
                </div>
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F46] hover:text-[#2B7A90] transition-colors"
                >
                  Browse All Packages
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </FadeIn>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="relative overflow-hidden bg-warm-sand-section">
          <OrganicSectionAura variant="sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B7A90]">
                Why Travel With Us
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#173F46] leading-tight">
                Specialist Lakshadweep Planning Built Around Permits &amp; Real Logistics
              </h2>
              <p className="text-[#222B2C]/80 leading-relaxed">
                Visiting Lakshadweep requires accurate coordination between Kochi
                flights or passenger vessels, mandatory Entry Permits, and inter-island
                lagoon transfers. We focus exclusively on transparent, verified guidance
                so nothing is left to guesswork.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE]/90 p-5 shadow-xs">
                  <FileCheck2 className="h-6 w-6 text-[#2B7A90] mb-2.5" />
                  <p className="font-serif text-2xl font-bold text-[#173F46]">14+ Days</p>
                  <p className="text-xs text-[#222B2C]/75 mt-1">
                    Advance e-Permit alignment &amp; document verification
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE]/90 p-5 shadow-xs">
                  <MapPin className="h-6 w-6 text-[#2B7A90] mb-2.5" />
                  <p className="font-serif text-2xl font-bold text-[#173F46]">7 Atolls</p>
                  <p className="text-xs text-[#222B2C]/75 mt-1">
                    Verified guides across Agatti, Bangaram, Kadmat &amp; more
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE]/90 p-5 shadow-xs">
                  <ShieldCheck className="h-6 w-6 text-[#2B7A90] mb-2.5" />
                  <p className="font-serif text-2xl font-bold text-[#173F46]">Zero Risk</p>
                  <p className="text-xs text-[#222B2C]/75 mt-1">
                    Enquiry-first booking—confirm availability before paying
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE]/90 p-5 shadow-xs">
                  <Compass className="h-6 w-6 text-[#2B7A90] mb-2.5" />
                  <p className="font-serif text-2xl font-bold text-[#173F46]">Kochi Hub</p>
                  <p className="text-xs text-[#222B2C]/75 mt-1">
                    Flight (AGX) &amp; Willingdon Island vessel coordination
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-lg mt-8 border border-[#D8E0DD]">
                  <Image
                    src="/images/activities/kayaking.jpg"
                    alt="Kayaking across clear turquoise lagoon in Lakshadweep"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-xl -mt-4 border border-[#D8E0DD]">
                  <Image
                    src="/images/resorts/lagoon-villa.jpg"
                    alt="Beachfront eco-cottage facing Lakshadweep coral lagoon"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* POPULAR ACTIVITIES */}
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-22">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
                  Lagoon &amp; Reef Experiences
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#F7E9C8] mt-1.5">
                  Popular Island Activities
                </h2>
                <p className="text-[#FCF8EE]/85 mt-2 max-w-xl">
                  Protected coral lagoons offer calm, transparent waters for scuba
                  diving, snorkelling, kayaking, and family glass-bottom boat rides.
                </p>
              </div>
              <Link
                href="/activities"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F7E9C8] hover:text-[#8CCCE2] transition-colors"
              >
                Explore All Activities
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((activity) => (
                <Link
                  key={activity.id}
                  href="/activities"
                  className="group relative overflow-hidden rounded-2xl border border-[#8CCCE2]/25 bg-[#102E33]/75 transition-all duration-300 hover:-translate-y-1 hover:border-[#8CCCE2]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src={activity.image_url}
                      alt={activity.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D262C] via-[#173F46]/35 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="rounded-full bg-[#FCF8EE]/15 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-[#F7E9C8] border border-[#F7E9C8]/25">
                        {activity.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-xl font-bold text-[#F7E9C8]">
                      {activity.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#FCF8EE]/80 line-clamp-2">
                      {activity.short_description}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-[#8CCCE2] font-semibold">
                      <span>{activity.duration_label}</span>
                      <Waves className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CUSTOMER TESTIMONIALS */}
        <section className="relative overflow-hidden bg-pale-aqua-section py-16 lg:py-20 border-b border-[#D8E0DD]">
          <OrganicSectionAura variant="pale-aqua" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B7A90]">
                Guest Stories (Sample Showcase)
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#173F46] mt-1.5">
                What Travellers Value Most
              </h2>
              <p className="text-sm text-[#222B2C]/75 mt-2">
                Illustrative guest feedback highlighting what matters for Lakshadweep
                holidays—replace with verified customer reviews in production.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {SAMPLE_TESTIMONIALS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#2B7A90] mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#222B2C]/85 leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#D8E0DD]">
                    <p className="font-semibold text-sm text-[#173F46]">{item.name}</p>
                    <p className="text-xs text-[#222B2C]/65">{item.trip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HAPPY TRAVELLERS, BEAUTIFUL MEMORIES */}
        <section className="relative overflow-hidden">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <TravellerMemoriesGallery />
          </div>
        </section>

        {/* CONTACT & QUICK BOOKING ENQUIRY SECTION */}
        <section className="relative overflow-hidden bg-aqua-sand-section py-16 lg:py-22 border-t border-[#D8E0DD]">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B7A90]">
                  Start Planning
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#173F46]">
                  Request a Tailored Lakshadweep Itinerary
                </h2>
                <p className="text-[#222B2C]/80 leading-relaxed">
                  Share your travel dates and preferred islands. Every enquiry receives a
                  unique reference number and stays pending while our specialists verify
                  real availability, permits, and ferry timings.
                </p>

                <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-5 space-y-3 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#222B2C]/55">
                    Official Travel Reminders
                  </p>
                  <ul className="space-y-2 text-sm text-[#222B2C]/80">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                      Apply for Entry Permits at least 14 days ahead via{" "}
                      <span className="font-medium text-[#173F46]">
                        lak.e-permit.utl.gov.in
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                      Best lagoon season runs from October through March.
                    </li>
                  </ul>
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#173F46] px-5 py-2.5 text-xs font-semibold text-[#FCF8EE] hover:bg-[#8CCCE2] hover:text-[#173F46] transition-colors mt-2"
                    >
                      <MessageCircle className="h-4 w-4 text-[#8CCCE2]" />
                      Chat on WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-8 shadow-lg">
                <EnquiryForm
                  packages={packages}
                  defaultUser={
                    user
                      ? { fullName: user.fullName, email: user.email }
                      : null
                  }
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
