"use client";

export function SiteBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Base deep royal void gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(255, 215, 0, 0.14) 0%, transparent 60%), radial-gradient(ellipse 65% 50% at 12% 28%, rgba(166, 61, 255, 0.18) 0%, transparent 65%), radial-gradient(ellipse 60% 55% at 88% 45%, rgba(54, 125, 245, 0.15) 0%, transparent 65%), radial-gradient(ellipse 70% 50% at 35% 88%, rgba(133, 0, 168, 0.16) 0%, transparent 65%), linear-gradient(180deg, #050814 0%, #080f26 48%, #070a18 100%)",
        }}
      />

      {/* Soft drifting aurora glows (desktop-only animation, static on mobile/reduced-motion) */}
      <div className="aurora-orb-gold absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-[#ffd700]/[0.07] blur-[110px]" />
      <div className="aurora-orb-purple absolute top-[28%] -left-36 h-[460px] w-[460px] rounded-full bg-[#a63dff]/[0.14] blur-[120px]" />
      <div className="aurora-orb-cobalt absolute top-[55%] -right-32 h-[440px] w-[440px] rounded-full bg-[#367df5]/[0.12] blur-[120px]" />

      {/* Subtle architectural starlight & gold micro-grid */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 215, 0, 0.45) 1px, transparent 1px), radial-gradient(rgba(192, 132, 252, 0.3) 1px, transparent 1px)",
          backgroundSize: "48px 48px, 72px 72px",
          backgroundPosition: "0 0, 24px 24px",
          maskImage:
            "radial-gradient(ellipse 90% 80% at 50% 35%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 35%, #000 35%, transparent 100%)",
        }}
      />

      {/* Fine top-to-bottom vignette for crisp card contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 55%, rgba(4, 6, 15, 0.55) 100%)",
        }}
      />
    </div>
  );
}
