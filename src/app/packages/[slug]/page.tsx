import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { OrganicSectionAura } from "@/components/ui/ocean-decor";
import { PackageDetailInteractive } from "@/components/packages/package-detail-interactive";
import "./package-detail.css";
import { getCurrentNavbarUser } from "@/lib/auth-user";
import { getActivePackages, getPackageBySlug } from "@/lib/data/queries";

export const dynamicParams = true;

export async function generateStaticParams() {
  const { data } = await getActivePackages();
  return data.map((pkg) => ({ slug: pkg.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: pkg } = await getPackageBySlug(slug);
  if (!pkg) return { title: "Package Not Found" };

  return {
    title: pkg.title,
    description: pkg.short_description,
    openGraph: {
      title: pkg.title,
      description: pkg.short_description,
      images: [{ url: pkg.hero_image }],
    },
  };
}

export default async function PackageDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ date?: string; travellers?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const safeDate =
    sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : "";
  const parsedTravellers = sp.travellers ? Number(sp.travellers) : NaN;
  const safeTravellers =
    Number.isInteger(parsedTravellers) &&
    parsedTravellers >= 1 &&
    parsedTravellers <= 30
      ? parsedTravellers
      : undefined;

  const [user, { data: pkg }] = await Promise.all([
    getCurrentNavbarUser(),
    getPackageBySlug(slug),
  ]);

  if (!pkg) {
    notFound();
  }

  const galleryImages =
    pkg.package_images && pkg.package_images.length > 0
      ? pkg.package_images.map((img) => ({
          url: img.image_url,
          alt: img.alt_text || pkg.title,
        }))
      : [{ url: pkg.hero_image, alt: pkg.title }];

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="relative overflow-x-clip bg-aqua-sand-section flex-1">
        <OrganicSectionAura variant="aqua-sand" />
        <PackageDetailInteractive
          pkg={pkg}
          user={user}
          galleryImages={galleryImages}
          initialPreferredDate={safeDate}
          initialTravellers={safeTravellers}
        />
      </main>

      <Footer />
    </div>
  );
}
