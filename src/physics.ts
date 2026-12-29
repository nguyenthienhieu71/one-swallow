// Real formulas, SI units unless a name says otherwise. The puzzles and the story take their numbers from here.
export const G = 6.6743e-11, C = 2.99792458e8, SUN = 1.98892e30, JUPITER = 1.89813e27, AU = 1.495978707e11, YEAR = 3.15576e7, SIGMA = 5.670374e-8, g0 = 9.80665;
export const horizon = (kg: number) => 2 * G * kg / C ** 2;
export const escape = (kg: number, r: number) => Math.sqrt(2 * G * kg / r);
export const circular = (kg: number, r: number) => Math.sqrt(G * kg / r);
/** turns a minute that make a floor at radius r feel like `a` */
export const rpm = (r: number, a = g0) => Math.sqrt(a / r) * 60 / (2 * Math.PI);
export const rocket = (exhaust: number, full: number, empty: number) => exhaust * Math.log(full / empty);
export const lorentz = (v: number) => 1 / Math.sqrt(1 - (v / C) ** 2);
/** difference in pull between head and feet */
export const tide = (kg: number, r: number, height: number) => 2 * G * kg * height / r ** 3;
export const lightTime = (m: number) => m / C;
/** Speed of the recoil when two black holes that do not spin merge, in km/s, after Fitchett. Equal masses give none. */
export function recoil(q: number) { const n = q / (1 + q) ** 2; return 1.2e4 * n * n * Math.sqrt(Math.max(0, 1 - 4 * n)) * (1 - 0.93 * n); }
export const chirpMass = (a: number, b: number) => (a * b) ** 0.6 / (a + b) ** 0.2;
/** Gravitational wave frequency, `t` seconds before the merger. Heavier pairs sing lower. */
export const chirp = (kg: number, t: number) => (5 / (256 * Math.max(1e-6, t))) ** (3 / 8) * (G * kg / C ** 3) ** (-5 / 8) / Math.PI;

/* The story's numbers */
export const RING = 24, WANDERER = 10 * JUPITER, V_WANDERER = 1e5, DEPART = 2093, WAKE = 2102, ARRIVE = 2131, SISTER = 7;
export const distanceLeft = (years: number) => V_WANDERER * years * YEAR / AU;
/** Where the Wanderer passes after the kick: closest distance to the Sun, in AU. `angle` is measured from its heading, in degrees. */
export function passes(years: number, kick: number, angle: number) {
  const a = angle * Math.PI / 180, vx = V_WANDERER / 1000 + kick * Math.cos(a), vy = kick * Math.sin(a), d = distanceLeft(years), v = Math.hypot(vx, vy);
  return vx <= 0 ? d : d * Math.abs(vy) / v;
}
/** A ball let go inside a spinning ring, seen by somebody standing in it: [sideways, height] in metres until it lands. */
export function drop(radius: number, omega: number, height: number, steps = 60): [number, number][] {
  const r = radius - height, v = omega * r, end = Math.sqrt(radius * radius - r * r) / v, out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) { const t = end * i / steps, x = v * t, a = Math.atan2(x, r) - omega * t; out.push([a * radius, radius - Math.hypot(x, r)]); }
  return out;
}
