import Image from "next/image";
import Link from "next/link";
import { Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { businessConfig, getWhatsAppDirectLink } from "@/config/business";
import SocialFlipButton from "@/components/social-flip-button";
import { AnimatedIslandFooterArt } from "@/components/layout/animated-island-footer-art";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Discover the Islands" },
  { href: "/packages", label: "Tour Packages" },
  { href: "/activities", label: "Water Activities" },
  { href: "/hotels", label: "Hotels & Resorts" },
  { href: "/gallery", label: "Gallery" },
];

const DESTINATION_LINKS = [
  { slug: "agatti", label: "Agatti Island" },
  { slug: "bangaram", label: "Bangaram Island" },
  { slug: "kavaratti", label: "Kavaratti Island" },
  { slug: "kadmat", label: "Kadmat Island" },
  { slug: "minicoy", label: "Minicoy Island" },
  { slug: "kalpeni", label: "Kalpeni Island" },
  { slug: "thinnakara", label: "Thinnakara Island" },
];

const DESK_LINKS = [
  { href: "/travel-info", label: "Entry Permit Guidelines" },
  { href: "/contact", label: "Contact Us" },
  { href: "/dashboard", label: "Customer Portal" },
  { href: "/admin", label: "Admin" },
];

const DEFAULT_EMAIL = "seaboundnomads@gmail.com";
const DEFAULT_PHONE = "+91 98952 83393";
const DEFAULT_WHATSAPP_DISPLAY = "+91 92921 44863";
const DEFAULT_WHATSAPP_URL = "https://wa.me/919292144863";
const DEFAULT_INSTAGRAM = "https://www.instagram.com/seabound.nomads/";

const linkClass =
  "inline-flex items-center gap-1.5 text-sm text-[#4D453C] transition-colors duration-200 hover:text-[#0B46C8] focus-visible:text-[#0B46C8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B46C8]";

function instagramHandle(url: string) {
  try {
    const name = new URL(url).pathname.split("/").filter(Boolean)[0];
    return name ? `@${name}` : "@seabound.nomads";
  } catch {
    return "@seabound.nomads";
  }
}

export function Footer() {
  const email = businessConfig.contactEmail ?? DEFAULT_EMAIL;
  const phone = businessConfig.contactPhone ?? DEFAULT_PHONE;
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const whatsappUrl = getWhatsAppDirectLink() ?? DEFAULT_WHATSAPP_URL;
  const whatsappDisplay = businessConfig.whatsappNumber ?? DEFAULT_WHATSAPP_DISPLAY;
  const instagramUrl = businessConfig.social.instagram ?? DEFAULT_INSTAGRAM;
  const year = new Date().getFullYear();

  return (
    <footer
      id="site-footer"
      className="relative mt-auto overflow-hidden border-t border-[#112A63]/10 bg-[#FAE8D0] text-[#4D453C]"
    >
      {/* Upper Cream Footer Links & Contact Band */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-7 pb-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B46C8]"
            >
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-[#112A63]/20">
                <Image
                  src="/images/logo.png"
                  alt={`${businessConfig.agencyName} logo`}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </span>
              <div>
                <p className="font-serif text-lg font-bold text-[#112A63] leading-none">
                  {businessConfig.agencyName}
                </p>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#0B46C8] mt-1">
                  Coral Atoll Specialists
                </p>
              </div>
            </Link>

            <p className="max-w-sm text-[13px] leading-snug text-[#4D453C]">
              {businessConfig.description}
            </p>

            <div className="pt-1">
              <SocialFlipButton
                variant="light"
                className="!border-[#112A63]/15 !bg-[#FCF8EE]/90 !p-1.5"
              />
            </div>
          </div>

          {/* Navigation & Contact Columns */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_1fr_1.25fr]">
            {/* Explore */}
            <nav aria-label="Explore" className="space-y-2">
              <h3 className="text-sm font-semibold text-[#112A63]">Explore</h3>
              <ul className="space-y-1">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Lakshadweep Islands */}
            <nav aria-label="Lakshadweep Islands" className="space-y-2">
              <h3 className="text-sm font-semibold text-[#112A63]">
                Destinations
              </h3>
              <ul className="space-y-1">
                {DESTINATION_LINKS.map((island) => (
                  <li key={island.slug}>
                    <Link
                      href={`/destinations/${island.slug}`}
                      className={linkClass}
                    >
                      {island.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Travel Desk & Contact */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#112A63]">
                Get in Touch
              </h3>
              <ul className="space-y-1.5">
                <li>
                  <a href={`mailto:${email}`} className={`${linkClass} break-words`}>
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#0B46C8]" />
                    <span>{email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#0B46C8]" />
                    <span>{whatsappDisplay}</span>
                  </a>
                </li>
                <li>
                  <a href={phoneHref} className={linkClass}>
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#0B46C8]" />
                    <span>{phone}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <Instagram className="h-3.5 w-3.5 shrink-0 text-[#0B46C8]" />
                    <span>{instagramHandle(instagramUrl)}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Corniche-style Compact Divider & Single-Row Copyright */}
        <div className="mt-5 border-t border-[#112A63]/15 pt-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#4D453C]/90">
          <p>
            © {year} {businessConfig.agencyName}. All rights reserved. Crafted for
            the love of island living.
          </p>
          <nav aria-label="Desk" className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            {DESK_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className={linkClass}>
                <span className="text-xs">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Full-Width Animated Lakshadweep Beach Illustration */}
      <AnimatedIslandFooterArt />
    </footer>
  );
}
