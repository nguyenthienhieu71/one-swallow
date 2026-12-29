import { expect, test } from 'vitest';
import { CRISES, Fight, wise, type Hero } from './battle';
declare const process: { env: Record<string, string | undefined>; stderr: { write(s: string): void } };
const seeded = (n: number) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
// what a player is likely to have when each accident comes
const WHEN: Record<string, [number, string[]]> = { fire: [7, ['spin', 'gas', 'fire']], tumble: [8, ['spin', 'gas', 'fire']], breach: [10, ['spin', 'gas', 'fire', 'doppler', 'orbit', 'shield', 'far']], cold: [11, ['spin', 'gas', 'fire', 'doppler', 'orbit', 'shield', 'far', 'heat']], glare: [14, ['spin', 'gas', 'fire', 'doppler', 'orbit', 'shield', 'far', 'heat', 'rest', 'tide']], merge: [18, ['spin', 'gas', 'fire', 'doppler', 'orbit', 'shield', 'far', 'heat', 'rest', 'tide', 'time', 'wave']] };
function run(id: string, clever: boolean) {
  let won = 0, turns = 0, life = 0; const N = 300;
  for (let i = 0; i < N; i++) { const rnd = seeded(i * 977 + 5), [sum, laws] = WHEN[id], traits = { mind: 1, hands: 1, body: 1, heart: 1 }; for (let k = 4; k < sum; k++) traits[(['mind', 'hands', 'body', 'heart'] as const)[Math.floor(rnd() * 4)]]++;
    const h: Hero = { traits, laws: ['brace', 'tool', ...laws], friend: id !== 'fire' && id !== 'tumble' }, f = new Fight(CRISES[id], h, rnd);
    while (f.state === 'on' && f.turn < 40) { for (;;) { const can = h.laws.filter((l) => f.can(l)), k = clever ? wise(f) : can[Math.floor(rnd() * can.length)]; if (!k || f.state !== 'on') break; f.use(k); } if (f.state === 'on' && h.friend && !f.helped && f.life < f.full / 2) f.help(); if (f.state === 'on') f.end(); }
    won += +(f.state === 'won'); turns += f.turn; life += f.life / f.full; }
  return { won: won / N, turns: turns / N, life: life / N };
}
test('reading the signs pays, and guessing does not', () => {
  for (const id of Object.keys(CRISES)) { const a = run(id, true), b = run(id, false); if (process.env.REPORT) process.stderr.write(`${id} clever ${JSON.stringify(a)} guessing ${JSON.stringify(b)}\n`);
    expect(a.won, id).toBeGreaterThan(0.85); expect(a.turns, id).toBeGreaterThan(2.9); expect(b.won, id).toBeLessThan(a.won - 0.2); }
});
