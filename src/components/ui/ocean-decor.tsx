export function OceanBannerBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(125deg, #0D2930 0%, #173F46 48%, #1E545F 84%, #286A75 100%)",
        }}
      />
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.10] mix-blend-soft-light"
        style={{ backgroundImage: "url('/images/ocean-wash-texture.jpg')" }}
      />
      <div className="ocean-organic-grain absolute inset-0 opacity-[0.06]" />
      <div
        className="absolute -top-24 right-[6%] h-80 w-80 rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(140,204,226,0.58) 0%, rgba(140,204,226,0) 70%)",
        }}
      />
      <div
        className="absolute -bottom-24 right-[22%] h-72 w-96 rounded-full blur-3xl opacity-30"
        style={{
          background:
            "radial-gradient(circle, rgba(234,210,172,0.45) 0%, rgba(23,63,70,0) 70%)",
        }}
      />
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-20 sm:h-28 w-full opacity-40"
      >
        <path
          d="M0,96 C320,30 640,150 960,82 C1160,40 1320,76 1440,94 L1440,160 L0,160 Z"
          fill="rgba(140, 204, 226, 0.24)"
        />
        <path
          d="M0,122 C360,72 740,160 1120,104 C1260,84 1360,96 1440,112 L1440,160 L0,160 Z"
          fill="rgba(234, 210, 172, 0.16)"
        />
      </svg>
    </div>
  );
}

export function OrganicSectionAura({
  variant = "warm",
}: {
  variant?: "warm" | "seafoam" | "cream" | "pale-aqua" | "sand" | "aqua-sand";
}) {
  const showPhotoWash =
    variant === "pale-aqua" || variant === "aqua-sand" || variant === "sand";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {showPhotoWash && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.22]"
          style={{
            backgroundImage: "url('/images/ocean-wash-texture.jpg')",
            mixBlendMode: "multiply",
          }}
        />
      )}
      <div className="ocean-organic-grain absolute inset-0 opacity-[0.045] mix-blend-multiply" />

      {(variant === "warm" || variant === "aqua-sand") && (
        <>
          <div
            className="absolute -top-24 -left-20 h-80 w-96 rounded-full blur-3xl opacity-50"
            style={{
              background:
                "radial-gradient(circle, rgba(163,215,236,0.52) 0%, rgba(163,215,236,0) 70%)",
            }}
          />
          <div
            className="absolute -bottom-24 -right-20 h-80 w-96 rounded-full blur-3xl opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(234,210,172,0.58) 0%, rgba(234,210,172,0) 70%)",
            }}
          />
        </>
      )}

      {(variant === "cream" || variant === "sand") && (
        <>
          <div
            className="absolute -top-20 left-[12%] h-72 w-96 rounded-full blur-3xl opacity-45"
            style={{
              background:
                "radial-gradient(circle, rgba(163,215,236,0.40) 0%, rgba(163,215,236,0) 72%)",
            }}
          />
          <div
            className="absolute -bottom-16 right-[10%] h-72 w-80 rounded-full blur-3xl opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(227,200,157,0.55) 0%, rgba(227,200,157,0) 72%)",
            }}
          />
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-10 w-full opacity-55"
          >
            <path
              d="M0,45 C360,90 1080,0 1440,52 L1440,90 L0,90 Z"
              fill="rgba(252, 248, 238, 0.72)"
            />
          </svg>
        </>
      )}

      {(variant === "seafoam" || variant === "pale-aqua") && (
        <>
          <div
            className="absolute -top-20 right-[10%] h-80 w-96 rounded-full blur-3xl opacity-50"
            style={{
              background:
                "radial-gradient(circle, rgba(140,204,226,0.48) 0%, rgba(140,204,226,0) 72%)",
            }}
          />
          <div
            className="absolute -bottom-20 left-[8%] h-72 w-80 rounded-full blur-3xl opacity-55"
            style={{
              background:
                "radial-gradient(circle, rgba(234,210,172,0.58) 0%, rgba(234,210,172,0) 72%)",
            }}
          />
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-9 w-full opacity-50"
          >
            <path
              d="M0,38 C420,80 1020,0 1440,44 L1440,80 L0,80 Z"
              fill="rgba(252, 248, 238, 0.68)"
            />
          </svg>
        </>
      )}
    </div>
  );
}
