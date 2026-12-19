"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/button";
import SplitText from "@/components/reactbits/SplitText/SplitText";
import {
  HERO_REVEAL_EVENT,
  isHeroOpeningBlocked,
} from "@/components/layout/seabound-loader";

gsap.registerPlugin(useGSAP);

/**
 * Coordinates the homepage hero headline (React Bits SplitText), badge, subtitle,
 * CTAs, and trust points with SeaboundLoader's Stage 3 expanding reveal.
 * Renders cleanly and immediately when reduced-motion is enabled or loader is bypassed.
 */
export function HeroRevealContent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !isHeroOpeningBlocked()) {
      setRevealed(true);
      return;
    }

    const onReveal = () => {
      setRevealKey((k) => k + 1);
      setRevealed(true);
    };

    window.addEventListener(HERO_REVEAL_EVENT, onReveal, { once: true });
    const safety = window.setTimeout(onReveal, 3600);

    return () => {
      window.removeEventListener(HERO_REVEAL_EVENT, onReveal);
      window.clearTimeout(safety);
    };
  }, []);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const items = root.querySelectorAll<HTMLElement>("[data-hero-stagger]");
      if (items.length === 0) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(items, { opacity: 1, y: 0 });
        return;
      }

      if (!revealed) {
        gsap.set(items, { opacity: 0, y: 24 });
        return;
      }

      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.085,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [revealed] }
  );

  return (
    <div ref={containerRef} className="max-w-2xl space-y-6">
      <div
        data-hero-stagger
        className="inline-flex items-center gap-2 rounded-full border border-[#173F46]/15 bg-[#FCF8EE]/92 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#173F46] shadow-xs"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#2B7A90]" />
        Union Territory of Lakshadweep • India
      </div>

      <div className={revealed ? "opacity-100" : "opacity-0"}>
        <SplitText
          key={revealKey}
          text="Discover India's Untouched Coral Atolls"
          tag="h1"
          splitType="words"
          mask
          effect="rise"
          trigger="load"
          duration={0.78}
          delay={55}
          textAlign="left"
          className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#173F46]"
        />
      </div>

      <p
        data-hero-stagger
        className="text-base sm:text-lg text-[#1D2D30] leading-relaxed max-w-xl font-medium"
      >
        Thoughtfully planned island stays, scuba and lagoon adventures, and
        transparent entry permit guidance across Agatti, Bangaram, Kadmat,
        Kavaratti, Minicoy, Kalpeni, and Thinnakara.
      </p>

      <div data-hero-stagger className="flex flex-wrap items-center gap-3.5 pt-2">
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

      <div
        data-hero-stagger
        className="flex flex-wrap items-center gap-6 pt-3 text-xs sm:text-sm font-medium text-[#173F46]"
      >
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
  );
}
