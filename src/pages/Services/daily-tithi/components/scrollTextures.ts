import * as THREE from "three";
import type { PanchangData } from "../types/panchang.types";

export type ScrollSlideKind = "title" | "core" | "muhurat" | "celestial";

export interface ScrollSlide {
  id: string;
  tabLabel: string;
  eyebrow: string;
  srSummary: string;
  kind: ScrollSlideKind;
  city: string;
  shortDate: string;
  tithi: string;
  nakshatra: string;
  yogaKarana: string;
  abhijitWindow: string;
  rahuWindow: string;
  sunrise: string;
  sunset: string;
  paksha: string;
  vikramYear: string;
}

function getDetailValue(data: PanchangData, key: string, fallback = "—"): string {
  const found = data.details.find((item) => item.key === key);
  return found?.value ?? fallback;
}

function formatShortPaksha(raw: string): string {
  const firstWord = raw.split(/[\s(]/)[0]?.trim();
  return firstWord || raw;
}

function formatShortVikram(raw: string): string {
  const match = /\b\d{4}\b/.exec(raw);
  return match ? `${match[0]} V.S.` : raw;
}

/**
 * Builds the 4 essential Panchang slides rendered on the 3D scroll.
 */
export function buildScrollSlides(data: PanchangData): ScrollSlide[] {
  const tithi = getDetailValue(data, "tithi");
  const nakshatra = getDetailValue(data, "nakshatra");
  const yoga = getDetailValue(data, "yoga");
  const karana = getDetailValue(data, "karana");
  const paksha = formatShortPaksha(getDetailValue(data, "paksha"));
  const vikramYear = formatShortVikram(getDetailValue(data, "vikram"));
  const yogaKarana = `${yoga} • ${karana}`;
  const abhijitWindow = `${data.auspiciousHero.start} – ${data.auspiciousHero.end}`;
  const rahuWindow = `${data.inauspiciousHero.start} – ${data.inauspiciousHero.end}`;

  return [
    {
      id: "title",
      tabLabel: "Panchang",
      eyebrow: "आज का पंचांग",
      srSummary: `Today's Panchang for ${data.formattedShortDate}. Tithi: ${tithi}.`,
      kind: "title",
      city: data.city.name,
      shortDate: data.formattedShortDate,
      tithi,
      nakshatra,
      yogaKarana,
      abhijitWindow,
      rahuWindow,
      sunrise: data.sunrise,
      sunset: data.sunset,
      paksha,
      vikramYear,
    },
    {
      id: "core",
      tabLabel: "Tithi",
      eyebrow: "पंचांग सार • CORE",
      srSummary: `Core Panchang: Tithi ${tithi}, Nakshatra ${nakshatra}, Yoga and Karana ${yogaKarana}.`,
      kind: "core",
      city: data.city.name,
      shortDate: data.formattedShortDate,
      tithi,
      nakshatra,
      yogaKarana,
      abhijitWindow,
      rahuWindow,
      sunrise: data.sunrise,
      sunset: data.sunset,
      paksha,
      vikramYear,
    },
    {
      id: "muhurat",
      tabLabel: "Muhurat",
      eyebrow: "मुहूर्त • TIMINGS",
      srSummary: `Key timings: Abhijit Muhurat ${abhijitWindow}. Rahu Kaal ${rahuWindow}.`,
      kind: "muhurat",
      city: data.city.name,
      shortDate: data.formattedShortDate,
      tithi,
      nakshatra,
      yogaKarana,
      abhijitWindow,
      rahuWindow,
      sunrise: data.sunrise,
      sunset: data.sunset,
      paksha,
      vikramYear,
    },
    {
      id: "celestial",
      tabLabel: "Celestial",
      eyebrow: "सूर्योदय • CELESTIAL",
      srSummary: `Celestial summary: Sunrise ${data.sunrise}, Sunset ${data.sunset}, Paksha ${paksha}, Vikram Samvat ${vikramYear}.`,
      kind: "celestial",
      city: data.city.name,
      shortDate: data.formattedShortDate,
      tithi,
      nakshatra,
      yogaKarana,
      abhijitWindow,
      rahuWindow,
      sunrise: data.sunrise,
      sunset: data.sunset,
      paksha,
      vikramYear,
    },
  ];
}

function seededRand(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function drawMandalaWatermark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "rgba(110, 58, 18, 0.075)";
  ctx.lineWidth = 2.5;

  for (const r of [radius, radius * 0.78, radius * 0.5, radius * 0.25]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.25);
    ctx.quadraticCurveTo(radius * 0.16, -radius * 0.56, 0, -radius * 0.78);
    ctx.quadraticCurveTo(-radius * 0.16, -radius * 0.56, 0, -radius * 0.25);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawCornerFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dx, dy);
  ctx.strokeStyle = "rgba(116, 48, 12, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.quadraticCurveTo(0, 0, 44, 0);
  ctx.stroke();

  ctx.strokeStyle = "rgba(142, 36, 11, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 34);
  ctx.quadraticCurveTo(12, 12, 34, 12);
  ctx.stroke();

  ctx.fillStyle = "rgba(142, 36, 11, 0.55)";
  ctx.beginPath();
  ctx.arc(8, 8, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Generates the antique weathered parchment canvas matching the golden-sepia reference image.
 */
export function createBaseParchmentCanvas(
  width = 1280,
  height = 1600,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const rand = seededRand(40917);

  // Warm parchment radial glow: bright cream-gold center for sharp ink legibility -> toasted amber edges
  const baseGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    width * 0.12,
    width * 0.5,
    height * 0.5,
    width * 0.86,
  );
  baseGrad.addColorStop(0, "#FAF0D4");
  baseGrad.addColorStop(0.55, "#ECD49D");
  baseGrad.addColorStop(0.84, "#C48A42");
  baseGrad.addColorStop(1, "#7B4214");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle organic water-stain clouds (kept gentle in center so ink stays razor-clear)
  for (let i = 0; i < 40; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = (width / 1024) * (75 + rand() * 190);
    const isLight = i % 2 === 0;
    const spot = ctx.createRadialGradient(x, y, 0, x, y, r);
    spot.addColorStop(
      0,
      isLight ? "rgba(255, 250, 232, 0.16)" : "rgba(116, 62, 18, 0.08)",
    );
    spot.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine handmade paper fibers
  for (let i = 0; i < 1800; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 10 + rand() * 32;
    const horiz = rand() > 0.35;
    ctx.strokeStyle =
      rand() > 0.5 ? "rgba(92, 46, 12, 0.05)" : "rgba(255, 248, 228, 0.075)";
    ctx.lineWidth = 1 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (horiz ? len : (rand() - 0.5) * 6), y + (horiz ? (rand() - 0.5) * 4 : len));
    ctx.stroke();
  }

  // Darkened burnt/aged edge vignette (top roll shadow + side & bottom aging)
  const topShadow = ctx.createLinearGradient(0, 0, 0, height * 0.12);
  topShadow.addColorStop(0, "rgba(54, 24, 6, 0.62)");
  topShadow.addColorStop(0.45, "rgba(86, 44, 14, 0.22)");
  topShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = topShadow;
  ctx.fillRect(0, 0, width, height * 0.12);

  const bottomEdge = ctx.createLinearGradient(0, height * 0.87, 0, height);
  bottomEdge.addColorStop(0, "rgba(0, 0, 0, 0)");
  bottomEdge.addColorStop(0.65, "rgba(94, 48, 15, 0.26)");
  bottomEdge.addColorStop(1, "rgba(54, 24, 6, 0.65)");
  ctx.fillStyle = bottomEdge;
  ctx.fillRect(0, height * 0.87, width, height * 0.13);

  const leftEdge = ctx.createLinearGradient(0, 0, width * 0.085, 0);
  leftEdge.addColorStop(0, "rgba(54, 24, 6, 0.64)");
  leftEdge.addColorStop(0.5, "rgba(104, 54, 18, 0.18)");
  leftEdge.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 0, width * 0.085, height);

  const rightEdge = ctx.createLinearGradient(width * 0.915, 0, width, 0);
  rightEdge.addColorStop(0, "rgba(0, 0, 0, 0)");
  rightEdge.addColorStop(0.5, "rgba(104, 54, 18, 0.18)");
  rightEdge.addColorStop(1, "rgba(54, 24, 6, 0.64)");
  ctx.fillStyle = rightEdge;
  ctx.fillRect(width * 0.915, 0, width * 0.085, height);

  // Subtle organic Vedic manuscript border with corner flourishes
  const mx = width * 0.062;
  const my = height * 0.068;
  const mw = width - mx * 2;
  const mh = height - my * 2;

  ctx.strokeStyle = "rgba(108, 48, 14, 0.28)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(mx, my, mw, mh);

  drawCornerFlourish(ctx, mx - 6, my - 6, 1, 1);
  drawCornerFlourish(ctx, mx + mw + 6, my - 6, -1, 1);
  drawCornerFlourish(ctx, mx - 6, my + mh + 6, 1, -1);
  drawCornerFlourish(ctx, mx + mw + 6, my + mh + 6, -1, -1);

  // Very subtle sacred lotus mandala watermark
  drawMandalaWatermark(ctx, width / 2, height * 0.52, width * 0.27);

  return canvas;
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontTemplate: (size: number) => string,
  initialSize: number,
  minSize = 28,
) {
  let size = initialSize;
  ctx.font = fontTemplate(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = fontTemplate(size);
  }
  ctx.fillText(text, x, y, maxWidth);
}

function drawManuscriptDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfSpan: number,
) {
  ctx.save();
  const leftGrad = ctx.createLinearGradient(cx - halfSpan, y, cx - 34, y);
  leftGrad.addColorStop(0, "rgba(116, 48, 12, 0)");
  leftGrad.addColorStop(1, "rgba(116, 48, 12, 0.62)");
  ctx.strokeStyle = leftGrad;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - halfSpan, y);
  ctx.lineTo(cx - 34, y);
  ctx.stroke();

  const rightGrad = ctx.createLinearGradient(cx + 34, y, cx + halfSpan, y);
  rightGrad.addColorStop(0, "rgba(116, 48, 12, 0.62)");
  rightGrad.addColorStop(1, "rgba(116, 48, 12, 0)");
  ctx.strokeStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 34, y);
  ctx.lineTo(cx + halfSpan, y);
  ctx.stroke();

  // Flanking kumkum dots
  ctx.fillStyle = "#8E240B";
  for (const offset of [-22, 22]) {
    ctx.beginPath();
    ctx.arc(cx + offset, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central diamond motif
  ctx.beginPath();
  ctx.moveTo(cx, y - 10);
  ctx.lineTo(cx + 10, y);
  ctx.lineTo(cx, y + 10);
  ctx.lineTo(cx - 10, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawThinHairline(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfSpan: number,
) {
  ctx.save();
  const grad = ctx.createLinearGradient(cx - halfSpan, y, cx + halfSpan, y);
  grad.addColorStop(0, "rgba(116, 48, 12, 0)");
  grad.addColorStop(0.25, "rgba(116, 48, 12, 0.34)");
  grad.addColorStop(0.75, "rgba(116, 48, 12, 0.34)");
  grad.addColorStop(1, "rgba(116, 48, 12, 0)");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - halfSpan, y);
  ctx.lineTo(cx + halfSpan, y);
  ctx.stroke();

  ctx.fillStyle = "rgba(142, 36, 11, 0.55)";
  ctx.beginPath();
  ctx.moveTo(cx, y - 5);
  ctx.lineTo(cx + 5, y);
  ctx.lineTo(cx, y + 5);
  ctx.lineTo(cx - 5, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Composites a slide's organic manuscript typography directly onto a copy of the parchment canvas
 * and creates a crisp Three.js CanvasTexture.
 */
export function createScrollSlideTexture(
  slide: ScrollSlide,
  baseCanvas: HTMLCanvasElement,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = baseCanvas.width;
  canvas.height = baseCanvas.height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.drawImage(baseCanvas, 0, 0);
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;

    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    if (slide.kind === "title") {
      // Sacred Om invocation
      ctx.fillStyle = "#8E240B";
      ctx.font = '700 64px "Noto Serif Devanagari", Georgia, serif';
      ctx.fillText("✦  ॐ  ✦", cx, h * 0.125);

      // Bold stacked Devanagari calligraphy matching the reference image
      ctx.fillStyle = "#140802";
      ctx.font = '700 240px "Noto Serif Devanagari", Georgia, serif';
      ctx.fillText("आज", cx, h * 0.285);
      ctx.fillText("का", cx, h * 0.44);

      ctx.font = '700 210px "Noto Serif Devanagari", Georgia, serif';
      ctx.fillText("पंचांग", cx, h * 0.605);

      drawManuscriptDivider(ctx, cx, h * 0.715, w * 0.3);

      // Concise date
      ctx.fillStyle = "#2E1707";
      drawFittedText(
        ctx,
        slide.shortDate,
        cx,
        h * 0.78,
        w * 0.82,
        (s) => `600 ${s}px "Inter", sans-serif`,
        52,
        36,
      );

      // Direct-inked Tithi highlight (no rounded box)
      ctx.fillStyle = "#7E230B";
      drawFittedText(
        ctx,
        `◆  Tithi: ${slide.tithi}  ◆`,
        cx,
        h * 0.858,
        w * 0.82,
        (s) => `700 ${s}px "Playfair Display", Georgia, serif`,
        58,
        38,
      );
    } else if (slide.kind === "core") {
      ctx.fillStyle = "#8E240B";
      ctx.font = '700 46px "Noto Serif Devanagari", "Inter", sans-serif';
      ctx.fillText(slide.eyebrow, cx, h * 0.118);

      ctx.fillStyle = "#160903";
      ctx.font = '700 84px "Playfair Display", Georgia, serif';
      ctx.fillText("Core Panchang", cx, h * 0.182);

      drawManuscriptDivider(ctx, cx, h * 0.238, w * 0.32);

      const rows = [
        { label: "T I T H I", value: slide.tithi, yCenter: h * 0.34 },
        { label: "N A K S H A T R A", value: slide.nakshatra, yCenter: h * 0.52 },
        { label: "Y O G A  •  K A R A N A", value: slide.yogaKarana, yCenter: h * 0.70 },
      ];

      rows.forEach((row, idx) => {
        ctx.fillStyle = "#7C330E";
        ctx.font = '700 38px "Inter", sans-serif';
        ctx.fillText(row.label, cx, row.yCenter - 52);

        ctx.fillStyle = "#140802";
        drawFittedText(
          ctx,
          row.value,
          cx,
          row.yCenter + 24,
          w * 0.82,
          (s) => `700 ${s}px "Playfair Display", Georgia, serif`,
          94,
          52,
        );

        if (idx < rows.length - 1) {
          drawThinHairline(ctx, cx, row.yCenter + 100, w * 0.28);
        }
      });

      drawThinHairline(ctx, cx, h * 0.805, w * 0.24);

      ctx.fillStyle = "#2E1707";
      ctx.font = '600 46px "Inter", sans-serif';
      ctx.fillText(slide.shortDate, cx, h * 0.865);
    } else if (slide.kind === "muhurat") {
      ctx.fillStyle = "#8E240B";
      ctx.font = '700 46px "Noto Serif Devanagari", "Inter", sans-serif';
      ctx.fillText("शुभ • अशुभ मुहूर्त", cx, h * 0.118);

      ctx.fillStyle = "#160903";
      ctx.font = '700 84px "Playfair Display", Georgia, serif';
      ctx.fillText("Shubh & Ashubh", cx, h * 0.182);

      drawManuscriptDivider(ctx, cx, h * 0.238, w * 0.32);

      // Auspicious block inked directly on parchment
      ctx.fillStyle = "#0F4D2E";
      ctx.font = '700 42px "Noto Serif Devanagari", "Inter", sans-serif';
      ctx.fillText("✦  ABHIJIT MUHURAT  •  शुभ", cx, h * 0.314);

      ctx.fillStyle = "#0A3820";
      drawFittedText(
        ctx,
        slide.abhijitWindow,
        cx,
        h * 0.39,
        w * 0.84,
        (s) => `700 ${s}px "Playfair Display", Georgia, serif`,
        96,
        54,
      );

      ctx.fillStyle = "#1D3B28";
      ctx.font = '600 40px "Inter", sans-serif';
      ctx.fillText("Best auspicious window today", cx, h * 0.456);

      // Central manuscript divider
      drawManuscriptDivider(ctx, cx, h * 0.522, w * 0.28);

      // Inauspicious block inked directly on parchment
      ctx.fillStyle = "#8F1D14";
      ctx.font = '700 42px "Noto Serif Devanagari", "Inter", sans-serif';
      ctx.fillText("◆  RAHU KAAL  •  अशुभ", cx, h * 0.594);

      ctx.fillStyle = "#6B0F09";
      drawFittedText(
        ctx,
        slide.rahuWindow,
        cx,
        h * 0.67,
        w * 0.84,
        (s) => `700 ${s}px "Playfair Display", Georgia, serif`,
        96,
        54,
      );

      ctx.fillStyle = "#4A1812";
      ctx.font = '600 40px "Inter", sans-serif';
      ctx.fillText("Pause new launches & travel", cx, h * 0.736);

      drawThinHairline(ctx, cx, h * 0.805, w * 0.24);

      ctx.fillStyle = "#2E1707";
      ctx.font = '600 46px "Inter", sans-serif';
      ctx.fillText(slide.shortDate, cx, h * 0.865);
    } else {
      ctx.fillStyle = "#8E240B";
      ctx.font = '700 46px "Noto Serif Devanagari", "Inter", sans-serif';
      ctx.fillText("सूर्य • चन्द्र स्थिति", cx, h * 0.118);

      ctx.fillStyle = "#160903";
      ctx.font = '700 84px "Playfair Display", Georgia, serif';
      ctx.fillText("Solar & Lunar Day", cx, h * 0.182);

      drawManuscriptDivider(ctx, cx, h * 0.238, w * 0.32);

      // Classic Vedic manuscript crosshair ledger (no rounded boxes)
      const ledgerMidY = h * 0.52;
      const topY = h * 0.305;
      const botY = h * 0.735;

      // Tapered vertical divider
      const vGrad = ctx.createLinearGradient(cx, topY, cx, botY);
      vGrad.addColorStop(0, "rgba(116, 48, 12, 0)");
      vGrad.addColorStop(0.18, "rgba(116, 48, 12, 0.38)");
      vGrad.addColorStop(0.82, "rgba(116, 48, 12, 0.38)");
      vGrad.addColorStop(1, "rgba(116, 48, 12, 0)");
      ctx.strokeStyle = vGrad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, botY);
      ctx.stroke();

      // Tapered horizontal divider with center diamond
      drawManuscriptDivider(ctx, cx, ledgerMidY, w * 0.34);

      const cells = [
        { label: "S U N R I S E", value: slide.sunrise, x: w * 0.29, y: h * 0.405 },
        { label: "S U N S E T", value: slide.sunset, x: w * 0.71, y: h * 0.405 },
        { label: "P A K S H A", value: slide.paksha, x: w * 0.29, y: h * 0.632 },
        { label: "V I K R A M", value: slide.vikramYear, x: w * 0.71, y: h * 0.632 },
      ];

      cells.forEach((cell) => {
        ctx.fillStyle = "#7C330E";
        ctx.font = '700 35px "Inter", sans-serif';
        ctx.fillText(cell.label, cell.x, cell.y - 46);

        ctx.fillStyle = "#140802";
        drawFittedText(
          ctx,
          cell.value,
          cell.x,
          cell.y + 26,
          w * 0.36,
          (s) => `700 ${s}px "Playfair Display", Georgia, serif`,
          78,
          44,
        );
      });

      drawThinHairline(ctx, cx, h * 0.805, w * 0.24);

      ctx.fillStyle = "#2E1707";
      ctx.font = '600 46px "Inter", sans-serif';
      ctx.fillText(slide.shortDate, cx, h * 0.865);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle 256x256 fibrous grayscale bump map for tactile parchment grain.
 */
export function createParchmentBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = seededRand(8123);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 4 + rand() * 14;
      const v = Math.floor(96 + rand() * 64);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() > 0.5 ? len : 2), y + (rand() > 0.5 ? 2 : len));
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a warm dark teak wood grain texture for the scroll's top wooden spindle.
 */
export function createWoodGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = seededRand(2991);
    ctx.fillStyle = "#4A2B13";
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 3) {
      const shade = Math.floor(50 + rand() * 34);
      ctx.fillStyle = `rgb(${shade + 24}, ${shade}, ${Math.max(10, shade - 18)})`;
      ctx.fillRect(0, y, size, 2 + rand() * 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an antique engraved brass zodiac/rashi chakra texture for the background disc.
 */
export function createZodiacChakraTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 250);
    grad.addColorStop(0, "#E7C27D");
    grad.addColorStop(0.65, "#C79647");
    grad.addColorStop(1, "#8A5920");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Concentric engraved rings
    ctx.strokeStyle = "rgba(66, 34, 8, 0.58)";
    for (const [r, lw] of [
      [242, 4],
      [212, 2.5],
      [158, 3],
      [112, 2],
      [56, 2.5],
    ]) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    const rashiLabels = [
      "मेष",
      "वृष",
      "मिथुन",
      "कर्क",
      "सिंह",
      "कन्या",
      "तुला",
      "वृश्चिक",
      "धनु",
      "मकर",
      "कुंभ",
      "मीन",
    ];

    // 12 Rashi sector dividers & engraved Sanskrit Rashi labels
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = "rgba(66, 34, 8, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 112, cy + Math.sin(angle) * 112);
      ctx.lineTo(cx + Math.cos(angle) * 242, cy + Math.sin(angle) * 242);
      ctx.stroke();

      const midAngle = angle + Math.PI / 12;
      const gx = cx + Math.cos(midAngle) * 185;
      const gy = cy + Math.sin(midAngle) * 185;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(midAngle + Math.PI / 2);
      ctx.fillStyle = "rgba(52, 24, 4, 0.78)";
      ctx.font = '700 20px "Noto Serif Devanagari", Georgia, serif';
      ctx.fillText(rashiLabels[i], 0, 0);
      ctx.restore();
    }

    // 27 Nakshatra subtle outer degree ticks
    ctx.strokeStyle = "rgba(66, 34, 8, 0.45)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 54; i++) {
      const a = (i / 54) * Math.PI * 2;
      const rIn = i % 2 === 0 ? 222 : 230;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * 242, cy + Math.sin(a) * 242);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
