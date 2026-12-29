declare const process: { env: Record<string, string | undefined>; stderr: { write(s: string): void } };
import { expect, test } from 'vitest';
import { CODEX, type Note } from './codex';
import { CRISES, Fight, LAWS, wise } from './battle';
import { ending, goal, LETTERS, open, SPOTS, wake, type Stage } from './story';
import { fresh, gain, has, left, type Save } from './state';
import { passes, recoil } from './physics';
const seeded = (n: number) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
interface Log { fights: { id: string; tries: number; life: number }[]; puzzles: string[]; lines: number; words: string[]; choices: Set<string> }
function stage(s: Save, rnd: () => number): { g: Stage; log: Log } {
  const log: Log = { fights: [], puzzles: [], lines: 0, words: [], choices: new Set() };
  const g: Stage = { s,
    say: async (_w, vi, en) => { log.lines++; log.words.push(vi, en); expect(vi && en).toBeTruthy(); },
    ask: async (...c) => { const ok = c.map((x, i) => [x, i] as const).filter(([x]) => !x.need || s.traits[x.need[0]] >= x.need[1]); expect(ok.length).toBeGreaterThan(0); const [x, i] = ok[Math.floor(rnd() * ok.length)]; log.choices.add(x.t[1]); return i; },
    note: async (...n) => { for (const k of n) { expect(CODEX[k]).toBeTruthy(); if (!s.notes.includes(k)) s.notes.push(k); } },
    learn: async (...l) => { for (const k of l) { expect(LAWS[k]).toBeTruthy(); if (!s.laws.includes(k)) s.laws.push(k); } },
    xp: async (n) => { gain(s, n); while (s.points) { s.points--; s.traits[(['mind', 'hands', 'body', 'heart'] as const)[Math.floor(rnd() * 4)]]++; } },
    fight: async (id) => { let tries = 0, f: Fight; do { tries++; f = new Fight(CRISES[id], { traits: s.traits, laws: s.laws, friend: !!s.flags.dom }, rnd); while (f.state === 'on' && f.turn < 60) { for (let k = wise(f); k && f.state === 'on'; k = wise(f)) f.use(k); if (f.state === 'on' && f.h.friend && !f.helped && f.life < f.full / 2) f.help(); if (f.state === 'on') f.end(); } } while (f.state !== 'won' && tries < 8); expect(f.state).toBe('won'); log.fights.push({ id, tries, life: f.life / f.full }); await g.xp(CRISES[id].xp); },
    puzzle: async (id) => { log.puzzles.push(id); if (id === 'recoil') { let best = 0; for (let a = 40; a <= 110; a++) best = Math.max(best, passes(left(s), recoil(0.36), a)); expect(best).toBeGreaterThan(150); } },
    letter: async (id) => { const l = LETTERS[id](s); expect(l.text[0].length).toBeGreaterThan(50); s.letters.push(id); }, card: async () => {}, go: async (m, at) => { s.map = m; s.at = at; }, scene: async () => {}, years: async (n) => { s.year += n; }, finish: async (id) => { s.end = id; } };
  return { g, log };
}
async function play(seed: number, all: boolean) {
  const s = fresh(), rnd = seeded(seed), { g, log } = stage(s, rnd); await wake(g);
  for (let i = 0; i < 200 && !s.end; i++) {
    const now = open(s).filter((q) => !q.again || (all && rnd() < 0.1)), side = now.filter((q) => !q.main), main = now.filter((q) => q.main);
    expect(main.length, `stuck on ${s.map} after ${s.done.at(-1)}`).toBe(1); expect(goal(s)).toEqual(main[0].name);
    const q = all && side.length ? side[0] : main[0]; await q.run(g); if (!q.again) s.done.push(q.id);
  }
  return { s, log };
}
test('the story can always be finished, whatever you choose', async () => {
  const ends = new Set<string>(), fights: Record<string, { n: number; first: number; life: number }> = {};
  for (let i = 1; i <= 120; i++) { const { s, log } = await play(i * 7919, i % 2 === 0); expect(s.end).toBeTruthy(); ends.add(s.end); expect(left(s) + (s.end === 'home' ? 6 : 0)).toBeGreaterThan(9); expect(ending(s).text.length).toBeGreaterThan(2);
    for (const f of log.fights) { const x = fights[f.id] ??= { n: 0, first: 0, life: 0 }; x.n++; x.first += +(f.tries === 1); x.life += f.life; } }
  expect(ends).toEqual(new Set(['home', 'beyond']));
  const report: string[] = []; for (const [k, f] of Object.entries(fights)) { report.push([k, 'first try', Math.round(100 * f.first / f.n) + '%', 'life left', (f.life / f.n).toFixed(2)].join(' ')); expect(f.first / f.n).toBeGreaterThan(0.6); }
  if (process.env.REPORT) process.stderr.write(report.join('\n') + '\n');
});
test('looking everywhere fills the whole notebook', async () => {
  const seen = new Set<Note>(); for (let i = 1; i <= 40; i++) { const { s } = await play(i * 31, true); s.notes.forEach((n) => seen.add(n)); } expect(Object.keys(CODEX).filter((k) => !seen.has(k as Note))).toEqual([]);
});
test('every accident can be answered by laws learnt before it', async () => {
  const s = fresh(), { g } = stage(s, seeded(5)); const wrap: Stage = { ...g, fight: async (id) => { for (const p of CRISES[id].phases) expect(s.laws.some((l) => p.weak.includes(LAWS[l].tag)), `${id}: ${p.sign[1]}`).toBe(true); await g.fight(id); } };
  await wake(wrap); for (let i = 0; i < 100 && !s.end; i++) { const q = open(s).find((x) => x.main)!; await q.run(wrap); s.done.push(q.id); } expect(has(s, 'last')).toBe(true);
});
test('spots have unique names in the save', () => expect(new Set(SPOTS.map((q) => q.id)).size).toBe(SPOTS.length));
