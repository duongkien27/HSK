/* Màn 1 "Bữa sáng" (HSK1): mua đồ ăn sáng giúp 白家月. Lời thoại ngăn từ bằng dấu |, mỗi từ tra trong WORDS. */
import * as T from '../assets/vendor/three-games.min.js';

export const PLACE = 'shop', VOICE = '', TITLE = 'Bữa sáng', BEST_KEY = 'hsk_town_breakfast_best_v1';
export const START = 7 * 60 + 30, LIMIT = 8 * 60, MINUTE = 13; // 13 giây thật = 1 phút trong game
export const SPAWN = [-14, 17.6, Math.PI];

const PI = Math.PI;
// stand: chỗ đứng khi nói; reach/from: đứng nói qua quầy, bàn; path: đi dạo
export const CAST = {
  bai: { model: 'baijiayue', name: '白家月', label: '白家月', at: [-12.3, 11.4], yaw: 0.35, pitch: 1.3 },
  ye: { model: 'grandpa', name: '刘爷爷', label: '刘爷爷', at: [-18.4, 13.2], yaw: 1.2, pitch: 0.7, act: Object.assign((t) => (Math.sin(t * 0.8) > 0 ? 'big' : 'open'), { both: true }) },
  uncle: { model: 'uncle', name: '路人', label: 'Người đi đường', at: [-10.9, 0.9], yaw: 0.6, pitch: 0.85 },
  aunt: { model: 'aunt', name: '张阿姨', label: '张阿姨', at: [5.6, 5.15], yaw: PI, pitch: 1.05, reach: 1.9, from: [5.4, 3.25] },
  clerk: { model: 'clerk_f', name: '售货员', label: 'Người bán hàng', at: [15.8, -9.15], yaw: 0, pitch: 1.2, reach: 1.6, from: [15.7, -7.5], camSide: -1 },
  walker: { model: 'yangtongle', name: '同学', label: 'Bạn học', at: [-20, -1.6], yaw: PI / 2, pitch: 1, path: [[24, -1.6], [24, 1.2], [-23, 1.2], [-23, -1.6]] },
};

export const WORDS = Object.fromEntries(`早上好 zǎoshang_hǎo chào buổi sáng
你好 nǐ_hǎo xin chào
您好 nín_hǎo xin chào (lịch sự)
再见 zàijiàn tạm biệt
你 nǐ bạn
您 nín ông, bà, ngài (lịch sự)
我 wǒ tôi
我们 wǒmen chúng ta
他 tā anh ấy
要 yào muốn, cần
我要 wǒ_yào tôi muốn
去 qù đi
哪儿 nǎr đâu, chỗ nào
在 zài ở
还 hái vẫn, còn
没 méi chưa, không
没有 méiyǒu không có, hết
吃 chī ăn
喝 hē uống
早饭 zǎofàn bữa sáng
能 néng có thể
帮 bāng giúp
买 mǎi mua
吗 ma (từ để hỏi) không?
呢 ne còn… thì sao?
吧 ba (gợi ý) nhé, đi
好 hǎo tốt, được
好的 hǎo_de được, vâng
什么 shénme cái gì
想 xiǎng muốn
也 yě cũng
不 bù không
一 yī một
两 liǎng hai (đi với lượng từ)
十 shí mười
五 wǔ năm
个 gè cái, quả (lượng từ)
杯 bēi cốc, ly
和 hé và
牛奶 niúnǎi sữa bò
面包 miànbāo bánh mì
鸡蛋 jīdàn trứng gà
苹果 píngguǒ táo
包子 bāozi bánh bao
给 gěi đưa, cho
块 kuài đồng, tệ
钱 qián tiền
三十 sānshí ba mươi
八点 bā_diǎn tám giờ
点 diǎn giờ
八十 bāshí tám mươi
三 sān ba
问 wèn hỏi
哈哈 hāha ha ha
上课 shàngkè vào học
现在 xiànzài bây giờ
就 jiù ngay
请 qǐng xin mời, làm ơn
再 zài lại, nữa
说 shuō nói
一遍 yí_biàn một lần
知道 zhīdào biết
问问 wènwen hỏi thử
别人 biérén người khác
请问 qǐngwèn xin hỏi
商店 shāngdiàn cửa hàng
医院 yīyuàn bệnh viện
旁边 pángbiān bên cạnh
前面 qiánmiàn phía trước
那儿 nàr đằng kia
那个 nàge cái kia
大楼 dàlóu tòa nhà lớn
就是 jiùshì chính là
很 hěn rất
看 kàn nhìn
谢谢 xièxie cảm ơn
不客气 bú_kèqi không có gì
对不起 duìbuqǐ xin lỗi
没关系 méi_guānxi không sao
听懂 tīngdǒng nghe hiểu
谁 shéi ai
学生 xuésheng học sinh
今天 jīntiān hôm nay
天气 tiānqì thời tiết
是 shì là
是不是 shì_bu_shì phải không
我说的 wǒ_shuō_de điều tôi nói
太 tài quá
多 duō nhiều
这么 zhème như thế này
了 le rồi
几 jǐ mấy
多少 duōshao bao nhiêu
一共 yígòng tổng cộng
有 yǒu có
那 nà vậy thì
拿 ná lấy
对 duì đúng
这 zhè đây
这个 zhège cái này
的 de của
贵 guì đắt
好吃 hǎochī ngon
回来 huílai quay về
为什么 wèishénme tại sao
喜欢 xǐhuan thích
一起 yìqǐ cùng nhau
真 zhēn thật là
已经 yǐjīng đã
快 kuài mau
等 děng đợi
还要 hái_yào còn muốn
找 zhǎo tìm
怎么 zěnme sao, thế nào
都 dōu đều
小城 Xiǎochéng tên khu phố
家月 Jiāyuè tên bạn 白家月`.split('\n').map((l) => { const [w, p, ...v] = l.split(' '); return [w, [p.replace(/_/g, ' '), v.join(' ')]]; }));

const D = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'], PD = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
/* Số tiền, số lượng sinh ra trong lúc chơi: đăng ký luôn vào từ điển */
export function num(n, count = false) {
  if (n === 2 && count) return '两';
  const t = Math.floor(n / 10), o = n % 10, w = n < 10 ? D[n] : `${t > 1 ? D[t] : ''}十${o ? D[o] : ''}`, p = n < 10 ? PD[n] : `${t > 1 ? PD[t] : ''}shí${o ? PD[o] : ''}`;
  if (!WORDS[w]) WORDS[w] = [p, String(n)]; return w;
}

const MILK = 8, EGG = 2;
const cups = (g, n) => { g.S.wide = n > 0; const [x, y, z] = g.world.spots.counter, L = g.S.cups = g.S.cups || []; while (L.length > n) { const c = L.pop(); c.visible = false; } while (L.length < n) { const i = L.length; if (!POOL[i]) { POOL[i] = makeCup(); g.world.live.add(POOL[i]); } const c = POOL[i]; c.position.set(x - 0.62 + (i % 5) * 0.16, y, z + 0.1 - Math.floor(i / 5) * 0.2); c.visible = true; L.push(c); g.pop(c.position.x, y + 0.1, c.position.z, '#ffffff'); } };
let POOL = [];
export const makeCup = () => { const o = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(0.052, 0.04, 0.15, 20), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })), b = new T.Mesh(new T.CylinderGeometry(0.0535, 0.049, 0.05, 20), new T.MeshStandardMaterial({ color: 0x4f9fd8, roughness: 0.4 })), l = new T.Mesh(new T.CylinderGeometry(0.056, 0.056, 0.012, 20), b.material); a.position.y = 0.075; b.position.y = 0.09; l.position.y = 0.155; a.castShadow = true; o.add(a, b, l); return o; };

export function begin(g) {
  const { S, world } = g; POOL.forEach((c) => c.removeFromParent()); POOL = []; world.eggs.forEach((e) => { e.visible = true; }); Object.assign(S, { milk: 0, eggs: 0, basket: 0, apple: 0, paid: false });
  g.goal('Gặp bạn 白家月', 'Bạn ấy đang đợi bên lối đi trong sân trường.', 'bai');
  const [x, z] = world.spots.eggs, base = { x, z, r: 1.25, pos: world.spots.eggPos, group: 'eggs', name: 'Giỏ trứng', when: () => S.step === 3 && !S.paid };
  g.acts.push({ ...base, id: 'take', get label() { return `Lấy trứng (${S.basket})`; }, run() { if (S.basket >= 10) return; S.basket++; const e = world.eggs[world.eggs.length - S.basket]; e.visible = false; g.pop(e.position.x, 1.15, e.position.z); tray(g); } });
  g.acts.push({ ...base, id: 'put', label: 'Bỏ lại 1 quả', when: () => S.step === 3 && !S.paid && S.basket > 0, run() { world.eggs[world.eggs.length - S.basket].visible = true; S.basket--; g.pop(base.pos.x, 1.15, base.pos.z); tray(g); } });
}
const tray = (g) => { const { S } = g; g.goal('Tự lấy trứng', S.basket ? `Đang cầm ${S.basket} quả. Đủ rồi thì quay lại quầy.` : 'Giỏ trứng ở bên trái cửa hàng.', S.basket ? 'clerk' : 'eggPos'); };

/* ---------- Hội thoại ---------- */
export const talk = {
  async bai(g) {
    const { S } = g, say = (s, v, o) => g.say('bai', s, v, o);
    if (S.step === 0) {
      await say('早上好|！', 'Chào buổi sáng!', { hold: true, pose: 'wave' });
      const a = await g.choose([{ s: '早上好|，|家月|！', vi: 'Chào buổi sáng, Gia Nguyệt!', like: 1, pose: 'wave' }, { s: '再见|！', vi: 'Tạm biệt!', k: 'bye', note: '再见 là "tạm biệt", dùng khi chia tay.', pose: 'wave' }, { s: '不客气|！', vi: 'Không có gì!', k: 'nc', note: '不客气 dùng để đáp lại lời cảm ơn.' }]);
      if (a.k === 'bye') await say('再见|？|你|要|去|哪儿|？', 'Tạm biệt? Bạn định đi đâu?', { pose: 'open' });
      if (a.k === 'nc') await say('我|还|没|说|“|谢谢|”|呢|！', 'Tớ còn chưa nói "cảm ơn" mà!', { pose: 'no' });
      await say('我|还|没|吃|早饭|。|你|能|帮|我|买|吗|？', 'Tớ chưa ăn sáng. Bạn mua giúp tớ được không?', { hold: true, pose: 'belly' });
      for (;;) {
        const b = await g.choose([{ s: '好的|，|你|想|吃|什么|？', vi: 'Được, bạn muốn ăn gì?', like: 1, k: 'ok' }, { s: '我|也|没|吃|早饭|。', vi: 'Tớ cũng chưa ăn sáng.', k: 'too' }, { s: '不|好|，|再见|。', vi: 'Không được, tạm biệt.', k: 'no', like: -1 }]);
        if (b.k === 'ok') break;
        if (b.k === 'too') { await say('那|我们|一起|吃|吧|！', 'Vậy mình cùng ăn nhé!', { pose: 'good' }); break; }
        await say('请|你|帮|帮|我|吧|！', 'Làm ơn giúp tớ đi mà!', { hold: true, pose: 'give' });
      }
      const order = (o) => say('我|想|喝|一|杯|牛奶|，|吃|两|个|面包|。', 'Tớ muốn uống một cốc sữa và ăn hai cái bánh mì.', { pose: 'two', ...o });
      await order(); g.money(30); g.wait(0.1); await say('给|你|三十|块|钱|。|我们|八点|上课|。', 'Đưa bạn 30 tệ. Tám giờ chúng mình vào học.', { hold: true, pose: 'give' });
      for (;;) {
        const c = await g.choose([{ s: '好的|，|我|现在|就|去|！', vi: 'Được, tớ đi ngay!', k: 'go', pose: 'good' }, { s: '请|你|再|说|一遍|，|好|吗|？', vi: 'Bạn nói lại một lần nữa được không?', k: 'again', pose: 'ear' }, { s: '商店|在|哪儿|？', vi: 'Cửa hàng ở đâu?', k: 'where', pose: 'open' }]);
        if (c.k === 'go') break;
        if (c.k === 'again') await order({ hold: true }); else await say('我|也|不|知道|。|你|去|问问|别人|吧|。', 'Tớ cũng không biết. Bạn hỏi người khác thử nhé.', { hold: true, pose: 'no' });
      }
      S.step = 1; g.goal('Tìm 商店', 'Ra khỏi cổng trường, hỏi người đi đường.', 'uncle'); return;
    }
    if (!S.paid) { await say(S.step < 3 ? '商店|在|哪儿|？|你|去|问问|别人|吧|。' : '我|的|早饭|呢|？', S.step < 3 ? 'Cửa hàng ở đâu? Bạn đi hỏi người khác đi.' : 'Bữa sáng của tớ đâu?', { pose: 'open' }); return; }
    // Mang đồ về
    g.give('me', ''); g.give('bai', 'groceries'); await say('你|回来|了|！|谢谢|你|！', 'Bạn về rồi! Cảm ơn bạn!', { pose: 'wave' });
    await say('我|的|面包|呢|？', 'Bánh mì của tớ đâu?', { hold: true, pose: 'open' });
    if (S.eggs) {
      const r = await g.compose({ ask: 'Giải thích: cửa hàng hết bánh mì, bạn mua trứng gà.', tiles: ['商店', '没有', '面包', '了', '我', '买', '了', '鸡蛋', '不', '吗'], hint: '商店没有面包了 + 我买了鸡蛋',
        check: (s) => { if (/^(商店)?(没有面包了?|面包没有了)我买了?鸡蛋了?$/.test(s) || /^我买了?鸡蛋了?(商店)?(没有面包了?|面包没有了)$/.test(s)) return { full: 1, vi: 'Cửa hàng hết bánh mì rồi, tớ mua trứng gà.' }; if (/^我买了?鸡蛋了?$/.test(s)) return { vi: 'Tớ mua trứng gà.' }; if (/^(商店)?(没有面包了?|面包没有了)$/.test(s)) return { vi: 'Cửa hàng hết bánh mì rồi.' }; return null; } });
      if (r.full) g.mood('bai', 1);
      if (S.eggs >= 5) await say('这么|多|鸡蛋|！|我们|一起|吃|吧|！', 'Nhiều trứng thế! Mình cùng ăn đi!', { pose: 'big' }); else await say('没关系|，|我|也|喜欢|吃|鸡蛋|！', 'Không sao, tớ cũng thích ăn trứng!', { pose: 'good', nod: 1 });
    } else {
      await g.choose([{ s: '对不起|，|商店|没有|面包|了|。', vi: 'Xin lỗi, cửa hàng hết bánh mì rồi.', like: 1 }, { s: '我|不|知道|。', vi: 'Tớ không biết.', like: -1 }]); await say('没关系|，|我|喝|牛奶|吧|。', 'Không sao, tớ uống sữa vậy.', { nod: 1 });
    }
    if (!S.milk) await say('牛奶|呢|？|也|没有|吗|？', 'Còn sữa đâu? Cũng không có à?', { pose: 'open' }); else if (S.milk > 1) await say('牛奶|太|多|了|，|你|也|喝|一|杯|吧|！', 'Nhiều sữa quá, bạn cũng uống một cốc đi!', { pose: 'give' });
    if (S.apple) { await g.choose([{ s: '这个|苹果|给|你|！', vi: 'Quả táo này cho bạn!', like: 1, pose: 'give' }, { s: '我|吃|苹果|，|你|吃|鸡蛋|。', vi: 'Tớ ăn táo, bạn ăn trứng.' }]); await say('哈哈|，|你|真|好|！', 'Ha ha, bạn tốt thật!', { pose: 'self' }); }
    if (S.minutes > LIMIT - START) await say('已经|八点|了|！|我们|快|去|上课|吧|！', 'Tám giờ rồi! Mình mau vào học thôi!', { pose: 'invite' }); else await say('还|没|八点|，|我们|一起|吃|早饭|吧|！', 'Chưa đến tám giờ, mình cùng ăn sáng đi!', { pose: 'invite' });
    S.over = true;
  },

  async uncle(g) {
    const { S } = g, say = (s, v, o) => g.say('uncle', s, v, o);
    await say('你好|！', 'Chào cháu!', { hold: true, nod: 1 });
    if (S.step === 0) { await g.choose([{ s: '您好|！', vi: 'Cháu chào chú!', like: 1, pose: 'wave' }, { s: '再见|！', vi: 'Tạm biệt!' }]); return; }
    if (S.step > 1) { await g.choose([{ s: '您好|！|谢谢|您|！', vi: 'Chào chú! Cảm ơn chú!' }, { s: '再见|！', vi: 'Tạm biệt chú!', pose: 'wave' }]); return; }
    const r = await g.compose({ ask: 'Hỏi lịch sự: cửa hàng ở đâu?', tiles: ['请问', '商店', '在', '哪儿', '谁', '吗'], hint: '请问，+ nơi cần tìm + 在哪儿', check: (s) => (/^请问商店在哪儿$/.test(s) ? { ok: 1, vi: 'Xin hỏi, cửa hàng ở đâu ạ?' } : /^商店在哪儿(请问)?$/.test(s) ? { vi: 'Cửa hàng ở đâu?' } : null) });
    if (r.ok) g.mood('uncle', 1); else g.toast('Hỏi người lạ nên mở đầu bằng 请问 cho lịch sự.');
    const way = (o) => say('商店|在|前面|，|在|医院|旁边|。', 'Cửa hàng ở phía trước, bên cạnh bệnh viện.', { at: g.world.spots.hospital, hold: true, ...o });
    await way();
    for (;;) {
      const c = await g.choose([{ s: '谢谢|您|！', vi: 'Cảm ơn chú!', like: 1, k: 'end' }, { s: '医院|在|哪儿|？', vi: 'Bệnh viện ở đâu ạ?', k: 'h', pose: 'open' }, { s: '不客气|！', vi: 'Không có gì!', k: 'nc', note: '不客气 là câu người được cảm ơn nói.' }]);
      if (c.k === 'end') { await say('不客气|！|再见|！', 'Không có gì! Tạm biệt!', { pose: 'wave' }); break; }
      if (c.k === 'h') await say('你|看|，|那儿|！|那个|大楼|就是|医院|。', 'Cháu nhìn kìa! Tòa nhà lớn kia chính là bệnh viện.', { at: g.world.spots.hospital, hold: true }); else { await say('哈哈|，|“|不客气|”|是|我说的|！', 'Ha ha, "không có gì" là chú nói chứ!', { pose: 'self' }); break; }
    }
    S.step = 2; g.goal('Đi mua đồ', 'Cửa hàng ở cạnh bệnh viện. Nhìn biển hiệu để tìm.');
  },

  async clerk(g) {
    const { S } = g, say = (s, v, o) => g.say('clerk', s, v, o);
    if (S.step === 0) { await say('您好|！', 'Xin chào!', { hold: true }); await g.choose([{ s: '您好|！|再见|！', vi: 'Chào chị! Tạm biệt!' }]); g.toast('Hãy gặp 白家月 trong sân trường trước.'); return; }
    if (S.paid) { await say('谢谢|您|！|再见|！', 'Cảm ơn quý khách! Tạm biệt!', { pose: 'wave' }); return; }
    if (S.step < 3) {
      await say('您好|！|您|想|买|什么|？', 'Xin chào! Quý khách muốn mua gì?', { hold: true, pose: 'invite' });
      const item = '(一|两|十)(杯|个)(牛奶|面包)', re = new RegExp(`^(我要)?${item}(?:和${item})?$`), N = { 一: 1, 两: 2, 十: 10 };
      let o;
      for (;;) {
        o = await g.compose({ ask: '白家月 nhờ mua gì? Gọi món với người bán hàng.', tiles: ['我要', '一', '两', '十', '杯', '个', '牛奶', '面包', '和'], hint: '我要 + số + lượng từ + món, ví dụ 我要一杯…',
          check: (s) => { const m = s.match(re); if (!m) return null; const L = [[m[2], m[3], m[4]], [m[5], m[6], m[7]]].filter((q) => q[0]); if (L.length > 1 && L[0][2] === L[1][2]) return null; return { L, want: !!m[1], vi: `${m[1] ? 'Tôi muốn ' : ''}${L.map((q) => `${N[q[0]]} ${q[2] === '牛奶' ? 'cốc sữa' : 'cái bánh mì'}`).join(' và ')}.` }; } });
        const odd = o.L.find((q) => (q[2] === '牛奶') !== (q[1] === '杯')); if (!odd) break;
        S.slips.push('Sai lượng từ'); g.toast('Sữa đi với 杯, bánh mì đi với 个.'); await say(odd[2] === '牛奶' ? '您|要|几|杯|牛奶|？' : '您|要|几|个|面包|？', odd[2] === '牛奶' ? 'Quý khách muốn mấy cốc sữa?' : 'Quý khách muốn mấy cái bánh mì?', { hold: true, pose: 'ear' });
      }
      if (o.want) g.mood('clerk', 1);
      const milk = o.L.find((q) => q[2] === '牛奶'), bread = o.L.find((q) => q[2] === '面包'); S.milk = milk ? N[milk[0]] : 0;
      if (S.milk === 10) {
        cups(g, 10); await say('十|杯|牛奶|！|给|您|！', 'Mười cốc sữa đây! Của quý khách đây!', { hold: true, pose: 'big' });
        const c = await g.choose([{ s: '太|多|了|！|我|要|一|杯|。', vi: 'Nhiều quá! Tôi muốn một cốc thôi.', pose: 'no' }, { s: '好的|，|谢谢|！', vi: 'Vâng, cảm ơn!', k: 'y' }]);
        if (c.k) { await say('一共|八十|块|。|您|有|八十|块|吗|？', 'Tổng cộng 80 tệ. Quý khách có 80 tệ không?', { hold: true, pose: 'open' }); await g.choose([{ s: '没有|…|我|要|一|杯|。', vi: 'Không có… Tôi muốn một cốc thôi.', pose: 'no' }]); }
        S.slips.push('Gọi nhầm mười cốc'); S.milk = 1; cups(g, 1); await say('好的|，|一|杯|。', 'Vâng, một cốc.', { nod: 1 });
      } else if (S.milk) { cups(g, S.milk); await say(`${milk[0]}|杯|牛奶|，|好的|。`, `${S.milk} cốc sữa, vâng.`, { nod: 1 }); }
      if (!bread) { await say('还要|什么|？', 'Còn muốn gì nữa không?', { hold: true, pose: 'invite' }); await g.choose([{ s: '有|面包|吗|？', vi: 'Có bánh mì không?', pose: 'open' }, { s: '我|还要|面包|。', vi: 'Tôi muốn thêm bánh mì.' }]); }
      await say('对不起|，|面包|没有|了|。', 'Xin lỗi, bánh mì hết mất rồi.', { hold: true, at: g.world.spots.bread });
      S.step = 3; S.ask = 0;
      for (;;) {
        const c = await g.choose([{ s: '那|有|鸡蛋|吗|？', vi: 'Vậy có trứng gà không?', k: 'egg', like: 1, pose: 'open' }, { s: '有|包子|吗|？', vi: 'Có bánh bao không?', k: 'bun', pose: 'open' }, { s: '没关系|，|我|不|买|了|。', vi: 'Không sao, tôi không mua nữa.', k: 'no', pose: 'no' }]);
        if (c.k === 'egg') break; if (c.k === 'bun') { await say('包子|也|没有|了|。', 'Bánh bao cũng hết rồi.', { hold: true, pose: 'no' }); continue; } S.ask = -1; break;
      }
      if (S.ask === 0) {
        await say('有|！|两|块|钱|一|个|。|您|要|几|个|？', 'Có! Hai tệ một quả. Quý khách lấy mấy quả?', { hold: true, at: g.world.spots.eggPos });
        const c = await g.choose([{ s: '我|要|两|个|。', vi: 'Tôi lấy hai quả.', q: 2, pose: 'two' }, { s: '我|要|一|个|。', vi: 'Tôi lấy một quả.', q: 1, pose: 'one' }, { s: '我|要|五|个|。', vi: 'Tôi lấy năm quả.', q: 5, pose: 'five' }]); S.ask = c.q;
        await say('好的|，|鸡蛋|在|那儿|，|请|您|拿|吧|。', 'Vâng, trứng ở đằng kia, mời quý khách lấy.', { at: g.world.spots.eggPos }); tray(g); return;
      }
      if (!S.milk) { S.step = 2; await say('没关系|，|再见|！', 'Không sao, tạm biệt!', { pose: 'wave' }); g.toast('Bạn chưa mua được gì. Nói chuyện lại với người bán hàng nhé.'); return; }
    }
    // Tính tiền
    if (S.ask > 0 && S.basket !== S.ask) {
      if (!S.basket) { await say('鸡蛋|在|那儿|。', 'Trứng ở đằng kia.', { at: g.world.spots.eggPos }); return; }
      await say(`这|是|${num(S.basket, true)}|个|鸡蛋|，|对|吗|？`, `Đây là ${S.basket} quả trứng, đúng không?`, { hold: true, pose: 'open' }); const c = await g.choose([{ s: '对|，|谢谢|！', vi: 'Đúng, cảm ơn!', k: 1 }, { s: `不|对|，|我|要|${num(S.ask, true)}|个|。`, vi: `Không đúng, tôi muốn ${S.ask} quả.`, pose: 'no' }]); if (!c.k) return;
    }
    S.eggs = S.basket; await say('好的|！', 'Vâng!', { hold: true, nod: 1 });
    const q = await g.choose([{ s: '一共|多少|钱|？', vi: 'Tổng cộng bao nhiêu tiền?', like: 1, pose: 'open' }, { s: '现在|几|点|？', vi: 'Bây giờ mấy giờ?', k: 'time', note: 'Hỏi giá dùng 多少钱.' }, { s: '再见|！', vi: 'Tạm biệt!', k: 'bye', pose: 'wave' }]);
    if (q.k === 'time') await say('您|想|问|多少|钱|，|对|吗|？', 'Quý khách muốn hỏi bao nhiêu tiền, phải không?', { pose: 'open' }); if (q.k === 'bye') await say('请|等|等|！|还|没|给|钱|呢|！', 'Xin đợi đã! Còn chưa trả tiền mà!', { pose: 'no' });
    const total = S.milk * MILK + S.eggs * EGG, parts = [S.milk && `牛奶|${num(S.milk * MILK)}|块`, S.eggs && `鸡蛋|${num(S.eggs * EGG)}|块`].filter(Boolean), price = `${parts.join('|，|')}|，|一共|${num(total)}|块|。`;
    await say(price, `${[S.milk && `Sữa ${S.milk * MILK} tệ`, S.eggs && `trứng ${S.eggs * EGG} tệ`].filter(Boolean).join(', ')}, tổng cộng ${total} tệ.`, { hold: true });
    for (;;) {
      const d = await g.pay(total);
      if (d < 0) { S.slips.push('Đưa thiếu tiền'); await say(`不|对|，|是|${num(total)}|块|。`, `Chưa đúng, là ${total} tệ.`, { hold: true, pose: 'no' }); continue; }
      g.money(-total); if (d > 0) await say(`好的|，|这|是|${num(d)}|块|，|给|您|。`, `Vâng, đây là ${d} tệ, gửi lại quý khách.`, { pose: 'give' }); else g.mood('clerk', 1); break;
    }
    S.paid = true; S.step = 4; cups(g, 0); g.give('me', 'groceries'); await say('谢谢|您|！|再见|！', 'Cảm ơn quý khách! Tạm biệt!', { hold: true, pose: 'wave' });
    await g.choose([{ s: '谢谢|，|再见|！', vi: 'Cảm ơn, tạm biệt!', like: 1, pose: 'wave' }, { s: '对不起|！', vi: 'Xin lỗi!', note: '对不起 là xin lỗi, ở đây nên nói 谢谢.' }]);
    g.goal('Mang về cho 白家月', 'Bạn ấy đợi trong sân trường, vào học lúc 8:00.', 'bai');
  },

  async aunt(g) {
    const { S } = g, say = (s, v, o) => g.say('aunt', s, v, o);
    await say('你好|！|要|买|苹果|吗|？|三|块|钱|一|个|。', 'Chào cháu! Mua táo không? Ba tệ một quả.', { hold: true, pose: 'invite' });
    for (;;) {
      const can = S.money - 3 >= (S.paid ? 0 : 12), list = [{ s: '不|要|，|谢谢|您|！', vi: 'Cháu không mua ạ, cảm ơn cô!', like: S.metAunt ? 0 : 1, k: 'no', pose: 'no' }, { s: '太|贵|了|！', vi: 'Đắt quá!', k: 'dear', pose: 'open' }];
      if (can && !S.apple) list.push({ s: '好的|，|我|要|一|个|。', vi: 'Vâng, cháu lấy một quả.', k: 'buy', pose: 'one' }); const c = await g.choose(list); S.metAunt = 1;
      if (c.k === 'dear') { await say('不|贵|！|很|好吃|！', 'Không đắt! Ngon lắm!', { hold: true, pose: 'good' }); continue; }
      if (c.k === 'buy') { g.money(-3); S.apple = 1; await say('给|你|！|谢谢|！', 'Của cháu đây! Cảm ơn!', { pose: 'give' }); } else await say('没关系|，|再见|！', 'Không sao, tạm biệt!', { pose: 'wave' }); return;
    }
  },

  async ye(g) {
    const { S } = g, say = (s, v, o) => g.say('ye', s, v, o);
    await say('早上好|！|今天|天气|很|好|，|是不是|？', 'Chào buổi sáng! Hôm nay thời tiết đẹp, phải không?', { hold: true, pose: 'open' });
    const c = await g.choose([{ s: '是|，|今天|天气|很|好|！', vi: 'Vâng, hôm nay thời tiết đẹp ạ!', like: S.metYe ? 0 : 1, pose: 'good' }, { s: '是|，|我|是|学生|。', vi: 'Vâng, cháu là học sinh.', k: 1, note: 'Ông hỏi về thời tiết (天气).' }]); S.metYe = 1;
    if (c.k) await say('哈哈|，|我说的|是|天气|！', 'Ha ha, ông nói về thời tiết mà!', { pose: 'no' }); else await say('好的|，|再见|！', 'Được rồi, tạm biệt!', { pose: 'wave' });
  },
};

export function end(g) {
  const { S } = g, late = Math.max(0, Math.ceil(S.minutes - (LIMIT - START))), clip = (v, m) => Math.max(0, Math.min(m, Math.round(v)));
  const milk = S.milk === 1 ? 20 : S.milk ? 10 : 0, food = S.eggs === 2 ? 20 : S.eggs ? 12 : 4;
  g.finish([
    { name: 'Mua đúng đồ', text: `${S.milk} cốc sữa, ${S.eggs} quả trứng thay bánh mì`, got: milk + food, max: 40 },
    { name: 'Đúng giờ', text: late ? `Muộn ${late} phút` : 'Về trước 8:00', got: clip(20 - late * 2, 20), max: 20 },
    { name: 'Lịch sự', text: `${S.polite} lần làm người khác vui`, got: clip(S.polite * 2.5, 20), max: 20 },
    { name: 'Tự nghe hiểu', text: `Dịch ${S.trans} câu, tra ${S.asked.size} từ, nói chưa hợp ${S.slips.length} lần`, got: clip(20 - S.trans * 2 - S.asked.size - S.slips.length * 2, 20), max: 20 },
  ], late ? 'Bữa sáng đã tới nơi, nhưng hơi muộn giờ học.' : 'Bạn đã lo xong bữa sáng cho 白家月!');
}
