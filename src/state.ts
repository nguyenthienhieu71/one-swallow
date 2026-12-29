import type { Note } from './codex';
import type { Trait } from './battle';
import { ARRIVE, DEPART, SISTER, WAKE } from './physics';
export type MapId = 'ring' | 'ice' | 'shore';
export interface Save { v: 1; map: MapId; at: [number, number]; chapter: number; done: string[]; flags: Record<string, number>; xp: number; level: number; points: number; traits: Record<Trait, number>; laws: string[]; notes: Note[]; letters: string[]; year: number; end: string }
export const fresh = (): Save => ({ v: 1, map: 'ring', at: [4, 0], chapter: 0, done: [], flags: {}, xp: 0, level: 1, points: 0, traits: { mind: 1, hands: 1, body: 1, heart: 1 }, laws: ['brace', 'tool'], notes: [], letters: [], year: WAKE, end: '' });
export const need = (level: number) => 50 + level * 25;
/** adds experience; returns how many levels were gained */
export function gain(s: Save, xp: number) { let up = 0; s.xp += xp; while (s.xp >= need(s.level)) { s.xp -= need(s.level); s.level++; s.points++; up++; } return up; }
export const age = (s: Save) => SISTER + Math.floor(s.year) - DEPART;
export const left = (s: Save) => ARRIVE - s.year;
export const has = (s: Save, id: string) => s.done.includes(id);
const KEY = 'mce-save';
export const store = {
  load(): Save | null { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Save | null; return s?.v === 1 ? s : null; } catch { return null; } },
  save(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: play on without saving */ } },
  wipe() { try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } },
};
