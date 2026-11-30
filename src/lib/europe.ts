// Build-time geometry for the animated map on the home page.
//
// Projects Europe (and the Mediterranean) with a conic conformal projection into a fixed
// box, and returns:
// - land:   one SVG path per country, flagged when the country has a EURO member society;
// - hubs:   one point per member country (drawn as small glowing nodes);
// - people: random points inside member countries, the "young researchers" that the
//           animation connects to each other and to the workshop cities;
// - cities: the workshop cities, in chronological order.
// Everything is computed once at build time, so the browser only receives numbers and paths.
import { feature } from 'topojson-client';
import { presimplify, simplify, filter, filterWeight } from 'topojson-simplify';
import { geoConicConformal, geoPath, geoContains, geoArea, geoBounds } from 'd3-geo';
import type { Feature, Geometry } from 'geojson';
import world from 'world-atlas/countries-50m.json';
import { countries, workshops } from './data';

export const W = 1000;
export const H = 820;

// Area shown: from Iceland to Turkey, from Tunisia/Israel to the North Cape.
const EXTENT = { west: -25, east: 44, south: 30, north: 71 };

// Small deterministic random generator, so every build draws the same map.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Country = Feature<Geometry, { name: string }> & { id?: string };

export function europeMap() {
  // Natural Earth 1:50m, simplified to the detail visible at this size (about 14 px per degree)
  // and without islands smaller than a few pixels: about 40 kB of paths, 15 kB compressed.
  let topo = simplify(presimplify(structuredClone(world as any)), 0.015);
  topo = filter(topo, filterWeight(topo, 0.05));
  const all = (feature(topo, topo.objects.countries) as any).features as Country[];

  const frame = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [EXTENT.west, EXTENT.south], [EXTENT.east, EXTENT.south],
        [EXTENT.west, EXTENT.north], [EXTENT.east, EXTENT.north],
        [10, EXTENT.north], [10, EXTENT.south],
      ],
    },
  } as any;
  const projection = geoConicConformal()
    .rotate([-10, 0])
    .parallels([38, 62])
    .fitExtent([[8, 8], [W - 8, H - 8]], frame)
    .clipExtent([[0, 0], [W, H]]);
  const path = geoPath(projection).digits(0);
  const P = (lon: number, lat: number) => {
    const p = projection([lon, lat]);
    return p ? { x: Math.round(p[0] * 10) / 10, y: Math.round(p[1] * 10) / 10 } : null;
  };

  const memberIds = new Set(countries.map((c) => c.id));
  const visible = all.filter((f) => {
    const [[w, s], [e, n]] = geoBounds(f as any);
    return e > EXTENT.west - 5 && w < EXTENT.east + 5 && n > EXTENT.south - 5 && s < EXTENT.north + 5;
  });
  const land = visible
    .map((f) => ({ d: path(f as any) || '', member: memberIds.has(String(f.id)), id: String(f.id) }))
    .filter((c) => c.d.length > 0);

  const hubs = countries
    .map((c) => ({ name: c.name, ...P(c.lon, c.lat)! }))
    .filter((h) => h.x > 0 && h.x < W && h.y > 0 && h.y < H);

  // Young researchers: more points in larger countries (square root of the area), at least two each.
  const rand = rng(2019);
  const people: { x: number; y: number; c: number }[] = [];
  const members = visible.filter((f) => memberIds.has(String(f.id)));
  members.forEach((f, ci) => {
    const [[w, s], [e, n]] = geoBounds(f as any);
    const count = Math.max(2, Math.round(Math.sqrt(geoArea(f as any)) * 70));
    let placed = 0;
    for (let tries = 0; placed < count && tries < count * 60; tries++) {
      const lon = w + (e - w) * rand();
      const lat = s + (n - s) * rand();
      if (lon < EXTENT.west || lon > EXTENT.east || lat < EXTENT.south || lat > EXTENT.north) continue;
      if (!geoContains(f as any, [lon, lat])) continue;
      const p = P(lon, lat);
      if (!p) continue;
      people.push({ ...p, c: ci });
      placed++;
    }
  });

  const cities = workshops.map((w) => ({
    id: w.id,
    city: w.city.replace(/ \(.*\)/, ''),
    year: Number(w.start.slice(0, 4)),
    upcoming: Boolean(w.upcoming),
    ...P(w.lon, w.lat)!,
  }));

  return { width: W, height: H, land, hubs, people, cities };
}
