import * as React from "react";
import { CONTINENT_POLYGONS, isLandLatLon } from "./geo-data";
import { clamp, mixRgb, rgba, TAU, type RGB } from "./math";

export const DEG = Math.PI / 180;

export interface LatLon {
  lat: number;
  lon: number;
}

export type Vec3 = readonly [number, number, number];

export interface ScreenPoint {
  x: number;
  y: number;
  z: number;
}

export interface GlobeView {
  cx: number;
  cy: number;
  radius: number;
  rotation: Float64Array;
}

export interface GlobeMotion {
  lon: number;
  lat: number;
  zoom: number;
  target: { lon: number; lat: number; zoom: number } | null;
  velLon: number;
  velLat: number;
  dragging: boolean;
  autoRotate: number;
  idleTime: number;
  stiffness: number;
  damping: number;
  latLimit: number;
}

export interface SphereLattice {
  count: number;
  xyz: Float32Array;
  jitter: Float32Array;
}

export interface ArcLengthTable {
  count: number;
  distances: Float32Array;
  xs: Float32Array;
  ys: Float32Array;
  length: number;
}

export interface LabelAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
  priority: number;
  gap: number;
}

export interface LabelPlacement {
  side: "right" | "left" | "top" | "bottom";
  visible: boolean;
}

export interface GeoInk {
  dark: boolean;
  accent: RGB;
  info: RGB;
  success: RGB;
  warning: RGB;
  destructive: RGB;
  foreground: RGB;
  card: RGB;
  border: RGB;
  landStrong: RGB;
  coast: RGB;
  hot: RGB;
}

export const GEO_TOKENS = [
  "--lumesec",
  "--lumesec-info",
  "--lumesec-success",
  "--lumesec-warning",
  "--lumesec-glint",
  "--tone-text",
  "--tone-card",
  "--tone-border",
] as const;

export function geoInk(colors: Record<string, RGB>): GeoInk {
  const dark = Boolean(colors.__dark?.[0]);
  const accent = colors["--lumesec"] ?? (dark ? [250, 204, 21] : [217, 119, 6]);
  const card = colors["--tone-card"] ?? (dark ? [20, 16, 12] : [255, 255, 255]);
  const foreground =
    colors["--tone-text"] ?? (dark ? [250, 247, 242] : [28, 21, 16]);
  const border =
    colors["--tone-border"] ?? (dark ? [46, 36, 25] : [229, 221, 208]);
  return {
    dark,
    accent,
    info: colors["--lumesec-info"] ?? [167, 139, 250],
    success: colors["--lumesec-success"] ?? [16, 185, 129],
    warning: colors["--lumesec-warning"] ?? [245, 158, 11],
    destructive: [239, 68, 68],
    foreground,
    card,
    border,
    // Clean pearl-ivory (day) / deep obsidian (night) globe with warm taupe dots & gold arcs
    landStrong: dark ? [168, 154, 134] : [162, 154, 144],
    coast: dark ? [250, 204, 21] : [217, 119, 6],
    hot: colors["--lumesec-glint"] ?? (dark ? [254, 243, 199] : [250, 204, 21]),
  };
}

export function toneColor(
  ink: GeoInk,
  tone: "accent" | "info" | "success" | "warning" | "destructive",
): RGB {
  return ink[tone];
}

export function wrapLongitude(lon: number): number {
  let l = ((((lon + 180) % 360) + 360) % 360) - 180;
  if (l === -180) l = 180;
  return l;
}

export function angleDelta(fromDeg: number, toDeg: number): number {
  return wrapLongitude(toDeg - fromDeg);
}

export function isValidLatLon(p: LatLon): boolean {
  return (
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lon) &&
    p.lat >= -90 &&
    p.lat <= 90
  );
}

export function latLonToVector(lat: number, lon: number): Vec3 {
  const phi = lat * DEG;
  const lam = lon * DEG;
  const c = Math.cos(phi);
  return [c * Math.sin(lam), Math.sin(phi), c * Math.cos(lam)];
}

export function createScreenPoint(): ScreenPoint {
  return { x: 0, y: 0, z: 0 };
}

export function rotationFromView(
  lonDeg: number,
  latDeg: number,
  out: Float64Array = new Float64Array(9),
): Float64Array {
  const lam = lonDeg * DEG;
  const phi = latDeg * DEG;
  const cLam = Math.cos(lam);
  const sLam = Math.sin(lam);
  const cPhi = Math.cos(phi);
  const sPhi = Math.sin(phi);

  out[0] = cLam;
  out[1] = 0;
  out[2] = -sLam;

  out[3] = -sPhi * sLam;
  out[4] = cPhi;
  out[5] = -sPhi * cLam;

  out[6] = cPhi * sLam;
  out[7] = sPhi;
  out[8] = cPhi * cLam;
  return out;
}

export function projectLatLonGlobe(
  view: GlobeView,
  lat: number,
  lon: number,
  out: ScreenPoint,
): boolean {
  const [vx, vy, vz] = latLonToVector(lat, lon);
  const m = view.rotation;
  const x = m[0] * vx + m[1] * vy + m[2] * vz;
  const y = m[3] * vx + m[4] * vy + m[5] * vz;
  const z = m[6] * vx + m[7] * vy + m[8] * vz;
  out.x = view.cx + x * view.radius;
  out.y = view.cy - y * view.radius;
  out.z = z;
  return z > 0;
}

export function isOccluded(_vx: number, _vy: number, vz: number): boolean {
  return vz < 0;
}

export function centralAngle(a: LatLon, b: LatLon): number {
  const [ax, ay, az] = latLonToVector(a.lat, a.lon);
  const [bx, by, bz] = latLonToVector(b.lat, b.lon);
  return Math.acos(clamp(ax * bx + ay * by + az * bz, -1, 1));
}

export function arcLift(angle: number, maxLift = 0.7): number {
  return Math.sin(clamp(angle / Math.PI, 0, 1) * (Math.PI / 2)) * maxLift;
}

export function globeArc(
  from: LatLon,
  to: LatLon,
  options: { segments: number; lift: number },
): Float32Array {
  const a = latLonToVector(from.lat, from.lon);
  const b = latLonToVector(to.lat, to.lon);
  const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1);
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);
  const count = options.segments + 1;
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = i / options.segments;
    let x: number;
    let y: number;
    let z: number;
    if (sinOmega < 1e-4) {
      x = a[0] + (b[0] - a[0]) * t;
      y = a[1] + (b[1] - a[1]) * t;
      z = a[2] + (b[2] - a[2]) * t;
    } else {
      const s0 = Math.sin((1 - t) * omega) / sinOmega;
      const s1 = Math.sin(t * omega) / sinOmega;
      x = s0 * a[0] + s1 * b[0];
      y = s0 * a[1] + s1 * b[1];
      z = s0 * a[2] + s1 * b[2];
    }
    const len = Math.hypot(x, y, z) || 1;
    const altitude = 1 + Math.sin(t * Math.PI) * options.lift;
    out[i * 3] = (x / len) * altitude;
    out[i * 3 + 1] = (y / len) * altitude;
    out[i * 3 + 2] = (z / len) * altitude;
  }
  return out;
}

export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  return (t: number): number => {
    const u = clamp(t, 0, 1);
    const inv = 1 - u;
    const y = 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
    void x1;
    void x2;
    return clamp(y, 0, 1);
  };
}

export function buildArcLength(
  xs: Float32Array,
  ys: Float32Array,
  count: number,
  out?: ArcLengthTable,
): ArcLengthTable {
  const distances = out?.distances ?? new Float32Array(count);
  distances[0] = 0;
  let total = 0;
  for (let i = 1; i < count; i++) {
    total += Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
    distances[i] = total;
  }
  if (out) {
    out.length = total;
    return out;
  }
  return { count, distances, xs, ys, length: total };
}

export function pointAtDistance(
  table: ArcLengthTable,
  s: number,
  out: { x: number; y: number; angle: number },
): void {
  const { count, distances, xs, ys } = table;
  if (count < 2 || table.length <= 0) {
    out.x = xs[0] ?? 0;
    out.y = ys[0] ?? 0;
    out.angle = 0;
    return;
  }
  const target = clamp(s, 0, table.length);
  let i = 0;
  while (i < count - 2 && distances[i + 1] < target) i++;
  const segLen = distances[i + 1] - distances[i] || 1;
  const t = clamp((target - distances[i]) / segLen, 0, 1);
  out.x = xs[i] + (xs[i + 1] - xs[i]) * t;
  out.y = ys[i] + (ys[i + 1] - ys[i]) * t;
  out.angle = Math.atan2(ys[i + 1] - ys[i], xs[i + 1] - xs[i]);
}

export function forEachDot(
  table: ArcLengthTable,
  spacing: number,
  startDist: number,
  endDist: number,
  visit: (x: number, y: number, s: number) => void,
): void {
  const pt = { x: 0, y: 0, angle: 0 };
  const s0 = Math.max(0, startDist);
  const s1 = Math.min(table.length, endDist);
  for (let s = s0; s <= s1; s += spacing) {
    pointAtDistance(table, s, pt);
    visit(pt.x, pt.y, s);
  }
}

export function spacingForRadius(radius: number, pitchPx: number): number {
  const approxCircumference = Math.max(80, TAU * radius);
  const dotsAround = approxCircumference / Math.max(2, pitchPx);
  return clamp(360 / dotsAround, 1.8, 6.5);
}

export function sphereLattice(options: {
  spacingDeg: number;
  method: "rows";
  landOnly: boolean;
}): SphereLattice {
  const stepLat = options.spacingDeg;
  const pts: number[] = [];
  const jitters: number[] = [];
  let idx = 0;

  for (let lat = -84; lat <= 84; lat += stepLat) {
    const cosLat = Math.max(0.12, Math.cos(lat * DEG));
    const stepLon = stepLat / cosLat;
    for (let lon = -180; lon < 180; lon += stepLon) {
      if (options.landOnly && !isLandLatLon(lat, lon)) continue;
      const [x, y, z] = latLonToVector(lat, lon);
      pts.push(x, y, z);
      jitters.push(((idx * 73) % 19) / 19 - 0.5);
      idx++;
    }
  }

  return {
    count: pts.length / 3,
    xyz: new Float32Array(pts),
    jitter: new Float32Array(jitters),
  };
}

export function traceGlobeCoastlines(
  context: CanvasRenderingContext2D,
  view: GlobeView,
): void {
  const pt = createScreenPoint();
  for (const poly of CONTINENT_POLYGONS) {
    let drawing = false;
    for (let i = 0; i <= poly.length; i++) {
      const [lon, lat] = poly[i % poly.length];
      const visible = projectLatLonGlobe(view, lat, lon, pt);
      if (visible && pt.z > 0.02) {
        if (!drawing) {
          context.moveTo(pt.x, pt.y);
          drawing = true;
        } else {
          context.lineTo(pt.x, pt.y);
        }
      } else {
        drawing = false;
      }
    }
  }
}

export function graticuleSvgPath(options: {
  size: number;
  centerLon: number;
  centerLat: number;
  step: number;
}): string {
  const r = options.size / 2;
  const view: GlobeView = {
    cx: r,
    cy: r,
    radius: r,
    rotation: rotationFromView(options.centerLon, options.centerLat),
  };
  const pt = createScreenPoint();
  const parts: string[] = [];

  for (let lon = -180; lon < 180; lon += options.step) {
    let pen = false;
    for (let lat = -80; lat <= 80; lat += 10) {
      if (projectLatLonGlobe(view, lat, lon, pt) && pt.z > 0) {
        parts.push(`${pen ? "L" : "M"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
        pen = true;
      } else {
        pen = false;
      }
    }
  }

  for (let lat = -60; lat <= 60; lat += options.step) {
    let pen = false;
    for (let lon = -180; lon <= 180; lon += 10) {
      if (projectLatLonGlobe(view, lat, lon, pt) && pt.z > 0) {
        parts.push(`${pen ? "L" : "M"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
        pen = true;
      } else {
        pen = false;
      }
    }
  }

  return parts.join(" ");
}

export function ringFront(
  distance: number,
  radius: number,
  width: number,
  jitter: number,
  _harmonics: number,
): number {
  const d = Math.abs(distance - (radius + jitter * 4));
  if (d > width) return 0;
  return 1 - d / width;
}

export interface DotBatch {
  add(x: number, y: number, r: number, toneT: number, alpha: number): void;
  flush(context: CanvasRenderingContext2D): void;
}

export function createDotBatch(
  capacity: number,
  stops: readonly RGB[],
  options: { tones: number; levels?: number },
): DotBatch {
  const xs = new Float32Array(capacity);
  const ys = new Float32Array(capacity);
  const rs = new Float32Array(capacity);
  const ts = new Float32Array(capacity);
  const as = new Float32Array(capacity);
  let count = 0;

  return {
    add(x, y, r, toneT, alpha) {
      if (count >= capacity || alpha <= 0.01) return;
      xs[count] = x;
      ys[count] = y;
      rs[count] = r;
      ts[count] = clamp(toneT, 0, 1);
      as[count] = clamp(alpha, 0, 1);
      count++;
    },
    flush(context) {
      if (count === 0) return;
      const levels = options.levels ?? 16;
      const tones = Math.max(1, options.tones);
      const buckets = new Map<string, number[]>();

      for (let i = 0; i < count; i++) {
        const ti = tones === 1 ? 0 : Math.round(ts[i] * (tones - 1));
        const ai = Math.round(as[i] * (levels - 1));
        const key = `${ti}:${ai}`;
        let list = buckets.get(key);
        if (!list) {
          list = [];
          buckets.set(key, list);
        }
        list.push(i);
      }

      for (const [key, indices] of buckets) {
        const [tiStr, aiStr] = key.split(":");
        const t = tones === 1 ? 0 : Number(tiStr) / (tones - 1);
        const alpha = Number(aiStr) / (levels - 1);
        let color: RGB = stops[0];
        if (stops.length === 2) {
          color = mixRgb(stops[0], stops[1], t);
        } else if (stops.length >= 3) {
          color =
            t < 0.5
              ? mixRgb(stops[0], stops[1], t * 2)
              : mixRgb(stops[1], stops[2], (t - 0.5) * 2);
        }
        context.fillStyle = rgba(color, alpha);
        context.beginPath();
        for (const i of indices) {
          const r = rs[i];
          context.moveTo(xs[i] + r, ys[i]);
          context.arc(xs[i], ys[i], r, 0, TAU);
        }
        context.fill();
      }
      count = 0;
    },
  };
}

export function createGlobeMotion(options: {
  lon: number;
  lat: number;
  stiffness: number;
  damping: number;
  latLimit: number;
}): GlobeMotion {
  return {
    lon: options.lon,
    lat: options.lat,
    zoom: 1,
    target: null,
    velLon: 0,
    velLat: 0,
    dragging: false,
    autoRotate: 0,
    idleTime: 0,
    stiffness: options.stiffness,
    damping: options.damping,
    latLimit: options.latLimit,
  };
}

export function flyTo(
  motion: GlobeMotion,
  target: LatLon,
  zoom?: number,
): void {
  motion.target = {
    lon: wrapLongitude(target.lon),
    lat: clamp(target.lat, -motion.latLimit, motion.latLimit),
    zoom: zoom !== undefined ? clamp(zoom, 0.75, 2.2) : motion.zoom,
  };
  motion.idleTime = 0;
}

export function nudgeGlobe(
  motion: GlobeMotion,
  dLon: number,
  dLat: number,
  dZoom = 0,
): void {
  const baseLon = motion.target?.lon ?? motion.lon;
  const baseLat = motion.target?.lat ?? motion.lat;
  const baseZoom = motion.target?.zoom ?? motion.zoom;
  motion.target = {
    lon: wrapLongitude(baseLon + dLon),
    lat: clamp(baseLat + dLat, -motion.latLimit, motion.latLimit),
    zoom: clamp(baseZoom + dZoom, 0.75, 2.2),
  };
  motion.idleTime = 0;
}

export function stepGlobeMotion(
  motion: GlobeMotion,
  delta: number,
  reduced: boolean,
): boolean {
  const dt = Math.min(delta, 0.05);
  let moving = false;

  if (motion.dragging) {
    motion.idleTime = 0;
    return true;
  }

  if (motion.target) {
    if (reduced) {
      motion.lon = motion.target.lon;
      motion.lat = motion.target.lat;
      motion.zoom = motion.target.zoom;
      motion.target = null;
      return false;
    }
    const dLon = angleDelta(motion.lon, motion.target.lon);
    const dLat = motion.target.lat - motion.lat;
    const dZoom = motion.target.zoom - motion.zoom;
    const factor = 1 - Math.exp(-8 * dt);
    motion.lon = wrapLongitude(motion.lon + dLon * factor);
    motion.lat = clamp(
      motion.lat + dLat * factor,
      -motion.latLimit,
      motion.latLimit,
    );
    motion.zoom += dZoom * factor;

    if (
      Math.abs(dLon) < 0.05 &&
      Math.abs(dLat) < 0.05 &&
      Math.abs(dZoom) < 0.002
    ) {
      motion.lon = motion.target.lon;
      motion.lat = motion.target.lat;
      motion.zoom = motion.target.zoom;
      motion.target = null;
    } else {
      moving = true;
    }
  } else if (Math.abs(motion.velLon) > 0.2 || Math.abs(motion.velLat) > 0.2) {
    motion.lon = wrapLongitude(motion.lon + motion.velLon * dt);
    motion.lat = clamp(
      motion.lat + motion.velLat * dt,
      -motion.latLimit,
      motion.latLimit,
    );
    const decay = Math.exp(-4.5 * dt);
    motion.velLon *= decay;
    motion.velLat *= decay;
    moving = true;
  } else if (motion.autoRotate !== 0 && !reduced) {
    motion.idleTime += dt;
    if (motion.idleTime >= 2.5) {
      motion.lon = wrapLongitude(motion.lon + motion.autoRotate * dt);
      moving = true;
    } else {
      moving = true;
    }
  }

  return moving;
}

export function useGlobeDrag(
  surfaceRef: React.RefObject<HTMLElement | null>,
  motionRef: React.RefObject<GlobeMotion>,
  options: {
    radius: () => number;
    axis?: "x" | "xy";
    onChange: () => void;
    onTap?: () => void;
  },
): void {
  const optionsRef = React.useRef(options);
  optionsRef.current = options;

  React.useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    let activeId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      activeId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist = 0;
      el.setPointerCapture(e.pointerId);
      const m = motionRef.current;
      m.dragging = true;
      m.target = null;
      m.velLon = 0;
      m.velLat = 0;
      optionsRef.current.onChange();
    };

    const onMove = (e: PointerEvent) => {
      if (activeId !== e.pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      const r = Math.max(80, optionsRef.current.radius());
      const degPerPx = 90 / r;
      const m = motionRef.current;
      m.lon = wrapLongitude(m.lon - dx * degPerPx);
      if (optionsRef.current.axis !== "x") {
        m.lat = clamp(m.lat + dy * degPerPx, -m.latLimit, m.latLimit);
      }
      m.velLon = -dx * degPerPx * 24;
      optionsRef.current.onChange();
    };

    const onUp = (e: PointerEvent) => {
      if (activeId !== e.pointerId) return;
      activeId = null;
      const m = motionRef.current;
      m.dragging = false;
      m.idleTime = 0;
      optionsRef.current.onChange();
      if (movedDist < 5) optionsRef.current.onTap?.();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [surfaceRef, motionRef]);
}

export function placeLabels(
  anchors: readonly LabelAnchor[],
  stageWidth: number,
  stageHeight: number,
): LabelPlacement[] {
  const sides: LabelPlacement["side"][] = ["right", "left", "top", "bottom"];
  return anchors.map((a) => {
    for (const side of sides) {
      const x =
        side === "right"
          ? a.x + a.gap
          : side === "left"
            ? a.x - a.gap - a.width
            : a.x - a.width / 2;
      const y =
        side === "top"
          ? a.y - a.gap - a.height
          : side === "bottom"
            ? a.y + a.gap
            : a.y - a.height / 2;
      if (
        x >= 0 &&
        y >= 0 &&
        x + a.width <= stageWidth &&
        y + a.height <= stageHeight
      ) {
        return { side, visible: true };
      }
    }
    return { side: "right", visible: false };
  });
}

export const ARROW_DIRECTIONS: Record<string, { dx: number; dy: number }> = {
  ArrowLeft: { dx: -1, dy: 0 },
  ArrowRight: { dx: 1, dy: 0 },
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
};

export function spatialNavigate(
  points: readonly { x: number; y: number }[],
  currentIndex: number,
  dir: { dx: number; dy: number },
): number {
  const cur = points[currentIndex];
  if (!cur) return currentIndex;
  let best = currentIndex;
  let bestScore = Infinity;
  for (let i = 0; i < points.length; i++) {
    if (i === currentIndex) continue;
    const vx = points[i].x - cur.x;
    const vy = points[i].y - cur.y;
    const dot = vx * dir.dx + vy * dir.dy;
    if (dot <= 0) continue;
    const dist = Math.hypot(vx, vy);
    const ortho = Math.abs(vx * dir.dy - vy * dir.dx);
    const score = dist + ortho * 2;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
}
