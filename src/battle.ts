// A "fight" here is an accident in space. Its strength is Danger, and what brings it down is the right piece of physics.
import type { Note, Pair } from './codex';
export type Trait = 'mind' | 'hands' | 'body' | 'heart';
export type Tag = 'push' | 'spin' | 'gas' | 'fire' | 'heat' | 'far' | 'energy' | 'wave' | 'gravity' | 'time';
export interface Law { note: Note; name: Pair; tag: Tag; cost: 1 | 2 | 3; rest: number; hit?: number; guard?: number; heal?: number; does: Pair }
export const LAWS: Record<string, Law> = {
  brace: { note: 'spin', name: ['Bám chắc', 'Hold on'], tag: 'push', cost: 1, rest: 0, guard: 6, does: ['Nắm lấy tay vịn, thở đều.', 'Grab a rail and breathe.'] },
  tool: { note: 'newton3', name: ['Lực và phản lực', 'Push and push back'], tag: 'push', cost: 1, rest: 0, hit: 6, does: ['Đẩy về một phía để đi về phía kia.', 'Push one way to go the other.'] },
  spin: { note: 'angular', name: ['Bánh đà', 'Flywheel'], tag: 'spin', cost: 2, rest: 1, hit: 11, does: ['Quay bánh đà ngược chiều để con tàu bớt quay.', 'Spin a wheel one way so the ship slows the other way.'] },
  gas: { note: 'gas', name: ['Cân áp suất', 'Balance the pressure'], tag: 'gas', cost: 1, rest: 1, hit: 8, does: ['Đóng van, bơm khí, để PV = nRT làm việc.', 'Shut valves, pump gas, and let PV = nRT work.'] },
  fire: { note: 'fire', name: ['Cắt oxy', 'Cut the oxygen'], tag: 'fire', cost: 2, rest: 1, hit: 12, does: ['Tắt quạt và rút oxy khỏi chỗ cháy.', 'Stop the fans and take the oxygen away.'] },
  heat: { note: 'heat', name: ['Tấm tản nhiệt', 'Radiators'], tag: 'heat', cost: 1, rest: 1, hit: 7, guard: 3, does: ['Tỏa nhiệt ra ngoài, hoặc gấp lại để giữ ấm.', 'Shed heat as light, or fold up to stay warm.'] },
  far: { note: 'inverse', name: ['Lùi xa gấp đôi', 'Twice as far'], tag: 'far', cost: 2, rest: 1, hit: 8, guard: 7, does: ['Xa gấp đôi, yếu đi bốn lần.', 'Twice the distance, a quarter of the strength.'] },
  shield: { note: 'kinetic', name: ['Khiên nhiều lớp', 'Layered shield'], tag: 'energy', cost: 2, rest: 1, hit: 5, guard: 11, does: ['Lớp ngoài làm hạt vỡ vụn, lớp trong đỡ phần còn lại.', 'The outer layer shatters the grain, the inner one stops the rest.'] },
  doppler: { note: 'doppler', name: ['Nghe Doppler', 'Listen for Doppler'], tag: 'wave', cost: 1, rest: 1, hit: 7, does: ['Nghe tần số đổi để biết thứ gì đang lao tới.', 'Hear the pitch change and know what is coming.'] },
  orbit: { note: 'orbit', name: ['Mượn quỹ đạo', 'Ride the orbit'], tag: 'gravity', cost: 2, rest: 1, hit: 12, does: ['Đừng chống lại lực hút. Hãy rơi vòng qua nó.', 'Do not fight the pull. Fall around it.'] },
  tide: { note: 'tides', name: ['Xoay dọc theo lực', 'Turn along the pull'], tag: 'gravity', cost: 2, rest: 2, hit: 10, guard: 9, does: ['Thu gọn tàu để đầu và đuôi chịu lực gần bằng nhau.', 'Tuck the ship in so both ends feel nearly the same.'] },
  time: { note: 'dilation', name: ['Mượn thời gian', 'Borrow time'], tag: 'time', cost: 3, rest: 3, hit: 9, heal: 12, does: ['Ở sâu thêm một chút, để máy móc bên ngoài kịp làm xong.', 'Stay deeper for a moment while the machines outside catch up.'] },
  wave: { note: 'waves', name: ['Bắt đúng nhịp', 'Catch the rhythm'], tag: 'wave', cost: 2, rest: 1, hit: 13, does: ['Đoán nhịp sóng tiếp theo và đi trước nó.', 'Work out the next wave and move before it.'] },
  rest: { note: 'hibernation', name: ['Hạ nhịp tim', 'Slow the heart'], tag: 'time', cost: 1, rest: 2, heal: 7, does: ['Thở chậm. Cơ thể cần ít oxy hơn bạn nghĩ.', 'Breathe slowly. You need less oxygen than you think.'] },
};
export interface Phase { sign: Pair; weak: Tag[]; why: Pair; moves: { name: Pair; hurt: number }[] }
export interface Crisis { name: Pair; danger: number; phases: Phase[]; xp: number }
export const CRISES: Record<string, Crisis> = {
  fire: { name: ['Cháy trong phòng thí nghiệm', 'Fire in the lab'], danger: 66, xp: 40, phases: [
    { sign: ['Lửa bén theo dây điện. Quạt thông gió vẫn chạy và ngọn lửa cứ ngả theo luồng gió.', 'Flames run along the wiring. The fans are still on, and the fire leans with the breeze.'], weak: ['fire'], why: ['Quạt tắt, oxy không tới nữa. Ngọn lửa co lại.', 'The fans stop, no oxygen arrives, and the flames shrink.'], moves: [{ name: ['Lửa lan sang tủ bên', 'The fire spreads'], hurt: 16 }, { name: ['Khói đặc', 'Thick smoke'], hurt: 12 }] },
    { sign: ['Lửa gần tắt, nhưng khí nóng bị nhốt lại. Kim áp suất đang leo lên.', 'The fire is dying, but hot gas is trapped. The pressure gauge climbs.'], weak: ['gas', 'heat'], why: ['Khí nóng nở ra. Xả bớt và làm nguội thì áp suất xuống ngay.', 'Hot gas wants to expand. Vent it and cool it, and the pressure drops.'], moves: [{ name: ['Van an toàn rung lên', 'The safety valve rattles'], hurt: 19 }, { name: ['Hơi nóng phả ra', 'A blast of heat'], hurt: 14 }] }] },
  tumble: { name: ['Tàu lộn vòng', 'The ship tumbles'], danger: 72, xp: 50, phases: [
    { sign: ['Một động cơ phụt lệch. Cả tàu quay tít, và bạn bị ép vào vách.', 'One engine fired crooked. The whole ship spins and pins you to the wall.'], weak: ['spin'], why: ['Bánh đà quay ngược nhận lấy phần quay của con tàu.', 'The flywheel takes the spin away from the ship.'], moves: [{ name: ['Máu dồn lên đầu', 'Blood rushes to your head'], hurt: 18 }, { name: ['Khung tàu kêu răng rắc', 'The frame groans'], hurt: 15 }] },
    { sign: ['Tàu hết quay nhưng đang trôi ngang về phía Lữ Khách.', 'The spin is gone, but the ship slides sideways toward the Wanderer.'], weak: ['push', 'gravity'], why: ['Đẩy khí về phía hố đen, tàu đi ra phía ngược lại.', 'Push gas toward the hole, and the ship moves away from it.'], moves: [{ name: ['Bị kéo gần thêm', 'Dragged closer'], hurt: 19 }, { name: ['Báo động va chạm', 'Collision alarm'], hurt: 12 }] }] },
  breach: { name: ['Mưa hạt bụi 30 km/s', 'Dust at 30 km/s'], danger: 98, xp: 60, phases: [
    { sign: ['Bụi vụn quanh Lữ Khách bay tới. Mỗi hạt nhỏ như cát mà nổ như lựu đạn.', 'Debris around the Wanderer comes in. Each grain is as small as sand and hits like a grenade.'], weak: ['energy', 'wave'], why: ['Hạt bụi vỡ tan ở lớp ngoài, chỉ còn bụi mịn tới lớp trong.', 'The grain bursts on the outer layer, and only fine dust reaches the inner one.'], moves: [{ name: ['Một loạt hạt xuyên vỏ', 'A volley pierces the hull'], hurt: 23 }, { name: ['Mảnh vỡ văng ra', 'Splinters fly'], hurt: 17 }] },
    { sign: ['Vỏ thủng một lỗ bằng đồng xu. Tai bạn ù đi, hơi thở hóa thành sương.', 'A hole the size of a coin. Your ears ring and your breath turns to mist.'], weak: ['gas'], why: ['Đóng cửa khoang, bơm bù khí. Áp suất đứng lại.', 'Seal the section and pump air in. The pressure holds.'], moves: [{ name: ['Không khí rít ra ngoài', 'Air screams out'], hurt: 22 }, { name: ['Lạnh đột ngột', 'Sudden cold'], hurt: 17 }] }] },
  cold: { name: ['Cái lạnh của thế giới không mặt trời', 'The cold of a sunless world'], danger: 104, xp: 70, phases: [
    { sign: ['Âm 230 độ. Đất hút nhiệt qua đế giày, bộ đồ tỏa nhiệt lên bầu trời đen.', 'Minus 230 degrees. The ground drinks heat through your boots, and your suit glows it away into a black sky.'], weak: ['heat'], why: ['Gấp tấm tản nhiệt lại, bộ đồ không còn tỏa hơi ấm ra trời.', 'Fold the radiators, and the suit stops glowing its warmth away.'], moves: [{ name: ['Ngón tay tê cứng', 'Numb fingers'], hurt: 22 }, { name: ['Pin tụt', 'The battery sags'], hurt: 20 }] },
    { sign: ['Mặt băng dưới chân nứt ra. Khí nitơ đóng băng bốc hơi vì hơi ấm của bạn, và đẩy bạn trượt đi.', 'The ice splits. Frozen nitrogen boils from the warmth of your body and shoves you downhill.'], weak: ['push', 'gas'], why: ['Phụt khí ngược lại, bạn đứng vững.', 'A burst of gas the other way, and you hold your ground.'], moves: [{ name: ['Trượt về phía khe nứt', 'Sliding toward the crack'], hurt: 26 }, { name: ['Nitơ phun lên', 'A nitrogen geyser'], hurt: 20 }] }] },
  glare: { name: ['Bình minh xanh', 'The blue dawn'], danger: 124, xp: 80, phases: [
    { sign: ['Hố đen gom ánh sáng của cả bầu trời thành một luồng, rồi quét nó qua mặt đất.', 'The black hole gathers the light of the whole sky into a beam and sweeps it over the ground.'], weak: ['far', 'energy'], why: ['Lùi ra và nấp sau lớp chắn, luồng sáng yếu hẳn đi.', 'Step back behind cover, and the beam loses its bite.'], moves: [{ name: ['Tia sáng quét ngang', 'The beam sweeps past'], hurt: 28 }, { name: ['Cát hóa thủy tinh', 'Sand turns to glass'], hurt: 22 }] },
    { sign: ['Ánh sáng rơi xuống giếng hấp dẫn nên càng lúc càng xanh, càng gắt. Nhịp của nó dồn dập dần.', 'Light falling into the well grows bluer and harsher, and its beat gets faster.'], weak: ['wave', 'time'], why: ['Bạn đếm đúng nhịp và đi giữa hai lần quét.', 'You count the beat and move between two sweeps.'], moves: [{ name: ['Hai lần quét liền nhau', 'Two sweeps in a row'], hurt: 29 }, { name: ['Kính mũ cháy sém', 'The visor scorches'], hurt: 23 }] }] },
  merge: { name: ['Trước lúc sáp nhập', 'Before the merger'], danger: 196, xp: 120, phases: [
    { sign: ['Lực hút ở mũi tàu mạnh hơn ở đuôi. Cánh Én đang bị kéo dài ra.', 'The pull at the bow is stronger than at the stern. The Swallow is being stretched.'], weak: ['gravity'], why: ['Thuận theo lực hút, con tàu thôi kêu rên.', 'You go along with the pull, and the ship stops groaning.'], moves: [{ name: ['Thủy triều xé vỏ tàu', 'Tides tear at the hull'], hurt: 24 }, { name: ['Đinh tán bật ra', 'Rivets pop'], hurt: 19 }] },
    { sign: ['Hai hố đen quay quanh nhau hàng chục vòng mỗi giây. Khí nóng bị khuấy tung lên.', 'The two holes circle each other dozens of times a second, whipping hot gas about.'], weak: ['heat', 'far'], why: ['Tỏa nhiệt nhanh và giữ khoảng cách. Tàu nguội lại.', 'Shed heat and keep your distance. The ship cools.'], moves: [{ name: ['Luồng khí triệu độ', 'Million-degree gas'], hurt: 26 }, { name: ['Cảm biến mù', 'Sensors go blind'], hurt: 19 }] },
    { sign: ['Không gian bắt đầu rung. Mọi thứ dài ra rồi ngắn lại, nhanh dần, cao dần.', 'Space begins to shake. Everything stretches and shrinks, faster and faster.'], weak: ['wave', 'spin'], why: ['Bạn bắt được nhịp. Con tàu lướt trên sóng.', 'You catch the rhythm, and the ship rides the wave.'], moves: [{ name: ['Sóng hấp dẫn ập tới', 'A gravitational wave hits'], hurt: 27 }, { name: ['Cả tàu ngân lên', 'The whole ship rings'], hurt: 20 }] }] },
};
/** a law that does not fit still helps, but only a little */
export const OFF = 0.25;
export interface Hero { traits: Record<Trait, number>; laws: string[]; friend: boolean }
export const maxLife = (h: Hero) => 36 + h.traits.body * 6;
export interface Result { hit: number; heal: number; guard: number; weak: boolean; over: boolean; turned: boolean }
export class Fight {
  life: number; full: number; danger: number; guard = 0; calm = 3; turn = 1; rest: Record<string, number> = {}; phase = 0; next = 0; helped = false; seen = new Set<Tag>();
  constructor(readonly c: Crisis, readonly h: Hero, private rnd: () => number = Math.random, /** softer blows after a loss */ readonly ease = 1) { this.life = this.full = maxLife(h); this.danger = c.danger; this.plan(); }
  get now() { return this.c.phases[this.phase]; }
  get move() { const m = this.now.moves[this.next]; return { name: m.name, hurt: Math.round(m.hurt * this.ease) }; }
  get state(): 'on' | 'won' | 'lost' { return this.danger <= 0 ? 'won' : this.life <= 0 ? 'lost' : 'on'; }
  private plan() { this.next = Math.floor(this.rnd() * this.now.moves.length); }
  can(id: string) { return this.state === 'on' && !this.rest[id] && LAWS[id].cost <= this.calm; }
  use(id: string): Result {
    const l = LAWS[id], weak = this.now.weak.includes(l.tag), t = this.h.traits; this.calm -= l.cost; if (l.rest) this.rest[id] = l.rest + 1;
    const hit = l.hit ? Math.round((l.hit + t.mind * 1.2) * (weak ? 2 : OFF)) : 0, guard = l.guard ? l.guard + t.hands * 2 : 0, heal = l.heal ? l.heal + t.body : 0; if (weak) this.seen.add(l.tag);
    this.guard += guard; this.life = Math.min(this.full, this.life + heal); return { ...this.hurt(hit), heal, guard, weak };
  }
  private hurt(hit: number) { const from = this.phase; this.danger = Math.max(0, this.danger - hit); const n = this.c.phases.length; this.phase = Math.min(n - 1, Math.max(this.phase, Math.floor((1 - this.danger / this.c.danger) * n))); if (this.phase !== from) this.plan(); return { hit, over: this.danger <= 0, turned: this.phase !== from }; }
  /** once a fight, a friend steps in */
  help(): Result { this.helped = true; const heal = 6 + this.h.traits.heart * 2; this.life = Math.min(this.full, this.life + heal); return { ...this.hurt(8 + this.h.traits.heart * 3), heal, guard: 0, weak: true }; }
  end() { const raw = Math.round(this.move.hurt * (0.9 + this.rnd() * 0.25)), took = Math.max(0, raw - this.guard); this.life = Math.max(0, this.life - took); this.guard = 0; this.calm = 3; this.turn++; for (const k of Object.keys(this.rest)) if (--this.rest[k] <= 0) delete this.rest[k]; this.plan(); return took; }
}
/** what an attentive player would do */
export function wise(f: Fight): string | null {
  const can = f.h.laws.filter((l) => f.can(l)), v = (id: string) => { const l = LAWS[id], w = f.now.weak.includes(l.tag); return ((l.hit ?? 0) * (w ? 2 : OFF) + (l.guard ?? 0) * (f.guard < f.move.hurt ? 0.9 : 0) + (l.heal ?? 0) * (f.life < f.full * 0.6 ? 1 : 0)) / l.cost; };
  return can.sort((a, b) => v(b) - v(a))[0] ?? null;
}
