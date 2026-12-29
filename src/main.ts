import './style.css';
import { CODEX, type Entry, type Note, type Pair } from './codex';
import { CRISES, Fight, LAWS, type Trait } from './battle';
import { ending, goal, LETTERS, open, SPOTS, wake, type Choice, type Stage, type Who } from './story';
import { age, fresh, gain, need, store, type Save } from './state';
import { play } from './puzzles';
import { Sound } from './sound';
import { World, type Move } from './world';
import { chirp, WANDERER } from './physics';
import { current, num, p, setLang, SURE, t, TRAITS, type Key, type Lang } from './words';

const $ = <E extends HTMLElement>(q: string) => document.querySelector<E>(q)!, body = document.body, html = document.documentElement, touch = matchMedia('(hover: none)').matches, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
const make = (tag: string, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), sound = new Sound(), NAMES: Record<Who, Pair> = { me: ['Bạn', 'You'], co: ['Cò', 'Cò'], dom: ['Đóm', 'Đóm'], en: ['Én', 'Én'], tale: ['', ''] };
const query = new URLSearchParams(location.search); let s: Save = store.load() ?? fresh(), busy = true, world: World;
try { world = new World($<HTMLCanvasElement>('#view')); } catch { $('#fail').textContent = t('fail'); $('#fail').hidden = false; throw new Error('WebGL 2 is not available'); }
world.calm(quiet);

/* ---------- words on the page ---------- */
function paint() {
  html.lang = current(); document.title = t('title'); document.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t as Key); }); document.querySelectorAll<HTMLElement>('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta as Key)));
  const [a, b] = $('#title').querySelectorAll('span'), w = t('title').split(' '); a.textContent = w[0]; b.textContent = w.slice(1).join(' '); $('#lang').setAttribute('aria-label', t('lang')); $('#how').textContent = t(touch ? 'touch' : 'keys'); const old = !!store.load(); $('#start').textContent = t(old ? 'resume' : 'start'); $('#again').hidden = !old; $('#again').textContent = t('fresh'); hud();
}
function hud() { $('#goal b').textContent = p(goal(s)); $('#a-en').textContent = t('years', { n: age(s) }); $('#a-you').textContent = t('years', { n: s.chapter > 2 ? 27 : 26 }); }
const setBusy = (on: boolean) => { busy = on; body.classList.toggle('busy', on); if (on) held.clear(); };

/* ---------- conversation ---------- */
let skip: (() => void) | null = null; const talk = $('#talk'), line = $('#line'), choices = $('#choices');
async function say(who: Who, vi: string, en: string) {
  const text = current() === 'vi' ? vi : en; choices.innerHTML = ''; talk.hidden = false; talk.dataset.w = who; $('.who b').textContent = p(NAMES[who]); $('#next').hidden = false; talk.classList.add('typing'); if (who === 'dom' && s.flags.dom && !world.dom.root.visible) world.dress(s); world.talk(who); lastLine = [who, vi, en];
  let n = 0, done = false; const show = () => { line.innerHTML = ''; line.append(text.slice(0, n)); const r = make('span', '', text.slice(n)); r.setAttribute('aria-hidden', 'true'); line.append(r); }; show();
  const id = setInterval(() => { n = Math.min(text.length, n + 1); show(); if (n % 3 === 0 && /\S/.test(text[n - 1])) sound.voice(who, n); if (n >= text.length) finish(); }, 21), finish = () => { clearInterval(id); n = text.length; show(); done = true; talk.classList.remove('typing'); world.talk(null); };
  if (quiet) finish(); await new Promise<void>((r) => { skip = () => { if (!done) finish(); else { skip = null; sound.play('tap'); r(); } }; });
}
let lastLine: [Who, string, string] | null = null;
function ask(...o: Choice[]) {
  return new Promise<number>((r) => { talk.hidden = false; $('#next').hidden = true; choices.innerHTML = ''; talk.classList.remove('typing'); if (!lastLine) line.textContent = ''; skip = null;
    o.forEach((c, i) => { const b = make('button') as HTMLButtonElement; b.type = 'button'; b.append(p(c.t)); if (c.need) { const ok = s.traits[c.need[0]] >= c.need[1]; b.append(make('em', '', ok ? p(TRAITS[c.need[0]].name) : t('locked', { t: p(TRAITS[c.need[0]].name), n: c.need[1] }))); b.disabled = !ok; } b.onclick = () => { sound.play('tap'); choices.innerHTML = ''; talk.hidden = true; r(i); }; choices.append(b); }); choices.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true }); });
}
talk.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('#choices')) skip?.(); });
const hush = () => { talk.hidden = true; world.talk(null); };

/* ---------- cards ---------- */
const card = $('#card');
function sheet(fill: (box: HTMLElement, close: () => void) => void, cls = 'sheet') { hush(); return new Promise<void>((r) => { card.className = ''; card.innerHTML = ''; const b = make('div', cls); card.append(b); card.hidden = false; fill(b, () => { card.hidden = true; card.innerHTML = ''; r(); }); b.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }); }); }
const button = (text: string, f: () => void) => { const b = make('button', 'btn', text) as HTMLButtonElement; b.type = 'button'; b.onclick = () => { sound.play('tap'); f(); }; return b; };
const idea = (k: Note) => { const e = CODEX[k] as Entry, d = make('div', 'idea'), q = make('span', 'sure', p(SURE[e.sure])); q.dataset.s = e.sure; d.append(make('h3', '', p(e.name)), make('p', '', p(e.text)), q); return d; };
async function levels(up: number) { for (let i = up; i > 0; i--) { sound.play('level'); await sheet((b, close) => { const g = make('div', 'up'); b.append(make('h2', '', t('up', { n: s.level - i + 1 })), make('p', '', t('upq')), g); (Object.keys(TRAITS) as Trait[]).forEach((k) => { const q = make('button') as HTMLButtonElement; q.type = 'button'; q.append(make('b', '', `${p(TRAITS[k].name)} ${s.traits[k]} → ${s.traits[k] + 1}`), make('span', '', p(TRAITS[k].does))); q.onclick = () => { sound.play('tap'); s.traits[k]++; s.points--; close(); }; g.append(q); }); }); } }
const veil = async (on: boolean) => { $('#veil').classList.toggle('on', on); await wait(quiet ? 60 : 640); };
function flash(c: string, k = 0.5) { if (quiet) k *= 0.3; $('#flash').animate([{ background: c, opacity: k }, { background: c, opacity: 0 }], { duration: 520, easing: 'ease-out' }); }

const stage: Stage = { get s() { return s; }, say, ask,
  async note(...ids) { const n = ids.filter((k) => !s.notes.includes(k)); if (!n.length) return; s.notes.push(...n); sound.play('note'); await sheet((b, close) => { b.append(make('h2', '', t('noted')), ...n.map(idea), button(t('next'), close)); }); },
  async learn(...ids) { const n = ids.filter((k) => !s.laws.includes(k)); if (!n.length) return; s.laws.push(...n); sound.play('law'); await sheet((b, close) => { b.append(make('h2', '', t('learnt')), ...n.map((k) => { const d = make('div', 'idea'); d.append(make('h3', '', p(LAWS[k].name)), make('p', '', p(LAWS[k].does)), make('small', '', effect(k))); return d; }), button(t('next'), close)); }); },
  async xp(n) { await levels(gain(s, n)); },
  fight: battle,
  async puzzle(id) { hush(); await play(id, $('#puzzle'), s, sound, quiet); },
  async letter(id) { if (!s.letters.includes(id)) s.letters.push(id); sound.play('letter'); const l = LETTERS[id](s); await sheet((b, close) => { b.append(make('h2', '', p(l.from)), make('p', '', p(l.text)), button(t('fold'), close)); }, 'sheet paper'); },
  async card(n, title, sub) { hush(); card.className = 'bare'; card.innerHTML = ''; const b = make('div', 'chap'); b.append(make('p', '', t('chapter', { n })), make('h2', '', p(title)), make('p', '', p(sub))); card.append(b); card.hidden = false; await wait(3300); card.hidden = true; },
  async go(map, at) { hush(); await veil(true); s.map = map; s.at = at; world.show(null); world.load(map, at); world.dress(s); sound.set(map); hud(); await wait(120); await veil(false); },
  async scene(id) { hush(); await veil(true); world.show(id === 'none' ? null : id); if (id === 'none') sound.set(s.map); if (id === 'home' || id === 'beyond') sound.set('end'); await veil(false); if (id === 'merge') { sound.chirp(13, (l) => chirp(WANDERER * 1.3, l)); await wait(quiet ? 13500 : 17000); } if (id === 'home' || id === 'beyond') await wait(3500); },
  async years(n) { const from = Math.floor(s.year); s.year += n; hush(); sound.play('years'); card.className = ''; card.innerHTML = ''; const b = make('div', 'chap'), d = make('p', 'tick', String(from)); b.append(d, make('p', '', t(n === 1 ? 'passed1' : 'passed', { n }))); card.append(b); card.hidden = false; for (let i = 1; i <= n; i++) { await wait(1500 / n + 60); d.textContent = String(from + i); } await wait(1300); card.hidden = true; hud(); },
  async finish(id) { s.end = id; },
};

/* ---------- accidents ---------- */
const effect = (k: string, f?: Fight) => { const l = LAWS[k], o: string[] = [], h = f?.h.traits ?? s.traits; if (l.hit) o.push(t('hit', { n: Math.round(l.hit + h.mind * 1.2) })); if (l.guard) o.push(t('shield', { n: l.guard + h.hands * 2 })); if (l.heal) o.push(t('heal', { n: l.heal + h.body })); return o.join(', '); };
async function battle(id: string) {
  hush(); const c = CRISES[id], box = $('#fight'), q = <E extends HTMLElement>(x: string) => box.querySelector<E>(x)!, tell = q('.tell'); if (id === 'merge') world.show('merge'); sound.set('fight');
  for (let lost = 0; ; lost++) {
    const f = new Fight(c, { traits: s.traits, laws: s.laws, friend: !!s.flags.dom }, Math.random, Math.max(0.5, 1 - 0.15 * lost)); box.hidden = false; q('h2').textContent = p(c.name); tell.className = 'tell'; tell.textContent = t('teach'); let lock = false, run: (k: string) => Promise<void> = async () => {};
    const show = () => { const k = f.danger / c.danger; q('.foe .bar i').style.transform = `scaleX(${k})`; q('.sign').textContent = p(f.now.sign); q('.coming').textContent = t('coming', { m: p(f.move.name), n: f.move.hurt }); q('.stat .bar i').style.transform = `scaleX(${f.life / f.full})`; q('.stat b').textContent = String(f.life); q('.stat em').textContent = f.guard ? t('guard', { n: f.guard }) : ''; box.querySelectorAll('.calm i').forEach((e, i) => e.classList.toggle('on', i < f.calm)); $('#help').hidden = !f.h.friend || f.helped; ($('#help') as HTMLButtonElement).disabled = ($('#done') as HTMLButtonElement).disabled = lock; world.danger(id, k);
      const L = q('.laws'), at = [...L.children].indexOf(document.activeElement as Element); L.innerHTML = ''; L.classList.toggle('many', f.h.laws.length > 8); f.h.laws.forEach((k2) => { const l = LAWS[k2], b = make('button') as HTMLButtonElement, h = make('b', '', p(l.name)); h.append(make('span', '', '●'.repeat(l.cost))); b.type = 'button'; b.title = p(l.does); b.append(h, make('p', '', p(l.does)), make('em', '', f.rest[k2] ? t('turnsleft', { n: f.rest[k2] }) : effect(k2, f))); b.disabled = lock || !f.can(k2); b.onclick = () => void run(k2); L.append(b); }); (L.children[at] as HTMLElement | undefined)?.focus(); };
    const end = new Promise<boolean>((r) => {
      const after = async () => { if (f.state === 'won') { lock = true; show(); sound.play('win'); await wait(1300); r(true); } };
      run = async (k) => { if (lock || !f.can(k)) return; const why = p(f.now.why), l = LAWS[k], x = f.use(k); sound.play(l.hit && x.weak ? 'good' : l.heal ? 'heal' : l.hit ? 'bad' : 'tap'); if (l.hit) { tell.className = `tell ${x.weak ? 'good' : 'bad'}`; tell.textContent = x.weak ? why : t('misfit'); if (x.weak) { flash('#9dffcf', 0.22); world.jolt(0.25); } } else { tell.className = 'tell good'; tell.textContent = p(l.does); } show(); await after(); };
      $('#help').onclick = async () => { if (lock || f.helped) return; f.help(); sound.play('heal'); tell.className = 'tell good'; tell.textContent = current() === 'vi' ? 'Đóm bọc quanh bạn. Ấm hẳn lên.' : 'Đóm wraps around you. It is much warmer.'; flash('#9dffcf', 0.3); show(); await after(); };
      $('#done').onclick = async () => { if (lock) return; lock = true; const m = p(f.move.name), took = f.end(); sound.play(took ? 'hurt' : 'tap'); world.jolt(took ? 1 : 0.35); if (took) flash('#ff5a2a', 0.42); tell.className = `tell ${took ? 'bad' : 'good'}`; tell.textContent = `${m}. ${took ? t('took', { n: took }) : t('held')}`; show(); await wait(850); if (f.state === 'lost') { r(false); return; } lock = false; show(); };
    }); show(); q<HTMLElement>('h2').focus();
    const won = await end; box.hidden = true; if (won) { world.danger(null); world.dress(s); sound.set(s.map); await levels(gain(s, c.xp)); return; }
    sound.play('lose'); await sheet((b, close) => { b.append(make('h2', '', t('lost')), make('p', '', t('lostp')), button(t('retry'), close)); });
  }
}

/* ---------- notebook ---------- */
const pad = $('#notes'); let tab = 0, back: HTMLElement | null = null;
function openBook() {
  if (busy && pad.hidden) return; if (pad.hidden) back = document.activeElement as HTMLElement; busy = true; held.clear(); pad.innerHTML = ''; pad.hidden = false; const box = make('div', 'pad'), head = make('header'), h = make('h2', '', t('book')), x = make('button', '', t('close')) as HTMLButtonElement, tabs = make('div', 'tabs'), leaf = make('div', 'leaf'); h.id = 'notes-h'; x.type = 'button'; x.onclick = shut; const home = make('button', '', t('home')) as HTMLButtonElement; home.type = 'button'; home.onclick = () => { store.save(s); location.href = location.pathname; }; head.append(h, home, x); tabs.setAttribute('role', 'tablist'); leaf.tabIndex = 0;
  (['concepts', 'letters', 'self'] as const).forEach((k, i) => { const b = make('button', '', t(k)) as HTMLButtonElement; b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === tab)); b.onclick = () => { tab = i; openBook(); pad.querySelectorAll<HTMLElement>('.tabs button')[i].focus(); }; tabs.append(b); });
  if (tab === 0) { const all = Object.keys(CODEX) as Note[]; leaf.append(make('p', '', t('found', { n: s.notes.length, m: all.length }))); for (const g of ['law', 'sky', 'hole', 'time', 'life'] as const) { const grid = make('div', 'grid'); all.filter((k) => CODEX[k].group === g).forEach((k) => { if (s.notes.includes(k)) grid.append(idea(k)); else { const d = make('div', 'idea no'); d.append(make('p', '', t('unknown'))); grid.append(d); } }); leaf.append(make('h3', '', t(`g.${g}`)), grid); } }
  else if (tab === 1) { if (!s.letters.length) leaf.append(make('p', '', t('none'))); s.letters.forEach((k) => { const l = LETTERS[k](s), d = make('div', 'note'); d.append(make('b', '', p(l.from)), '\n\n' + p(l.text)); leaf.append(d); }); }
  else { const T = make('div', 'traits'); (Object.keys(TRAITS) as Trait[]).forEach((k) => { const d = make('div'); d.append(make('span', '', p(TRAITS[k].name)), make('b', '', String(s.traits[k])), make('span', 'sure', p(TRAITS[k].does))); T.append(d); }); const grid = make('div', 'grid'); s.laws.forEach((k) => { const d = make('div', 'idea'); d.append(make('h3', '', p(LAWS[k].name)), make('p', '', p(LAWS[k].does)), make('small', '', effect(k))); grid.append(d); }); leaf.append(make('h3', '', t('level', { n: s.level })), make('p', '', t('xp', { n: need(s.level) - s.xp })), T, make('h3', '', t('laws')), grid); }
  box.append(head, tabs, leaf); pad.append(box); x.focus();
}
function shut() { pad.hidden = true; pad.innerHTML = ''; busy = false; back?.focus?.(); }
$('#book').onclick = openBook; pad.addEventListener('click', (e) => { if (e.target === pad) shut(); });

/* ---------- walking and acting ---------- */
const held = new Set<string>(), KEYS: Record<string, string> = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run', ShiftRight: 'run' };
let turn = 0, tilt = 0, here: string | null = null, sx = 0, sy = 0;
const refresh = () => { world.dress(s); world.mark(open(s).map((q) => ({ id: q.id, at: q.at, main: !!q.main }))); hud(); };
async function act() {
  if (busy || !here) return; const q = SPOTS.find((x) => x.id === here)!; setBusy(true); $('#act').hidden = true; world.look(q.at); sound.play('tap'); lastLine = null; const map = s.map; await q.run(stage); hush(); if (!q.again && !s.done.includes(q.id) && !(['elder', 'lamps'].includes(q.id) && !s.flags[q.id])) s.done.push(q.id); world.look(null); world.danger(null);
  if (s.end) { over(); return; } if (map === s.map) s.at = [map === 'ring' ? world.at.x / 24 * 180 / Math.PI : world.at.x, world.at.y]; store.save(s); refresh(); setBusy(false);
}
$('#act').onclick = () => void act();
addEventListener('keydown', (e) => {
  if (!pad.hidden) { if (e.key === 'Escape') shut(); return; } const k = KEYS[e.code]; if (!busy && k) { held.add(k); e.preventDefault(); return; } if (!busy && (e.code === 'KeyE' || e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement).closest?.('header')) { e.preventDefault(); void act(); return; } if (!busy && e.key === 'Tab') return;
  if (!talk.hidden) { if (skip && [' ', 'Enter', 'e', 'E'].includes(e.key)) { e.preventDefault(); if (!e.repeat) skip(); } const n = Number(e.key); if (n && choices.children[n - 1]) (choices.children[n - 1] as HTMLButtonElement).click(); }
});
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) held.delete(k); }); addEventListener('blur', () => held.clear());
const view = $('#view'), stick = $('#stick'), fingers = new Map<number, { x: number; y: number; ox: number; oy: number; walk: boolean }>();
view.addEventListener('pointerdown', (e) => { if (busy) { skip?.(); return; } const walk = e.pointerType !== 'mouse' && e.clientX < innerWidth / 2 && ![...fingers.values()].some((f) => f.walk); view.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, walk }); if (walk) { stick.style.left = `${e.clientX}px`; stick.style.top = `${e.clientY}px`; stick.classList.add('on'); } });
view.addEventListener('pointermove', (e) => { const f = fingers.get(e.pointerId); if (!f) return; if (f.walk) { const dx = e.clientX - f.ox, dy = e.clientY - f.oy, l = Math.hypot(dx, dy), k = Math.min(1, l / 52); sx = l ? dx / l * k : 0; sy = l ? -dy / l * k : 0; ($('#stick i') as HTMLElement).style.transform = `translate(${sx * 46}px,${-sy * 46}px)`; } else { turn += (e.clientX - f.x) * 0.0052; tilt += (e.clientY - f.y) * 0.0036; } f.x = e.clientX; f.y = e.clientY; });
const lift = (e: PointerEvent) => { const f = fingers.get(e.pointerId); if (f?.walk) { sx = sy = 0; stick.classList.remove('on'); ($('#stick i') as HTMLElement).style.transform = ''; } fingers.delete(e.pointerId); }; view.addEventListener('pointerup', lift); view.addEventListener('pointercancel', lift);

/* ---------- start, end ---------- */
async function begin(anew: boolean) {
  sound.start(); body.classList.remove('menu', 'over'); $('#end').hidden = true; $('#end').innerHTML = ''; setBusy(true); if (anew) { s = fresh(); store.wipe(); } await veil(true); world.load(s.map, s.at); world.show(null); refresh(); sound.set(s.map); if (!s.chapter) { s.chapter = 1; world.look([9, 1.6]); await wake(stage); world.look(null); hush(); store.save(s); refresh(); await veil(false); } else await veil(false); setBusy(false);
}
$('#start').onclick = () => void begin(false); let sure = false; $('#again').onclick = () => { if (!sure) { sure = true; $('#again').textContent = t('sure'); return; } void begin(true); };
function over() {
  hush(); body.classList.add('over'); const e = ending(s), box = make('div'), n = s.notes.length, m = Object.keys(CODEX).length, stats = { n, m, a: age(s), l: s.level, e: p(e.title) }, h = make('h2', '', p(e.title)); h.tabIndex = -1; box.append(h, ...e.text.map((x, i) => make('p', i === e.text.length - 1 ? 'last' : '', p(x))), make('small', '', t('stats', stats))); const cta = make('div', 'cta'), again = button(t('home'), () => { location.href = location.pathname; }), copy = button(t('copy'), () => { void navigator.clipboard?.writeText(`${t('share', stats)}\n${location.origin}${location.pathname}`).then(() => { copy.textContent = t('copied'); }); }); copy.classList.add('ghost'); cta.append(again, copy); box.append(cta); $('#end').innerHTML = ''; $('#end').append(box); $('#end').hidden = false; h.focus(); store.wipe();
}
$('#sound').onclick = () => { const on = !sound.on; sound.mute(on); $('#sound').setAttribute('aria-pressed', String(on)); }; $('#lang').onclick = () => { setLang(current() === 'vi' ? 'en' : 'vi' as Lang); paint(); };

/* ---------- every frame ---------- */
const fit = () => world.size(innerWidth, innerHeight); addEventListener('resize', fit); fit(); let last = performance.now(), foot = 0; const arrow = $('#arrow');
function frameLoop(now: number) {
  requestAnimationFrame(frameLoop); const ms = now - last, dt = Math.min(0.05, ms / 1000); last = now; if (document.hidden) return; const k = (a: string) => (held.has(a) ? 1 : 0), mv: Move = busy ? { x: 0, y: 0, run: false, turn: 0, tilt: 0 } : { x: k('r') - k('l') + sx, y: k('u') - k('d') + sy, run: held.has('run') || Math.hypot(sx, sy) > 0.96, turn, tilt }; turn = tilt = 0; world.update(dt, mv); world.draw(ms); sound.tick();
  const go = Math.hypot(mv.x, mv.y); if (go > 0.1) { foot += dt * (mv.run ? 3.6 : 2.4); if (foot > 1) { foot = 0; sound.step(s.map); } }
  if (!busy) { const n = world.near(); if ((n?.id ?? null) !== here) { here = n?.id ?? null; $('#act').hidden = !n; $('#act').classList.toggle('side', !!n && !n.main); if (n) $('#act span').textContent = p(SPOTS.find((q) => q.id === n.id)!.name); }
    const m = open(s).find((q) => q.main), w = m && world.screen(m.id); arrow.classList.toggle('on', !!w && !here); if (w) { let x = w.x, y = w.y; const off = w.behind || x < 0.06 || x > 0.94 || y < 0.1 || y > 0.86; if (w.behind) { x = 1 - x; x = x < 0.5 ? 0.05 : 0.95; y = 0.5; } x = Math.max(0.05, Math.min(0.93, x)); y = Math.max(0.16, Math.min(0.8, y)); arrow.style.transform = `translate(${x * innerWidth}px,${y * innerHeight}px) translate(-50%,-50%)`; arrow.classList.toggle('flat', !off); (arrow.firstElementChild as HTMLElement).style.transform = off ? (x < 0.5 ? 'rotate(180deg)' : '') : 'rotate(90deg)'; arrow.lastElementChild!.textContent = t('away', { n: num(w.far) }); } } else { here = null; }
}
world.show('title'); paint(); requestAnimationFrame(frameLoop);

/* ---------- for testing: ?skip=<spot> plays everything before that spot by itself ---------- */
const to = query.get('skip'); if (to) void (async () => {
  s = fresh(); s.chapter = 1; const none = async () => {}, ghost: Stage = { ...stage, s, say: none, ask: async (...o) => { const k = o.map((c, i) => (c.need ? -1 : i)).filter((i) => i >= 0); return k[Math.floor(Math.random() * k.length)]; }, note: async (...n) => { for (const k of n) if (!s.notes.includes(k)) s.notes.push(k); }, learn: async (...l) => { for (const k of l) if (!s.laws.includes(k)) s.laws.push(k); }, xp: async (n) => { gain(s, n); }, fight: async (id) => { gain(s, CRISES[id].xp); }, puzzle: none, letter: async (id) => { s.letters.push(id); }, card: none, go: async (m, at) => { s.map = m; s.at = at; }, scene: none, years: async (n) => { s.year += n; } };
  for (let i = 0; i < 40; i++) { const now = open(s), q = now.find((x) => x.main); if (!q || now.some((x) => x.id === to)) break; await q.run(ghost); s.done.push(q.id); } while (s.points > 0) { s.points--; s.traits[(['mind', 'heart', 'body', 'hands'] as const)[s.points % 4]]++; }
  const q = SPOTS.find((x) => x.id === to); if (q) { s.map = q.map; s.at = [q.at[0] - (q.map === 'ring' ? 3 : 0), q.at[1] + (q.map === 'ring' ? 0 : 1.6)]; } $('#start').textContent = t('resume');
})();
