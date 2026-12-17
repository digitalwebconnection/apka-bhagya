import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import landAtlas from "world-atlas/land-110m.json";

export interface DemoCity {
  readonly name: string;
  readonly weight: number;
}

export interface DemoRegion {
  readonly id: string;
  readonly label: string;
  readonly city: string;
  readonly lat: number;
  readonly lon: number;
}

export const DEMO_CITIES: readonly DemoCity[] = [
  { name: "Mumbai", weight: 0.95 },
  { name: "Bengaluru", weight: 0.9 },
  { name: "New Delhi", weight: 0.88 },
  { name: "London", weight: 0.92 },
  { name: "New York", weight: 0.94 },
  { name: "Singapore", weight: 0.86 },
  { name: "Tokyo", weight: 0.85 },
  { name: "Dubai", weight: 0.84 },
  { name: "Sydney", weight: 0.72 },
  { name: "Toronto", weight: 0.75 },
  { name: "San Francisco", weight: 0.82 },
  { name: "Berlin", weight: 0.76 },
];

export const DEMO_REGIONS: readonly DemoRegion[] = [
  { id: "in-west", label: "Mumbai", city: "Mumbai", lat: 19.08, lon: 72.88 },
  { id: "in-south", label: "Bengaluru", city: "Bengaluru", lat: 12.97, lon: 77.59 },
  { id: "in-north", label: "New Delhi", city: "New Delhi", lat: 28.61, lon: 77.21 },
  { id: "eu-west", label: "London", city: "London", lat: 51.51, lon: -0.13 },
  { id: "us-east", label: "New York", city: "New York", lat: 40.71, lon: -74.01 },
  { id: "ap-south", label: "Singapore", city: "Singapore", lat: 1.35, lon: 103.82 },
  { id: "ap-east", label: "Tokyo", city: "Tokyo", lat: 35.68, lon: 139.69 },
  { id: "me-gulf", label: "Dubai", city: "Dubai", lat: 25.2, lon: 55.27 },
  { id: "au-east", label: "Sydney", city: "Sydney", lat: -33.87, lon: 151.21 },
  { id: "ca-east", label: "Toronto", city: "Toronto", lat: 43.65, lon: -79.38 },
  { id: "us-west", label: "San Francisco", city: "San Francisco", lat: 37.77, lon: -122.42 },
  { id: "eu-central", label: "Berlin", city: "Berlin", lat: 52.52, lon: 13.4 },
];

export function createRandom(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted<T>(
  random: () => number,
  items: readonly T[],
  weight: (item: T) => number,
): T {
  let total = 0;
  for (const item of items) total += Math.max(0.01, weight(item));
  let r = random() * total;
  for (const item of items) {
    r -= Math.max(0.01, weight(item));
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

type Ring = readonly [number, number][];

interface PolygonWithBounds {
  outer: Ring;
  holes: readonly Ring[];
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

function ringBounds(ring: Ring) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lon, lat] of ring) {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { minLon, maxLon, minLat, maxLat };
}

function pointInRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const topology = landAtlas as unknown as Topology;
const landGeo = feature(
  topology,
  topology.objects.land as Parameters<typeof feature>[1],
);

const LAND_POLYGONS: PolygonWithBounds[] = [];
export const CONTINENT_POLYGONS: Ring[] = [];

const addPolygonRings = (rings: number[][][]) => {
  if (!rings.length) return;
  const outer = rings[0] as unknown as Ring;
  const holes = rings.slice(1) as unknown as Ring[];
  const b = ringBounds(outer);
  LAND_POLYGONS.push({ outer, holes, ...b });
  CONTINENT_POLYGONS.push(outer);
};

if (landGeo.type === "FeatureCollection") {
  for (const feat of landGeo.features) {
    const geom = feat.geometry;
    if (!geom) continue;
    if (geom.type === "Polygon") {
      addPolygonRings(geom.coordinates);
    } else if (geom.type === "MultiPolygon") {
      for (const poly of geom.coordinates) addPolygonRings(poly);
    }
  }
} else if (landGeo.type === "Feature" && landGeo.geometry) {
  const geom = landGeo.geometry;
  if (geom.type === "Polygon") {
    addPolygonRings(geom.coordinates);
  } else if (geom.type === "MultiPolygon") {
    for (const poly of geom.coordinates) addPolygonRings(poly);
  }
}

export function isLandLatLon(lat: number, lon: number): boolean {
  for (const poly of LAND_POLYGONS) {
    if (
      lon < poly.minLon ||
      lon > poly.maxLon ||
      lat < poly.minLat ||
      lat > poly.maxLat
    ) {
      continue;
    }
    if (!pointInRing(lon, lat, poly.outer)) continue;
    let inHole = false;
    for (const hole of poly.holes) {
      if (pointInRing(lon, lat, hole)) {
        inHole = true;
        break;
      }
    }
    if (!inHole) return true;
  }
  return false;
}
