interface AstroConstellationBgProps {
  isNight: boolean
}

const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']
const RINGS = [200, 300, 410, 520, 640]
const SPOKES = Array.from({ length: 12 }, (_, i) => i * 30)
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5)

// Three constellation asterisms spanning left, center-top, and right behind the glass cards
const CONSTELLATIONS: Array<Array<[number, number]>> = [
  // Left asterism (Aries / Ashwini inspired)
  [
    [110, 140],
    [185, 195],
    [255, 165],
    [320, 235],
    [265, 310],
    [160, 290],
  ],
  // Center-right asterism (Orion / Mrigashira inspired)
  [
    [980, 120],
    [1060, 185],
    [1140, 150],
    [1220, 225],
    [1160, 305],
    [1045, 285],
  ],
  // Bottom-left & bottom-right connector stars
  [
    [140, 460],
    [235, 420],
    [315, 480],
  ],
  [
    [1090, 455],
    [1185, 415],
    [1285, 470],
  ],
]

export default function AstroConstellationBg({
  isNight,
}: AstroConstellationBgProps) {
  const lineStroke = isNight ? 'rgba(250, 204, 21, 0.24)' : 'rgba(180, 130, 20, 0.28)'
  const faintStroke = isNight ? 'rgba(250, 204, 21, 0.12)' : 'rgba(160, 130, 80, 0.18)'
  const starFill = isNight ? '#FACC15' : '#CA8A04'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden mask-[radial-gradient(ellipse_88%_82%_at_50%_54%,white_52%,transparent_100%)]"
    >
      <svg
        viewBox="0 0 1400 620"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {/* Slowly rotating celestial zodiac mandala centered behind the cards */}
        <g transform="translate(700 340)">
          <g className="orbit-ring-spin">
            {RINGS.map((r, idx) => (
              <circle
                key={r}
                cx="0"
                cy="0"
                r={r}
                fill="none"
                stroke={idx % 2 === 0 ? lineStroke : faintStroke}
                strokeWidth={idx === 2 ? 1.4 : 1}
                strokeDasharray={idx === 1 || idx === 3 ? '5 7' : undefined}
              />
            ))}

            {/* 12 house spoke lines */}
            {SPOKES.map((deg) => {
              const rad = (deg * Math.PI) / 180
              return (
                <line
                  key={deg}
                  x1={Math.cos(rad) * 200}
                  y1={Math.sin(rad) * 200}
                  x2={Math.cos(rad) * 640}
                  y2={Math.sin(rad) * 640}
                  stroke={faintStroke}
                  strokeWidth="1"
                />
              )
            })}

            {/* 72 degree ticks along outer wheel */}
            {TICKS.map((deg) => {
              const rad = (deg * Math.PI) / 180
              const inner = deg % 30 === 0 ? 504 : 512
              return (
                <line
                  key={deg}
                  x1={Math.cos(rad) * inner}
                  y1={Math.sin(rad) * inner}
                  x2={Math.cos(rad) * 520}
                  y2={Math.sin(rad) * 520}
                  stroke={lineStroke}
                  strokeWidth={deg % 30 === 0 ? 1.5 : 0.9}
                />
              )
            })}

            {/* 12 Zodiac glyphs */}
            {ZODIAC_GLYPHS.map((glyph, idx) => {
              const rad = ((idx * 30 + 15) * Math.PI) / 180
              const gx = Math.cos(rad) * 355
              const gy = Math.sin(rad) * 355
              return (
                <text
                  key={glyph}
                  x={gx}
                  y={gy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={starFill}
                  fillOpacity={isNight ? 0.34 : 0.38}
                  fontSize="22"
                  fontFamily="serif"
                >
                  {glyph}
                </text>
              )
            })}
          </g>
        </g>

        {/* Constellation star-lines & star nodes */}
        {CONSTELLATIONS.map((points, cIdx) => (
          <g key={cIdx}>
            <polyline
              points={points.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="none"
              stroke={lineStroke}
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
            {points.map(([x, y], pIdx) => (
              <g key={pIdx} transform={`translate(${x} ${y})`}>
                <circle
                  r={pIdx % 2 === 0 ? 7 : 5}
                  fill={starFill}
                  fillOpacity={isNight ? 0.16 : 0.18}
                />
                <circle
                  r={pIdx % 2 === 0 ? 2.6 : 2}
                  fill={starFill}
                  fillOpacity={isNight ? 0.65 : 0.72}
                />
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  )
}
