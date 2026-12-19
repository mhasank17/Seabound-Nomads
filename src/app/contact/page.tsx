import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ContactMessageForm } from "@/components/home/contact-form";
import SocialFlipButton from "@/components/social-flip-button";
import {
  OceanBannerBackdrop,
  OrganicSectionAura,
} from "@/components/ui/ocean-decor";
import { businessConfig, getWhatsAppDirectLink } from "@/config/business";
import { getCurrentNavbarUser } from "@/lib/auth-user";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach our Lakshadweep travel desk for custom island itineraries, entry permit guidance, and booking enquiry updates.",
};

export default async function ContactPage() {
  const user = await getCurrentNavbarUser();
  const whatsappUrl = getWhatsAppDirectLink(
    `Hello ${businessConfig.agencyName}, I have an enquiry about Lakshadweep travel.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE]">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#173F46] text-[#FCF8EE] py-16 lg:py-20">
          <OceanBannerBackdrop />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8CCCE2]">
              Get In Touch
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#F7E9C8] mt-2">
              Contact Our Travel Desk
            </h1>
            <p className="mt-4 text-[#FCF8EE]/85 max-w-2xl leading-relaxed">
              Have questions about entry permits, Kochi ship schedules, Agatti flights,
              or multi-island itineraries? Send us a message directly.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden bg-aqua-sand-section">
          <OrganicSectionAura variant="aqua-sand" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-7 space-y-5 shadow-xs">
                <h2 className="font-serif text-2xl font-bold text-[#173F46]">
                  {businessConfig.agencyName}
                </h2>

                <div className="space-y-4 text-sm text-[#222B2C]">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-[#2B7A90] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#173F46]">Office Location</p>
                      <p className="text-[#222B2C]/75 mt-0.5">
                        {businessConfig.officeAddress ??
                          "Lakshadweep & Kochi Island Gateway Operations"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-[#2B7A90] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#173F46]">Phone</p>
                      {businessConfig.contactPhone ? (
                        <a
                          href={`tel:${businessConfig.contactPhone.replace(/[^\d+]/g, "")}`}
                          className="text-[#173F46] hover:underline"
                        >
                          {businessConfig.contactPhone}
                        </a>
                      ) : (
                        <p className="text-[#222B2C]/75">
                          Callback arranged upon travel enquiry submission
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-[#2B7A90] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#173F46]">Email</p>
                      {businessConfig.contactEmail ? (
                        <a
                          href={`mailto:${businessConfig.contactEmail}`}
                          className="text-[#173F46] hover:underline"
                        >
                          {businessConfig.contactEmail}
                        </a>
                      ) : (
                        <p className="text-[#222B2C]/75">
                          Use the travel desk message form beside this panel for direct email follow-up
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-[#2B7A90] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#173F46]">Desk Hours</p>
                      <p className="text-[#222B2C]/75">{businessConfig.officeHours}</p>
                    </div>
                  </div>
                </div>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#173F46] px-5 py-3 text-sm font-semibold text-[#FCF8EE] hover:bg-[#8CCCE2] hover:text-[#173F46] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Message Us on WhatsApp
                  </a>
                )}
                <div className="space-y-3 border-t border-[#D8E0DD] pt-5">
                  <h3 className="text-sm font-semibold text-[#173F46]">Connect with us</h3>
                  <SocialFlipButton className="!p-2" />
                </div>
              </div>

              {/* Map Section */}
              <div className="overflow-hidden rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-xs">
                {businessConfig.mapEmbedUrl ? (
                  <iframe
                    src={businessConfig.mapEmbedUrl}
                    title="Office Location Map"
                    className="h-64 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="p-6 text-center space-y-2">
                    <MapPin className="h-6 w-6 text-[#2B7A90] mx-auto" />
                    <p className="text-sm font-semibold text-[#173F46]">
                      Lakshadweep &amp; Kochi Gateway Coverage
                    </p>
                    <p className="text-xs text-[#222B2C]/75 leading-relaxed">
                      Ground coordination across Agatti (AGX), Kalpitti, and Kavaratti,
                      with flight and ship transit guidance from Kochi.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 sm:p-8 shadow-lg">
              <h2 className="font-serif text-2xl font-bold text-[#173F46] mb-2">
                Send a Message
              </h2>
              <p className="text-sm text-[#252C2D]/75 mb-6">
                Looking for a specific tour package quote? You can also enquire directly
                on any package page.
              </p>
              <ContactMessageForm />
            </div>
          </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
