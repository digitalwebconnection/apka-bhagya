interface ResultSynastryStaticProps {
  isNight: boolean;
}

const STATIC_GLYPHS = [
  { glyph: "☉", x: 60, y: 39 },
  { glyph: "☽", x: 39, y: 61 },
  { glyph: "♃", x: 81, y: 61 },
  { glyph: "♀", x: 60, y: 83 },
  { glyph: "☿", x: 33, y: 31 },
  { glyph: "♂", x: 87, y: 31 },
  { glyph: "♄", x: 33, y: 92 },
  { glyph: "☊", x: 87, y: 92 },
] as const;

export default function ResultSynastryStatic({
  isNight,
}: ResultSynastryStaticProps) {
  return (
    <div
      className="relative flex h-[300px] w-full select-none items-end justify-center overflow-hidden px-2 pb-3 pt-4 sm:h-[360px] lg:h-[395px]"
      role="img"
      aria-label="3D styled bride and groom characters with glowing gold North Indian Kundli chart and ruby heart emblem"
    >
      {/* Ambient upper celestial halo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-8 top-4 bottom-8 rounded-full blur-2xl ${
          isNight
            ? "bg-radial from-amber-500/24 via-rose-500/10 to-transparent"
            : "bg-radial from-amber-300/35 via-rose-300/14 to-transparent"
        }`}
      />

      {/* Warm golden ground glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 left-1/2 h-8 w-[84%] -translate-x-1/2 rounded-full blur-lg ${
          isNight
            ? "bg-radial from-amber-400/35 via-amber-600/12 to-transparent"
            : "bg-radial from-amber-400/40 via-[#7C4D2B]/15 to-transparent"
        }`}
      />

      {/* Faint zodiac halo behind couple (lowered so heart sits cleanly above it) */}
      <svg
        viewBox="0 0 260 260"
        aria-hidden="true"
        className={`pointer-events-none absolute top-[54%] left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 sm:h-56 sm:w-56 ${
          isNight ? "text-gold/25" : "text-gold/35"
        }`}
        fill="none"
      >
        <circle
          cx="130"
          cy="130"
          r="112"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <circle
          cx="130"
          cy="130"
          r="84"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity="0.75"
        />
      </svg>

      {/* Couple + Centered Glowing Gold Kundli Diamond & Elevated Ruby Heart */}
      <div className="relative z-10 flex h-full w-full max-w-[520px] items-end justify-between px-1 sm:px-2">
        <img
          src="/images/kundli-matching/boy-character.png"
          alt="Groom character in traditional sherwani"
          className="h-[92%] w-auto max-w-[40%] translate-x-1 object-contain object-bottom drop-shadow-[0_14px_20px_rgba(40,20,8,0.24)]"
          loading="eager"
          decoding="async"
        />

        {/* Center Stack: Ruby Heart clearly above ring edge + Glowing Gold Kundli */}
        <div className="z-20 flex h-full flex-col items-center justify-between pb-10 pt-2 sm:pb-14">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-md ${
              isNight
                ? "border-rose-500/45 bg-[#1B130F]/95 shadow-rose-950/60"
                : "border-rose-200 bg-white/95 shadow-rose-200/70"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="#DC2626"
              />
            </svg>
          </div>

          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="h-24 w-24 drop-shadow-[0_0_20px_rgba(250,204,21,0.48)] sm:h-28 sm:w-28"
            fill="none"
          >
            <defs>
              <linearGradient
                id="kundliGoldBorder"
                x1="0"
                y1="0"
                x2="120"
                y2="120"
              >
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <rect
              x="14"
              y="14"
              width="92"
              height="92"
              rx="10"
              fill={isNight ? "#24190B" : "#FFF8E1"}
              stroke="url(#kundliGoldBorder)"
              strokeWidth="3"
            />
            <rect
              x="19"
              y="19"
              width="82"
              height="82"
              rx="7"
              stroke="#D4AF37"
              strokeWidth="1"
              opacity="0.7"
            />
            <polygon
              points="60,19 101,60 60,101 19,60"
              stroke="#D4AF37"
              strokeWidth="1.75"
              fill={isNight ? "rgba(250,204,21,0.12)" : "rgba(250,204,21,0.18)"}
            />
            <line
              x1="19"
              y1="19"
              x2="101"
              y2="101"
              stroke="#D4AF37"
              strokeWidth="1.25"
              opacity="0.9"
            />
            <line
              x1="101"
              y1="19"
              x2="19"
              y2="101"
              stroke="#D4AF37"
              strokeWidth="1.25"
              opacity="0.9"
            />
            {STATIC_GLYPHS.map((item) => (
              <text
                key={item.glyph}
                x={item.x}
                y={item.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="8.5"
                fontWeight="700"
                fill={isNight ? "#FDE047" : "#9A6700"}
              >
                {item.glyph}
              </text>
            ))}
            <circle cx="60" cy="60" r="4" fill="#DC2626" />
          </svg>
        </div>

        <img
          src="/images/kundli-matching/girl-character.png"
          alt="Bride character in traditional lehenga"
          className="h-[92%] w-auto max-w-[42%] -translate-x-1 object-contain object-bottom drop-shadow-[0_14px_20px_rgba(40,20,8,0.24)]"
          loading="eager"
          decoding="async"
        />
      </div>
    </div>
  );
}
