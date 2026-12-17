interface MatchingStaticVisualProps {
  isNight: boolean;
}

export default function MatchingStaticVisual({
  isNight,
}: MatchingStaticVisualProps) {
  return (
    <div
      className="relative flex h-[320px] w-full items-center justify-center overflow-hidden sm:h-[420px] lg:h-[490px]"
      role="img"
      aria-label="3D stylized Indian groom and bride holding a glowing North Indian Kundli chart with 28 out of 36 Guna score"
    >
      {/* Warm Radial Backdrop Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl"
        style={{
          background: isNight
            ? "radial-gradient(circle, rgba(250,204,21,0.22) 0%, rgba(124,77,43,0.14) 50%, transparent 76%)"
            : "radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(254,243,199,0.5) 48%, transparent 76%)",
        }}
      />

      {/* Soft Ground Shadow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-4 h-6 w-72 rounded-full blur-md sm:bottom-6 sm:w-96 ${
          isNight ? "bg-black/55" : "bg-[#7C4D2B]/20"
        }`}
      />

      {/* Characters + Floating Kundli Chart Composition */}
      <div className="relative z-10 flex h-full w-full max-w-[500px] items-end justify-center px-2 pb-4 sm:pb-6">
        {/* Boy Character (Left) */}
        <img
          src="/images/kundli-matching/boy-character.png"
          alt="Groom in embroidered kurta and gold stole"
          width={352}
          height={768}
          draggable={false}
          className="relative z-10 -mr-4 h-[78%] w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)] sm:-mr-6 sm:h-[82%]"
        />

        {/* Center Floating North Indian Kundli + 28/36 Score Badge */}
        <div className="relative z-20 mb-14 flex flex-col items-center sm:mb-20">
          <div
            className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-lg ${
              isNight
                ? "border-gold/55 bg-[#14100C]/92 text-gold"
                : "border-amber-400 bg-white text-[#7C4D2B]"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            <span className="tabular-nums">28 / 36</span>
          </div>

          <svg
            viewBox="0 0 120 120"
            className="h-24 w-24 drop-shadow-[0_10px_22px_rgba(250,204,21,0.35)] sm:h-28 sm:w-28"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="8"
              y="8"
              width="104"
              height="104"
              rx="8"
              fill={isNight ? "#14100C" : "#FFFDF7"}
              stroke="#FACC15"
              strokeWidth="3"
            />
            <path
              d="M8 8 L112 112 M112 8 L8 112 M60 8 L112 60 L60 112 L8 60 Z"
              stroke={isNight ? "#FACC15" : "#B45309"}
              strokeWidth="2"
            />
            <circle cx="60" cy="60" r="6" fill="#EF4444" />
          </svg>
        </div>

        {/* Girl Character (Right) */}
        <img
          src="/images/kundli-matching/girl-character.png"
          alt="Bride in crimson and gold lehenga"
          width={429}
          height={768}
          draggable={false}
          className="relative z-10 -ml-4 h-[78%] w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)] sm:-ml-6 sm:h-[82%]"
        />
      </div>
    </div>
  );
}
