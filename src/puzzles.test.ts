import { expect, test } from 'vitest';
import { apart, HERE, judge } from './puzzles';
import { g0, RING, rpm } from './physics';
test('only one place in the map fits all three pulsars', () => {
  const good: [number, number][] = []; for (let x = -1; x <= 1; x += 0.01) for (let y = -1; y <= 1; y += 0.01) if (Math.max(...apart(x, y)) < 0.028) good.push([x, y]); expect(good.length).toBeGreaterThan(20); for (const [x, y] of good) expect(Math.hypot(x - HERE[0], y - HERE[1])).toBeLessThan(0.12);
});
test('the last kick can be aimed well however many years are left, and bad aims are refused', () => {
  for (const y of [12, 16, 20]) { let ok = 0; for (let a = -180; a <= 180; a += 2) if (judge(y, 0.36, a) === 'ok') ok++; expect(ok).toBeGreaterThan(15); expect(judge(y, 1, 90)).toBe('eq'); expect(judge(y, 0.36, 0)).toBe('near'); expect(judge(y, 0.36, 180)).toBe('dom'); expect(judge(y, 0.36, -90)).toBe('life'); }
});
test('the ring slider can reach one g', () => { const v = Math.round(rpm(RING) / 0.05) * 0.05; expect(Math.abs((v * Math.PI / 30) ** 2 * RING / g0 - 1)).toBeLessThan(0.035); });
