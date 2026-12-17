import type { ChartHouseData, ChartPlanetItem, ChartStyle } from "../types/kundli";

export type ExtendedChartStyle = ChartStyle | "east";

export type PlanetDignity = "Exalted" | "Debilitated" | "Own" | "Neutral";

export const NORTH_CENTERS: Record<number, { x: number; y: number; signY: number }> = {
  1: { x: 180, y: 95, signY: 54 },
  2: { x: 95, y: 48, signY: 28 },
  3: { x: 46, y: 95, signY: 66 },
  4: { x: 95, y: 180, signY: 140 },
  5: { x: 46, y: 265, signY: 236 },
  6: { x: 95, y: 312, signY: 290 },
  7: { x: 180, y: 265, signY: 226 },
  8: { x: 265, y: 312, signY: 290 },
  9: { x: 314, y: 265, signY: 236 },
  10: { x: 265, y: 180, signY: 140 },
  11: { x: 314, y: 95, signY: 66 },
  12: { x: 265, y: 48, signY: 28 },
};

export const NORTH_POLYGONS: Record<number, string> = {
  1: "180,10 265,95 180,180 95,95",
  2: "10,10 180,10 95,95",
  3: "10,10 95,95 10,180",
  4: "95,95 180,180 95,265 10,180",
  5: "10,180 95,265 10,350",
  6: "10,350 95,265 180,350",
  7: "180,180 265,265 180,350 95,265",
  8: "180,350 265,265 350,350",
  9: "265,265 350,180 350,350",
  10: "265,95 350,180 265,265 180,180",
  11: "265,95 350,10 350,180",
  12: "180,10 350,10 265,95",
};

// South Indian fixed sign positions: [row, col] in 4x4 grid
export const SOUTH_SIGN_CELLS: Record<number, [number, number]> = {
  12: [0, 0],
  1: [0, 1],
  2: [0, 2],
  3: [0, 3],
  4: [1, 3],
  5: [2, 3],
  6: [3, 3],
  7: [3, 2],
  8: [3, 1],
  9: [3, 0],
  10: [2, 0],
  11: [1, 0],
};

// East Indian (Bengali/Maithili) fixed sign polygons in a 3x3 grid (10..350)
// Grid lines at x = 123, 237 and y = 123, 237; corner squares split diagonally
export const EAST_SIGN_SHAPES: Record<
  number,
  { points: string; cx: number; cy: number; signX: number; signY: number }
> = {
  1: { points: "123,10 237,10 237,123 123,123", cx: 180, cy: 68, signX: 180, signY: 30 },
  2: { points: "10,10 123,10 123,123", cx: 82, cy: 48, signX: 106, signY: 28 },
  3: { points: "10,10 123,123 10,123", cx: 48, cy: 86, signX: 24, signY: 108 },
  4: { points: "10,123 123,123 123,237 10,237", cx: 66, cy: 180, signX: 24, signY: 142 },
  5: { points: "10,237 123,237 10,350", cx: 48, cy: 274, signX: 24, signY: 256 },
  6: { points: "123,237 123,350 10,350", cx: 82, cy: 312, signX: 106, signY: 338 },
  7: { points: "123,237 237,237 237,350 123,350", cx: 180, cy: 294, signX: 180, signY: 258 },
  8: { points: "237,237 350,350 237,350", cx: 276, cy: 312, signX: 252, signY: 338 },
  9: { points: "237,237 350,237 350,350", cx: 310, cy: 274, signX: 334, signY: 256 },
  10: { points: "237,123 350,123 350,237 237,237", cx: 294, cy: 180, signX: 334, signY: 142 },
  11: { points: "350,10 350,123 237,123", cx: 310, cy: 86, signX: 334, signY: 108 },
  12: { points: "237,10 350,10 237,123", cx: 276, cy: 48, signX: 252, signY: 28 },
};

export const HOUSE_MEANINGS: Record<number, { title: string; summary: string }> = {
  1: { title: "Lagna (Tanu)", summary: "Self, vitality, appearance, and life direction." },
  2: { title: "Dhana", summary: "Wealth, family, speech, and accumulated resources." },
  3: { title: "Sahaja", summary: "Courage, siblings, communication, and short journeys." },
  4: { title: "Sukha", summary: "Home, mother, emotional peace, and vehicles." },
  5: { title: "Putra", summary: "Intelligence, creativity, romance, and children." },
  6: { title: "Ari", summary: "Health routines, service, debts, and obstacles." },
  7: { title: "Yuvati", summary: "Marriage, partnerships, contracts, and public life." },
  8: { title: "Randhra", summary: "Transformation, longevity, research, and hidden matters." },
  9: { title: "Dharma", summary: "Fortune, higher learning, philosophy, and father." },
  10: { title: "Karma", summary: "Career, status, authority, and public reputation." },
  11: { title: "Labha", summary: "Gains, income, elder siblings, and aspirations." },
  12: { title: "Vyaya", summary: "Expenditure, foreign lands, sleep, and liberation." },
};

const EXALTATION_SIGNS: Partial<Record<ChartPlanetItem["id"], number>> = {
  Su: 1,
  Mo: 2,
  Ma: 10,
  Me: 6,
  Ju: 4,
  Ve: 12,
  Sa: 7,
  Ra: 2,
  Ke: 8,
};

const DEBILITATION_SIGNS: Partial<Record<ChartPlanetItem["id"], number>> = {
  Su: 7,
  Mo: 8,
  Ma: 4,
  Me: 12,
  Ju: 10,
  Ve: 6,
  Sa: 1,
  Ra: 8,
  Ke: 2,
};

const OWN_SIGNS: Partial<Record<ChartPlanetItem["id"], number[]>> = {
  Su: [5],
  Mo: [4],
  Ma: [1, 8],
  Me: [3, 6],
  Ju: [9, 12],
  Ve: [2, 7],
  Sa: [10, 11],
  Ra: [11],
  Ke: [8],
};

export function getPlanetDignity(
  planetId: ChartPlanetItem["id"],
  signNumber: number,
): PlanetDignity {
  if (EXALTATION_SIGNS[planetId] === signNumber) return "Exalted";
  if (DEBILITATION_SIGNS[planetId] === signNumber) return "Debilitated";
  if (OWN_SIGNS[planetId]?.includes(signNumber)) return "Own";
  return "Neutral";
}

export function formatHouseAriaLabel(h: ChartHouseData): string {
  const planets =
    h.planets.length > 0 ? h.planets.map((p) => p.name).join(", ") : "no planets";
  return `House ${h.house}, ${h.signName}, ${planets}`;
}

export function downloadSvgAsPng(svgEl: SVGSVGElement | null, filename: string): void {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", "720");
  clone.setAttribute("height", "720");

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(clone);
  const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = getComputedStyle(document.body).backgroundColor || "#0B0907";
      ctx.fillRect(0, 0, 720, 720);
      ctx.drawImage(img, 0, 0, 720, 720);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pngUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `${filename}.png`;
        a.click();
        URL.revokeObjectURL(pngUrl);
      }, "image/png");
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
