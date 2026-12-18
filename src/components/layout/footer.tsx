import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import { businessConfig, getWhatsAppDirectLink } from "@/config/business";

const ISLAND_LINKS = [
  { slug: "agatti", label: "Agatti Island" },
  { slug: "bangaram", label: "Bangaram Island" },
  { slug: "kavaratti", label: "Kavaratti Island" },
  { slug: "kadmat", label: "Kadmat Island" },
  { slug: "minicoy", label: "Minicoy Island" },
  { slug: "kalpeni", label: "Kalpeni Island" },
  { slug: "thinnakara", label: "Thinnakara Island" },
];

export function Footer() {
  const whatsappUrl = getWhatsAppDirectLink(
    `Hello ${businessConfig.agencyName}, I would like to enquire about a Lakshadweep tour package.`
  );

  return (
    <footer className="relative overflow-hidden bg-[#173F46] text-[#FFF2C7]/85 mt-auto">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.07] mix-blend-soft-light"
          style={{ backgroundImage: "url('/images/ocean-wash-texture.jpg')" }}
        />
        <div className="ocean-organic-grain absolute inset-0 opacity-[0.05]" />
        <div
          className="absolute -top-24 right-[10%] h-72 w-72 rounded-full blur-3xl opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(140,204,226,0.55) 0%, rgba(23,63,70,0) 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 left-[8%] h-64 w-72 rounded-full blur-3xl opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(234,210,172,0.45) 0%, rgba(23,63,70,0) 70%)",
          }}
        />
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 h-8 w-full opacity-25"
        >
          <path
            d="M0,44 C360,0 1080,88 1440,36 L1440,0 L0,0 Z"
            fill="rgba(140, 204, 226, 0.32)"
          />
        </svg>
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-[#8CCCE2]/50">
                <Image
                  src="/images/logo.png"
                  alt={`${businessConfig.agencyName} logo`}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <div>
                <p className="font-serif text-xl font-bold text-[#F7E9C8] leading-none">
                  {businessConfig.agencyName}
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#8CCCE2] mt-1">
                  Coral Atoll Specialists
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#FCF8EE]/80 max-w-sm">
              {businessConfig.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F7E9C8] px-4 py-2 text-xs font-semibold text-[#173F46] hover:bg-[#8CCCE2] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Concierge
                </a>
              )}
              {businessConfig.social.instagram && (
                <a
                  href={businessConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#8CCCE2]/35 px-3.5 py-2 text-xs font-medium text-[#F7E9C8] hover:border-[#8CCCE2] hover:text-[#8CCCE2] transition-colors"
                >
                  Instagram
                </a>
              )}
              {businessConfig.social.facebook && (
                <a
                  href={businessConfig.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#8CCCE2]/35 px-3.5 py-2 text-xs font-medium text-[#F7E9C8] hover:border-[#8CCCE2] hover:text-[#8CCCE2] transition-colors"
                >
                  Facebook
                </a>
              )}
              {businessConfig.social.youtube && (
                <a
                  href={businessConfig.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#8CCCE2]/35 px-3.5 py-2 text-xs font-medium text-[#F7E9C8] hover:border-[#8CCCE2] hover:text-[#8CCCE2] transition-colors"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F7E9C8]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/packages" className="hover:text-[#8CCCE2] transition-colors">
                  Tour Packages
                </Link>
              </li>
              <li>
                <Link href="/activities" className="hover:text-[#8CCCE2] transition-colors">
                  Water Activities
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-[#8CCCE2] transition-colors">
                  Hotels & Resorts
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#8CCCE2] transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/travel-info" className="hover:text-[#8CCCE2] transition-colors">
                  Permits & Travel Guide
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#8CCCE2] transition-colors">
                  Contact & Enquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Islands */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F7E9C8]">
              Lakshadweep Islands
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {ISLAND_LINKS.map((island) => (
                <li key={island.slug}>
                  <Link
                    href={`/destinations/${island.slug}`}
                    className="hover:text-[#8CCCE2] transition-colors"
                  >
                    {island.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F7E9C8]">
              Travel Desk
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#8CCCE2] shrink-0 mt-0.5" />
                <span>
                  {businessConfig.officeAddress ??
                    "Lakshadweep & Kochi Gateway Operations (configure NEXT_PUBLIC_OFFICE_ADDRESS)"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#8CCCE2] shrink-0" />
                {businessConfig.contactPhone ? (
                  <a
                    href={`tel:${businessConfig.contactPhone}`}
                    className="hover:text-[#8CCCE2] transition-colors"
                  >
                    {businessConfig.contactPhone}
                  </a>
                ) : (
                  <span className="text-[#F7E9C8]/65">
                    Configure NEXT_PUBLIC_CONTACT_PHONE
                  </span>
                )}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#8CCCE2] shrink-0" />
                {businessConfig.contactEmail ? (
                  <a
                    href={`mailto:${businessConfig.contactEmail}`}
                    className="hover:text-[#8CCCE2] transition-colors"
                  >
                    {businessConfig.contactEmail}
                  </a>
                ) : (
                  <span className="text-[#F7E9C8]/65">
                    Configure NEXT_PUBLIC_CONTACT_EMAIL
                  </span>
                )}
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#8CCCE2] shrink-0" />
                <span>{businessConfig.officeHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#8CCCE2]/25 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7E9C8]/75">
          <p>
            © {new Date().getFullYear()} {businessConfig.agencyName}. All rights reserved.
            Enquiry-based booking — no automated online charges.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/travel-info" className="hover:text-[#8CCCE2] transition-colors">
              Entry Permit Guidelines
            </Link>
            <Link href="/dashboard" className="hover:text-[#91BFA9] transition-colors">
              Customer Portal
            </Link>
            <Link href="/admin" className="hover:text-[#91BFA9] transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
