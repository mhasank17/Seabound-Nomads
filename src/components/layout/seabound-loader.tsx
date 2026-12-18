"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const scenes = [
  "/images/hero-lagoon.jpg",
  "/images/islands/bangaram.jpg",
  "/images/islands/agatti.jpg",
  "/images/hero-lagoon.jpg",
];

const SPLASH_KEY = "sn_homepage_splash_done";

export function SeaboundLoader() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const [dismissed, setDismissed] = useState(false);

  const isHomepage = pathname === "/";

  useEffect(() => {
    if (!isHomepage) {
      document.body.classList.remove("sn-loading");
      return;
    }

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.sessionStorage.getItem(SPLASH_KEY) === "1"
    ) {
      document.body.classList.remove("sn-loading");
      setDismissed(true);
    }

    return () => {
      document.body.classList.remove("sn-loading");
    };
  }, [isHomepage]);

  useGSAP(
    () => {
      const el = root.current;
      if (!isHomepage || dismissed || !el) return;
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.sessionStorage.getItem(SPLASH_KEY) === "1"
      ) {
        return;
      }

      document.body.classList.add("sn-loading");

      const finish = () => {
        window.sessionStorage.setItem(SPLASH_KEY, "1");
        document.body.classList.remove("sn-loading");
        setDismissed(true);
      };

      const safetyTimer = window.setTimeout(finish, 6500);

      const letters = el.querySelectorAll<HTMLElement>(".sn-letter");
      const images = el.querySelectorAll<HTMLImageElement>(".sn-scene");
      const frame = el.querySelector<HTMLElement>(".sn-image-frame");
      const brand = el.querySelector<HTMLElement>(".sn-final-brand");

      const tl = gsap.timeline({
        defaults: { ease: "expo.inOut" },
        onComplete: () => {
          window.clearTimeout(safetyTimer);
          finish();
        },
      });

      tl.fromTo(
        letters,
        { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.75, stagger: 0.04 }
      );
      if (frame) {
        tl.to(
          frame,
          { width: "min(34vw, 420px)", height: "min(38vh, 320px)", duration: 0.9 },
          "<0.2"
        );
      }
      if (images[0]) {
        tl.to(images[0], { opacity: 1, duration: 0.2 }, "<");
      }
      images.forEach((image, index) => {
        if (index > 0) {
          tl.to(
            image,
            { opacity: 1, duration: 0.3 },
            `+=${index === 1 ? 0.2 : 0.08}`
          );
        }
      });
      if (frame) {
        tl.to(frame, { width: "100vw", height: "100vh", duration: 1.2 }, "+=0.25");
      }
      if (brand) {
        tl.to(brand, { opacity: 1, y: 0, duration: 0.55 }, "-=0.5");
      }
      tl.to(el, { opacity: 0, duration: 0.6 }, "+=0.4");

      return () => {
        window.clearTimeout(safetyTimer);
        document.body.classList.remove("sn-loading");
      };
    },
    { scope: root, dependencies: [isHomepage, dismissed] }
  );

  // Never cover non-homepage routes (e.g. /packages/[slug]) and never manually call el.remove()
  if (!isHomepage || dismissed) {
    return null;
  }

  return (
    <div
      className="sn-loader"
      ref={root}
      aria-label="Loading Seabound Nomads"
      role="status"
    >
      <div className="sn-loader-copy" aria-hidden="true">
        <div>
          {"SEABOUND".split("").map((c, i) => (
            <span className="sn-letter" key={`a${i}`}>
              {c}
            </span>
          ))}
        </div>
        <div>
          {"NOMADS".split("").map((c, i) => (
            <span className="sn-letter" key={`b${i}`}>
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className="sn-image-frame" aria-hidden="true">
        {scenes.map((src, i) => (
          <img
            className="sn-scene"
            src={src}
            alt=""
            key={`${src}-${i}`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ))}
      </div>
      <p className="sn-final-brand">SEABOUND NOMADS</p>
    </div>
  );
}
