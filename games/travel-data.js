/* Lời thoại game Du lịch Trung Quốc, chia theo cấp HSK. Mỗi câu là [chữ Hán, pinyin, nghĩa].
   {P} {Q} là giá tiền, {N} là món hàng, {C} {D} là màu, {I} {J} là đồ vật.
   Câu người chơi tự ghép: tiles là các mảnh theo đúng thứ tự, extra là mảnh gây nhiễu, also là cách nói khác cũng đúng. */
export const say = (tiles, py, vn, extra = [], also = []) => ({ tiles, py, vn, extra, also });

/* ---------- Số đếm ---------- */
const NUM = [['零', 'líng'], ['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ']];
export function money(n) {
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10, cn = [], py = [];
  if (h) { cn.push(h === 2 ? '两百' : `${NUM[h][0]}百`); py.push(h === 2 ? 'liǎngbǎi' : `${h === 1 ? 'yì' : NUM[h][1]}bǎi`); }
  if (t) { cn.push(`${t > 1 || h ? NUM[t][0] : ''}十`); py.push(`${t > 1 || h ? NUM[t][1] : ''}shí`); } else if (h && u) { cn.push('零'); py.push('líng'); }
  if (u) { cn.push(NUM[u][0]); if (t) py[py.length - 1] += (/^[aeo]/.test(NUM[u][1]) ? '’' : '') + NUM[u][1]; else py.push(NUM[u][1]); }
  return [`${cn.join('')}块`, `${py.join(' ')} kuài`, `${n} tệ`];
}
export const fill = (t, map) => t.map((s, i) => {
  const r = s.replace(/\{(\w)\}/g, (_, k) => map[k][i]);
  return i ? r.replace(/(^|[.!?] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase()) : r;
});

/* ---------- Dùng chung mọi cấp ---------- */
export const GIFTS = {
  tea: { sign: '茶', img: 'shop-tra', vn: 'trà', n: ['这个茶', 'zhège chá', 'trà này'], cost: [[150, 180], [158, 176]] },
  book: { sign: '书店', img: 'shop-sach', vn: 'sách', n: ['这本书', 'zhè běn shū', 'quyển sách này'], cost: [[120, 140], [128, 136]] },
  bao: { sign: '饭店', img: 'shop-quan', vn: 'bánh bao', n: ['这些包子', 'zhèxiē bāozi', 'chỗ bánh bao này'], cost: [[80, 100], [88, 96]] },
};
export const COLOR = { red: ['红色', 'hóngsè', 'màu đỏ'], blue: ['蓝色', 'lánsè', 'màu xanh dương'], yellow: ['黄色', 'huángsè', 'màu vàng'], white: ['白色', 'báisè', 'màu trắng'] };
export const ITEM = { book: ['一本书', 'yì běn shū', 'một quyển sách'], flower: ['一些花', 'yìxiē huā', 'một bó hoa'], cup: ['一个杯子', 'yí ge bēizi', 'một cái cốc'], apple: ['一个苹果', 'yí ge píngguǒ', 'một quả táo'] };
// Tám người trong sân điện, đúng thứ tự lúc vẽ cảnh nguoi-d và nguoi-n
export const CROWD = [
  { color: 'red', item: 'book', hat: 1, row: 'front' }, { color: 'red', item: 'flower', hat: 0, row: 'back' }, { color: 'blue', item: 'flower', hat: 1, row: 'back' }, { color: 'blue', item: 'cup', hat: 0, row: 'front' },
  { color: 'yellow', item: 'cup', hat: 1, row: 'back' }, { color: 'yellow', item: 'apple', hat: 0, row: 'front' }, { color: 'white', item: 'apple', hat: 1, row: 'front' }, { color: 'white', item: 'book', hat: 0, row: 'back' },
];

/* ---------- Chỉ đường nhiều chặng (HSK 3, 4) ---------- */
const chain = (part, list) => (d) => { const t = list[Math.floor(Math.random() * list.length)]; return fill(t, { A: part[d[0]], B: part[d[1]], E: part[d[2]] }); };

export const LEVELS = {
  1: {
    msg: {
      tea: ['你好，我是小雨。今天下午我们在故宫见！我很喜欢喝茶。', 'Nǐ hǎo, wǒ shì Xiǎoyǔ. Jīntiān xiàwǔ wǒmen zài Gùgōng jiàn! Wǒ hěn xǐhuan hē chá.', 'Chào bạn, mình là Tiểu Vũ. Chiều nay gặp ở Cố Cung nhé! Mình rất thích uống trà.'],
      book: ['你好，我是小雨。今天下午我们在故宫见！我很喜欢看书。', 'Nǐ hǎo, wǒ shì Xiǎoyǔ. Jīntiān xiàwǔ wǒmen zài Gùgōng jiàn! Wǒ hěn xǐhuan kàn shū.', 'Chào bạn, mình là Tiểu Vũ. Chiều nay gặp ở Cố Cung nhé! Mình rất thích đọc sách.'],
      bao: ['你好，我是小雨。今天下午我们在故宫见！我想吃包子。', 'Nǐ hǎo, wǒ shì Xiǎoyǔ. Jīntiān xiàwǔ wǒmen zài Gùgōng jiàn! Wǒ xiǎng chī bāozi.', 'Chào bạn, mình là Tiểu Vũ. Chiều nay gặp ở Cố Cung nhé! Mình muốn ăn bánh bao.'],
    },
    taxi: say(['我', '要', '去', '故宫'], 'Wǒ yào qù Gùgōng.', 'Tôi muốn đi Cố Cung.', ['是']),
    turn: {
      f: [['去故宫吗？请往前走。', 'Qù Gùgōng ma? Qǐng wǎng qián zǒu.', 'Đi Cố Cung à? Mời đi thẳng.'], ['你好！故宫在前边，往前走。', 'Nǐ hǎo! Gùgōng zài qiánbian, wǎng qián zǒu.', 'Xin chào! Cố Cung ở phía trước, đi thẳng.'], ['这边是医院，那边是学校。请往前走。', 'Zhèbiān shì yīyuàn, nàbiān shì xuéxiào. Qǐng wǎng qián zǒu.', 'Bên này là bệnh viện, bên kia là trường học. Mời đi thẳng.']],
      l: [['故宫在那边，请往左走。', 'Gùgōng zài nàbiān, qǐng wǎng zuǒ zǒu.', 'Cố Cung ở đằng kia, mời rẽ trái.'], ['不要往右走，往左走。', 'Bú yào wǎng yòu zǒu, wǎng zuǒ zǒu.', 'Đừng rẽ phải, rẽ trái.'], ['前边是商店，不是故宫。往左走。', 'Qiánbian shì shāngdiàn, bú shì Gùgōng. Wǎng zuǒ zǒu.', 'Phía trước là cửa hàng, không phải Cố Cung. Rẽ trái.']],
      r: [['故宫在那边，请往右走。', 'Gùgōng zài nàbiān, qǐng wǎng yòu zǒu.', 'Cố Cung ở đằng kia, mời rẽ phải.'], ['不要往左走，往右走。', 'Bú yào wǎng zuǒ zǒu, wǎng yòu zǒu.', 'Đừng rẽ trái, rẽ phải.'], ['前边是饭店，不是故宫。往右走。', 'Qiánbian shì fàndiàn, bú shì Gùgōng. Wǎng yòu zǒu.', 'Phía trước là quán ăn, không phải Cố Cung. Rẽ phải.']],
    },
    lost: ['不对，故宫不在这儿。', 'Bú duì, Gùgōng bú zài zhèr.', 'Không đúng, Cố Cung không ở đây.'],
    shop: {
      hello: ['你好！你要买什么？', 'Nǐ hǎo! Nǐ yào mǎi shénme?', 'Xin chào! Bạn muốn mua gì?'],
      ask: say(['{N}', '多少', '钱'], '{N} duōshao qián?', '{N} bao nhiêu tiền?', ['几']), price: ['{N}{P}。', '{N} {P}.', '{N} giá {P}.'],
      cheap: say(['便宜', '一点儿', '吧'], 'Piányi yìdiǎnr ba.', 'Rẻ hơn một chút đi.', ['有点儿']), cheapOk: ['好吧，{P}。', 'Hǎo ba, {P}.', 'Được rồi, {P}.'],
      plea: say(['我', '是', '学生'], 'Wǒ shì xuésheng.', 'Tôi là học sinh.', ['有']), pleaOk: ['学生啊？好，{P}。', 'Xuésheng a? Hǎo, {P}.', 'Học sinh à? Được, {P}.'],
      offer: say(['{P}，', '好', '吗'], '{P}, hǎo ma?', '{P} được không?'), offerOk: ['好，{P}，给你。', 'Hǎo, {P}, gěi nǐ.', 'Được, {P}, của bạn đây.'], offerNo: ['不行，太少了。', 'Bù xíng, tài shǎo le.', 'Không được, ít quá.'],
      buy: say(['好，', '我', '买', '了'], 'Hǎo, wǒ mǎi le.', 'Được, tôi mua.', ['不']), bill: ['谢谢！{P}。', 'Xièxie! {P}.', 'Cảm ơn! {P}.'],
      huh: ['你说什么？', 'Nǐ shuō shénme?', 'Bạn nói gì?'], few: ['钱太少了。', 'Qián tài shǎo le.', 'Thiếu tiền rồi.'], many: ['太多了，不是这些钱。', 'Tài duō le, bú shì zhèxiē qián.', 'Nhiều quá, không phải chừng này.'],
    },
    notShop: ['这儿是医院，没有东西卖。', 'Zhèr shì yīyuàn, méiyǒu dōngxi mài.', 'Đây là bệnh viện, không bán đồ.'],
    ticket: ['你好，一个人六十块。', 'Nǐ hǎo, yí ge rén liùshí kuài.', 'Xin chào, một người 60 tệ.'],
    guard: [
      [['你是哪国人？', 'Nǐ shì nǎ guó rén?', 'Bạn là người nước nào?'], say(['我', '是', '越南人'], 'Wǒ shì Yuènán rén.', 'Tôi là người Việt Nam.', ['有'])],
      [['你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'Nhà bạn có mấy người?'], say(['我家', '有', '四口', '人'], 'Wǒ jiā yǒu sì kǒu rén.', 'Nhà tôi có bốn người.', ['是'])],
      [['你喜欢北京吗？', 'Nǐ xǐhuan Běijīng ma?', 'Bạn có thích Bắc Kinh không?'], say(['我', '很', '喜欢', '北京'], 'Wǒ hěn xǐhuan Běijīng.', 'Tôi rất thích Bắc Kinh.', ['吗'])],
      [['你会说中文吗？', 'Nǐ huì shuō Zhōngwén ma?', 'Bạn biết nói tiếng Trung không?'], say(['我', '会', '说', '一点儿', '中文'], 'Wǒ huì shuō yìdiǎnr Zhōngwén.', 'Tôi biết nói một chút tiếng Trung.', ['有点儿'])],
    ],
    clue: {
      color: [say(['她', '穿', '什么', '衣服'], 'Tā chuān shénme yīfu?', 'Bạn ấy mặc áo gì?', ['吗']), ['她穿{C}的衣服。', 'Tā chuān {C} de yīfu.', 'Bạn ấy mặc áo {C}.']],
      item: [say(['她', '有', '什么', '东西'], 'Tā yǒu shénme dōngxi?', 'Bạn ấy có đồ gì?', ['吗']), ['她有{I}。', 'Tā yǒu {I}.', 'Bạn ấy có {I}.']],
      hat: [say(['她', '有', '没有', '帽子'], 'Tā yǒu méiyǒu màozi?', 'Bạn ấy có mũ không?', ['吗'], ['她有帽子没有', '她有没有帽子']), ['有，她的帽子很好看。', 'Yǒu, tā de màozi hěn hǎokàn.', 'Có, mũ của bạn ấy rất đẹp.'], ['没有，她没有帽子。', 'Méiyǒu, tā méiyǒu màozi.', 'Không, bạn ấy không có mũ.']],
      row: [say(['她', '在', '哪儿'], 'Tā zài nǎr?', 'Bạn ấy ở đâu?', ['什么']), ['她在前边。', 'Tā zài qiánbian.', 'Bạn ấy ở phía trước.'], ['她在后边。', 'Tā zài hòubian.', 'Bạn ấy ở phía sau.']],
    },
    notMe: ['不是，我不是小雨。', 'Bú shì, wǒ bú shì Xiǎoyǔ.', 'Không, mình không phải Tiểu Vũ.'],
    meet: ['我是小雨！你好！', 'Wǒ shì Xiǎoyǔ! Nǐ hǎo!', 'Mình là Tiểu Vũ! Chào bạn!'],
    good: ['谢谢你！我太喜欢了！', 'Xièxie nǐ! Wǒ tài xǐhuan le!', 'Cảm ơn bạn! Mình thích lắm!'], bad: ['谢谢！不过我想要的不是这个。', 'Xièxie! Búguò wǒ xiǎng yào de bú shì zhège.', 'Cảm ơn! Nhưng thứ mình muốn không phải cái này.'],
    end: say(['我', '很', '高兴', '认识', '你'], 'Wǒ hěn gāoxìng rènshi nǐ.', 'Tôi rất vui được quen bạn.', ['吗'], ['认识你我很高兴']),
    late: ['对不起，我要回家了。再见！', 'Duìbuqǐ, wǒ yào huí jiā le. Zàijiàn!', 'Xin lỗi, mình phải về rồi. Tạm biệt!'],
  },
  2: {
    msg: {
      tea: ['喂，我是小雨。我已经出门了，下午在故宫见。今天真冷，我最想喝茶。', 'Wèi, wǒ shì Xiǎoyǔ. Wǒ yǐjīng chūmén le, xiàwǔ zài Gùgōng jiàn. Jīntiān zhēn lěng, wǒ zuì xiǎng hē chá.', 'A lô, mình là Tiểu Vũ. Mình ra khỏi nhà rồi, chiều gặp ở Cố Cung nhé. Hôm nay lạnh thật, mình thèm uống trà nhất.'],
      book: ['喂，我是小雨。我已经出门了，下午在故宫见。我不饿，就是在路上没有书看，真没意思。', 'Wèi, wǒ shì Xiǎoyǔ. Wǒ yǐjīng chūmén le, xiàwǔ zài Gùgōng jiàn. Wǒ bú è, jiùshì zài lùshang méiyǒu shū kàn, zhēn méi yìsi.', 'A lô, mình là Tiểu Vũ. Mình ra khỏi nhà rồi, chiều gặp ở Cố Cung nhé. Mình không đói, chỉ là trên đường không có sách đọc, chán thật.'],
      bao: ['喂，我是小雨。我起床晚了，还没吃东西就出门了。下午在故宫见，我最想吃包子。', 'Wèi, wǒ shì Xiǎoyǔ. Wǒ qǐchuáng wǎn le, hái méi chī dōngxi jiù chūmén le. Xiàwǔ zài Gùgōng jiàn, wǒ zuì xiǎng chī bāozi.', 'A lô, mình là Tiểu Vũ. Mình dậy muộn, chưa ăn gì đã ra khỏi nhà. Chiều gặp ở Cố Cung nhé, mình thèm bánh bao nhất.'],
    },
    taxi: say(['请', '送', '我', '到', '故宫'], 'Qǐng sòng wǒ dào Gùgōng.', 'Làm ơn đưa tôi tới Cố Cung.', ['从']),
    turn: {
      f: [['别往左走，也别往右走，往前走就到了。', 'Bié wǎng zuǒ zǒu, yě bié wǎng yòu zǒu, wǎng qián zǒu jiù dào le.', 'Đừng rẽ trái, cũng đừng rẽ phải, đi thẳng là tới.'], ['左边是药店，右边是饭馆，你要往前走。', 'Zuǒbian shì yàodiàn, yòubian shì fànguǎn, nǐ yào wǎng qián zǒu.', 'Bên trái là hiệu thuốc, bên phải là quán ăn, bạn phải đi thẳng.']],
      l: [['右边那条路很远，从左边走更近。', 'Yòubian nà tiáo lù hěn yuǎn, cóng zuǒbian zǒu gèng jìn.', 'Đường bên phải rất xa, đi bên trái gần hơn.'], ['先别往前走，往左走就是故宫的方向。', 'Xiān bié wǎng qián zǒu, wǎng zuǒ zǒu jiùshì Gùgōng de fāngxiàng.', 'Khoan đi thẳng, rẽ trái mới là hướng Cố Cung.']],
      r: [['左边那条路很远，从右边走更近。', 'Zuǒbian nà tiáo lù hěn yuǎn, cóng yòubian zǒu gèng jìn.', 'Đường bên trái rất xa, đi bên phải gần hơn.'], ['先别往前走，往右走就是故宫的方向。', 'Xiān bié wǎng qián zǒu, wǎng yòu zǒu jiùshì Gùgōng de fāngxiàng.', 'Khoan đi thẳng, rẽ phải mới là hướng Cố Cung.']],
    },
    lost: ['你走错了，从这儿到不了故宫。', 'Nǐ zǒu cuò le, cóng zhèr dào bu liǎo Gùgōng.', 'Bạn đi nhầm rồi, từ đây không tới được Cố Cung.'],
    shop: {
      hello: ['欢迎！请进来看看，你想买点儿什么？', 'Huānyíng! Qǐng jìnlai kànkan, nǐ xiǎng mǎi diǎnr shénme?', 'Chào mừng! Mời vào xem, bạn muốn mua gì?'],
      ask: say(['请问，', '{N}', '怎么', '卖'], 'Qǐngwèn, {N} zěnme mài?', 'Xin hỏi, {N} bán thế nào?', ['什么'], ['{N}请问怎么卖']), price: ['{N}{P}，一点儿也不贵。', '{N} {P}, yìdiǎnr yě bú guì.', '{N} giá {P}, không đắt chút nào.'],
      cheap: say(['可以', '便宜', '一点儿', '吗'], 'Kěyǐ piányi yìdiǎnr ma?', 'Có thể rẻ hơn một chút không?', ['有点儿'], ['便宜一点儿可以吗']), cheapOk: ['好吧，那就{P}。', 'Hǎo ba, nà jiù {P}.', 'Thôi được, vậy thì {P}.'],
      plea: say(['我', '还是', '学生，', '钱', '不多'], 'Wǒ háishi xuésheng, qián bù duō.', 'Tôi vẫn còn là học sinh, tiền không nhiều.', ['别']), pleaOk: ['没关系，学生{P}就可以。', 'Méi guānxi, xuésheng {P} jiù kěyǐ.', 'Không sao, học sinh thì {P} là được.'],
      offer: say(['{P}，', '可以', '吗'], '{P}, kěyǐ ma?', '{P} được không?'), offerOk: ['行，{P}，给你包起来。', 'Xíng, {P}, gěi nǐ bāo qilai.', 'Được, {P}, để tôi gói cho bạn.'], offerNo: ['那不行，这么少我不能卖。', 'Nà bù xíng, zhème shǎo wǒ bù néng mài.', 'Thế không được, ít vậy tôi không bán được.'],
      buy: say(['好', '的，', '就', '买', '这个'], 'Hǎo de, jiù mǎi zhège.', 'Được, mua cái này.', ['没']), bill: ['谢谢！一共{P}。', 'Xièxie! Yígòng {P}.', 'Cảm ơn! Tổng cộng {P}.'],
      huh: ['不好意思，我没听懂。', 'Bù hǎoyìsi, wǒ méi tīng dǒng.', 'Xin lỗi, tôi nghe không hiểu.'], few: ['钱还不够。', 'Qián hái bú gòu.', 'Tiền vẫn chưa đủ.'], many: ['你给多了，再看看。', 'Nǐ gěi duō le, zài kànkan.', 'Bạn đưa thừa rồi, xem lại đi.'],
    },
    notShop: ['这里是医院，你生病了吗？', 'Zhèlǐ shì yīyuàn, nǐ shēngbìng le ma?', 'Đây là bệnh viện, bạn bị ốm à?'],
    ticket: ['请先买票，一张票六十块。', 'Qǐng xiān mǎi piào, yì zhāng piào liùshí kuài.', 'Mời mua vé trước, một vé 60 tệ.'],
    guard: [
      [['你是从哪儿来的？', 'Nǐ shì cóng nǎr lái de?', 'Bạn từ đâu tới?'], say(['我', '是', '从', '越南', '来', '的'], 'Wǒ shì cóng Yuènán lái de.', 'Tôi từ Việt Nam tới.', ['往'])],
      [['你为什么来故宫？', 'Nǐ wèishénme lái Gùgōng?', 'Vì sao bạn tới Cố Cung?'], say(['因为', '我', '要', '见', '一个', '朋友'], 'Yīnwèi wǒ yào jiàn yí ge péngyou.', 'Vì tôi phải gặp một người bạn.', ['所以'])],
      [['你以前来过这里吗？', 'Nǐ yǐqián láiguo zhèlǐ ma?', 'Trước đây bạn đã tới đây chưa?'], say(['没', '来过，', '这', '是', '第一次'], 'Méi láiguo, zhè shì dì yī cì.', 'Chưa, đây là lần đầu.', ['不'], ['这是第一次没来过'])],
      [['你的中文真不错，学了几年了？', 'Nǐ de Zhōngwén zhēn búcuò, xué le jǐ nián le?', 'Tiếng Trung của bạn tốt thật, học mấy năm rồi?'], say(['我', '已经', '学', '了', '一年', '了'], 'Wǒ yǐjīng xué le yì nián le.', 'Tôi đã học được một năm rồi.', ['还'])],
    ],
    clue: {
      color: [say(['她', '穿', '什么', '颜色', '的', '衣服'], 'Tā chuān shénme yánsè de yīfu?', 'Bạn ấy mặc áo màu gì?', ['吗']), ['她的衣服不是{D}的，是{C}的。', 'Tā de yīfu bú shì {D} de, shì {C} de.', 'Áo bạn ấy không phải {D}, mà là {C}.']],
      item: [say(['她', '手里', '拿着', '什么'], 'Tā shǒu li názhe shénme?', 'Tay bạn ấy đang cầm gì?', ['怎么'], ['什么她手里拿着']), ['她没拿{J}，她拿着{I}。', 'Tā méi ná {J}, tā názhe {I}.', 'Bạn ấy không cầm {J}, bạn ấy cầm {I}.']],
      hat: [say(['她', '戴', '帽子', '了', '吗'], 'Tā dài màozi le ma?', 'Bạn ấy có đội mũ không?', ['呢'], ['她戴了帽子吗']), ['戴了，因为今天很冷。', 'Dài le, yīnwèi jīntiān hěn lěng.', 'Có đội, vì hôm nay rất lạnh.'], ['没戴，她的帽子在书包里。', 'Méi dài, tā de màozi zài shūbāo li.', 'Không đội, mũ của bạn ấy ở trong cặp.']],
      row: [say(['她', '现在', '站', '在', '哪儿'], 'Tā xiànzài zhàn zài nǎr?', 'Bây giờ bạn ấy đứng ở đâu?', ['从'], ['现在她站在哪儿']), ['她站在前面，离我们很近。', 'Tā zhàn zài qiánmiàn, lí wǒmen hěn jìn.', 'Bạn ấy đứng phía trước, rất gần chúng ta.'], ['她站在后面，离门很近。', 'Tā zhàn zài hòumiàn, lí mén hěn jìn.', 'Bạn ấy đứng phía sau, rất gần cửa.']],
    },
    notMe: ['不好意思，你认错人了。', 'Bù hǎoyìsi, nǐ rèn cuò rén le.', 'Xin lỗi, bạn nhận nhầm người rồi.'],
    meet: ['对，我就是小雨！你找到我了！', 'Duì, wǒ jiùshì Xiǎoyǔ! Nǐ zhǎodào wǒ le!', 'Đúng rồi, mình là Tiểu Vũ đây! Bạn tìm được mình rồi!'],
    good: ['这个礼物送给我？太好了，谢谢你！', 'Zhège lǐwù sòng gěi wǒ? Tài hǎo le, xièxie nǐ!', 'Quà này tặng mình à? Tuyệt quá, cảm ơn bạn!'], bad: ['谢谢你的礼物！但是你没听懂我说的话吧？', 'Xièxie nǐ de lǐwù! Dànshì nǐ méi tīng dǒng wǒ shuō de huà ba?', 'Cảm ơn món quà! Nhưng bạn chưa nghe ra lời mình nói đúng không?'],
    end: say(['能', '见到', '你，', '我', '真', '高兴'], 'Néng jiàndào nǐ, wǒ zhēn gāoxìng.', 'Được gặp bạn, tôi vui thật.', ['得'], ['我真高兴能见到你', '见到你我真能高兴']),
    late: ['对不起，时间太晚了，我先走了。', 'Duìbuqǐ, shíjiān tài wǎn le, wǒ xiān zǒu le.', 'Xin lỗi, muộn quá rồi, mình đi trước nhé.'],
  },
  3: {
    msg: {
      tea: ['我是小雨。我打算坐地铁去故宫，下午见！我刚吃完饭，一点儿也不饿，就是渴极了，特别想喝杯热茶。', 'Wǒ shì Xiǎoyǔ. Wǒ dǎsuàn zuò dìtiě qù Gùgōng, xiàwǔ jiàn! Wǒ gāng chī wán fàn, yìdiǎnr yě bú è, jiùshì kě jí le, tèbié xiǎng hē bēi rè chá.', 'Mình là Tiểu Vũ. Mình định đi tàu điện ngầm tới Cố Cung, chiều gặp nhé! Mình vừa ăn xong, không đói chút nào, chỉ khát lắm, rất muốn uống cốc trà nóng.'],
      book: ['我是小雨。我已经到故宫附近了。吃的喝的我都带了，就是忘了带书，一个人等着真没意思。', 'Wǒ shì Xiǎoyǔ. Wǒ yǐjīng dào Gùgōng fùjìn le. Chī de hē de wǒ dōu dài le, jiùshì wàng le dài shū, yí ge rén děngzhe zhēn méi yìsi.', 'Mình là Tiểu Vũ. Mình tới gần Cố Cung rồi. Đồ ăn thức uống đều mang cả, chỉ quên mang sách, ngồi đợi một mình chán thật.'],
      bao: ['我是小雨。我刚下课就出发了。书包里有书也有茶，可是没有吃的，我饿极了！', 'Wǒ shì Xiǎoyǔ. Wǒ gāng xiàkè jiù chūfā le. Shūbāo li yǒu shū yě yǒu chá, kěshì méiyǒu chī de, wǒ è jí le!', 'Mình là Tiểu Vũ. Vừa tan học là mình đi luôn. Trong cặp có sách, có trà, nhưng không có gì ăn, mình đói lắm rồi!'],
    },
    taxi: say(['请', '开', '快', '一点儿，', '我', '怕', '迟到'], 'Qǐng kāi kuài yìdiǎnr, wǒ pà chídào.', 'Làm ơn lái nhanh một chút, tôi sợ đến muộn.', ['被'], ['我怕迟到请开快一点儿']),
    route: chain({ f: ['一直向前走', 'yìzhí xiàng qián zǒu', 'đi thẳng'], l: ['向左走', 'xiàng zuǒ zǒu', 'rẽ trái'], r: ['向右走', 'xiàng yòu zǒu', 'rẽ phải'] }, [
      ['先{A}，到了路口{B}，最后{E}就到了。', 'Xiān {A}, dào le lùkǒu {B}, zuìhòu {E} jiù dào le.', 'Trước tiên {A}, tới ngã tư thì {B}, cuối cùng {E} là tới.'],
      ['故宫就在附近。你先{A}，然后{B}，看见公园以后{E}。', 'Gùgōng jiù zài fùjìn. Nǐ xiān {A}, ránhòu {B}, kànjiàn gōngyuán yǐhòu {E}.', 'Cố Cung ở ngay gần đây. Bạn {A} trước, sau đó {B}, thấy công viên thì {E}.'],
    ]),
    lost: ['你走错方向了，还是回到刚才的路口吧。', 'Nǐ zǒu cuò fāngxiàng le, háishi huí dào gāngcái de lùkǒu ba.', 'Bạn đi nhầm hướng rồi, quay lại ngã tư lúc nãy đi.'],
    shop: {
      hello: ['您好！需要什么？我可以帮您选。', 'Nín hǎo! Xūyào shénme? Wǒ kěyǐ bāng nín xuǎn.', 'Xin chào! Quý khách cần gì? Tôi có thể giúp chọn.'],
      ask: say(['{N}', '看起来', '不错，', '一共', '多少钱'], '{N} kàn qilai búcuò, yígòng duōshao qián?', '{N} trông được đấy, tổng cộng bao nhiêu tiền?', ['几块']), price: ['平时卖{Q}，今天便宜，只要{P}。', 'Píngshí mài {Q}, jīntiān piányi, zhǐ yào {P}.', 'Bình thường bán {Q}, hôm nay rẻ, chỉ {P}.'],
      cheap: say(['太', '贵', '了，', '能不能', '便宜', '一点儿'], 'Tài guì le, néng bu néng piányi yìdiǎnr?', 'Đắt quá, có thể rẻ hơn một chút không?', ['有点儿'], ['能不能便宜一点儿太贵了']), cheapOk: ['好吧，不是{Q}了，算你{P}。', 'Hǎo ba, bú shì {Q} le, suàn nǐ {P}.', 'Thôi được, không lấy {Q} nữa, tính bạn {P}.'],
      plea: say(['我', '是', '留学生，', '平时', '没有', '多少', '钱'], 'Wǒ shì liúxuéshēng, píngshí méiyǒu duōshao qián.', 'Tôi là du học sinh, bình thường không có bao nhiêu tiền.', ['把']), pleaOk: ['留学生真不容易，那就{P}吧。', 'Liúxuéshēng zhēn bù róngyì, nà jiù {P} ba.', 'Du học sinh vất vả thật, vậy {P} nhé.'],
      offer: say(['如果', '{P}，', '我', '就', '买'], 'Rúguǒ {P}, wǒ jiù mǎi.', 'Nếu {P} thì tôi mua.'), offerOk: ['您真会买东西！好，就{P}。', 'Nín zhēn huì mǎi dōngxi! Hǎo, jiù {P}.', 'Bạn khéo mua thật! Được, {P}.'], offerNo: ['这么低？那我只能不卖了。', 'Zhème dī? Nà wǒ zhǐ néng bú mài le.', 'Thấp vậy? Thế thì tôi đành không bán.'],
      buy: say(['那', '我', '就', '决定', '买', '了'], 'Nà wǒ jiù juédìng mǎi le.', 'Vậy tôi quyết định mua.', ['才']), bill: ['好的，一共{P}，欢迎再来！', 'Hǎo de, yígòng {P}, huānyíng zài lái!', 'Vâng, tổng cộng {P}, mời lần sau lại tới!'],
      huh: ['您的意思我没明白，请再说一遍。', 'Nín de yìsi wǒ méi míngbai, qǐng zài shuō yí biàn.', 'Tôi chưa hiểu ý bạn, xin nói lại lần nữa.'], few: ['不好意思，钱还差一点儿。', 'Bù hǎoyìsi, qián hái chà yìdiǎnr.', 'Xin lỗi, vẫn thiếu một chút.'], many: ['您多给了，请再检查一下。', 'Nín duō gěi le, qǐng zài jiǎnchá yíxià.', 'Bạn đưa thừa rồi, xin kiểm tra lại.'],
    },
    notShop: ['这里是医院。您哪儿不舒服？', 'Zhèlǐ shì yīyuàn. Nín nǎr bù shūfu?', 'Đây là bệnh viện. Bạn khó chịu ở đâu?'],
    ticket: ['请排好队。门票每人六十块，请检查一下护照。', 'Qǐng pái hǎo duì. Ménpiào měi rén liùshí kuài, qǐng jiǎnchá yíxià hùzhào.', 'Mời xếp hàng. Vé mỗi người 60 tệ, xin kiểm tra lại hộ chiếu.'],
    guard: [
      [['你一个人来旅游吗？', 'Nǐ yí ge rén lái lǚyóu ma?', 'Bạn đi du lịch một mình à?'], say(['不是，', '我', '来', '跟', '一个', '朋友', '见面'], 'Bú shì, wǒ lái gēn yí ge péngyou jiànmiàn.', 'Không, tôi tới gặp một người bạn.', ['把'])],
      [['你觉得北京的天气怎么样？', 'Nǐ juéde Běijīng de tiānqì zěnmeyàng?', 'Bạn thấy thời tiết Bắc Kinh thế nào?'], say(['北京', '比', '越南', '冷', '多了'], 'Běijīng bǐ Yuènán lěng duō le.', 'Bắc Kinh lạnh hơn Việt Nam nhiều.', ['很'])],
      [['你对中国历史感兴趣吗？', 'Nǐ duì Zhōngguó lìshǐ gǎn xìngqù ma?', 'Bạn có hứng thú với lịch sử Trung Quốc không?'], say(['我', '对', '中国', '历史', '非常', '感兴趣'], 'Wǒ duì Zhōngguó lìshǐ fēicháng gǎn xìngqù.', 'Tôi rất hứng thú với lịch sử Trung Quốc.', ['给'])],
      [['包里带了什么？', 'Bāo li dài le shénme?', 'Trong túi mang theo gì?'], say(['除了', '手机', '以外，', '没有', '别的', '东西'], 'Chúle shǒujī yǐwài, méiyǒu biéde dōngxi.', 'Ngoài điện thoại ra không có đồ gì khác.', ['还是'])],
    ],
    clue: {
      color: [say(['你', '看见', '她', '穿', '什么', '颜色', '的', '衣服', '了吗'], 'Nǐ kànjiàn tā chuān shénme yánsè de yīfu le ma?', 'Bác có thấy bạn ấy mặc áo màu gì không?', ['得']), ['穿{D}衣服的那个不是她，她穿的是{C}的裙子。', 'Chuān {D} yīfu de nàge bú shì tā, tā chuān de shì {C} de qúnzi.', 'Người mặc áo {D} không phải bạn ấy, bạn ấy mặc váy {C}.']],
      item: [say(['她', '手里', '是不是', '拿着', '什么', '东西'], 'Tā shǒu li shì bu shì názhe shénme dōngxi?', 'Có phải tay bạn ấy đang cầm gì không?', ['吗'], ['她是不是手里拿着什么东西', '是不是她手里拿着什么东西']), ['她把{J}送给别人了，现在手里拿着{I}。', 'Tā bǎ {J} sòng gěi biérén le, xiànzài shǒu li názhe {I}.', 'Bạn ấy đem {J} tặng người khác rồi, giờ tay cầm {I}.']],
      hat: [say(['她', '今天', '是不是', '戴着', '帽子'], 'Tā jīntiān shì bu shì dàizhe màozi?', 'Hôm nay có phải bạn ấy đội mũ không?', ['把'], ['今天她是不是戴着帽子', '她是不是今天戴着帽子']), ['今天刮风，她害怕感冒，一直戴着呢。', 'Jīntiān guā fēng, tā hàipà gǎnmào, yìzhí dàizhe ne.', 'Hôm nay có gió, bạn ấy sợ cảm nên đội suốt.'], ['她来的时候戴着，不过刚才借给别人了。', 'Tā lái de shíhou dàizhe, búguò gāngcái jiè gěi biérén le.', 'Lúc tới thì có đội, nhưng vừa cho người khác mượn rồi.']],
      row: [say(['她', '刚才', '站', '在', '什么', '地方'], 'Tā gāngcái zhàn zài shénme dìfang?', 'Vừa nãy bạn ấy đứng ở chỗ nào?', ['从'], ['刚才她站在什么地方']), ['后面人太多，她就走到前面来了。', 'Hòumiàn rén tài duō, tā jiù zǒu dào qiánmiàn lái le.', 'Phía sau đông quá nên bạn ấy đi lên phía trước rồi.'], ['她为了看得更清楚，站到后面高的地方去了。', 'Tā wèile kàn de gèng qīngchu, zhàn dào hòumiàn gāo de dìfang qù le.', 'Để nhìn rõ hơn, bạn ấy ra đứng chỗ cao phía sau rồi.']],
    },
    notMe: ['你认错人了吧？我不认识你。', 'Nǐ rèn cuò rén le ba? Wǒ bú rènshi nǐ.', 'Bạn nhận nhầm người rồi? Mình không quen bạn.'],
    meet: ['终于见面了！你是怎么认出我的？', 'Zhōngyú jiànmiàn le! Nǐ shì zěnme rèn chū wǒ de?', 'Cuối cùng cũng gặp nhau! Sao bạn nhận ra mình?'],
    good: ['哇，这就是我最需要的东西！你真聪明。', 'Wā, zhè jiùshì wǒ zuì xūyào de dōngxi! Nǐ zhēn cōngming.', 'Oa, đây đúng là thứ mình cần nhất! Bạn thông minh thật.'], bad: ['谢谢你的礼物！其实我需要的是别的东西。', 'Xièxie nǐ de lǐwù! Qíshí wǒ xūyào de shì biéde dōngxi.', 'Cảm ơn món quà! Thật ra thứ mình cần là cái khác.'],
    end: say(['是', '别人', '告诉', '我', '你', '在', '这儿', '的'], 'Shì biérén gàosu wǒ nǐ zài zhèr de.', 'Là người khác nói cho tôi biết bạn ở đây.', ['被']),
    late: ['我等了你好久，天快黑了，我只好先走了。', 'Wǒ děng le nǐ hǎojiǔ, tiān kuài hēi le, wǒ zhǐhǎo xiān zǒu le.', 'Mình đợi bạn lâu lắm rồi, trời sắp tối, mình đành đi trước.'],
  },
  4: {
    msg: {
      tea: ['我是小雨，下午故宫见。本来想在家喝了茶再出门，结果没来得及。吃的和书我都带了，就差一杯好茶。', 'Wǒ shì Xiǎoyǔ, xiàwǔ Gùgōng jiàn. Běnlái xiǎng zài jiā hē le chá zài chūmén, jiéguǒ méi láidejí. Chī de hé shū wǒ dōu dài le, jiù chà yì bēi hǎo chá.', 'Mình là Tiểu Vũ, chiều gặp ở Cố Cung. Vốn định uống trà ở nhà rồi mới đi mà không kịp. Đồ ăn và sách mình đều mang rồi, chỉ thiếu một cốc trà ngon.'],
      book: ['我是小雨，下午故宫见。等人的时候我习惯看点儿什么，可是昨天那本已经看完了。吃的喝的你都别带，我包里有的是。', 'Wǒ shì Xiǎoyǔ, xiàwǔ Gùgōng jiàn. Děng rén de shíhou wǒ xíguàn kàn diǎnr shénme, kěshì zuótiān nà běn yǐjīng kàn wán le. Chī de hē de nǐ dōu bié dài, wǒ bāo li yǒu de shì.', 'Mình là Tiểu Vũ, chiều gặp ở Cố Cung. Lúc đợi người mình quen đọc thứ gì đó, mà quyển hôm qua đọc hết rồi. Đồ ăn thức uống bạn đừng mang, trong túi mình đầy ra.'],
      bao: ['我是小雨，下午故宫见。最近总是加班，今天连早饭都没来得及吃。茶倒是喝了好几杯，可是越喝越饿。', 'Wǒ shì Xiǎoyǔ, xiàwǔ Gùgōng jiàn. Zuìjìn zǒngshì jiābān, jīntiān lián zǎofàn dōu méi láidejí chī. Chá dàoshì hē le hǎojǐ bēi, kěshì yuè hē yuè è.', 'Mình là Tiểu Vũ, chiều gặp ở Cố Cung. Dạo này toàn tăng ca, hôm nay đến bữa sáng cũng chưa kịp ăn. Trà thì uống mấy cốc rồi, nhưng càng uống càng đói.'],
    },
    taxi: say(['麻烦', '您', '在', '故宫', '门口', '停', '一下'], 'Máfan nín zài Gùgōng ménkǒu tíng yíxià.', 'Phiền anh dừng ở cổng Cố Cung.', ['往']),
    route: chain({ f: ['一直往前走', 'yìzhí wǎng qián zǒu', 'đi thẳng'], l: ['往左转', 'wǎng zuǒ zhuǎn', 'rẽ trái'], r: ['往右转', 'wǎng yòu zhuǎn', 'rẽ phải'] }, [
      ['别着急，走路完全来得及。出了门先{A}，过了红绿灯再{B}，到了十字路口{E}就能看见。', 'Bié zháojí, zǒulù wánquán láidejí. Chū le mén xiān {A}, guò le hónglǜdēng zài {B}, dào le shízì lùkǒu {E} jiù néng kànjiàn.', 'Đừng vội, đi bộ hoàn toàn kịp. Ra khỏi cửa {A} trước, qua đèn xanh đèn đỏ rồi {B}, tới ngã tư {E} là thấy.'],
      ['那条路我很熟悉：首先{A}，接着{B}，看到一家银行以后{E}，千万别走错了。', 'Nà tiáo lù wǒ hěn shúxi: shǒuxiān {A}, jiēzhe {B}, kàndào yì jiā yínháng yǐhòu {E}, qiānwàn bié zǒu cuò le.', 'Đường đó tôi rất quen: đầu tiên {A}, tiếp đó {B}, thấy một ngân hàng thì {E}, nhớ đừng đi nhầm.'],
    ]),
    lost: ['方向完全反了，恐怕您得回到原来的路口。', 'Fāngxiàng wánquán fǎn le, kǒngpà nín děi huí dào yuánlái de lùkǒu.', 'Ngược hướng hoàn toàn rồi, e là bạn phải quay lại ngã tư ban đầu.'],
    shop: {
      hello: ['您好，随便看看。质量您放心，喜欢什么就告诉我。', 'Nín hǎo, suíbiàn kànkan. Zhìliàng nín fàngxīn, xǐhuan shénme jiù gàosu wǒ.', 'Xin chào, cứ xem tự nhiên. Chất lượng yên tâm, thích gì cứ bảo tôi.'],
      ask: say(['请问，', '{N}', '的', '价格', '是', '多少'], 'Qǐngwèn, {N} de jiàgé shì duōshao?', 'Xin hỏi, giá của {N} là bao nhiêu?', ['几']), price: ['别人来买我都卖{Q}，看您第一次来，给{P}就行。', 'Biérén lái mǎi wǒ dōu mài {Q}, kàn nín dì yī cì lái, gěi {P} jiù xíng.', 'Người khác mua tôi đều bán {Q}, thấy bạn tới lần đầu, đưa {P} là được.'],
      cheap: say(['价格', '有点儿', '高，', '能不能', '再', '低', '一点儿'], 'Jiàgé yǒudiǎnr gāo, néng bu néng zài dī yìdiǎnr?', 'Giá hơi cao, có thể thấp hơn một chút nữa không?', ['一下'], ['能不能再低一点儿价格有点儿高']), cheapOk: ['{Q}确实有点儿贵，那我给您打个折，{P}。', '{Q} quèshí yǒudiǎnr guì, nà wǒ gěi nín dǎ ge zhé, {P}.', '{Q} đúng là hơi đắt, vậy tôi giảm giá cho bạn, {P}.'],
      plea: say(['我', '是', '留学生，', '每个月', '只有', '一点儿', '奖学金'], 'Wǒ shì liúxuéshēng, měi ge yuè zhǐ yǒu yìdiǎnr jiǎngxuéjīn.', 'Tôi là du học sinh, mỗi tháng chỉ có chút học bổng.', ['随着']), pleaOk: ['我儿子也在国外留学，我理解。{P}拿走吧。', 'Wǒ érzi yě zài guówài liúxué, wǒ lǐjiě. {P} ná zǒu ba.', 'Con trai tôi cũng du học, tôi hiểu. {P} cầm đi nhé.'],
      offer: say(['要是', '{P}', '的话，', '我', '马上', '就', '买'], 'Yàoshi {P} de huà, wǒ mǎshàng jiù mǎi.', 'Nếu {P} thì tôi mua ngay.', [], ['要是{P}的话我就马上买']), offerOk: ['您太厉害了，这个价格我几乎不赚钱。好吧，{P}！', 'Nín tài lìhai le, zhège jiàgé wǒ jīhū bú zhuànqián. Hǎo ba, {P}!', 'Bạn giỏi quá, giá này tôi gần như không lãi. Thôi được, {P}!'], offerNo: ['这个价格我实在接受不了，您再考虑考虑。', 'Zhège jiàgé wǒ shízài jiēshòu bu liǎo, nín zài kǎolǜ kǎolǜ.', 'Giá này tôi thật sự không nhận được, bạn cân nhắc thêm.'],
      buy: say(['那', '就', '按照', '这个', '价格', '买', '吧'], 'Nà jiù ànzhào zhège jiàgé mǎi ba.', 'Vậy mua theo giá này đi.', ['通过']), bill: ['谢谢您的支持，一共{P}，现金还是手机支付？', 'Xièxie nín de zhīchí, yígòng {P}, xiànjīn háishi shǒujī zhīfù?', 'Cảm ơn bạn ủng hộ, tổng cộng {P}, tiền mặt hay trả bằng điện thoại?'],
      huh: ['抱歉，我没理解您的意思。', 'Bàoqiàn, wǒ méi lǐjiě nín de yìsi.', 'Xin lỗi, tôi chưa hiểu ý bạn.'], few: ['您数一下，好像还差一些。', 'Nín shǔ yíxià, hǎoxiàng hái chà yìxiē.', 'Bạn đếm lại xem, hình như còn thiếu.'], many: ['您给多了，做生意要诚实，请拿回去。', 'Nín gěi duō le, zuò shēngyi yào chéngshí, qǐng ná huiqu.', 'Bạn đưa thừa rồi, buôn bán phải thật thà, mời lấy lại.'],
    },
    notShop: ['这儿是医院，要看病得先挂号。', 'Zhèr shì yīyuàn, yào kànbìng děi xiān guàhào.', 'Đây là bệnh viện, muốn khám phải lấy số trước.'],
    ticket: ['请按照顺序排队。票价六十块，下午四点半准时关门。', 'Qǐng ànzhào shùnxù páiduì. Piàojià liùshí kuài, xiàwǔ sì diǎn bàn zhǔnshí guānmén.', 'Mời xếp hàng theo thứ tự. Giá vé 60 tệ, 4 rưỡi chiều đóng cửa đúng giờ.'],
    guard: [
      [['你来中国多长时间了？还习惯吗？', 'Nǐ lái Zhōngguó duō cháng shíjiān le? Hái xíguàn ma?', 'Bạn tới Trung Quốc bao lâu rồi? Có quen không?'], say(['虽然', '刚', '来，', '但是', '我', '已经', '习惯', '了'], 'Suīrán gāng lái, dànshì wǒ yǐjīng xíguàn le.', 'Tuy mới tới nhưng tôi đã quen rồi.', ['因此'], ['我虽然刚来但是已经习惯了', '虽然我刚来但是已经习惯了'])],
      [['里面不允许抽烟，知道吗？', 'Lǐmiàn bù yǔnxǔ chōuyān, zhīdào ma?', 'Bên trong không được hút thuốc, biết chưa?'], say(['您', '放心，', '我', '从来', '不', '抽烟'], 'Nín fàngxīn, wǒ cónglái bù chōuyān.', 'Bác yên tâm, tôi không bao giờ hút thuốc.', ['没'], ['我从来不抽烟您放心'])],
      [['你对故宫有多少了解？', 'Nǐ duì Gùgōng yǒu duōshao liǎojiě?', 'Bạn hiểu về Cố Cung bao nhiêu?'], say(['我', '只', '在', '网上', '看过', '一些', '介绍'], 'Wǒ zhǐ zài wǎngshang kànguo yìxiē jièshào.', 'Tôi mới chỉ xem vài bài giới thiệu trên mạng.', ['被'], ['我只看过一些网上介绍'])],
      [['快关门了，你怎么现在才来？', 'Kuài guānmén le, nǐ zěnme xiànzài cái lái?', 'Sắp đóng cửa rồi, sao giờ bạn mới tới?'], say(['由于', '路上', '堵车，', '我', '差点儿', '没', '赶上'], 'Yóuyú lùshang dǔchē, wǒ chàdiǎnr méi gǎnshàng.', 'Do tắc đường, tôi suýt không kịp.', ['尽管'], ['我由于路上堵车差点儿没赶上'])],
    ],
    clue: {
      color: [say(['您', '还', '记得', '她', '穿', '什么', '颜色', '的', '衣服', '吗'], 'Nín hái jìde tā chuān shénme yánsè de yīfu ma?', 'Bác còn nhớ bạn ấy mặc áo màu gì không?', ['得']), ['我一开始以为是{D}的，后来仔细一看，原来是{C}的。', 'Wǒ yì kāishǐ yǐwéi shì {D} de, hòulái zǐxì yí kàn, yuánlái shì {C} de.', 'Lúc đầu tôi tưởng là {D}, sau nhìn kỹ, hóa ra là {C}.']],
      item: [say(['她', '手里', '到底', '拿着', '什么', '东西'], 'Tā shǒu li dàodǐ názhe shénme dōngxi?', 'Rốt cuộc tay bạn ấy cầm gì?', ['究'], ['她到底手里拿着什么东西', '到底她手里拿着什么东西']), ['她本来想带{J}，结果拿错了，带来了{I}。', 'Tā běnlái xiǎng dài {J}, jiéguǒ ná cuò le, dàilai le {I}.', 'Bạn ấy vốn định mang {J}, rốt cuộc cầm nhầm, mang theo {I}.']],
      hat: [say(['她', '进来', '的时候', '戴', '没戴', '帽子'], 'Tā jìnlai de shíhou dài méi dài màozi?', 'Lúc vào bạn ấy có đội mũ không?', ['得'], ['进来的时候她戴没戴帽子']), ['我提醒她里面风大，所以她一直没敢把帽子拿下来。', 'Wǒ tíxǐng tā lǐmiàn fēng dà, suǒyǐ tā yìzhí méi gǎn bǎ màozi ná xialai.', 'Tôi nhắc bên trong gió to, nên bạn ấy không dám bỏ mũ xuống.'], ['本来戴着，后来觉得太热，就放到包里去了。', 'Běnlái dàizhe, hòulái juéde tài rè, jiù fàng dào bāo li qù le.', 'Vốn có đội, sau thấy nóng quá nên cất vào túi rồi.']],
      row: [say(['您', '最后', '一次', '看见', '她', '是', '在', '哪儿'], 'Nín zuìhòu yí cì kànjiàn tā shì zài nǎr?', 'Lần cuối bác thấy bạn ấy là ở đâu?', ['从']), ['她嫌后面太挤，就换到前面去了。', 'Tā xián hòumiàn tài jǐ, jiù huàn dào qiánmiàn qù le.', 'Bạn ấy chê phía sau chật quá, đổi lên phía trước rồi.'], ['她把前面的位置让给了一位老人，自己站到后面去了。', 'Tā bǎ qiánmiàn de wèizhì ràng gěi le yí wèi lǎorén, zìjǐ zhàn dào hòumiàn qù le.', 'Bạn ấy nhường chỗ phía trước cho một cụ già, tự ra đứng phía sau rồi.']],
    },
    notMe: ['抱歉，您恐怕认错人了。', 'Bàoqiàn, nín kǒngpà rèn cuò rén le.', 'Xin lỗi, e là bạn nhận nhầm người rồi.'],
    meet: ['我还以为你来不了了呢！这么多人，你竟然找到我了！', 'Wǒ hái yǐwéi nǐ lái bu liǎo le ne! Zhème duō rén, nǐ jìngrán zhǎodào wǒ le!', 'Mình cứ tưởng bạn không tới được! Đông thế này mà bạn vẫn tìm ra mình!'],
    good: ['你居然听出来我缺什么了，太让人感动了！', 'Nǐ jūrán tīng chulai wǒ quē shénme le, tài ràng rén gǎndòng le!', 'Bạn nghe ra được mình thiếu gì, cảm động quá!'], bad: ['谢谢你的礼物！不过你好像误会了我的意思，哈哈。', 'Xièxie nǐ de lǐwù! Búguò nǐ hǎoxiàng wùhuì le wǒ de yìsi, hāhā.', 'Cảm ơn món quà! Nhưng hình như bạn hiểu lầm ý mình rồi, haha.'],
    end: say(['要不是', '大家', '帮忙，', '我', '恐怕', '找不到', '你'], 'Yàobúshì dàjiā bāngmáng, wǒ kǒngpà zhǎo bu dào nǐ.', 'Nếu không nhờ mọi người giúp, e là tôi không tìm được bạn.', ['虽然']),
    late: ['故宫要关门了，实在等不了了，咱们下次再约吧。', 'Gùgōng yào guānmén le, shízài děng bu liǎo le, zánmen xià cì zài yuē ba.', 'Cố Cung sắp đóng cửa, thật sự không đợi được nữa, hẹn lần sau nhé.'],
  },
};
