import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  Anchor,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileCheck2,
  Plane,
  Ship,
  Sun,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { OceanBannerBackdrop, OrganicSectionAura } from "@/components/ui/ocean-decor";
import { getCurrentNavbarUser } from "@/lib/auth-user";

export const metadata: Metadata = {
  title: "Travel Information & Official Entry Permit Guide",
  description:
    "Verified guidance on reaching Lakshadweep from Kochi by flight (Agatti AGX) or passenger ship, e-Permit rules (lak.e-permit.utl.gov.in), island transfers, and travel guidelines.",
};

export default async function TravelInfoPage() {
  const user = await getCurrentNavbarUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
              Verified Official Guidelines
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8] mt-2">
              Lakshadweep Travel &amp; Entry Permit Guide
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-3xl leading-relaxed">
              Every non-resident traveller requires an official Lakshadweep Entry Permit
              under the Laccadive, Minicoy, and Amindivi Islands (Restriction on Entry
              and Residence) Rules. Here is what you need before departing Kochi.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-warm-sand-section">
          <OrganicSectionAura variant="sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-18 space-y-12">
          {/* HOW TO REACH */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#173F46] text-[#8CCCE2]">
                  <Plane className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2B7A90]">
                    By Air
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#173F46]">
                    Flights to Agatti Airport (AGX)
                  </h2>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-[#222B2C]/85">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                  <span>
                    <strong>Only Operational Airstrip:</strong> Agatti Island (IATA:
                    AGX) is the archipelago&apos;s sole commercial airport.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                  <span>
                    <strong>Kochi Gateway:</strong> Regular flights operate from
                    Cochin International Airport (COK) to Agatti in roughly 1 hour 30
                    minutes.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                  <span>
                    <strong>Mandatory Boarding Check:</strong> Airlines verify your
                    approved Entry Permit and matching original photo ID at Kochi before
                    issuing boarding passes.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8CCCE2] text-[#173F46]">
                  <Ship className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2B7A90]">
                    By Sea
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#173F46]">
                    Passenger Ships from Kochi Port
                  </h2>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-[#222B2C]/85">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                  <span>
                    <strong>Operated Vessels:</strong> The Lakshadweep Administration
                    operates passenger vessels including <em>MV Kavaratti</em>,{" "}
                    <em>MV Arabian Sea</em>, <em>MV Lakshadweep Sea</em>,{" "}
                    <em>MV Amindivi</em>, and <em>MV Minicoy</em>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                  <span>
                    <strong>Embarkation:</strong> Ships sail from Kochi Port
                    (Willingdon Island wharf), taking 14–20 hours depending on the
                    island circuit.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2B7A90] shrink-0 mt-0.5" />
                  <span>
                    <strong>SPORTS Cruise Packages:</strong> Government-run tourism body
                    SPORTS operates multi-island cruises such as the 5-day Samudram
                    circuit (Kavaratti, Kalpeni, Minicoy).
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* OFFICIAL ENTRY PERMIT GUIDANCE */}
          <div className="rounded-3xl border border-[#8CCCE2]/70 bg-[#E3F3F8] p-7 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileCheck2 className="h-8 w-8 text-[#173F46]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#173F46]/75">
                    Mandatory Documentation
                  </p>
                  <h2 className="font-serif text-3xl font-bold text-[#173F46]">
                    Entry Permit Requirements
                  </h2>
                </div>
              </div>
              <a
                href="https://lak.e-permit.utl.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#173F46] px-5 py-2.5 text-xs font-semibold text-[#FAF8F0] hover:bg-[#102E33] transition-colors w-fit"
              >
                Official e-Permit Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 text-sm text-[#222B2C]/85">
              <div className="rounded-2xl bg-[#FCF8EE] p-5 border border-[#D8E0DD] space-y-2">
                <h3 className="font-semibold text-[#173F46]">
                  1. Simplified Tourist Rules
                </h3>
                <p>
                  For standard domestic tourist e-Permit applications on{" "}
                  <strong>lak.e-permit.utl.gov.in</strong>, a local island sponsor and
                  Police Clearance Certificate (PCC) are no longer mandatory. Up to 6
                  applicants may be submitted on one form.
                </p>
              </div>
              <div className="rounded-2xl bg-[#FCF8EE] p-5 border border-[#D8E0DD] space-y-2">
                <h3 className="font-semibold text-[#173F46]">
                  2. Required Documents &amp; Fees
                </h3>
                <p>
                  Keep a valid government photo ID (Aadhaar, Passport, Voter ID, or
                  Driving Licence), recent passport photograph, and confirmed itinerary
                  dates/islands. Official portal charges are nominal (approx. ₹50
                  application fee plus ₹200 heritage/environmental fee per adult).
                </p>
              </div>
              <div className="rounded-2xl bg-[#FCF8EE] p-5 border border-[#D8E0DD] space-y-2">
                <h3 className="font-semibold text-[#173F46]">
                  3. Timing &amp; Foreign Nationals
                </h3>
                <p>
                  Apply at least <strong>14 days prior</strong> to travel. Foreign
                  nationals require a valid Indian Tourist Visa and are permitted to
                  visit designated islands (such as Agatti, Bangaram, and Kadmat,
                  subject to current UT notifications).
                </p>
              </div>
            </div>
          </div>

          {/* ISLAND TRANSFERS & GUIDELINES */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 space-y-3">
              <Anchor className="h-6 w-6 text-[#2B7A90]" />
              <h3 className="font-serif text-xl font-bold text-[#173F46]">
                Inter-Island Transfers
              </h3>
              <p className="text-sm text-[#222B2C]/80 leading-relaxed">
                From Agatti, visitors reach Bangaram (45–60 min), Thinnakara (50–65 min),
                and Kadmat (2–2.5 hrs) via speedboat or ferry, subject to lagoon tide and
                sea-state conditions. Helicopter transfers operate primarily for
                inter-island connectivity during rough monsoon periods.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 space-y-3">
              <Sun className="h-6 w-6 text-[#2B7A90]" />
              <h3 className="font-serif text-xl font-bold text-[#173F46]">
                Best Season to Visit
              </h3>
              <p className="text-sm text-[#222B2C]/80 leading-relaxed">
                <strong>October to March</strong> offers the clearest underwater
                visibility, gentle seas for boat transfers, and pleasant coastal
                temperatures. Southwest monsoon winds (June to September) restrict ship
                and speedboat operations.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 space-y-3">
              <AlertCircle className="h-6 w-6 text-[#2B7A90]" />
              <h3 className="font-serif text-xl font-bold text-[#173F46]">
                Ecological &amp; Local Guidelines
              </h3>
              <p className="text-sm text-[#222B2C]/80 leading-relaxed">
                Collecting corals, shells, or marine flora is strictly prohibited.
                Carry printed copies of your Entry Permit and original ID at all times,
                respect modest island dress codes in local villages, and minimize
                single-use plastics.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#173F46] text-[#FCF8EE] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
                Need Permit &amp; Itinerary Alignment?
              </p>
              <h3 className="font-serif text-2xl font-bold text-[#F7E9C8]">
                Start with a Non-Binding Tour Enquiry
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/packages">
                <Button variant="cream">
                  <Compass className="h-4 w-4" />
                  Browse Packages
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  variant="outline"
                  className="border-[#8CCCE2]/50 bg-[#173F46]/60 text-[#FCF8EE] hover:bg-[#8CCCE2] hover:text-[#173F46]"
                >
                  Contact Travel Desk
                </Button>
              </Link>
            </div>
          </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
