/* Du lịch Trung Quốc, chặng Tây An: chụp tượng binh mã theo lời tả, chỉnh đồng hồ theo giờ hẹn, gọi món ở chợ đêm.
   Lời thoại chia theo cấp HSK như travel-data.js. Tải riêng khi chọn chặng này. */
import { say, fill, money } from './travel-data.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffled = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const DIGIT = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'], DPY = ['', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
const ten = (n) => { const t = Math.floor(n / 10), u = n % 10; return [`${t > 1 ? DIGIT[t] : ''}${t ? '十' : ''}${DIGIT[u]}`, `${t > 1 ? DPY[t] : ''}${t ? 'shí' : ''}${DPY[u]}`]; };

/* ---------- Giờ giấc ---------- */
const hour = (h) => (h === 2 ? ['两', 'liǎng'] : ten(h));
function timeText(min, quarter) {
  const h = Math.floor(min / 60), m = min % 60, [c, p] = hour(h), vn = `${h} giờ${m ? ` ${m}` : ''}`;
  if (!m) return [`${c}点`, `${p} diǎn`, vn]; if (m === 30) return [`${c}点半`, `${p} diǎn bàn`, `${h} rưỡi`];
  if (quarter && m === 15) return [`${c}点一刻`, `${p} diǎn yí kè`, vn]; if (quarter && m >= 50) { const [a, b] = ten(60 - m), [x, y] = hour(h + 1); return [`差${a}分${x}点`, `chà ${b} fēn ${y} diǎn`, `${h + 1} giờ kém ${60 - m}`]; }
  const [a, b] = ten(m); return [`${c}点${m < 10 ? '零' : ''}${a}分`, `${p} diǎn ${m < 10 ? 'líng ' : ''}${b} fēn`, vn];
}
const LAST = { 10: ['十分钟', 'shí fēnzhōng', '10 phút'], 15: ['一刻钟', 'yí kè zhōng', '15 phút'], 20: ['二十分钟', 'èrshí fēnzhōng', '20 phút'], 30: ['半个小时', 'bàn ge xiǎoshí', 'nửa tiếng'], 40: ['四十分钟', 'sìshí fēnzhōng', '40 phút'] };
const H = (h, m = 0) => h * 60 + m;

/* ---------- Món ăn: tên, lượng từ, giá ---------- */
const FOOD = {
  mi: { n: ['面条', 'miàntiáo', 'mì'], mw: ['碗', 'wǎn', 'bát'], one: 'yì', cost: 18 }, cheo: { n: ['饺子', 'jiǎozi', 'bánh chẻo'], mw: ['盘', 'pán', 'đĩa'], one: 'yì', cost: 20 },
  com: { n: ['米饭', 'mǐfàn', 'cơm'], mw: ['碗', 'wǎn', 'bát'], one: 'yì', cost: 4 }, bao: { n: ['包子', 'bāozi', 'bánh bao'], mw: ['个', 'ge', 'cái'], one: 'yí', cost: 3 },
  trung: { n: ['鸡蛋', 'jīdàn', 'trứng gà'], mw: ['个', 'ge', 'quả'], one: 'yí', cost: 2 }, tra: { n: ['茶', 'chá', 'trà'], mw: ['杯', 'bēi', 'cốc'], one: 'yì', cost: 6 },
  dua: { n: ['西瓜', 'xīguā', 'dưa hấu'], mw: ['块', 'kuài', 'miếng'], one: 'yí', cost: 5 }, tao: { n: ['苹果', 'píngguǒ', 'táo'], mw: ['个', 'ge', 'quả'], one: 'yí', cost: 4 },
};
const many = (k, n) => { const f = FOOD[k]; return [`${['', '一', '两', '三'][n]}${f.mw[0]}${f.n[0]}`, `${['', f.one, 'liǎng', 'sān'][n]} ${f.mw[1]} ${f.n[1]}`, `${n} ${f.mw[2]} ${f.n[2]}`]; };

/* ---------- Tượng binh mã: đúng thứ tự lúc vẽ cảnh binh-d, binh-n ---------- */
const ARMY = [[0, 1, 1], [0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 0], [1, 0, 0], [1, 1, 1]].map(([back, hat, book]) => ({ back, hat, book }));
const SPOTS = /*SPOTS*/{"d": {"0": [0.0432, 0.5544, 0.2053, 0.8138], "1": [0.2837, 0.5544, 0.4467, 0.8138], "2": [0.5242, 0.5544, 0.6881, 0.8138], "3": [0.7647, 0.5544, 0.9296, 0.8138], "4": [0.1778, 0.3933, 0.3139, 0.6112], "5": [0.3793, 0.3933, 0.516, 0.6112], "6": [0.5807, 0.3933, 0.7181, 0.6112], "7": [0.7822, 0.3933, 0.9202, 0.6112], "tra": [0.215, 0.3341, 0.4862, 0.4405], "tao": [0.5145, 0.3341, 0.7711, 0.4405], "trung": [0.1882, 0.4166, 0.485, 0.5376], "dua": [0.5159, 0.4166, 0.7953, 0.5376], "com": [0.1558, 0.5152, 0.4835, 0.6548], "bao": [0.5175, 0.5152, 0.8241, 0.6548], "mi": [0.116, 0.6351, 0.4817, 0.7991], "cheo": [0.5195, 0.6351, 0.8592, 0.7991]}, "n": {"0": [0.188, 0.5064, 0.2643, 0.8994], "1": [0.3629, 0.5064, 0.4407, 0.8994], "2": [0.5379, 0.5064, 0.617, 0.8994], "3": [0.7128, 0.5064, 0.7934, 0.8994], "4": [0.289, 0.2753, 0.3516, 0.5964], "5": [0.4312, 0.2753, 0.4948, 0.5964], "6": [0.5735, 0.2753, 0.638, 0.5964], "7": [0.7157, 0.2753, 0.7811, 0.5964], "trung": [0.1454, 0.4251, 0.3205, 0.6115], "dua": [0.3279, 0.4251, 0.4903, 0.6115], "tra": [0.5104, 0.4251, 0.6601, 0.6115], "tao": [0.693, 0.4251, 0.8299, 0.6115], "mi": [0.0884, 0.6111, 0.2939, 0.8436], "cheo": [0.3002, 0.6111, 0.4889, 0.8436], "com": [0.5121, 0.6111, 0.6838, 0.8436], "bao": [0.724, 0.6111, 0.8787, 0.8436]}}/*END*/;
const join = (...parts) => [0, 1, 2].map((i) => parts.map((p) => p[i]).join(i ? ' ' : ''));

const TEXT = {
  1: {
    ticket: say(['我', '要', '两', '张', '票'], 'Wǒ yào liǎng zhāng piào.', 'Tôi muốn hai vé.', ['个']),
    look: (q) => join(q.back ? ['他在后边。', 'Tā zài hòubian.', 'Ông ấy ở phía sau.'] : ['他在前边。', 'Tā zài qiánbian.', 'Ông ấy ở phía trước.'], q.hat ? ['他有帽子。', 'Tā yǒu màozi.', 'Ông ấy có mũ.'] : ['他没有帽子。', 'Tā méiyǒu màozi.', 'Ông ấy không có mũ.'], q.book ? ['他有书。', 'Tā yǒu shū.', 'Ông ấy có sách.'] : ['他没有书。', 'Tā méiyǒu shū.', 'Ông ấy không có sách.']),
    no: ['不是他。', 'Bú shì tā.', 'Không phải ông ấy.'], wow: ['太好了！他们都很高。', 'Tài hǎo le! Tāmen dōu hěn gāo.', 'Tuyệt quá! Họ đều rất cao.'],
    bike: [['你想去看看吗？', 'Nǐ xiǎng qù kànkan ma?', 'Bạn có muốn đi xem không?'], say(['我们', '一起', '去', '吧'], 'Wǒmen yìqǐ qù ba.', 'Chúng ta cùng đi đi.', ['和'], ['一起我们去吧'])],
    time: [
      () => { const t = H(5, pick([10, 20, 30, 40])); return [fill(['我们{T}回这儿来。', 'Wǒmen {T} huí zhèr lái.', 'Chúng ta quay lại đây lúc {T}.'], { T: timeText(t) }), t]; },
      () => { const t = H(6, pick([0, 10, 20, 30])); return [fill(['我们{T}去吃饭。', 'Wǒmen {T} qù chī fàn.', 'Chúng ta đi ăn lúc {T}.'], { T: timeText(t) }), t]; },
      () => { const t = H(6, pick([35, 40, 45, 50])); return [fill(['我们晚上{T}去坐高铁。', 'Wǒmen wǎnshang {T} qù zuò gāotiě.', 'Buổi tối {T} chúng ta đi tàu cao tốc.'], { T: timeText(t) }), t]; },
    ],
    order: [['我要{X}，还要{Y}。我不要{Z}。', 'Wǒ yào {X}, hái yào {Y}. Wǒ bú yào {Z}.', 'Mình muốn {X}, còn muốn {Y} nữa. Mình không muốn {Z}.'], ['我们喝茶、吃水果吧！{X}，{Y}。', 'Wǒmen hē chá, chī shuǐguǒ ba! {X}, {Y}.', 'Mình uống trà, ăn hoa quả đi! {X}, {Y}.']],
    out: [['对不起，没有{A}了。{B}好吗？', 'Duìbuqǐ, méiyǒu {A} le. {B} hǎo ma?', 'Xin lỗi, hết {A} rồi. {B} được không?'], say(['好，', '我', '要', '{B}'], 'Hǎo, wǒ yào {B}.', 'Được, tôi muốn {B}.', ['是'])],
    end: [['我们去成都吧！你喜欢大熊猫吗？', 'Wǒmen qù Chéngdū ba! Nǐ xǐhuan dàxióngmāo ma?', 'Chúng ta đi Thành Đô đi! Bạn có thích gấu trúc không?'], say(['我', '很', '喜欢', '大熊猫'], 'Wǒ hěn xǐhuan dàxióngmāo.', 'Tôi rất thích gấu trúc.', ['吗'])],
    late: ['高铁开了，我们明天去吧。', 'Gāotiě kāi le, wǒmen míngtiān qù ba.', 'Tàu chạy rồi, mai chúng ta đi vậy.'],
  },
  2: {
    ticket: say(['请', '给', '我', '两', '张', '票'], 'Qǐng gěi wǒ liǎng zhāng piào.', 'Cho tôi hai vé.', ['从']),
    look: (q) => join(['我最喜欢那个：', 'Wǒ zuì xǐhuan nàge:', 'Mình thích nhất ông kia:'], q.back ? ['他站在后面，', 'tā zhàn zài hòumiàn,', 'ông ấy đứng phía sau,'] : ['他站在前面，', 'tā zhàn zài qiánmiàn,', 'ông ấy đứng phía trước,'], q.hat ? ['戴着帽子，', 'dàizhe màozi,', 'đội mũ,'] : ['没戴帽子，', 'méi dài màozi,', 'không đội mũ,'], q.book ? ['手里拿着书。', 'shǒu li názhe shū.', 'tay cầm sách.'] : ['手里没有书。', 'shǒu li méiyǒu shū.', 'tay không có sách.']),
    no: ['不是这个，再看看。', 'Bú shì zhège, zài kànkan.', 'Không phải ông này, xem lại đi.'], wow: ['拍得真好！他们已经两千多岁了。', 'Pāi de zhēn hǎo! Tāmen yǐjīng liǎngqiān duō suì le.', 'Chụp đẹp thật! Họ đã hơn hai nghìn tuổi rồi.'],
    bike: [['我们怎么去？走路还是骑自行车？', 'Wǒmen zěnme qù? Zǒulù háishi qí zìxíngchē?', 'Chúng ta đi thế nào? Đi bộ hay đạp xe?'], say(['我们', '一起', '骑', '自行车', '吧'], 'Wǒmen yìqǐ qí zìxíngchē ba.', 'Chúng ta cùng đạp xe đi.', ['坐'])],
    time: [
      () => { const t = H(5, pick([15, 40, 50, 55])); return [fill(['别忘了，我们{T}以前要回到这里。', 'Bié wàng le, wǒmen {T} yǐqián yào huí dào zhèlǐ.', 'Đừng quên, trước {T} chúng ta phải về đây.'], { T: timeText(t, true) }), t]; },
      () => { const t = H(6, pick([10, 15, 20, 30])); return [fill(['五点半吃饭太早了，{T}怎么样？', 'Wǔ diǎn bàn chī fàn tài zǎo le, {T} zěnmeyàng?', '5 rưỡi ăn thì sớm quá, {T} thế nào?'], { T: timeText(t, true) }), t]; },
      () => { const t = H(6, pick([35, 45, 50, 55])); return [fill(['高铁七点开，我们早一点儿，{T}就到火车站。', 'Gāotiě qī diǎn kāi, wǒmen zǎo yìdiǎnr, {T} jiù dào huǒchēzhàn.', 'Tàu chạy lúc 7 giờ, mình đi sớm chút, {T} tới ga.'], { T: timeText(t, true) }), t]; },
    ],
    order: [['我想吃{X}，再要{Y}。{Z}太多了，别要了。', 'Wǒ xiǎng chī {X}, zài yào {Y}. {Z} tài duō le, bié yào le.', 'Mình muốn ăn {X}, thêm {Y} nữa. {Z} nhiều quá, đừng gọi.'], ['我还想要{X}和{Y}，在高铁上吃。', 'Wǒ hái xiǎng yào {X} hé {Y}, zài gāotiě shang chī.', 'Mình còn muốn {X} và {Y}, để ăn trên tàu.']],
    out: [['真对不起，{A}卖完了。要不要{B}？', 'Zhēn duìbuqǐ, {A} mài wán le. Yào bu yào {B}?', 'Thật xin lỗi, {A} bán hết rồi. Có lấy {B} không?'], say(['可以，', '那', '就', '要', '{B}', '吧'], 'Kěyǐ, nà jiù yào {B} ba.', 'Được, vậy thì lấy {B} đi.', ['还'])],
    end: [['下一个地方是成都，你最想看什么？', 'Xià yí ge dìfang shì Chéngdū, nǐ zuì xiǎng kàn shénme?', 'Nơi tiếp theo là Thành Đô, bạn muốn xem gì nhất?'], say(['我', '最', '想', '看', '大熊猫'], 'Wǒ zuì xiǎng kàn dàxióngmāo.', 'Tôi muốn xem gấu trúc nhất.', ['比'])],
    late: ['我们来晚了，高铁已经开走了。', 'Wǒmen lái wǎn le, gāotiě yǐjīng kāi zǒu le.', 'Mình tới muộn, tàu chạy mất rồi.'],
  },
  3: {
    ticket: say(['我', '想', '买', '两', '张', '今天', '的', '门票'], 'Wǒ xiǎng mǎi liǎng zhāng jīntiān de ménpiào.', 'Tôi muốn mua hai vé vào cửa hôm nay.', ['条'], ['今天我想买两张的门票']),
    look: (q) => join(['请帮我照那个：', 'Qǐng bāng wǒ zhào nàge:', 'Chụp giúp mình ông kia nhé:'], q.back ? ['他站在后面，', 'tā zhàn zài hòumiàn,', 'ông ấy đứng phía sau,'] : ['他站在前面，', 'tā zhàn zài qiánmiàn,', 'ông ấy đứng phía trước,'], q.hat ? ['头上戴着一顶帽子，', 'tóu shang dàizhe yì dǐng màozi,', 'trên đầu đội một chiếc mũ,'] : ['头上没戴帽子，只有头发，', 'tóu shang méi dài màozi, zhǐ yǒu tóufa,', 'đầu không đội mũ, chỉ có tóc,'], q.book ? ['手里拿着一本用竹子做的书。', 'shǒu li názhe yì běn yòng zhúzi zuò de shū.', 'tay cầm quyển sách làm bằng tre.'] : ['手里没拿书，身边有一把剑。', 'shǒu li méi ná shū, shēnbiān yǒu yì bǎ jiàn.', 'tay không cầm sách, bên mình có thanh kiếm.']),
    no: ['你再仔细听听，我说的不是他。', 'Nǐ zài zǐxì tīngting, wǒ shuō de bú shì tā.', 'Bạn nghe kỹ lại nhé, mình không nói ông này.'], wow: ['照得真清楚！你看，每个人的脸都不一样。', 'Zhào de zhēn qīngchu! Nǐ kàn, měi ge rén de liǎn dōu bù yíyàng.', 'Chụp rõ thật! Bạn xem, mặt mỗi người đều khác nhau.'],
    bike: [['城墙很长，走路要三个多小时。你会骑自行车吗？', 'Chéngqiáng hěn cháng, zǒulù yào sān ge duō xiǎoshí. Nǐ huì qí zìxíngchē ma?', 'Tường thành rất dài, đi bộ mất hơn ba tiếng. Bạn biết đạp xe không?'], say(['当然', '会，', '我', '骑', '得', '很', '快'], 'Dāngrán huì, wǒ qí de hěn kuài.', 'Tất nhiên là biết, tôi đạp rất nhanh.', ['的'])],
    time: [
      () => { const a = H(5, pick([0, 5, 10])), d = pick([15, 20, 30, 40]); return [fill(['现在是{A}，我们骑{D}就回来。', 'Xiànzài shì {A}, wǒmen qí {D} jiù huílai.', 'Bây giờ là {A}, chúng ta đạp {D} rồi về.'], { A: timeText(a), D: LAST[d] }), a + d]; },
      () => { const a = H(6, pick([0, 10])), d = pick([10, 15, 20]); return [fill(['饭馆{A}开门，那时候人最多，我们晚{D}再去吧。', 'Fànguǎn {A} kāimén, nà shíhou rén zuì duō, wǒmen wǎn {D} zài qù ba.', 'Quán {A} mở cửa, lúc đó đông nhất, mình đi muộn {D} nhé.'], { A: timeText(a), D: LAST[d] }), a + d]; },
      () => { const d = pick([10, 15, 20, 30]); return [fill(['高铁七点开，我们最好提前{D}到火车站。', 'Gāotiě qī diǎn kāi, wǒmen zuìhǎo tíqián {D} dào huǒchēzhàn.', 'Tàu chạy lúc 7 giờ, tốt nhất mình tới ga trước {D}.'], { D: LAST[d] }), H(7) - d]; },
    ],
    order: [['给我来{X}和{Y}吧。其实我也想吃{Z}，但是一定吃不完。', 'Gěi wǒ lái {X} hé {Y} ba. Qíshí wǒ yě xiǎng chī {Z}, dànshì yídìng chī bu wán.', 'Cho mình {X} và {Y} nhé. Thật ra mình cũng muốn ăn {Z}, nhưng chắc chắn ăn không hết.'], ['我有点儿渴，再点{X}。对了，{Y}也要，带到高铁上吃。', 'Wǒ yǒudiǎnr kě, zài diǎn {X}. Duì le, {Y} yě yào, dài dào gāotiě shang chī.', 'Mình hơi khát, gọi thêm {X}. À, lấy cả {Y} nữa, mang lên tàu ăn.']],
    out: [['不好意思，{A}刚刚卖完，您要不要换成{B}？', 'Bù hǎoyìsi, {A} gānggāng mài wán, nín yào bu yào huàn chéng {B}?', 'Xin lỗi, {A} vừa bán hết, quý khách đổi sang {B} không?'], say(['没关系，', '那', '就', '换成', '{B}', '吧'], 'Méi guānxi, nà jiù huàn chéng {B} ba.', 'Không sao, vậy đổi sang {B} đi.', ['被'])],
    end: [['我们马上就去成都了，到了以后你打算做什么？', 'Wǒmen mǎshàng jiù qù Chéngdū le, dào le yǐhòu nǐ dǎsuàn zuò shénme?', 'Chúng ta sắp đi Thành Đô rồi, tới nơi bạn định làm gì?'], say(['我', '打算', '先', '看', '大熊猫，', '然后', '吃', '火锅'], 'Wǒ dǎsuàn xiān kàn dàxióngmāo, ránhòu chī huǒguō.', 'Tôi định xem gấu trúc trước, sau đó ăn lẩu.', ['虽然'], ['我打算先吃火锅然后看大熊猫'])],
    late: ['我们迟到了，高铁刚刚开走，只能等明天了。', 'Wǒmen chídào le, gāotiě gānggāng kāi zǒu, zhǐ néng děng míngtiān le.', 'Mình đến muộn, tàu vừa chạy, đành đợi mai thôi.'],
  },
  4: {
    ticket: say(['麻烦', '您', '给', '我', '两', '张', '门票'], 'Máfan nín gěi wǒ liǎng zhāng ménpiào.', 'Phiền chị cho tôi hai vé vào cửa.', ['替']),
    look: (q) => join(q.back ? ['别光看前面的，后面那个更有意思：', 'Bié guāng kàn qiánmiàn de, hòumiàn nàge gèng yǒu yìsi:', 'Đừng chỉ nhìn phía trước, ông phía sau thú vị hơn:'] : ['后面的太远了，拍前面那个吧：', 'Hòumiàn de tài yuǎn le, pāi qiánmiàn nàge ba:', 'Phía sau xa quá, chụp ông phía trước đi:'], q.hat ? ['他戴着高高的帽子，好像是个将军，', 'tā dàizhe gāogāo de màozi, hǎoxiàng shì ge jiāngjūn,', 'ông ấy đội mũ cao, hình như là tướng quân,'] : ['他不但没戴帽子，头发还梳得特别整齐，', 'tā búdàn méi dài màozi, tóufa hái shū de tèbié zhěngqí,', 'ông ấy không những không đội mũ mà tóc còn chải rất gọn,'], q.book ? ['手里拿的不是剑，而是一本竹书。', 'shǒu li ná de bú shì jiàn, ér shì yì běn zhúshū.', 'tay cầm không phải kiếm mà là quyển sách tre.'] : ['手里没有书，倒是带着一把剑。', 'shǒu li méiyǒu shū, dàoshì dàizhe yì bǎ jiàn.', 'tay không có sách, nhưng mang theo một thanh kiếm.']),
    no: ['恐怕你弄错了，我说的不是这一位。', 'Kǒngpà nǐ nòng cuò le, wǒ shuō de bú shì zhè yí wèi.', 'E là bạn nhầm rồi, mình không nói vị này.'], wow: ['效果真不错！没想到两千多年前的人就这么厉害。', 'Xiàoguǒ zhēn búcuò! Méi xiǎngdào liǎngqiān duō nián qián de rén jiù zhème lìhai.', 'Ảnh đẹp thật! Không ngờ người hơn hai nghìn năm trước đã giỏi thế.'],
    bike: [['城墙一圈将近十四公里，咱们怎么逛？', 'Chéngqiáng yì quān jiāngjìn shísì gōnglǐ, zánmen zěnme guàng?', 'Một vòng tường thành gần 14 km, mình dạo thế nào?'], say(['骑', '自行车', '吧，', '既', '方便', '又', '省', '时间'], 'Qí zìxíngchē ba, jì fāngbiàn yòu shěng shíjiān.', 'Đạp xe đi, vừa tiện vừa đỡ tốn thời gian.', ['却'], ['骑自行车吧既省时间又方便'])],
    time: [
      () => { const a = H(4, pick([20, 30, 40, 50])); return [fill(['咱们是{A}租的车，按规定只能骑一个小时，千万别超过时间。', 'Zánmen shì {A} zū de chē, àn guīdìng zhǐ néng qí yí ge xiǎoshí, qiānwàn bié chāoguò shíjiān.', 'Mình thuê xe lúc {A}, theo quy định chỉ được đi một tiếng, nhớ đừng quá giờ.'], { A: timeText(a) }), a + 60]; },
      () => { const a = H(5, pick([40, 50])), d = pick([15, 20, 30]); return [fill(['本来打算{A}吃饭，可是现在排队的人太多，只好推迟{D}。', 'Běnlái dǎsuàn {A} chī fàn, kěshì xiànzài páiduì de rén tài duō, zhǐhǎo tuīchí {D}.', 'Vốn định ăn lúc {A}, nhưng giờ người xếp hàng đông quá, đành lùi lại {D}.'], { A: timeText(a), D: LAST[d] }), a + d]; },
      () => { const d = pick([15, 20, 30]); return [fill(['高铁七点准时出发，路上大约需要{D}，还得留出十分钟检票。算算咱们几点得走？', 'Gāotiě qī diǎn zhǔnshí chūfā, lùshang dàyuē xūyào {D}, hái děi liú chū shí fēnzhōng jiǎn piào. Suànsuan zánmen jǐ diǎn děi zǒu?', 'Tàu chạy đúng 7 giờ, đi đường mất khoảng {D}, còn phải chừa 10 phút soát vé. Tính xem mấy giờ mình phải đi?'], { D: LAST[d] }), H(7) - d - 10]; },
    ],
    order: [['我来{X}，再加{Y}。{Z}就算了，上次吃完肚子不太舒服。', 'Wǒ lái {X}, zài jiā {Y}. {Z} jiù suàn le, shàng cì chī wán dùzi bú tài shūfu.', 'Cho mình {X}, thêm {Y}. {Z} thì thôi, lần trước ăn xong bụng không ổn lắm.'], ['吃得有点儿咸，再点{X}解解渴吧。顺便买{Y}，省得路上饿。', 'Chī de yǒudiǎnr xián, zài diǎn {X} jiějie kě ba. Shùnbiàn mǎi {Y}, shěngde lùshang è.', 'Ăn hơi mặn, gọi thêm {X} cho đỡ khát đi. Tiện mua {Y}, đỡ đói dọc đường.']],
    out: [['实在抱歉，{A}刚卖光了，给您换成{B}行吗？', 'Shízài bàoqiàn, {A} gāng mài guāng le, gěi nín huàn chéng {B} xíng ma?', 'Thật sự xin lỗi, {A} vừa hết sạch, đổi cho quý khách {B} được không?'], say(['既然', '卖光', '了，', '那', '换成', '{B}', '也行'], 'Jìrán mài guāng le, nà huàn chéng {B} yě xíng.', 'Đã hết rồi thì đổi sang {B} cũng được.', ['尽管'])],
    end: [['成都值得去的地方太多了，你有什么计划？', 'Chéngdū zhíde qù de dìfang tài duō le, nǐ yǒu shénme jìhuà?', 'Thành Đô có quá nhiều chỗ đáng đi, bạn có kế hoạch gì?'], say(['不管', '去', '哪儿，', '我', '都', '要', '先', '看', '大熊猫'], 'Bùguǎn qù nǎr, wǒ dōu yào xiān kàn dàxióngmāo.', 'Dù đi đâu, tôi cũng phải xem gấu trúc trước.', ['即使'])],
    late: ['高铁准时出发了，咱们没赶上，只好改签明天的票。', 'Gāotiě zhǔnshí chūfā le, zánmen méi gǎnshàng, zhǐhǎo gǎiqiān míngtiān de piào.', 'Tàu xuất phát đúng giờ, mình không kịp, đành đổi vé sang mai.'],
  },
};

export const CITY = {
  sights: {
    xian: { cn: '西安', py: 'Xī’ān', vn: 'Tây An', line: ['西安的城墙又高又长。', 'Xī’ān de chéngqiáng yòu gāo yòu cháng.', 'Tường thành Tây An vừa cao vừa dài.'], info: 'Kinh đô của mười mấy triều đại, điểm đầu của Con đường tơ lụa. Tường thành trong tranh xây từ thời Minh, một vòng gần 14 km.' },
    binh: { pair: 'binh', cn: '兵马俑', py: 'Bīngmǎyǒng', vn: 'Tượng binh mã', line: ['这些兵马俑两千多岁了。', 'Zhèxiē bīngmǎyǒng liǎngqiān duō suì le.', 'Những tượng binh mã này hơn hai nghìn tuổi rồi.'], info: 'Đội quân bằng đất nung canh lăng Tần Thủy Hoàng, do nông dân đào giếng tìm ra năm 1974. Mỗi pho một khuôn mặt.' },
    choan: { pair: 'choan', cn: '夜市', py: 'Yèshì', vn: 'Chợ đêm', line: ['我饿了，我们吃点儿东西吧！', 'Wǒ è le, wǒmen chī diǎnr dōngxi ba!', 'Mình đói rồi, ăn chút gì đi!'], info: 'Tây An nổi tiếng về mì và bánh. Tối đến, phố ăn quanh Lầu Trống sáng đèn, quán nào cũng bày món ra ngoài.' },
  },
  spots: SPOTS,
  brief: ['小雨 rủ bạn đi tiếp. Hai người có một buổi chiều ở Tây An.', 'Chụp giúp 小雨 ba pho tượng, rồi hẹn giờ đạp xe trên tường thành.', 'Ăn tối ở chợ đêm, nhớ gọi đúng món và đúng số lượng.', 'Chuyến tàu đi Thành Đô chạy lúc 19:00, đừng để lỡ.'],
  hello: { 1: ['我们到西安了！今天去看兵马俑。', 'Wǒmen dào Xī’ān le! Jīntiān qù kàn bīngmǎyǒng.', 'Mình tới Tây An rồi! Hôm nay đi xem tượng binh mã.'], 2: ['西安到了！我们先去看兵马俑，晚上去吃好吃的。', 'Xī’ān dào le! Wǒmen xiān qù kàn bīngmǎyǒng, wǎnshang qù chī hǎochī de.', 'Tới Tây An rồi! Mình đi xem tượng binh mã trước, tối đi ăn ngon.'], 3: ['终于到西安了！我对历史特别感兴趣，咱们先去看兵马俑吧。', 'Zhōngyú dào Xī’ān le! Wǒ duì lìshǐ tèbié gǎn xìngqù, zánmen xiān qù kàn bīngmǎyǒng ba.', 'Cuối cùng cũng tới Tây An! Mình rất mê lịch sử, đi xem tượng binh mã trước nhé.'], 4: ['西安到了！时间有限，咱们得好好儿安排：先看兵马俑，再逛城墙，最后去夜市。', 'Xī’ān dào le! Shíjiān yǒuxiàn, zánmen děi hǎohāor ānpái: xiān kàn bīngmǎyǒng, zài guàng chéngqiáng, zuìhòu qù yèshì.', 'Tới Tây An rồi! Thời gian có hạn, phải sắp xếp cho khéo: xem tượng trước, rồi dạo tường thành, cuối cùng đi chợ đêm.'] },
  text: (level) => TEXT[level] || TEXT[1],

  stages(x, level) {
    const T = TEXT[level] || TEXT[1], { g } = x;

    // 1. Hầm tượng: nghe lời tả rồi chụp đúng pho tượng, ba lượt
    async function army() {
      x.preload(['binh', 'gap']); await x.sight('binh', 'Vào mua vé'); x.play(); x.scene({ pair: 'binh', to: 1.06, blur: true, dur: 30 }); await x.wait(0.4);
      await x.compose(T.ticket, null, { who: 'Nói với người bán vé' }); x.hideAsk(); await x.pay(10, 60);
      const p = x.scene({ pair: 'binh', to: 1 }), album = []; x.spots(p, SPOTS, ARMY.map((q, i) => i).sort((a, b) => ARMY[b].back - ARMY[a].back), 'man');
      for (const [i, id] of shuffled(ARMY.map((q, n) => n)).slice(0, 3).entries()) {
        const line = T.look(ARMY[id]); x.showAsk(`小雨 nhờ chụp, ảnh ${i + 1}/3`, line); x.setPad(album.length ? `<div class="album">${album.join('')}</div>` : '', 'tip'); g.keys = ARMY.map((q, n) => String(n)); g.solution = String(id);
        await x.answer((v) => +v === id, { onWrong: (v) => { const b = p.querySelector(`[data-v="${v}"]`); if (b) { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 1500); } x.say(T.no[0]); } });
        x.flash(); x.sfx.play('door'); const b = p.querySelector(`[data-v="${id}"]`); b.classList.add('good'); album.push(x.snap(p, SPOTS, id)); x.setPad(`<div class="album">${album.join('')}</div>`, 'tip'); await x.wait(1.7); b.classList.remove('good'); await x.pay(5);
      }
      g.solution = null; x.setPad(''); p.querySelectorAll('.spot').forEach((b) => b.remove()); await x.reply('小雨', T.wow); x.hideAsk();
    }

    // 2. Tường thành: 小雨 hẹn giờ, người chơi chỉnh kim đồng hồ
    async function wall() {
      x.preload(['choan']); x.play(); x.density(16); x.scene({ pair: 'gap', to: 1.08, dur: 40 }); await x.wait(0.8);
      await x.compose(T.bike[1], null, { who: '小雨 hỏi', listen: T.bike[0] }); x.hideAsk(); await x.pay(10, 40);
      for (const [i, who] of ['Mấy giờ phải quay lại đây?', 'Mấy giờ đi ăn?', level === 4 ? 'Mấy giờ phải đi ra ga?' : 'Mấy giờ có mặt ở ga?'].entries()) {
        const [line, want] = T.time[i](); await dial(`${who} Lượt ${i + 1}/3`, line, want); await x.pay(5);
      }
    }
    async function dial(who, line, want) {
      let now = 12 * 60; x.showAsk(who, line); g.solution = want; g.keys = [];
      x.setPad(`<div class="dial"><svg viewBox="-60 -60 120 120" role="img" aria-label="Mặt đồng hồ"><circle r="57" class="rim"/><circle r="51" class="face"/>${[...Array(60)].map((q, i) => `<path d="M0-${i % 5 ? 48 : 46}V-49" transform="rotate(${i * 6})" class="${i % 5 ? 'dot' : 'tick'}"/>`).join('')}${[...Array(12)].map((q, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${(Math.sin(a) * 38).toFixed(1)}" y="${(-Math.cos(a) * 38 + 3.6).toFixed(1)}">${i + 1}</text>`; }).join('')}<path d="M0 7V-24" class="hh"/><path d="M0 9V-40" class="mm"/><circle r="3.4" class="pin"/></svg>
        <div class="knobs"><output aria-live="polite"></output><div><button type="button" data-d="-60" aria-label="Lùi một giờ">−</button><span>Giờ</span><button type="button" data-d="60" aria-label="Thêm một giờ">+</button></div><div><button type="button" data-d="-5" aria-label="Lùi 5 phút">−</button><span>Phút</span><button type="button" data-d="5" aria-label="Thêm 5 phút">+</button></div><button type="button" class="gold" data-t="set">Hẹn giờ này</button></div></div>`, 'talk');
      const el = x.pad.querySelector('.dial'), svg = el.querySelector('svg'), draw = () => { el.querySelector('.hh').setAttribute('transform', `rotate(${now / 2})`); el.querySelector('.mm').setAttribute('transform', `rotate(${now % 60 * 6})`); el.querySelector('output').textContent = `${Math.floor(now / 60) || 12}:${String(now % 60).padStart(2, '0')}`; }, turn = (d) => { now = (now + d + 720) % 720; draw(); }; draw();
      // Kéo kim phút trên mặt đồng hồ, kim giờ đi theo
      const read = (e) => { const r = svg.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY); return (Math.round(((a / Math.PI) * 180 + 360) / 30) % 12) * 5; }; let held = false;
      const move = (e) => { let d = read(e) - now % 60; if (d > 30) d -= 60; if (d < -30) d += 60; if (d) { turn(d); x.sfx.play('tick', { v: 0.4 }); } };
      svg.addEventListener('pointerdown', (e) => { held = true; svg.setPointerCapture(e.pointerId); move(e); }); svg.addEventListener('pointermove', (e) => { if (held) move(e); }); ['pointerup', 'pointercancel'].forEach((n) => svg.addEventListener(n, () => { held = false; }));
      const done = x.answer((v) => v % 720 === want % 720, { onWrong: () => x.hear() }); x.tap((b) => { if (g.mode !== 'ask') return; if (b.dataset.d) { turn(+b.dataset.d); x.sfx.play('tick'); } else if (b.dataset.t === 'set') x.pick(now); });
      await done; g.solution = null; el.classList.add('done'); await x.wait(2); x.setPad(''); x.hideAsk();
    }

    // 3. Chợ đêm: gọi món trong ảnh, món hết thì đổi, cuối cùng trả tiền
    async function market() {
      await x.sight('choan', 'Gọi món'); x.play(); x.density(0); const p = x.scene({ pair: 'choan', to: 1 }), bill = []; x.spots(p, SPOTS, Object.keys(FOOD), 'dish', (k) => FOOD[k].n[0]);
      const [a, b, c, d] = shuffled(['mi', 'cheo', 'com', 'bao']), first = [[a, 1 + Math.floor(Math.random() * 2)], [b, 1 + Math.floor(Math.random() * 3)]]; g.extra.right = true;
      await order(p, '小雨 gọi món', T.order[0], first, c, bill);
      const [k, n] = first[0], map = { A: FOOD[k].n, B: many(d, n) }; await x.compose(T.out[1], map, { who: 'Người bán hỏi', listen: fill(T.out[0], map) }); x.hideAsk(); bill[0] = [d, n]; await x.pay(5);
      await order(p, '小雨 gọi thêm', T.order[1], [[level === 1 ? 'tra' : pick(['tra', 'dua']), 2], [level === 1 ? pick(['dua', 'tao']) : pick(['tao', 'trung']), 1 + Math.floor(Math.random() * 3)]], null, bill);
      p.querySelectorAll('.spot').forEach((s) => s.remove()); const sum = bill.reduce((s, [q, m]) => s + FOOD[q].cost * m, 0); await x.checkout(sum, fill(x.book.shop.bill, { P: money(sum) })); await x.pay(10, sum); await x.wait(1.2);
      x.met(); x.scene({ pair: 'gap', to: 1.06, dur: 40 }); await x.wait(0.6); await x.compose(T.end[1], null, { who: '小雨 hỏi', listen: T.end[0] }); x.hideAsk();
    }
    async function order(p, who, text, want, not, bill) {
      const count = {}, line = fill(text, { X: many(...want[0]), Y: many(...want[1]), ...(not ? { Z: FOOD[not].n } : {}) }), code = (o) => Object.keys(FOOD).map((k) => o[k] || 0).join(''); x.showAsk(who, line);
      x.setPad('<div class="acts"><button type="button" class="ghost" data-t="wipe">Bỏ chọn</button><button type="button" class="gold" data-t="order">Gọi món</button></div>', 'serve');
      const draw = () => { p.querySelectorAll('.spot').forEach((s) => { const n = count[s.dataset.v] || 0; s.classList.toggle('good', !!n); s.querySelector('em').textContent = `${FOOD[s.dataset.v].n[0]} × ${n}`; }); x.pad.querySelectorAll('button').forEach((q) => { q.disabled = !Object.keys(count).length; }); }; draw(); g.solution = Object.fromEntries(want); g.keys = [];
      let miss = 0; const done = x.answer((v) => v === code(Object.fromEntries(want)), { onWrong: () => { miss++; g.extra.right = false; Object.keys(count).forEach((k) => delete count[k]); draw(); x.hear(); } });
      x.tap((q) => { if (g.mode !== 'ask') return; const k = q.dataset.v; if (k) { count[k] = ((count[k] || 0) + 1) % 4; if (!count[k]) delete count[k]; } else if (q.dataset.t === 'wipe') Object.keys(count).forEach((o) => delete count[o]); else if (q.dataset.t === 'order') { x.pick(code(count)); return; } x.sfx.play('tick'); draw(); }, true);
      await done; g.solution = null; x.setPad(''); await x.wait(1.8); x.hideAsk(); want.forEach((o) => bill.push(o)); Object.keys(count).forEach((o) => delete count[o]); p.querySelectorAll('.spot').forEach((s) => s.classList.remove('good')); await x.pay(5);
    }
    return { army, wall, market };
  },
};
