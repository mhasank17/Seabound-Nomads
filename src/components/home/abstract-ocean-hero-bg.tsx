"use client";

export function AbstractOceanHeroBg({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section
      id="home-hero-section"
      className="relative overflow-hidden bg-[#DCF0F2]"
      style={{
        backgroundImage: "url('/images/beach-background.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="relative min-h-[600px] md:min-h-[680px] lg:min-h-[780px] flex items-center">
        {/* Responsive pastel cream-aqua readability veil: fuller coverage on mobile/tablet, left-side fade on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(252, 248, 238, 0.80) 0%, rgba(235, 246, 248, 0.72) 60%, rgba(252, 248, 238, 0.62) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(102deg, rgba(252, 248, 238, 0.86) 0%, rgba(235, 246, 248, 0.68) 40%, rgba(235, 246, 248, 0.16) 66%, rgba(252, 248, 238, 0) 84%)",
          }}
        />

        {/* Soft bottom curve transitioning smoothly into the Warm Cream canvas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 h-10 sm:h-14 w-full"
        >
          <path
            d="M0,42 C360,82 1080,0 1440,48 L1440,80 L0,80 Z"
            fill="#FCF8EE"
          />
        </svg>

        {children}
      </div>
    </section>
  );
}
