"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  BedDouble,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Users,
  X,
} from "lucide-react";
import { signOutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries & Bookings", icon: Inbox },
  { href: "/admin/messages", label: "Contact Messages", icon: Mail },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin },
  { href: "/admin/packages", label: "Tour Packages", icon: Package },
  { href: "/admin/hotels", label: "Hotels & Resorts", icon: BedDouble },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/25">
            <Image
              src="/images/logo.png"
              alt="Brand logo"
              fill
              sizes="44px"
              className="object-cover"
            />
          </span>
          <div>
            <p className="font-serif text-lg font-bold text-[#FFF2C7] leading-none">
              Admin Console
            </p>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#91BFA9] mt-1">
              Seabound Nomads
            </p>
          </div>
        </Link>

        <nav className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#91BFA9] text-[#173F46] font-semibold shadow-xs"
                    : "text-[#FAF8F0]/80 hover:bg-[#91BFA9]/15 hover:text-[#FFF2C7]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#91BFA9]/20 pt-4">
        <div className="px-2">
          <p className="text-xs font-semibold text-[#FFF2C7] truncate">{adminName}</p>
          <p className="text-[11px] text-[#FAF8F0]/65 truncate">{adminEmail}</p>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#FAF8F0]/80 hover:bg-[#91BFA9]/15 hover:text-[#FFF2C7] transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Public Website
        </Link>

        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#FFF2C7]/85 hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F0] flex flex-col lg:flex-row">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-[#173F46] px-4 py-3 text-[#FFF2C7]">
        <span className="font-serif text-lg font-bold">Admin Console</span>
        <button
          type="button"
          onClick={() => setSidebarOpen((p) => !p)}
          className="rounded-lg p-2 hover:bg-[#91BFA9]/15"
          aria-label="Toggle admin sidebar"
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 bg-[#173F46] sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 bg-[#173F46] h-full overflow-y-auto">
            {navContent}
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
