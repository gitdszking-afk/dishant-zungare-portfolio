export function VineBoatsDivider({
  tone = "dark",
  flipX = false,
}: {
  tone?: "sky" | "dark";
  flipX?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="vine-boats-divider pointer-events-none relative z-45 -my-[52px] h-[104px] w-full overflow-visible sm:-my-[68px] sm:h-[136px] md:-my-[80px] md:h-[160px]"
    >
      {/* Soft atmospheric seam feather so the straight horizontal edge between scenes completely vanishes */}
      <div
        className="absolute inset-x-0 top-1/2 h-[72%] -translate-y-1/2"
        style={{
          background:
            tone === "sky"
              ? "linear-gradient(180deg, transparent 0%, rgba(16, 26, 20, 0.42) 48%, rgba(16, 26, 20, 0.42) 52%, transparent 100%)"
              : "linear-gradient(180deg, transparent 0%, rgba(10, 8, 6, 0.72) 45%, rgba(10, 8, 6, 0.72) 55%, transparent 100%)",
        }}
      />

      {/* Full-width Alternating-Color Origami Paper Boats & Leafy Vine Garland */}
      <img
        src="/assets/vine-boats-divider.png"
        alt=""
        loading="eager"
        className="vine-boats-img absolute left-1/2 top-1/2 h-full w-[112vw] max-w-none object-cover sm:w-[104vw]"
        style={{
          transform: flipX ? "translate(-50%, -50%) scaleX(-1)" : "translate(-50%, -50%)",
          filter:
            "drop-shadow(0 10px 18px rgba(0, 0, 0, 0.52)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4))",
        }}
      />

      <style>{`
        .vine-boats-img {
          animation: vineGentleBreeze 7s ease-in-out infinite alternate;
          will-change: transform;
        }
        @keyframes vineGentleBreeze {
          0% {
            margin-top: -2px;
          }
          100% {
            margin-top: 3px;
          }
        }
      `}</style>
    </div>
  );
}
