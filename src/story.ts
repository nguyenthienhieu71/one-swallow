// The whole tale. Every place you can act on is a Spot, and its script talks to a Stage: the real one draws, the test one only counts.
import type { Note, Pair } from './codex';
import type { Trait } from './battle';
import { age, has, left, type MapId, type Save } from './state';
import { distanceLeft } from './physics';

export type Who = 'me' | 'co' | 'dom' | 'en' | 'tale';
export type PuzzleId = 'drop' | 'spin' | 'hello' | 'orbit' | 'pulsar' | 'recoil';
export interface Choice { t: Pair; need?: [Trait, number] }
export interface Stage {
  s: Save;
  say(who: Who, vi: string, en: string): Promise<void>;
  ask(...options: Choice[]): Promise<number>;
  note(...ids: Note[]): Promise<void>;
  learn(...laws: string[]): Promise<void>;
  xp(n: number): Promise<void>;
  fight(id: string): Promise<void>;
  puzzle(id: PuzzleId): Promise<void>;
  letter(id: string): Promise<void>;
  card(n: number, title: Pair, sub: Pair): Promise<void>;
  go(map: MapId, at: [number, number]): Promise<void>;
  scene(id: 'sky' | 'gate' | 'merge' | 'home' | 'beyond' | 'none'): Promise<void>;
  years(n: number): Promise<void>;
  finish(id: 'home' | 'beyond'): Promise<void>;
}
export interface Spot { id: string; map: MapId; at: [number, number]; name: Pair; main?: boolean; again?: boolean; when: (s: Save) => boolean; run: (g: Stage) => Promise<void> }
const o = (vi: string, en: string, need?: [Trait, number]): Choice => ({ t: [vi, en], need });

/* ---- Letters from home: Én grows up in them ---- */
export interface Letter { from: Pair; text: Pair }
export const LETTERS: Record<string, (s: Save) => Letter> = {
  l7: () => ({ from: ['Én, 7 tuổi. Xuân 2093', 'Én, age 7. Spring 2093'], text: ['Hai ơi,\n\nEm thấy Hai trên tivi. Sao Hai không nói với em trước?\n\nMẹ bảo Hai đi sửa bầu trời. Em gấp cho Hai một con én, cô ở trung tâm hứa bỏ vào tàu rồi. Hai nhìn thấy chưa?\n\nTết Hai về nha.\n\nÉn', 'Hai,\n\nI saw you on TV. Why didn’t you tell me first?\n\nMum says you went to fix the sky. I folded you a swallow and the lady at the centre promised to put it on the ship. Did you find it?\n\nCome home for Tết.\n\nÉn'] }),
  l16: () => ({ from: ['Én, 16 tuổi. Thu 2102', 'Én, age 16. Autumn 2102'], text: ['Hai,\n\nTàu báo Hai sắp thức. Em viết sẵn, thư đi mất ba ngày rưỡi mới tới.\n\nEm từng giận Hai lắm. Bà ngoại hay nói một cánh én không làm nên mùa xuân, em nghĩ bà nói đúng: một người thì làm được gì?\n\nNhưng giờ em học vật lý. Em hiểu Hai đi về phía nào rồi. Mỗi tối em vẫn nhìn về hướng đó.\n\nHai còn sống thì trả lời em một chữ thôi cũng được.\n\nÉn', 'Hai,\n\nThe ship says you will wake soon. I’m writing early, because a letter takes three and a half days to reach you.\n\nI was angry with you for a long time. Grandma likes to say one swallow doesn’t make a spring, and I thought she was right: what can one person do?\n\nBut I study physics now. I know which way you went. Every night I look in that direction.\n\nIf you’re alive, answer me. One word would be enough.\n\nÉn'] }),
  l20: () => ({ from: ['Én, 20 tuổi. Xuân 2106', 'Én, age 20. Spring 2106'], text: ['Hai,\n\nBa năm rồi không có tin. Người ta nói Hai mất rồi. Em nói tàu đi vào chỗ thời gian chạy chậm, với Hai chắc mới có một tiếng.\n\nNói vậy cho họ khỏi nhìn em bằng ánh mắt đó. Rồi em ngồi tính thử, và nó đúng thật.\n\nVậy là khi Hai đọc hết lá thư này, ở đây đã qua thêm mấy ngày. Đọc nhanh lên nha.\n\nÉn', 'Hai,\n\nThree years without a word. People say you are gone. I tell them the ship went where time runs slow, and that for you it has been maybe an hour.\n\nI said it so they would stop looking at me that way. Then I sat down and did the sums, and it was true.\n\nSo by the time you finish this letter, days will have gone by here. Read fast.\n\nÉn'] }),
  l25: () => ({ from: ['Én, 25 tuổi. Đông 2111', 'Én, age 25. Winter 2111'], text: ['Hai,\n\nBà ngoại mất tháng trước. Bà ngủ rồi đi luôn, nhẹ lắm. Bà dặn em nói với Hai là bà không giận.\n\nEm vào làm ở đài quan sát rồi. Cả phòng gọi Lữ Khách là “con mồi của Én”. Mặt Trời đang còn ấm, đường phố vẫn đông, nhưng ai cũng biết ngày đó.\n\nHôm nay em bằng tuổi Hai lúc Hai đi.\n\nÉn', 'Hai,\n\nGrandma died last month. She fell asleep and didn’t wake, very gently. She asked me to tell you she was never angry.\n\nI work at the observatory now. The whole office calls the Wanderer “Én’s prey”. The Sun is still warm and the streets are still full, but everyone knows the date.\n\nToday I am as old as you were when you left.\n\nÉn'] }),
  late: (s) => ({ from: [`Én, ${age(s)} tuổi. Năm ${Math.floor(s.year)}`, `Én, age ${age(s)}. ${Math.floor(s.year)}`], text: [age(s) > 30 ? 'Hai,\n\nEm lớn tuổi hơn Hai rồi. Kỳ lạ thật.\n\nEm có một đứa con gái. Nó hỏi vì sao mẹ hay nhìn lên trời lúc ăn cơm. Em nói có người nhà mình đang đi làm về muộn.\n\nEm vẫn giữ kênh này mở. Lúc nào Hai gọi cũng có người nghe.\n\nÉn' : 'Hai,\n\nEm mới được giao phụ trách kênh liên lạc với tàu. Người ta bảo đó là việc danh dự, nghĩa là không ai tin Hai còn trả lời.\n\nEm thì tin. Em vẫn để kênh mở, và mang chăn gối vào đây ngủ luôn rồi.\n\nÉn', age(s) > 30 ? 'Hai,\n\nI’m older than you now. How strange.\n\nI have a daughter. She asks why I look at the sky during dinner. I tell her someone in our family is coming home late from work.\n\nI keep this channel open. Whenever you call, someone will be listening.\n\nÉn' : 'Hai,\n\nThey put me in charge of the channel to your ship. They call it an honour, which means nobody believes you will answer.\n\nI do. I keep the channel open, and I’ve moved my blanket and pillow in here.\n\nÉn'] }),
};

/* ---- What to do now ---- */
export function goal(s: Save): Pair {
  const n = SPOTS.find((q) => q.main && !has(s, q.id) && q.when(s)); return n ? n.name : ['Đi quanh một vòng', 'Look around'];
}
export const open = (s: Save, map = s.map) => SPOTS.filter((q) => q.map === map && (q.again || !has(s, q.id)) && q.when(s));

export async function wake(g: Stage) {
  await g.scene('sky'); await g.card(1, ['Thức dậy', 'Waking'], ['Ở đâu đó rất xa', 'Somewhere very far away']); await g.scene('none');
  await g.say('tale', 'Lạnh. Rồi ấm dần. Có tiếng quạt chạy đều đều.', 'Cold. Then slowly warmer. A fan hums somewhere.');
  await g.say('co', 'Chào buổi sáng. Bạn đừng ngồi dậy vội. Bạn tên gì?', 'Good morning. Do not sit up too quickly. What is your name?');
  await g.say('me', '…', '…');
  await g.say('co', 'Không nhớ à? Bình thường. Ngủ lâu thì trí nhớ về sau cùng, như hành lý. Tôi là Cò, máy tính của tàu.', 'You cannot remember? That is normal. After a long sleep, memory arrives last, like luggage. I am Cò, the ship’s computer.');
  await g.say('co', 'Tay chân thường nhớ trước cái đầu. Bạn nhìn tay mình xem, chúng quen làm gì?', 'Hands tend to remember before heads do. Look at yours. What are they used to?');
  const k = await g.ask(o('Viết phương trình lên bảng', 'Writing equations on a board'), o('Vặn ốc, hàn mạch', 'Turning bolts, soldering circuits'), o('Bơi trong nước lạnh, kéo người lên', 'Swimming in cold water, pulling people out'), o('Nắm tay một đứa trẻ sang đường', 'Holding a child’s hand to cross the street'));
  const t = (['mind', 'hands', 'body', 'heart'] as const)[k]; g.s.traits[t] += 2; g.s.flags.past = k;
  await g.say('co', ['Người hay tính toán. Tốt, ở đây có nhiều thứ cần tính.', 'Thợ máy. Tốt, ở đây có nhiều thứ sắp hỏng.', 'Dân cứu hộ. Tốt, ở đây có người cần cứu. Rất nhiều người.', 'Hay chăm lo người khác. Tốt. Tôi cũng đang cần được chăm lo.'][k], ['Someone who calculates. Good. There is plenty here to work out.', 'A mechanic. Good. Plenty here is about to break.', 'A rescuer. Good. There are people who need rescuing. A great many.', 'Someone who looks after others. Good. I could use some looking after.'][k]);
  await g.say('co', 'Tôi không được nói thẳng bạn đang ở đâu. Bác sĩ dặn để bạn tự nhớ. Nhưng trong phòng thí nghiệm có một viên bi. Bạn thử thả nó xem.', 'I am not allowed to tell you where you are. Doctor’s orders: you must work it out yourself. But there is a ball in the lab. Try dropping it.');
}

export const SPOTS: Spot[] = [
  /* ================= 1. Waking ================= */
  { id: 'ball', map: 'ring', at: [60, 1], main: true, name: ['Thả viên bi trong phòng thí nghiệm', 'Drop the ball in the lab'], when: () => true, async run(g) {
    await g.puzzle('drop');
    await g.say('tale', 'Viên bi rơi lệch sang một bên. Bạn thả lại. Vẫn lệch đúng về phía đó.', 'The ball lands off to one side. You drop it again. The same side.');
    let k = -1; const said = new Set<number>();
    while (k !== 2) {
      k = await g.ask(o('Đây là Trái Đất, chỉ là sàn bị nghiêng', 'This is Earth, and the floor is tilted'), o('Đây là tên lửa đang tăng tốc', 'This is a rocket, speeding up'), o('Căn phòng này đang quay', 'This room is spinning'));
      if (k === 0) await g.say('co', 'Sàn nghiêng thì cốc nước trên bàn cũng phải nghiêng. Bạn nhìn mặt nước đi, nó phẳng lì.', 'If the floor were tilted, the water in that glass would be too. Look at it: perfectly level.');
      if (k === 1 && !said.has(1)) { await g.say('co', 'Gần đúng. Trong tên lửa tăng tốc bạn cũng thấy mình nặng y như ở nhà. Einstein mê ý đó lắm. Nhưng ở đấy viên bi sẽ rơi thẳng.', 'Close. In an accelerating rocket you would feel just as heavy as at home. Einstein loved that idea. But there the ball would fall straight.'); await g.note('equivalence'); }
      said.add(k);
    }
    await g.say('me', 'Viên bi bay thẳng. Chính cái sàn mới chạy đi chỗ khác. Mình đang ở trong một cái vành khổng lồ đang quay.', 'The ball goes straight. It is the floor that moves away. I am inside a giant spinning ring.');
    await g.say('co', 'Bán kính 24 mét. Chào mừng bạn lên tàu Cánh Én.', 'Twenty-four metres in radius. Welcome aboard the Swallow.');
    await g.note('spin', 'coriolis'); if (!g.s.notes.includes('equivalence')) await g.note('equivalence'); await g.xp(25);
  } },
  { id: 'window', map: 'ring', at: [200, 0], main: true, name: ['Nhìn ra ngoài từ buồng lái', 'Look outside from the bridge'], when: (s) => has(s, 'ball'), async run(g) {
    await g.scene('sky');
    await g.say('tale', 'Sao dày đặc. Ở giữa có một chỗ trống, và sao quanh đó bị kéo thành những vòng cung.', 'Stars everywhere. In the middle, an empty place, and around it the stars are drawn out into arcs.');
    await g.say('me', 'Mặt Trời đâu?', 'Where is the Sun?');
    await g.say('co', 'Ngôi sao vàng sáng nhất, phía sau lưng bạn. Cách đây 612 lần khoảng cách từ Trái Đất tới nó. Hôm nay là mùa thu năm 2102.', 'The brightest yellow star, behind you. It is 612 times farther than Earth is from it. Today is autumn, 2102.');
    await g.note('au');
    await g.say('tale', 'Chỗ trống ấy kéo ký ức của bạn về, từng mảnh một.', 'That empty place pulls your memory back, piece by piece.');
    await g.say('me', 'Lữ Khách. Hố đen nặng bằng mười Sao Mộc, mà chỉ rộng 56 mét. Không ai nhìn thấy nó. Chỉ có một ngôi sao bỗng sáng lên trong ba ngày rồi tối lại.', 'The Wanderer. A black hole as heavy as ten Jupiters and only 56 metres across. Nobody saw it. A star simply brightened for three days, then faded.');
    await g.note('horizon', 'primordial', 'lensing');
    await g.say('me', 'Nó đang lao về nhà mình, 100 km mỗi giây.', 'It is heading for home at 100 km a second.');
    await g.say('co', 'Đúng vậy. Năm 2131 nó sẽ đi ngang Hệ Mặt Trời. Nó không nuốt Trái Đất đâu. Nó chỉ hất Trái Đất ra khỏi chỗ có nắng.', 'Correct. In 2131 it will pass through the Solar System. It will not swallow Earth. It will just fling Earth out of the sunlight.');
    await g.note('zone');
    await g.say('me', 'Còn những người khác trong đoàn?', 'And the rest of the crew?');
    await g.say('co', 'Có hai khoang ngủ nữa. Trên đường đi đã hỏng. Tôi đã thử mọi cách. Tôi rất tiếc.', 'There were two other pods. They failed on the way. I tried everything. I am very sorry.');
    const k = await g.ask(o('Bạn đã làm hết sức rồi, Cò', 'You did all you could, Cò', ['heart', 2]), o('Vậy còn mỗi mình tôi', 'So it is only me'), o('Kể tôi nghe tên họ', 'Tell me their names'));
    if (k === 0) { g.s.flags.co = 1; await g.say('co', 'Cảm ơn. Đã chín năm tôi chỉ nói chuyện với cái máy pha cà phê, và nó không nói được câu nào như thế.', 'Thank you. For nine years I have only had the coffee machine to talk to, and it never said anything like that.'); }
    if (k === 1) await g.say('co', 'Bạn và tôi. Tôi không tính là người, nhưng tôi biết pha cà phê.', 'You and me. I do not count as a person, but I do make coffee.');
    if (k === 2) { g.s.flags.co = 1; await g.say('co', 'Minh Khuê, phi công. Tomás, bác sĩ. Khuê hát dở. Tomás thua cờ thì hay đổ tại trọng lực. Tôi vẫn giữ giọng của họ.', 'Minh Khuê, pilot. Tomás, doctor. Khuê sang badly. When Tomás lost at chess he blamed the gravity. I still keep their voices.'); }
    await g.scene('none'); await g.xp(30);
  } },
  { id: 'mail', map: 'ring', at: [318, 1], main: true, name: ['Mở hộp thư ở phòng ăn', 'Open the mail in the galley'], when: (s) => has(s, 'window'), async run(g) {
    await g.say('co', 'Có thư. Hai lá, cùng một người gửi. Lá đầu tới từ chín năm trước.', 'You have mail. Two letters from the same person. The first came nine years ago.');
    await g.letter('l7'); await g.say('tale', 'Trong ngăn kéo có một con én giấy, màu cam đã phai. Một cánh bị gấp lệch.', 'In the drawer lies a paper swallow, its orange faded. One wing is folded crooked.');
    await g.say('me', 'Én. Em gái mình. Mình đã đi mà không nói với nó.', 'Én. My little sister. I left without telling her.');
    await g.letter('l16');
    const k = await g.ask(o('Trả lời: “Hai đây.”', 'Reply: “It’s me.”'), o('Trả lời: “Xin lỗi em.”', 'Reply: “I’m sorry.”'), o('Trả lời: “Hai tìm thấy con én rồi.”', 'Reply: “I found the swallow.”'));
    g.s.flags.reply = k + 1; await g.say('co', 'Đã gửi. Ba ngày rưỡi nữa em ấy nhận được. Ánh sáng cũng không đi nhanh hơn thế.', 'Sent. She will have it in three and a half days. Not even light can do better.');
    await g.xp(20);
  } },
  { id: 'spinup', map: 'ring', at: [262, -1], main: true, name: ['Chỉnh lại vành quay ở xưởng', 'Retune the ring in the workshop'], when: (s) => has(s, 'mail'), async run(g) {
    await g.say('co', 'Bạn thấy người nhẹ bẫng không? Vành đang quay chậm dần. Ổ trục khô dầu sau chín năm.', 'Do you feel light on your feet? The ring is slowing. Its bearing has run dry after nine years.');
    await g.puzzle('spin'); await g.say('co', 'Đúng một g. Cà phê đã chịu ở yên trong cốc.', 'Exactly one g. The coffee has agreed to stay in the cup.');
    await g.learn('spin', 'gas'); await g.note('angular'); await g.xp(30);
    await g.say('co', 'Còn một chuyện nhỏ. Khi vành tăng tốc, có dây điện bị đứt. Phòng thí nghiệm đang cháy.', 'One small matter. A cable snapped when the ring sped up. The lab is on fire.');
  } },
  { id: 'fire', map: 'ring', at: [60, 0], main: true, name: ['Dập lửa trong phòng thí nghiệm!', 'Put out the fire in the lab!'], when: (s) => has(s, 'spinup'), async run(g) {
    await g.learn('fire'); await g.fight('fire'); await g.note('fire', 'gas');
    await g.say('co', 'Hết cháy. Bạn vừa thở như người vừa chạy lên hai mươi tầng lầu.', 'The fire is out. You are breathing like someone who climbed twenty floors.');
    await g.say('co', 'Còn chuyện này, tôi định để lúc bạn khỏe hơn. Có một đốm sáng bay theo tàu mình. Từ bốn năm nay.', 'There is something I meant to save until you were stronger. A point of light has been following us. For four years.');
  } },
  { id: 'garden', map: 'ring', at: [128, 0], name: ['Khu vườn', 'The garden'], when: (s) => has(s, 'ball'), async run(g) {
    await g.say('tale', 'Rau muống, húng quế, một cây quất còi. Mùi đất ẩm làm mắt bạn cay cay.', 'Water spinach, basil, a scrawny kumquat tree. The smell of damp soil stings your eyes.');
    await g.say('co', 'Mọi thứ trong vũ trụ đều bừa bộn dần theo thời gian. Riêng khu vườn này gọn gàng hơn, vì tôi cho nó ánh sáng.', 'Everything in the universe gets messier over time. This garden gets tidier, because I give it light.');
    const k = await g.ask(o('Tưới cho cây quất', 'Water the kumquat tree'), o('Hái ít rau nấu canh', 'Pick some greens for soup'));
    if (k === 0) { g.s.flags.tree = 1; await g.say('co', 'Nó chưa ra quả lần nào. Khuê nói ở nhà bạn, Tết phải có quất.', 'It has never borne fruit. Khuê told me that where you come from, Tết needs a kumquat tree.'); } else { g.s.traits.body++; await g.say('tale', 'Canh nóng. Bạn thấy khỏe hẳn ra. (Thể lực +1)', 'Hot soup. You feel much stronger. (Body +1)'); }
    await g.note('entropy'); await g.xp(15);
  } },
  { id: 'radio', map: 'ring', at: [300, -3], name: ['Chiếc radio cũ', 'The old radio'], when: (s) => has(s, 'window'), async run(g) {
    await g.say('tale', 'Radio chỉ có tiếng rè.', 'The radio gives only static.');
    await g.say('co', 'Đừng tắt. Trong tiếng rè đó có một phần nhỏ là ánh sáng của vũ trụ lúc mới sinh. Nó đi 13,8 tỷ năm để làm phiền bạn ăn sáng.', 'Do not switch it off. A small part of that hiss is light from the newborn universe. It travelled 13.8 billion years to disturb your breakfast.');
    await g.note('cmb'); await g.xp(15);
  } },
  { id: 'co', map: 'ring', at: [188, -3], again: true, name: ['Nói chuyện với Cò', 'Talk to Cò'], when: (s) => has(s, 'window'), async run(g) {
    const s = g.s, k = await g.ask(o('Còn bao lâu nữa?', 'How long do we have?'), o('Bạn có sợ không?', 'Are you ever afraid?'), o('Thôi, tôi đi đây', 'Never mind'));
    if (k === 0) await g.say('co', `Còn ${Math.round(left(s))} năm. Lữ Khách cách Mặt Trời ${Math.round(distanceLeft(left(s)))} đơn vị thiên văn. Én giờ ${age(s)} tuổi.`, `${Math.round(left(s))} years. The Wanderer is ${Math.round(distanceLeft(left(s)))} astronomical units from the Sun. Én is ${age(s)} now.`);
    if (k === 1) await g.say('co', s.flags.co ? 'Có. Tôi sợ ngày bạn thôi hỏi tôi những câu như vậy.' : 'Tôi là máy tính. Tôi chỉ chạy lại phép tính nhiều lần hơn cần thiết. Vào ban đêm.', s.flags.co ? 'Yes. I am afraid of the day you stop asking me things like that.' : 'I am a computer. I merely repeat calculations more often than necessary. At night.');
  } },

  /* ================= 2. Somebody in the dark ================= */
  { id: 'signal', map: 'ring', at: [200, 0], main: true, name: ['Xem đốm sáng từ buồng lái', 'Watch the light from the bridge'], when: (s) => has(s, 'fire'), async run(g) {
    g.s.chapter = 2; await g.card(2, ['Người trong tối', 'Somebody in the dark'], ['Bốn năm đi bên cạnh', 'Four years alongside']); await g.scene('sky');
    await g.say('tale', 'Đốm sáng chớp hai lần. Nghỉ. Ba lần. Nghỉ. Năm lần. Nghỉ. Bảy lần.', 'The light blinks twice. Pause. Three times. Pause. Five. Pause. Seven.');
    await g.say('me', 'Sao xung thì chớp đều. Cái này đang… chờ mình.', 'A pulsar would be steady. This one is… waiting for me.');
    await g.puzzle('hello'); await g.note('primes', 'hydrogen', 'fermi');
    await g.say('co', 'Bạn vừa nói chuyện với một sinh vật ngoài Trái Đất. Tôi đã ghi lại giờ. Cũng ghi luôn là tóc bạn đang dựng ngược.', 'You have just spoken with someone from beyond Earth. I noted the time. I also noted that your hair is standing on end.');
    await g.say('tale', 'Đốm sáng lao lại gần, mừng quá đà. Động cơ bên trái của Cánh Én giật mình tránh sang bên.', 'The light rushes closer, far too happy. The Swallow’s left engine lurches to dodge it.');
    await g.scene('none'); await g.fight('tumble'); await g.note('newton3'); await g.learn('doppler');
    await g.say('co', 'Khách đang đợi ở cửa khoang. Theo tôi thì họ đang xin lỗi, hoặc đang cháy.', 'Our guest is waiting at the airlock. I believe they are apologising, or on fire.'); await g.xp(20);
  } },
  { id: 'meet', map: 'ring', at: [270, 2], main: true, name: ['Mở cửa khoang', 'Open the airlock'], when: (s) => has(s, 'signal'), async run(g) {
    g.s.flags.dom = 1;
    await g.say('tale', 'Một cụm sáng trôi vào, to bằng một đứa trẻ. Những dải mỏng quanh nó đổi màu như đang chọn từ.', 'A cluster of light drifts in, about the size of a child. Thin ribbons around it change colour, as if choosing words.');
    await g.say('co', 'Tôi học màu của họ bốn năm rồi. Để tôi dịch.', 'I have been studying their colours for four years. Allow me to translate.');
    await g.say('dom', 'Xin lỗi vì cú đẩy. Tôi vui quá, mà vui thì nặng.', 'I am sorry about the push. I was very glad, and gladness is heavy.');
    const k = await g.ask(o('Chìa tay ra', 'Hold out a hand', ['heart', 2]), o('Hỏi họ là ai', 'Ask who they are'), o('Lùi lại một bước', 'Take a step back'));
    if (k === 0) { g.s.flags.trust = 1; await g.say('tale', 'Một dải sáng quấn quanh ngón tay bạn. Ấm như ly trà.', 'A ribbon of light curls around your finger. It is as warm as a cup of tea.'); }
    await g.say('dom', k === 2 ? 'Bạn lùi một bước, tôi cũng lùi một bước. Giờ hai ta bằng nhau.' : 'Tên tôi là một màu mà mắt bạn không thấy. Bạn đặt tên khác cho tôi đi.', k === 2 ? 'You took one step back, so I take one too. Now we are even.' : 'My name is a colour your eyes cannot see. Please give me another.');
    await g.say('me', 'Ở quê tôi, trong đêm hè có những con bọ nhỏ biết phát sáng. Tôi gọi bạn là Đóm nhé.', 'Where I come from, little beetles glow on summer nights. I will call you Đóm. It means firefly.');
    await g.say('dom', 'Đóm. Tôi thích. Đóm cũng đi theo Lữ Khách. Đóm biết cách đẩy nó đi. Nhưng trước hết phải tới một nơi đang bay quanh nó.', 'Đóm. I like it. Đóm follows the Wanderer too. Đóm knows how to push it away. But first we must visit a place that circles it.');
    await g.say('me', 'Sao bạn biết cách đẩy nó?', 'How do you know how to push it?');
    await g.say('tale', 'Mọi dải sáng quanh Đóm cùng tối đi một nhịp.', 'All of Đóm’s ribbons go dark for one beat.'); await g.say('dom', 'Đóm sẽ kể. Chưa phải bây giờ.', 'Đóm will tell you. Not yet.');
    await g.learn('orbit'); await g.xp(30);
  } },
  { id: 'chart', map: 'ring', at: [200, 0], main: true, name: ['Lập đường bay tới hành tinh tối', 'Plot a course to the dark planet'], when: (s) => has(s, 'meet'), async run(g) {
    await g.say('co', 'Có một hành tinh đang quay quanh Lữ Khách, không ngôi sao nào sưởi cho nó. Chúng ta đang ở quỹ đạo thấp hơn.', 'A planet circles the Wanderer with no star to warm it. We are in a lower orbit.');
    await g.say('dom', 'Muốn lên cao thì đẩy hai lần. Đừng ngắm vào nó. Hãy ngắm vào chỗ nó sắp tới.', 'To climb, push twice. Do not aim at it. Aim where it is going to be.');
    await g.puzzle('orbit'); await g.note('orbit', 'rocket'); await g.learn('shield', 'far');
    await g.say('co', 'Đang vào vùng bụi. Tôi nói “bụi” cho nhẹ nhàng.', 'Entering the dust. I say “dust” to keep the mood light.');
    await g.fight('breach'); await g.note('kinetic', 'doppler'); await g.learn('heat'); await g.years(1); await g.xp(30);
    g.s.chapter = 3; await g.card(3, ['Thế giới không mặt trời', 'A world without a sun'], ['Âm 230 độ', 'Minus 230 degrees']); await g.go('ice', [0, 34]);
    await g.say('dom', 'Ở đây từng có nắng. Đóm sẽ đi cùng bạn.', 'There used to be sunlight here. Đóm will walk with you.');
  } },
  { id: 'dom', map: 'ring', at: [150, 2], again: true, name: ['Nói chuyện với Đóm', 'Talk to Đóm'], when: (s) => !!s.flags.dom && !has(s, 'last'), async run(g) {
    const k = await g.ask(o('Bạn ăn gì?', 'What do you eat?'), o('Một mình bốn năm có buồn không?', 'Was it lonely, those four years?'), o('Có phải ngoài kia đông người lắm không?', 'Are there many others out there?'));
    if (k === 0) await g.say('dom', 'Ánh sáng. Đèn trong vườn của Cò có vị hơi nhạt, nhưng Đóm không chê, vì lịch sự.', 'Light. The lamps in Cò’s garden taste a little bland, but Đóm does not complain, out of politeness.');
    if (k === 1) await g.say('dom', 'Đóm thấy đèn phòng bạn tắt suốt bốn năm. Đêm nào Đóm cũng chúc ngủ ngon.', 'For four years Đóm saw your lamp was off. Every night Đóm said good night anyway.');
    if (k === 2) { await g.say('dom', 'Vũ trụ như một khu chợ đêm quá rộng. Có nhiều quầy, nhưng ai cũng tưởng chỉ mình còn mở cửa.', 'The universe is a night market that is far too large. There are many stalls, and each one thinks it is the only one still open.'); }
  } },

  /* ================= 3. A world without a sun ================= */
  { id: 'pillar', map: 'ice', at: [-18, 6], main: true, name: ['Cột đá phát sáng', 'The glowing pillar'], when: () => true, async run(g) {
    await g.say('tale', 'Cột cao gấp ba người bạn. Trên mặt khắc một vòng tròn lớn, quanh nó là sáu vòng nhỏ. Một vòng bị gạch đi.', 'The pillar stands three times your height. A large circle is carved on it, with six small ones around. One is crossed out.');
    await g.say('me', 'Một ngôi sao và sáu hành tinh. Rồi mất một.', 'A star and six planets. Then one was lost.');
    await g.say('dom', 'Khi có vật nặng bay ngang, hành tinh nào xui thì bị hất ra. Đây là hành tinh bị xui.', 'When something heavy passes by, an unlucky planet gets thrown out. This is the unlucky one.');
    await g.note('rogue'); await g.xp(20);
  } },
  { id: 'cold', map: 'ice', at: [-34, -22], main: true, name: ['Băng qua cánh đồng nitơ', 'Cross the nitrogen field'], when: (s) => has(s, 'pillar'), async run(g) {
    await g.say('co', 'Nhiệt độ ngoài bộ đồ là âm 230 độ. Trong bộ đồ là hai mươi, và đang giảm.', 'It is minus 230 outside your suit. Inside it is twenty, and falling.');
    await g.fight('cold'); await g.note('heat'); await g.learn('rest'); await g.say('dom', 'Đứng gần Đóm một chút. Đóm ấm mà.', 'Stand closer to Đóm. Đóm is warm.'); await g.note('hibernation');
  } },
  { id: 'city', map: 'ice', at: [6, -52], main: true, name: ['Thành phố dưới băng', 'The city in the ice'], when: (s) => has(s, 'cold'), async run(g) {
    await g.say('tale', 'Dưới lớp băng trong vắt là những mái vòm, những con đường, và những cụm sáng nhỏ đã tắt.', 'Beneath the clear ice are domes, streets, and small clusters of light that have gone out.');
    await g.say('me', 'Đóm. Đây là người của bạn.', 'Đóm. These are your people.');
    await g.say('dom', 'Phải.', 'Yes.');
    await g.say('tale', 'Bức tường cuối cùng có hình hai hố đen quay quanh nhau, nhập làm một, rồi văng đi như viên đá bị ném. Đường kẻ của nó chạy thẳng tới một ngôi sao vàng.', 'The last wall shows two black holes circling each other, becoming one, and flying off like a thrown stone. The line runs straight to a yellow star.');
    await g.say('dom', 'Ngày xưa Lữ Khách tới nhà Đóm. Nó cướp mất hành tinh này. Tổ tiên Đóm đẩy nó đi để cứu phần còn lại. Họ không nhìn xem phía bên kia có ai không.', 'Long ago the Wanderer came to Đóm’s home and stole this planet. Our ancestors pushed it away to save the rest. They did not look to see who lived on the other side.');
    await g.say('dom', 'Phía bên kia là nhà bạn. Đóm đi theo để sửa lại. Đóm sợ nói ra thì bạn không cho Đóm vào.', 'On the other side was your home. Đóm followed it to put things right. Đóm was afraid that if you knew, you would not open the door.');
    const k = await g.ask(o('Các người đã ném nó vào chúng tôi!', 'You threw it at us!'), o('Tổ tiên bạn cũng chỉ muốn sống', 'Your ancestors only wanted to live', ['heart', 3]), o('Bạn đã đi cả quãng đường này để sửa. Vậy là đủ', 'You came all this way to fix it. That is enough'));
    g.s.flags.forgave = k ? 1 : 0;
    if (k === 0) { await g.say('tale', 'Đóm không cãi. Nó thu mình nhỏ lại, và đi sau bạn mười bước.', 'Đóm does not argue. It shrinks small, and follows ten steps behind you.'); await g.say('co', 'Bạn có quyền giận. Nhưng cho tôi ghi chú: nó vẫn đi sau bạn.', 'You have every right to be angry. Let me just note that it is still following you.'); }
    else await g.say('dom', 'Ở nhà Đóm, tha thứ có màu giống hệt bình minh. Bạn đang có màu đó.', 'Where Đóm comes from, forgiveness is the colour of dawn. You are that colour now.');
    await g.say('me', 'Hai hố đen nhập làm một thì bị giật lùi. Nếu làm lại lần nữa, ta có thể đẩy Lữ Khách sang hướng khác.', 'When two black holes merge, the new one recoils. If we do it again, we can push the Wanderer another way.');
    await g.say('dom', 'Cần một hố đen nhỏ. Người nhà Đóm giữ một cái, gọi là Hạt Mầm. Nó ở bên kia Cổng.', 'We need a small black hole. Đóm’s people keep one, called the Seed. It is beyond the Gate.');
    await g.note('tides', 'waves', 'recoil'); await g.learn('tide'); await g.xp(50); await g.go('ring', [200, 0]);
  } },
  { id: 'toy', map: 'ice', at: [38, -14], name: ['Vật nhỏ trong tuyết', 'Something small in the snow'], when: () => true, async run(g) {
    await g.say('tale', 'Một vòng tròn bằng thủy tinh, vừa tay trẻ con. Bạn xoay nó, và nó phát ra đúng sáu nốt nhạc.', 'A glass ring made for small hands. You turn it, and it plays exactly six notes.');
    await g.say('dom', 'Đồ chơi. Mỗi nốt là một hành tinh. Bây giờ người ta chỉ dạy năm nốt.', 'A toy. Each note is a planet. These days we only teach five.');
    const k = await g.ask(o('Đưa nó cho Đóm', 'Give it to Đóm'), o('Đặt lại chỗ cũ', 'Put it back where it was')); g.s.flags.toy = k ? 0 : 1; g.s.traits.heart++;
    await g.say('tale', k ? 'Bạn phủ tuyết lại lên nó, thật nhẹ. (Tấm lòng +1)' : 'Đóm ôm chiếc vòng, và sáng lên cả sáu màu. (Tấm lòng +1)', k ? 'You cover it with snow again, gently. (Heart +1)' : 'Đóm hugs the ring and glows in all six colours. (Heart +1)'); await g.xp(20);
  } },
  { id: 'vent', map: 'ice', at: [44, 26], name: ['Khe nứt bốc hơi', 'A steaming crack'], when: () => true, async run(g) {
    await g.say('tale', 'Hơi nước phun lên rồi đóng băng ngay trên đầu bạn, rơi xuống như bụi kim cương.', 'Steam shoots up and freezes above your head, falling back like diamond dust.');
    await g.say('co', 'Bên dưới có nước lỏng. Lòng hành tinh vẫn còn nóng. Biết đâu dưới đó vẫn có người đang sống mà chẳng cần mặt trời.', 'There is liquid water below. The planet is still warm inside. Perhaps something down there lives perfectly well without a sun.');
    await g.say('dom', 'Đóm sẽ kể ở nhà. Mọi người sẽ muốn quay lại xem.', 'Đóm will tell them at home. They will want to come and look.'); g.s.flags.vent = 1; await g.xp(20);
  } },

  /* ================= 4. The edge of the well ================= */
  { id: 'gate', map: 'ring', at: [200, 0], main: true, name: ['Tìm đường tới Cổng', 'Find the way to the Gate'], when: (s) => has(s, 'city'), async run(g) {
    await g.say('co', 'Ở đây không có bản đồ. Nhưng có sao xung. Mỗi ngôi gõ một nhịp riêng, và nhịp tới sớm hay muộn cho biết ta đang ở đâu.', 'There are no maps out here. But there are pulsars. Each keeps its own beat, and whether a beat comes early or late tells us where we are.');
    await g.puzzle('pulsar'); await g.note('pulsar', 'darkmatter'); await g.scene('gate');
    await g.say('tale', 'Cổng không phải là một cái lỗ. Nó là một quả cầu, và trong quả cầu có một bầu trời khác.', 'The Gate is not a hole. It is a sphere, and inside the sphere there is another sky.'); await g.note('wormhole', 'gate');
    await g.say('dom', 'Bạn nghe kỹ. Nhà Đóm nằm sát một hố đen khổng lồ. Ở đó thời gian đi rất chậm. Một giờ của mình là nhiều năm của em bạn.', 'Listen well. Đóm’s home is close to a giant black hole. Time goes very slowly there. One hour for us is many years for your sister.');
    await g.ask(o('Vậy ta đi thật nhanh', 'Then we go fast'), o('Én sẽ hiểu', 'Én will understand')); await g.say('me', 'Đi thôi.', 'Let’s go.');
    g.s.chapter = 4; await g.card(4, ['Bờ giếng thời gian', 'The edge of the well'], ['Một giờ bằng tám năm', 'One hour, eight years']); await g.go('shore', [0, 40]); await g.note('dilation', 'locked');
    await g.say('co', 'Đồng hồ ở nhà bắt đầu chạy. Tôi khuyên bạn đừng dừng lại ngắm cảnh. Dù cảnh rất đẹp.', 'The clocks at home are racing. I advise you not to stop for the view. Although it is a very fine view.');
  } },
  { id: 'glare', map: 'shore', at: [-20, 4], main: true, name: ['Băng qua bãi thủy tinh', 'Cross the glass beach'], when: () => true, async run(g) {
    await g.say('dom', 'Hố đen gom ánh sáng cả bầu trời lại. Khi nó quét qua, phải nấp.', 'The black hole gathers the light of the whole sky. When it sweeps past, we hide.');
    await g.fight('glare'); await g.note('inverse'); await g.learn('time');
  } },
  { id: 'seed', map: 'shore', at: [4, -46], main: true, name: ['Xin Hạt Mầm', 'Ask for the Seed'], when: (s) => has(s, 'glare'), async run(g) {
    await g.say('tale', 'Hàng trăm cụm sáng đứng quanh một quả cầu. Bên trong là một chấm đen nhỏ, và mọi tia sáng gần nó đều cong đi.', 'Hundreds of clusters of light stand around a sphere. Inside is a tiny black dot, and every ray near it bends.');
    await g.say('dom', 'Họ nói: Hạt Mầm giữ cho Cổng mở. Mang nó đi thì Cổng sẽ đóng, mãi mãi.', 'They say: the Seed holds the Gate open. Take it, and the Gate will close for good.');
    await g.say('me', 'Vậy là ai ở bên nào sẽ ở lại bên đó.', 'So whoever is on one side stays on that side.');
    const k = await g.ask(o('Kể cho họ nghe về Én', 'Tell them about Én', ['heart', 3]), o('Cho họ xem phép tính', 'Show them the calculation', ['mind', 3]), o('Cúi đầu và xin', 'Bow, and ask'));
    await g.say('tale', ['Bạn kể về con én giấy gấp lệch một cánh. Từng cụm sáng một đổi sang màu cam.', 'Bạn viết lên cát thủy tinh. Họ sửa giúp bạn một dấu trừ, rồi cùng sáng lên.', 'Bạn cúi đầu thật lâu. Khi ngẩng lên, cả vòng người cũng đang cúi.'][k], ['You tell them about a paper swallow with one crooked wing. One by one, the clusters turn orange.', 'You write in the glass sand. They correct one minus sign for you, then all light up.', 'You bow for a long time. When you look up, the whole circle is bowing too.'][k]);
    await g.say('dom', 'Họ nói: ngày xưa chúng tôi không nhìn. Lần này hãy nhìn giùm chúng tôi.', 'They say: long ago, we did not look. This time, please look for us.');
    await g.years(8); await g.note('hawking', 'twins'); await g.xp(50); await g.go('ring', [318, 0]);
    g.s.chapter = 5; await g.card(5, ['Cú giật', 'The kick'], [`Năm ${Math.floor(g.s.year)}`, `The year ${Math.floor(g.s.year)}`]);
  } },
  { id: 'elder', map: 'shore', at: [36, -8], name: ['Người già bên hố đen (mất 4 năm)', 'The elder by the well (costs 4 years)'], when: () => true, async run(g) {
    await g.say('dom', 'Người này nhớ lần đẩy trước. Nhưng người già nói chậm. Ở nhà bạn sẽ trôi qua bốn năm.', 'This one remembers the last push. But elders speak slowly. Four years will pass at your home.');
    if (await g.ask(o('Ở lại nghe', 'Stay and listen'), o('Không, phải đi ngay', 'No, we must go'))) { await g.say('dom', 'Đóm hiểu.', 'Đóm understands.'); return; }
    await g.say('tale', 'Người già kể: hai hố đen bằng nhau thì không giật. Lệch cỡ mới giật. Mạnh nhất là khi cái nhỏ nặng khoảng một phần ba cái lớn.', 'The elder says: equal holes give no kick. Only unequal ones do, and the strongest comes when the small one weighs about a third of the large one.');
    await g.say('tale', 'Rồi người ấy dạy bạn cách lấy năng lượng từ chính hố đen đang quay. (Trí tuệ +2)', 'Then the elder teaches you how to draw energy from a spinning black hole itself. (Mind +2)');
    g.s.traits.mind += 2; g.s.flags.elder = 1; await g.years(4); await g.note('penrose'); await g.xp(30);
  } },
  { id: 'lamps', map: 'shore', at: [-42, -26], name: ['Vườn ánh sáng (mất 4 năm)', 'The garden of light (costs 4 years)'], when: () => true, async run(g) {
    await g.say('dom', 'Mầm sáng. Trồng ở đâu cũng mọc, không cần mặt trời. Nhặt chúng mất một lúc. Một lúc là bốn năm.', 'Light seeds. They grow anywhere, with no sun. Gathering them takes a moment. A moment is four years.');
    if (await g.ask(o('Nhặt một ít mang về', 'Gather some to take home'), o('Không đủ thời gian', 'There isn’t time'))) return;
    await g.say('tale', 'Bạn gói mầm sáng vào túi áo, cạnh con én giấy. (Thể lực +1, Tấm lòng +1)', 'You tuck the seeds in your pocket, next to the paper swallow. (Body +1, Heart +1)');
    g.s.traits.body++; g.s.traits.heart++; g.s.flags.lamps = 1; await g.years(4); await g.xp(30);
  } },

  /* ================= 5. The kick ================= */
  { id: 'years', map: 'ring', at: [318, 1], main: true, name: ['Mở những lá thư đã chờ', 'Open the letters that waited'], when: (s) => has(s, 'seed'), async run(g) {
    await g.say('co', 'Có thư. Bạn nên ngồi xuống.', 'You have mail. You should sit down.');
    await g.letter('l20'); await g.letter('l25'); await g.letter('late');
    await g.say('tale', 'Với bạn, mới có một buổi chiều.', 'For you, it has been one afternoon.');
    if (g.s.flags.tree) { await g.say('co', 'Tôi biết lúc này không hợp lắm. Nhưng cây quất ra quả rồi. Một quả.', 'I know this is not the best time. But the kumquat tree has fruit. One.'); g.s.traits.heart++; }
    await g.xp(30);
  } },
  { id: 'call', map: 'ring', at: [200, 0], main: true, name: ['Gọi cho Én', 'Call Én'], when: (s) => has(s, 'years'), async run(g) {
    await g.say('me', 'Én. Hai đây.', 'Én. It’s me.'); await g.say('tale', 'Bạn chờ. Tín hiệu đi mấy ngày, rồi về mấy ngày.', 'You wait. Days for the signal to go, days for it to return.');
    await g.say('en', 'Em biết ngay mà. Em nói với họ rồi. Em nói rồi mà.', 'I knew it. I told them. I told them.');
    await g.say('en', g.s.flags.reply === 3 ? 'Hai còn giữ con én không? Lúc đó em gấp lệch một cánh, giờ nghĩ lại vẫn tức.' : 'Hai nói chuyện vẫn y như hồi em bảy tuổi. Còn em thì lớn bằng Hai rồi.', g.s.flags.reply === 3 ? 'Do you still have the swallow? I folded one wing crooked and it bothers me to this day.' : 'You sound just the way you did when I was seven. And I’ve grown as old as you.');
    await g.say('en', 'Gửi số liệu đây. Cả đài đang thức. Có mấy trăm đài khác cũng đang thức. Một cánh én không làm nên mùa xuân, nên tụi em đem cả đàn tới.', 'Send the numbers. The whole observatory is awake, and hundreds of others too. One swallow doesn’t make a spring, so we brought the flock.');
    await g.say('en', 'Còn điều này nữa. Tụi em tìm ra một ngôi sao gần đường bay, quanh nó có dấu hiệu sự sống. Hai đừng đẩy Lữ Khách về phía đó.', 'One more thing. We found a star near the path with signs of life around it. Don’t push the Wanderer that way.');
    await g.say('dom', 'Lần này, chúng ta nhìn trước.', 'This time, we look first.');
    await g.puzzle('recoil'); await g.learn('wave'); await g.xp(50);
    await g.say('en', 'Số của Hai khớp với số của em. Hai làm đi. Em ở đây.', 'Your numbers match mine. Do it, Hai. I’m right here.');
  } },
  { id: 'last', map: 'ring', at: [270, 1], main: true, name: ['Thả Hạt Mầm', 'Release the Seed'], when: (s) => has(s, 'call'), async run(g) {
    await g.say('dom', 'Khi Hạt Mầm rời tàu, Cổng sẽ đóng sau một giờ. Ai muốn về phía nào phải chọn.', 'Once the Seed leaves the ship, the Gate closes within the hour. Each of us must choose a side.');
    if (!g.s.flags.forgave) { await g.say('me', 'Đóm. Hôm đó tôi giận. Tôi vẫn mừng vì bạn đã gõ cửa.', 'Đóm. I was angry that day. I’m still glad you knocked.'); await g.say('dom', 'Đóm biết. Màu của bạn nói trước miệng bạn từ lâu rồi.', 'Đóm knows. Your colours said so long before your mouth did.'); }
    await g.say('co', 'Hạt Mầm đã thả. Hai hố đen đang quay quanh nhau. Tôi xin phép dùng một từ không chuyên môn: ôi.', 'The Seed is away. The two holes are circling. Allow me one unscientific word: oh.');
    await g.fight('merge'); await g.scene('merge'); await g.note('emc2');
    await g.say('tale', 'Không có tiếng động nào. Chỉ có cả con tàu, cả máu trong người bạn, ngân lên một nốt cao dần rồi tắt.', 'There is no sound. Only the whole ship, and the blood in your body, ringing with one rising note that stops.');
    await g.say('co', 'Lữ Khách đang đổi hướng. Nó sẽ đi ngang rất xa Mặt Trời. Trái Đất ở lại. Tôi đã tính lại mười một nghìn lần.', 'The Wanderer is turning. It will pass far from the Sun. Earth stays. I have checked eleven thousand times.');
    await g.scene('none');
    await g.say('dom', 'Cổng còn mở thêm mấy phút. Bên kia chưa có ai kể cho mọi người nghe về Trái Đất.', 'The Gate is open a few minutes more. Over there, nobody has yet told them about Earth.');
    const k = await g.ask(o('Về nhà với Én', 'Go home to Én'), o('Đi cùng Đóm qua Cổng', 'Go through the Gate with Đóm'));
    if (k === 0) {
      await g.say('dom', 'Vậy là chào nhau. Ở nhà Đóm không có màu cho từ này, vì chưa ai đi xa đến thế.', 'Then this is goodbye. We have no colour for that word, for nobody has ever gone so far.');
      await g.say('me', g.s.flags.toy ? 'Nhớ chơi đủ sáu nốt nhé.' : 'Tối nào tôi cũng sẽ bật đèn.', g.s.flags.toy ? 'Remember to play all six notes.' : 'I will leave a lamp on every night.'); await g.years(6); await g.scene('home'); await g.finish('home');
    } else {
      await g.say('me', 'Én à. Hai không về được đâu. Nhưng mùa xuân vẫn tới.', 'Én. I’m not coming back. But the spring is.'); await g.say('en', 'Em biết. Em nghe giọng Hai là biết. Hai đi đi, rồi kể cho họ nghe về tụi em.', 'I know. I could hear it in your voice. Go on. Tell them about us.');
      await g.scene('beyond'); await g.finish('beyond');
    }
  } },
];

/** The closing words depend on what you did on the way. */
export function ending(s: Save): { title: Pair; text: Pair[] } {
  const a = age(s), text: Pair[] = [];
  if (s.end === 'home') {
    text.push([`Năm ${Math.floor(s.year)}. Én ${a} tuổi, ra đón bạn ở bãi đáp. Em ấy lớn tuổi hơn bạn rồi, và vẫn gọi bạn là Hai.`, `The year ${Math.floor(s.year)}. Én is ${a}, waiting at the landing field. Your little sister is older than you now, and still calls you Hai.`]);
    if (s.flags.tree) text.push(['Cây quất đi cùng bạn suốt chuyến về. Tết năm đó nó ra mười một quả.', 'The kumquat tree came all the way back with you. That Tết it bore eleven fruits.']);
    if (s.flags.lamps) text.push(['Mầm sáng mọc được ở vùng cực. Người ta trồng nó dọc những con đường tối.', 'The light seeds grew near the poles. People planted them along dark roads.']);
    text.push(['Đêm đầu tiên, bạn để một ngọn đèn sáng ngoài hiên.', 'On the first night, you leave a lamp lit on the porch.']);
  } else {
    text.push(['Cổng khép lại sau lưng bạn. Bầu trời bên này có một hố đen to như ngọn núi, và hàng trăm người đang đợi nghe kể chuyện.', 'The Gate closes behind you. The sky here holds a black hole as large as a mountain, and hundreds are waiting for a story.']);
    text.push(s.flags.toy ? ['Đóm mở lời bằng chiếc vòng thủy tinh. Đủ cả sáu nốt.', 'Đóm begins with the glass ring. All six notes.'] : ['Bạn mở lời bằng một con én giấy, gấp lệch một cánh.', 'You begin with a paper swallow, one wing crooked.']);
    if (s.flags.vent) text.push(['Một đoàn đã lên đường trở lại hành tinh tối, để xem ai đang sống dưới lớp băng.', 'An expedition has set out for the dark planet, to see who lives under the ice.']);
    text.push([`Ở Trái Đất, Én viết thư mỗi mùa xuân, dù biết không ai nhận được. Mùa xuân nào cũng tới.`, 'On Earth, Én writes every spring, knowing no one can receive it. Every spring comes.']);
  }
  text.push(['Một cánh én không làm nên mùa xuân. Nhưng phải có cánh én đầu tiên.', 'One swallow does not make a spring. But there has to be a first one.']);
  return { title: s.end === 'home' ? ['Mùa xuân', 'Spring'] : ['Bên kia Cổng', 'Beyond the Gate'], text };
}
