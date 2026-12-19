import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface FinalCTAIllustrationProps {
  accentColor: string;
  isNight: boolean;
}

// 16 alternating long/short sunburst rays around center (272, 195)
const SUN_RAYS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i * 22.5 * Math.PI) / 180;
  const isMajor = i % 2 === 0;
  const innerR = 23;
  const outerR = isMajor ? 52 : 39;
  const halfBase = isMajor ? 4.2 : 2.8;
  const perp = angle + Math.PI / 2;
  const cx = 272;
  const cy = 195;

  const x1 = cx + Math.cos(angle) * innerR + Math.cos(perp) * halfBase;
  const y1 = cy + Math.sin(angle) * innerR + Math.sin(perp) * halfBase;
  const x2 = cx + Math.cos(angle) * outerR;
  const y2 = cy + Math.sin(angle) * outerR;
  const x3 = cx + Math.cos(angle) * innerR - Math.cos(perp) * halfBase;
  const y3 = cy + Math.sin(angle) * innerR - Math.sin(perp) * halfBase;

  return `${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}`;
});

// 12 Zodiac symbols placed in the North-Indian Kundli houses
const HOUSE_GLYPHS = [
  { x: 272, y: 122, glyph: "♈︎", size: 15 },
  { x: 215, y: 108, glyph: "♉︎", size: 14 },
  { x: 329, y: 104, glyph: "♓︎", size: 14 },
  { x: 184, y: 156, glyph: "♊︎", size: 14 },
  { x: 218, y: 196, glyph: "♋︎", size: 14 },
  { x: 184, y: 244, glyph: "♌︎", size: 14 },
  { x: 215, y: 288, glyph: "♍︎", size: 14 },
  { x: 272, y: 272, glyph: "♎︎", size: 15 },
  { x: 329, y: 288, glyph: "♏︎", size: 14 },
  { x: 360, y: 244, glyph: "♐︎", size: 14 },
  { x: 328, y: 196, glyph: "♑︎", size: 14 },
  { x: 360, y: 148, glyph: "♒︎", size: 14 },
];

const WHEEL_GLYPHS = ["♊︎", "♋︎", "♌︎", "♍︎", "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎", "♈︎", "♉︎"];

export default function FinalCTAIllustration({
  accentColor,
  isNight,
}: FinalCTAIllustrationProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = Boolean(useReducedMotion());

  const tabletFaceStart = isNight ? "#1E170F" : "#FFFDF7";
  const tabletFaceEnd = isNight ? "#120D08" : "#F6E3BC";
  const glyphColor = isNight ? "#FFB002" : "#9A6312";
  const cloudFill = isNight ? "#1A140D" : "#FFFFFF";

  return (
    <div className="relative mx-auto w-full max-w-140 select-none">
      <svg
        viewBox="0 0 560 410"
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="3D Celestial Kundli Yantra with orbiting planets and golden pedestal"
      >
        <defs>
          {/* Ambient radial glow behind Kundli */}
          <radialGradient id={`${uid}-aura`} cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor={accentColor} stopOpacity={isNight ? 0.28 : 0.32} />
            <stop offset="55%" stopColor="#FFB002" stopOpacity={isNight ? 0.1 : 0.14} />
            <stop offset="100%" stopColor="#FFB002" stopOpacity="0" />
          </radialGradient>

          {/* Pedestal center hotspot glow */}
          <radialGradient id={`${uid}-pedestal-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#FFC122" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFB002" stopOpacity="0" />
          </radialGradient>

          {/* Gold metallic gradient */}
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="40%" stopColor="#FFB002" />
            <stop offset="75%" stopColor="#C87D0A" />
            <stop offset="100%" stopColor="#FF9E1B" />
          </linearGradient>

          {/* Pedestal metallic rim gradient */}
          <linearGradient id={`${uid}-pedestal-rim`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A66914" />
            <stop offset="28%" stopColor="#FFE08A" />
            <stop offset="52%" stopColor="#FFB002" />
            <stop offset="78%" stopColor="#D48B17" />
            <stop offset="100%" stopColor="#8C540B" />
          </linearGradient>

          {/* Kundli tablet face */}
          <linearGradient id={`${uid}-tablet`} x1="10%" y1="5%" x2="90%" y2="95%">
            <stop offset="0%" stopColor={tabletFaceStart} />
            <stop offset="100%" stopColor={tabletFaceEnd} />
          </linearGradient>

          {/* Jupiter banded planet gradient */}
          <linearGradient id={`${uid}-jupiter`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#F5D5A7" />
            <stop offset="22%" stopColor="#C97B36" />
            <stop offset="42%" stopColor="#F2CCA0" />
            <stop offset="62%" stopColor="#A85B20" />
            <stop offset="82%" stopColor="#DFAA6E" />
            <stop offset="100%" stopColor="#6D3812" />
          </linearGradient>

          {/* Moon / Mercury rocky gradient */}
          <radialGradient id={`${uid}-moon`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#EAE6DF" />
            <stop offset="55%" stopColor="#9B9388" />
            <stop offset="100%" stopColor="#4A443D" />
          </radialGradient>

          {/* Mars saffron-amber gradient */}
          <radialGradient id={`${uid}-mars`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFD27D" />
            <stop offset="50%" stopColor="#FF8003" />
            <stop offset="100%" stopColor="#8F3C00" />
          </radialGradient>

          {/* Neptune deep blue gradient */}
          <radialGradient id={`${uid}-neptune`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#7CC4FF" />
            <stop offset="45%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0F2557" />
          </radialGradient>

          {/* Soft cloud blur */}
          <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* 1. Ambient aura */}
        <circle cx="276" cy="195" r="195" fill={`url(#${uid}-aura)`} />

        {/* 2. Faint Zodiac Wheel Halo behind the Kundli */}
        <g opacity={isNight ? 0.16 : 0.2}>
          <circle
            cx="245"
            cy="165"
            r="152"
            fill="none"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="1.2"
          />
          <circle
            cx="245"
            cy="165"
            r="122"
            fill="none"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="1"
          />
          {WHEEL_GLYPHS.map((glyph, i) => {
            const angle = ((i * 30 - 15) * Math.PI) / 180;
            const lineAngle = (i * 30 * Math.PI) / 180;
            const gx = 245 + Math.cos(angle) * 137;
            const gy = 165 + Math.sin(angle) * 137;
            return (
              <g key={i}>
                <line
                  x1={245 + Math.cos(lineAngle) * 122}
                  y1={165 + Math.sin(lineAngle) * 122}
                  x2={245 + Math.cos(lineAngle) * 152}
                  y2={165 + Math.sin(lineAngle) * 152}
                  stroke={glyphColor}
                  strokeWidth="0.9"
                />
                <text
                  x={gx}
                  y={gy + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fill={glyphColor}
                  opacity="0.75"
                >
                  {glyph}
                </text>
              </g>
            );
          })}
        </g>

        {/* 3. Back half of Orbit Rings (behind Kundli tablet) */}
        <g fill="none">
          <path
            d="M 105 184 A 188 54 -14 0 1 452 108"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="2.4"
            opacity="0.65"
          />
          <path
            d="M 135 282 A 162 46 8 0 1 415 270"
            stroke="#FFC122"
            strokeWidth="1.2"
            opacity="0.4"
          />
        </g>

        {/* Back-left Moon & Mars */}
        <circle cx="116" cy="176" r="10.5" fill={`url(#${uid}-moon)`} />
        <circle cx="152" cy="212" r="8" fill={`url(#${uid}-mars)`} />

        {/* 4. Tiered Golden Pedestal */}
        <g transform="translate(0, 8)">
          {/* Outer floor glow ring */}
          <ellipse
            cx="275"
            cy="352"
            rx="168"
            ry="24"
            fill="none"
            stroke="#FFC122"
            strokeWidth="1.6"
            opacity={isNight ? 0.55 : 0.75}
          />
          {/* Bottom tier */}
          <path
            d="M 140 342 L 140 354 A 135 19 0 0 0 410 354 L 410 342 Z"
            fill={`url(#${uid}-pedestal-rim)`}
          />
          <ellipse
            cx="275"
            cy="342"
            rx="135"
            ry="19"
            fill={`url(#${uid}-gold)`}
            stroke="#FFE599"
            strokeWidth="1"
          />
          {/* Upper tier */}
          <path
            d="M 176 329 L 176 339 A 99 14 0 0 0 374 339 L 374 329 Z"
            fill={`url(#${uid}-pedestal-rim)`}
          />
          <ellipse
            cx="275"
            cy="329"
            rx="99"
            ry="14"
            fill={isNight ? "#4A310B" : "#F5CE6B"}
            stroke="#FFE8A3"
            strokeWidth="1.2"
          />
          {/* Center pedestal light hotspot */}
          <ellipse
            cx="275"
            cy="328"
            rx="62"
            ry="14"
            fill={`url(#${uid}-pedestal-glow)`}
          />
        </g>

        {/* 5. Floating Tilted 3D-Perspective Kundli Tablet */}
        <motion.g
          animate={
            prefersReducedMotion ? undefined : { y: [0, -5, 0] }
          }
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Extruded 3D side edge (right & bottom) */}
          <polygon
            points="392,70 402,74 388,312 378,308"
            fill="#B36B00"
          />
          <polygon
            points="154,322 378,308 388,312 164,326"
            fill="#8C5200"
          />

          {/* Main Kundli Tablet Face */}
          <polygon
            points="168,94 392,70 378,308 154,322"
            fill={`url(#${uid}-tablet)`}
            stroke={`url(#${uid}-gold)`}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />

          {/* Inner beveled frame */}
          <polygon
            points="174,100 385,77 372,302 161,315"
            fill="none"
            stroke="#C88212"
            strokeWidth="1.4"
            opacity="0.85"
          />

          {/* North-Indian Kundli Chart Diagonals & Inner Diamond */}
          <g stroke={`url(#${uid}-gold)`} strokeWidth="2.1" fill="none">
            {/* Diagonals */}
            <line x1="174" y1="100" x2="372" y2="302" />
            <line x1="385" y1="77" x2="161" y2="315" />
            {/* Inner Diamond (midpoints of the 4 sides) */}
            <polygon points="279.5,88.5 378.5,189.5 266.5,308.5 167.5,207.5" />
          </g>

          {/* 12 Zodiac Glyphs in Houses */}
          {HOUSE_GLYPHS.map(({ x, y, glyph, size }, idx) => (
            <text
              key={idx}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize={size}
              fontWeight="600"
              fill={glyphColor}
              opacity="0.85"
            >
              {glyph}
            </text>
          ))}

          {/* Center Radiant Golden Sunburst */}
          <g>
            <circle cx="272" cy="195" r="34" fill={`url(#${uid}-aura)`} />
            {SUN_RAYS.map((pts, idx) => (
              <polygon
                key={idx}
                points={pts}
                fill={`url(#${uid}-gold)`}
                stroke="#B36B00"
                strokeWidth="0.4"
              />
            ))}
            <circle
              cx="272"
              cy="195"
              r="21"
              fill={`url(#${uid}-gold)`}
              stroke="#FFF4CC"
              strokeWidth="1.5"
            />
            <circle
              cx="272"
              cy="195"
              r="14.5"
              fill="none"
              stroke="#B36B00"
              strokeWidth="1"
              opacity="0.6"
            />
          </g>
        </motion.g>

        {/* 6. Front half of Orbit Ring + Foreground Planets */}
        <path
          d="M 105 184 A 188 54 -14 0 0 452 108"
          fill="none"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="3"
        />
        <path
          d="M 135 282 A 162 46 8 0 0 415 270"
          fill="none"
          stroke="#FFE082"
          strokeWidth="1.4"
          opacity="0.7"
        />

        {/* Neptune (bottom-left foreground) */}
        <circle cx="152" cy="288" r="14.5" fill={`url(#${uid}-neptune)`} />

        {/* Jupiter (top-right foreground, large banded) */}
        <circle cx="436" cy="96" r="24" fill={`url(#${uid}-jupiter)`} />

        {/* Right Moon / Mercury */}
        <circle cx="458" cy="198" r="11" fill={`url(#${uid}-moon)`} />

        {/* Subtle sparkle glints */}
        <g fill="#FFFDF5" opacity="0.9">
          <path d="M 380 285 L 382 291 L 388 293 L 382 295 L 380 301 L 378 295 L 372 293 L 378 291 Z" />
          <path d="M 122 232 L 123.5 236 L 127.5 237.5 L 123.5 239 L 122 243 L 120.5 239 L 116.5 237.5 L 120.5 236 Z" />
        </g>

        {/* 7. Soft Celestial Clouds around the pedestal base */}
        <g
          fill={cloudFill}
          opacity={isNight ? 0.35 : 0.72}
          filter={`url(#${uid}-blur)`}
        >
          <ellipse cx="95" cy="378" rx="75" ry="22" />
          <ellipse cx="155" cy="382" rx="68" ry="18" />
          <ellipse cx="425" cy="378" rx="72" ry="20" />
          <ellipse cx="485" cy="372" rx="64" ry="22" />
        </g>
      </svg>
    </div>
  );
}
