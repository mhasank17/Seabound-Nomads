import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Compass,
  FileCheck2,
  MapPin,
  Plane,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { PackageCard } from "@/components/cards/package-card";
import { EnquiryModalButton } from "@/components/enquiry/enquiry-modal";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import {
  getActivePackages,
  getDestinationBySlug,
  getPublishedActivities,
  getPublishedDestinations,
} from "@/lib/data/queries";

export async function generateStaticParams() {
  const { data } = await getPublishedDestinations();
  return data.map((dest) => ({ slug: dest.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: dest } = await getDestinationBySlug(slug);
  if (!dest) return { title: "Destination Not Found" };

  return {
    title: `${dest.name} — Travel Guide & Packages`,
    description: dest.short_description,
    openGraph: {
      title: `${dest.name} | Seabound Nomads`,
      description: dest.short_description,
      images: [{ url: dest.hero_image }],
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, { data: destination }, { data: allPackages }, { data: allActivities }] =
    await Promise.all([
      getCurrentNavbarUser(),
      getDestinationBySlug(slug),
      getActivePackages(),
      getPublishedActivities(),
    ]);

  if (!destination) {
    notFound();
  }

  const relatedPackages = allPackages.filter(
    (p) =>
      p.destination?.slug === destination.slug ||
      p.destination_id === destination.id ||
      p.title.toLowerCase().includes(destination.slug)
  );

  const hasDirectPackages = relatedPackages.length > 0;
  const displayPackages = hasDirectPackages
    ? relatedPackages
    : allPackages.slice(0, 3);

  const islandActivities = allActivities.filter(
    (a) => a.destination?.slug === destination.slug || a.is_featured
  );

  const gallery =
    destination.gallery_images && destination.gallery_images.length > 0
      ? destination.gallery_images
      : [destination.hero_image];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F0]">
      <Navbar user={user} />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative bg-[#173F46] text-[#FAF8F0]">
          <div className="relative h-[420px] sm:h-[480px] w-full">
            <Image
              src={destination.hero_image}
              alt={destination.name}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2C31] via-[#173F46]/60 to-[#173F46]/30" />

            <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 sm:px-6 lg:px-8 pb-12">
              <Link
                href="/destinations"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#91BFA9] hover:text-[#FFF2C7] mb-4 w-fit"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Lakshadweep Islands
              </Link>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="sand">
                  <MapPin className="h-3 w-3 text-[#173F46]" />
                  Lakshadweep Atoll
                </Badge>
                <Badge variant="outline" className="bg-[#173F46]/60 border-[#91BFA9]/40 text-[#FAF8F0]">
                  <Calendar className="h-3 w-3 text-[#91BFA9]" />
                  Best Time: {destination.best_time}
                </Badge>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FFF2C7]">
                {destination.name}
              </h1>
              <p className="mt-2 text-lg text-[#FAF8F0]/90 max-w-2xl">
                {destination.tagline}
              </p>
            </div>
          </div>
        </section>

        {/* OVERVIEW & DETAILS */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-10">
              <div>
                <h2 className="font-serif text-3xl font-bold text-[#173F46]">
                  About {destination.name}
                </h2>
                <p className="mt-4 text-[#252C2D]/80 leading-relaxed text-base">
                  {destination.description}
                </p>
              </div>

              {/* Photo strip */}
              {gallery.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {gallery.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#D9DED5]"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${destination.name} view ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Highlights & Attractions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-[#D9DED5] bg-[#FFF2C7]/50 p-6">
                  <h3 className="font-serif text-xl font-bold text-[#173F46] flex items-center gap-2 mb-4">
                    <Sparkles className="h-5 w-5 text-[#91BFA9]" />
                    Island Highlights
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#252C2D]/85">
                    {destination.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#91BFA9] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#D9DED5] bg-[#FAF8F0] p-6 shadow-xs">
                  <h3 className="font-serif text-xl font-bold text-[#173F46] flex items-center gap-2 mb-4">
                    <Compass className="h-5 w-5 text-[#91BFA9]" />
                    Key Attractions
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#252C2D]/85">
                    {destination.attractions.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-[#91BFA9] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Activities */}
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#173F46] mb-4">
                  Activities Available
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {islandActivities.slice(0, 4).map((act) => (
                    <div
                      key={act.id}
                      className="flex gap-4 rounded-2xl border border-[#D9DED5] p-4 bg-[#FAF8F0]"
                    >
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                        <Image
                          src={act.image_url}
                          alt={act.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#173F46]/75">
                          {act.category}
                        </p>
                        <h4 className="font-semibold text-[#173F46]">{act.title}</h4>
                        <p className="text-xs text-[#252C2D]/75 line-clamp-2 mt-1">
                          {act.short_description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SIDEBAR TRAVEL INFO & ENQUIRY */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-[#D9DED5] bg-[#FFF2C7]/55 p-6 space-y-5 sticky top-24">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#173F46] flex items-center gap-2">
                    <Plane className="h-5 w-5 text-[#91BFA9]" />
                    How to Reach
                  </h3>
                  <p className="mt-2 text-sm text-[#252C2D]/80 leading-relaxed">
                    {destination.how_to_reach}
                  </p>
                </div>

                <div className="border-t border-[#D9DED5] pt-4">
                  <h3 className="font-serif text-xl font-bold text-[#173F46] flex items-center gap-2">
                    <FileCheck2 className="h-5 w-5 text-[#91BFA9]" />
                    Permit Information
                  </h3>
                  <p className="mt-2 text-sm text-[#252C2D]/80 leading-relaxed">
                    {destination.permit_info}
                  </p>
                </div>

                <div className="border-t border-[#D9DED5] pt-4 space-y-3">
                  <EnquiryModalButton
                    label={`Plan a Trip to ${destination.name}`}
                    variant="default"
                    size="lg"
                    className="w-full"
                    defaultPackage={{
                      title: `Custom ${destination.name} Tour Enquiry`,
                      destinationName: destination.name,
                    }}
                  />
                  <Link
                    href="/travel-info"
                    className="block text-center text-xs font-semibold text-[#173F46] hover:underline"
                  >
                    Read Full Permit & Kochi Transit Guide →
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* AVAILABLE PACKAGES */}
        <section className="bg-[#FFF2C7]/45 py-14 lg:py-18 border-t border-[#D9DED5]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif text-3xl font-bold text-[#173F46]">
                  {hasDirectPackages
                    ? `Packages Featuring ${destination.name}`
                    : "Other Curated Lakshadweep Packages"}
                </h2>
                {!hasDirectPackages && (
                  <p className="mt-2 text-sm text-[#252C2D]/75 max-w-2xl">
                    No fixed package is currently published specifically for{" "}
                    {destination.name}. Request a tailored {destination.name} itinerary
                    or explore our active Lakshadweep circuits below.
                  </p>
                )}
              </div>
              {!hasDirectPackages && (
                <EnquiryModalButton
                  label={`Enquire for ${destination.name}`}
                  variant="outline"
                  size="sm"
                  defaultPackage={{
                    title: `Custom ${destination.name} Tour Enquiry`,
                    destinationName: destination.name,
                  }}
                />
              )}
            </div>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {displayPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
