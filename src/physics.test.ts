import { expect, test } from 'vitest';
import * as P from './physics';
const near = (a: number, b: number, rel = 0.02) => expect(Math.abs(a / b - 1)).toBeLessThan(rel);
test('the numbers told in the story are right', () => {
  near(P.horizon(P.WANDERER), 28.2); near(P.rpm(P.RING), 6.1); near(P.distanceLeft(P.ARRIVE - P.WAKE), 612, 0.005);
  near(P.lightTime(612 * P.AU) / 86400, 3.53); near(P.lightTime(P.AU), 499); near(P.rocket(1000, Math.E, 1), 1000);
});
test('textbook values', () => { near(P.escape(5.972e24, 6.371e6), 11186); near(P.circular(P.SUN, P.AU), 29785); near(P.lorentz(0.6 * P.C), 1.25); near(P.horizon(P.SUN), 2953); });
test('recoil: none for equal holes, about 175 km/s at best, near a third', () => {
  expect(P.recoil(1)).toBeLessThan(1e-6); let best = 0, at = 0; for (let q = 0.01; q < 1; q += 0.005) if (P.recoil(q) > best) { best = P.recoil(q); at = q; }
  near(best, 175, 0.03); expect(at).toBeGreaterThan(0.3); expect(at).toBeLessThan(0.42);
});
test('a ball dropped in the ring lands sideways, against the spin, and the drift grows with height', () => {
  const w = P.rpm(P.RING) * Math.PI / 30, a = P.drop(P.RING, w, 1.5), b = P.drop(P.RING, w, 3); expect(a[0]).toEqual([0, 1.5]); near(a.at(-1)![1] + 1, 1, 1e-6);
  expect(Math.abs(a.at(-1)![0])).toBeGreaterThan(0.1); expect(Math.sign(a.at(-1)![0])).toBe(-1); expect(Math.abs(b.at(-1)![0])).toBeGreaterThan(Math.abs(a.at(-1)![0]));
});
test('the chirp rises, and heavier pairs sing lower', () => { expect(P.chirp(P.SUN * 30, 0.1)).toBeGreaterThan(P.chirp(P.SUN * 30, 1)); expect(P.chirp(P.SUN * 30, 1)).toBeLessThan(P.chirp(P.SUN, 1)); near(P.chirp(P.SUN * 30, 0.2), 134 * (1.21 / 30) ** 0.625 * 5 ** 0.375, 0.02); /* the usual LIGO rule of thumb */ });
