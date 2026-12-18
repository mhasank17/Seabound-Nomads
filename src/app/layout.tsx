import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { businessConfig } from "@/config/business";
import { SeaboundLoader } from "@/components/layout/seabound-loader";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(businessConfig.siteUrl),
  title: {
    default: "Seabound Nomads – Explore Lakshadweep",
    template: `%s | ${businessConfig.agencyName}`,
  },
  description: businessConfig.description,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: businessConfig.siteUrl,
    siteName: businessConfig.agencyName,
    title: "Seabound Nomads – Explore Lakshadweep",
    description: businessConfig.description,
    images: [
      {
        url: "/images/hero-lagoon.jpg",
        width: 1600,
        height: 900,
        alt: "Lakshadweep Coral Lagoon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${businessConfig.agencyName} — ${businessConfig.tagline}`,
    description: businessConfig.description,
    images: ["/images/hero-lagoon.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[#FAF8F0] text-[#252C2D] antialiased">
        <SeaboundLoader />
        {children}
      </body>
    </html>
  );
}
