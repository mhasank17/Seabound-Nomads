"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShieldCheck, User, X, ArrowRight } from "lucide-react";
import { businessConfig } from "@/config/business";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Packages" },
  { href: "/activities", label: "Activities" },
  { href: "/hotels", label: "Hotels & Resorts" },
  { href: "/gallery", label: "Gallery" },
  { href: "/travel-info", label: "Travel Info" },
  { href: "/contact", label: "Contact" },
];

export interface NavbarUser {
  id: string;
  email: string;
  fullName?: string;
  role: "customer" | "admin";
}

export function Navbar({ user }: { user?: NavbarUser | null }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D8E0DD] bg-[#FCF8EE]/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 w-full max-w-[1800px] items-center justify-between gap-2 xl:gap-4 px-4 sm:px-6 lg:px-6 xl:px-14">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 group focus:outline-none"
        >
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full shadow-xs ring-1 ring-[#D9DED5] transition-transform group-hover:scale-105">
            <Image
              src="/images/logo.png"
              alt={`${businessConfig.agencyName} logo`}
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold leading-none tracking-tight text-[#173F46] whitespace-nowrap">
              {businessConfig.agencyName}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#173F46]/70 mt-1 whitespace-nowrap">
              Lakshadweep • India
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex flex-1 min-w-0 items-center justify-evenly max-w-5xl mx-auto px-1 xl:px-8 gap-0.5 xl:gap-2">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-2 xl:px-4 py-2 text-[13px] xl:text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-[#F7E9C8] text-[#173F46] font-semibold"
                    : "text-[#173F46]/80 hover:text-[#173F46] hover:bg-[#E3F3F8]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex shrink-0 items-center gap-3 pl-1 xl:pl-4">
          {user ? (
            <div className="flex items-center gap-2">
              {user.role === "admin" && (
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#91BFA9]" />
                    Admin
                  </Button>
                </Link>
              )}
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <User className="h-4 w-4 text-[#91BFA9]" />
                  My Enquiries
                </Button>
              </Link>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-[#D8E0DD] bg-[#F7E9C8]/75 px-3.5 xl:px-5 py-2 text-[13px] xl:text-sm font-semibold text-[#173F46] hover:border-[#173F46] hover:bg-[#F7E9C8] transition-colors whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center rounded-xl p-2.5 text-[#173F46] hover:bg-[#91BFA9]/20"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D8E0DD] bg-[#FCF8EE] px-4 py-5 shadow-lg">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#F7E9C8] text-[#173F46] font-semibold"
                      : "text-[#173F46]/85 hover:bg-[#E3F3F8]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#D9DED5] flex flex-col gap-2.5">
            {user ? (
              <>
                {user.role === "admin" && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full justify-center">
                      <ShieldCheck className="h-4 w-4 text-[#91BFA9]" />
                      Admin Dashboard
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="soft" className="w-full justify-center">
                    <User className="h-4 w-4" />
                    My Enquiries Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full justify-center">
                  Customer Sign In / Register
                </Button>
              </Link>
            )}
            <Link href="/contact" onClick={() => setMobileOpen(false)}>
              <Button className="w-full justify-center">
                Submit Travel Enquiry
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
