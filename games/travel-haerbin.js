/* Du lịch Trung Quốc, chặng cuối Cáp Nhĩ Tân: mặc đồ mùa đông, trượt băng qua các từ đúng thứ tự câu, kể lại chuyến đi ở lễ hội băng.
   Lời thoại chia theo cấp HSK như travel-data.js. Tải riêng khi chọn chặng này. */
import { say, fill, money } from './travel-data.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffled = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const cap = (t) => [t[0], ...t.slice(1).map((s) => s[0].toUpperCase() + s.slice(1))];

/* Từ lúc vẽ cảnh: fd, fn khung người mặc đồ; bd, bn sân băng; ld, ln năm tòa tháp băng; box vùng có hình của từng món */
const SPOTS = /*SPOTS*/{"fd": [0.0857, 0.213, 0.5671, 0.6817], "fn": [0.2484, 0.2198, 0.473, 0.9109], "bd": [0.1028, 0.372, 0.8972, 0.738], "bn": [0.4181, 0.1705, 0.9119, 0.8895], "ld": {"0": [0.0939, 0.4165, 0.2292, 0.5907], "1": [0.2518, 0.3803, 0.3956, 0.5907], "2": [0.3942, 0.3051, 0.6058, 0.5907], "3": [0.6044, 0.3803, 0.7482, 0.5907], "4": [0.7708, 0.4165, 0.9061, 0.5907]}, "ln": {"0": [0.1228, 0.3537, 0.2142, 0.7256], "1": [0.2788, 0.2764, 0.3759, 0.7256], "2": [0.4286, 0.1159, 0.5714, 0.7256], "3": [0.6241, 0.2764, 0.7212, 0.7256], "4": [0.7858, 0.3537, 0.8772, 0.7256]}, "box": {"sweater": [0.1841, 0.3365, 0.8159, 0.6794], "coat": [0.1044, 0.3143, 0.8956, 0.846], "scarf": [0.2885, 0.3, 0.7115, 0.6365], "glove": [0.1291, 0.6032, 0.8709, 0.7], "shoe": [0.2555, 0.7825, 0.7445, 0.9667], "hat": [0.1896, 0.0127, 0.8104, 0.381]}}/*END*/;

/* ---------- Quần áo: thứ tự ở đây cũng là thứ tự trong ảnh mac.webp; hàng trên và hàng dưới là hai màu ---------- */
const HUE = { white: ['白色', 'báisè', 'màu trắng'], green: ['绿色', 'lǜsè', 'màu xanh lá'], red: ['红色', 'hóngsè', 'màu đỏ'], yellow: ['黄色', 'huángsè', 'màu vàng'], black: ['黑色', 'hēisè', 'màu đen'], brown: ['棕色', 'zōngsè', 'màu nâu'] };
const WEAR = {
  sweater: { name: ['毛衣', 'máoyī', 'áo len'], verb: ['穿', 'chuān', 'mặc'], hue: ['white', 'green'], z: 2 },
  coat: { name: ['大衣', 'dàyī', 'áo khoác'], verb: ['穿', 'chuān', 'mặc'], hue: ['red', 'yellow'], z: 3 },
  scarf: { name: ['围巾', 'wéijīn', 'khăn quàng'], verb: ['戴', 'dài', 'quàng'], hue: ['red', 'white'], z: 4 },
  glove: { name: ['手套', 'shǒutào', 'găng tay'], verb: ['戴', 'dài', 'đeo'], hue: ['yellow', 'green'], z: 5 },
  shoe: { name: ['鞋', 'xié', 'giày'], verb: ['穿', 'chuān', 'đi'], hue: ['black', 'brown'], z: 1 },
  hat: { name: ['帽子', 'màozi', 'mũ'], verb: ['戴', 'dài', 'đội'], hue: ['red', 'black'], z: 6 },
};
const KINDS = Object.keys(WEAR), cell = (id) => { const [k, c] = id.split('-'); return [KINDS.indexOf(k) + 1, WEAR[k].hue.indexOf(c)]; };
const thing = (id) => { const [k, c] = id.split('-'), h = HUE[c], n = WEAR[k].name; return [`${h[0]}的${n[0]}`, `${h[1]} de ${n[1]}`, `${n[2]} ${h[2]}`]; }, verb = (id) => WEAR[id.split('-')[0]].verb;

const CITIES = ['beijing', 'xian', 'chengdu', 'guilin', 'shanghai'], NAME = { beijing: '北京', xian: '西安', chengdu: '成都', guilin: '桂林', shanghai: '上海' };

const TEXT = {
  1: {
    shop: say(['太冷了，', '我', '想', '买', '衣服'], 'Tài lěng le, wǒ xiǎng mǎi yīfu.', 'Lạnh quá, tôi muốn mua quần áo.', ['吃']),
    dress: [['请{V}{X}，{W}{Y}。', 'Qǐng {V} {X}, {W} {Y}.', '{V} {X}, {W} {Y} nhé.'], ['你{V}{X}，{W}{Y}吧。', 'Nǐ {V} {X}, {W} {Y} ba.', 'Bạn {V} {X}, {W} {Y} đi.'], ['我喜欢{X}和{Y}。', 'Wǒ xǐhuan {X} hé {Y}.', 'Mình thích {X} và {Y}.']],
    off: ['不对，不是这个。', 'Bú duì, bú shì zhège.', 'Không đúng, không phải cái này.'], warm: ['真漂亮！现在不冷了。', 'Zhēn piàoliang! Xiànzài bù lěng le.', 'Đẹp thật! Giờ hết lạnh rồi.'],
    rent: say(['我们', '想', '去', '滑冰'], 'Wǒmen xiǎng qù huábīng.', 'Chúng tôi muốn đi trượt băng.', ['是']),
    ice: [[['我们', '去', '滑冰'], '我们去滑冰。', 'Wǒmen qù huábīng.', 'Chúng ta đi trượt băng.'], [['今天', '天气', '很冷'], '今天天气很冷。', 'Jīntiān tiānqì hěn lěng.', 'Hôm nay thời tiết rất lạnh.'], [['我', '喜欢', '下雪'], '我喜欢下雪。', 'Wǒ xǐhuan xià xuě.', 'Mình thích tuyết rơi.'], [['你', '会', '滑冰', '吗'], '你会滑冰吗？', 'Nǐ huì huábīng ma?', 'Bạn biết trượt băng không?'], [['他们', '都', '很', '高兴'], '他们都很高兴。', 'Tāmen dōu hěn gāoxìng.', 'Họ đều rất vui.']],
    slip: ['不对，再来一次！', 'Bú duì, zài lái yí cì!', 'Không đúng, làm lại nào!'], skate: ['太好了！你会滑冰了！', 'Tài hǎo le! Nǐ huì huábīng le!', 'Tuyệt quá! Bạn biết trượt băng rồi!'],
    open: ['你看，这些照片！', 'Nǐ kàn, zhèxiē zhàopiàn!', 'Xem này, những tấm ảnh!'],
    past: { beijing: ['我们在那儿认识了。', 'Wǒmen zài nàr rènshi le.', 'Mình quen nhau ở đó.'], xian: ['那里有很多人，他们都不说话。', 'Nàlǐ yǒu hěn duō rén, tāmen dōu bù shuōhuà.', 'Ở đó có rất nhiều người, họ đều không nói gì.'], chengdu: ['那里的大熊猫很可爱。', 'Nàlǐ de dàxióngmāo hěn kě’ài.', 'Gấu trúc ở đó rất đáng yêu.'], guilin: ['我们坐船，看见了很多山。', 'Wǒmen zuò chuán, kànjiàn le hěn duō shān.', 'Mình đi thuyền, thấy rất nhiều núi.'], shanghai: ['那里的楼很高，我们坐了地铁。', 'Nàlǐ de lóu hěn gāo, wǒmen zuò le dìtiě.', 'Nhà ở đó rất cao, mình đã đi tàu điện ngầm.'] },
    miss: ['不是那儿，再想想。', 'Bú shì nàr, zài xiǎngxiang.', 'Không phải chỗ đó, nghĩ lại xem.'], end: [['下次我去越南看你，好吗？', 'Xià cì wǒ qù Yuènán kàn nǐ, hǎo ma?', 'Lần sau mình sang Việt Nam thăm bạn nhé?'], say(['好，', '我', '在', '越南', '等', '你'], 'Hǎo, wǒ zài Yuènán děng nǐ.', 'Được, tôi đợi bạn ở Việt Nam.', ['坐'])],
    bye: ['谢谢你，我的好朋友！再见！', 'Xièxie nǐ, wǒ de hǎo péngyou! Zàijiàn!', 'Cảm ơn bạn, người bạn tốt của mình! Tạm biệt!'], late: ['飞机飞走了，我们明天再来吧。', 'Fēijī fēi zǒu le, wǒmen míngtiān zài lái ba.', 'Máy bay bay mất rồi, mai mình quay lại vậy.'],
  },
  2: {
    shop: say(['外面', '太冷了，', '我', '想', '买', '一件', '大衣'], 'Wàimiàn tài lěng le, wǒ xiǎng mǎi yí jiàn dàyī.', 'Bên ngoài lạnh quá, tôi muốn mua một chiếc áo khoác.', ['一条']),
    dress: [['先{V}{X}，再{W}{Y}。', 'Xiān {V} {X}, zài {W} {Y}.', 'Trước tiên {V} {X}, rồi {W} {Y}.'], ['别{V}{Z}，先{V}{X}，再{W}{Y}。', 'Bié {V} {Z}, xiān {V} {X}, zài {W} {Y}.', 'Đừng {V} {Z}, {V} {X} trước, rồi {W} {Y}.'], ['{V}了{X}以后，再{W}{Y}。', '{V} le {X} yǐhòu, zài {W} {Y}.', '{V} {X} xong rồi {W} {Y}.']],
    off: ['错了，你再听一下。', 'Cuò le, nǐ zài tīng yíxià.', 'Sai rồi, bạn nghe lại đi.'], warm: ['这样穿就不冷了，走吧！', 'Zhèyàng chuān jiù bù lěng le, zǒu ba!', 'Mặc thế này là hết lạnh rồi, đi thôi!'],
    rent: say(['请问，', '在', '这儿', '滑冰', '要', '多少', '钱'], 'Qǐngwèn, zài zhèr huábīng yào duōshao qián?', 'Xin hỏi, trượt băng ở đây hết bao nhiêu tiền?', ['怎么']),
    ice: [[['外面', '正在', '下', '大雪'], '外面正在下大雪。', 'Wàimiàn zhèngzài xià dàxuě.', 'Bên ngoài đang có tuyết lớn.'], [['我', '觉得', '滑冰', '很', '有意思'], '我觉得滑冰很有意思。', 'Wǒ juéde huábīng hěn yǒu yìsi.', 'Mình thấy trượt băng rất thú vị.'], [['你', '滑得', '比我', '快'], '你滑得比我快。', 'Nǐ huá de bǐ wǒ kuài.', 'Bạn trượt nhanh hơn mình.'], [['我', '已经', '不冷', '了'], '我已经不冷了。', 'Wǒ yǐjīng bù lěng le.', 'Mình hết lạnh rồi.'], [['晚上', '我们', '一起', '去', '看灯'], '晚上我们一起去看灯。', 'Wǎnshang wǒmen yìqǐ qù kàn dēng.', 'Buổi tối mình cùng đi xem đèn.']],
    slip: ['慢一点儿，从第一个词开始！', 'Màn yìdiǎnr, cóng dì yī ge cí kāishǐ!', 'Chậm thôi, bắt đầu từ chữ đầu tiên!'], skate: ['你滑得真好！我都累了。', 'Nǐ huá de zhēn hǎo! Wǒ dōu lèi le.', 'Bạn trượt giỏi thật! Mình mệt rồi đây.'],
    open: ['这是我们旅游的照片，你还记得吗？', 'Zhè shì wǒmen lǚyóu de zhàopiàn, nǐ hái jìde ma?', 'Đây là ảnh du lịch của mình, bạn còn nhớ không?'],
    past: { beijing: ['我们第一次见面就是在那儿。', 'Wǒmen dì yī cì jiànmiàn jiù shì zài nàr.', 'Lần đầu mình gặp nhau chính là ở đó.'], xian: ['我们在那儿骑自行车，晚上吃了很多东西。', 'Wǒmen zài nàr qí zìxíngchē, wǎnshang chī le hěn duō dōngxi.', 'Mình đạp xe ở đó, buổi tối ăn rất nhiều món.'], chengdu: ['那儿的菜太辣了，我喝了三杯水！', 'Nàr de cài tài là le, wǒ hē le sān bēi shuǐ!', 'Món ở đó cay quá, mình uống ba cốc nước!'], guilin: ['那天我们坐船，晚上还听她唱歌。', 'Nà tiān wǒmen zuò chuán, wǎnshang hái tīng tā chàng gē.', 'Hôm đó mình đi bè, tối còn nghe cô ấy hát.'], shanghai: ['那天我们坐了三次地铁，差点儿没下车。', 'Nà tiān wǒmen zuò le sān cì dìtiě, chàdiǎnr méi xià chē.', 'Hôm đó mình đi ba chuyến tàu điện ngầm, suýt thì không xuống kịp.'] },
    miss: ['你忘了吗？再想一下。', 'Nǐ wàng le ma? Zài xiǎng yíxià.', 'Bạn quên rồi à? Nghĩ lại xem.'], end: [['时间过得真快！下次我去越南找你，怎么样？', 'Shíjiān guò de zhēn kuài! Xià cì wǒ qù Yuènán zhǎo nǐ, zěnmeyàng?', 'Thời gian trôi nhanh thật! Lần sau mình sang Việt Nam tìm bạn, được không?'], say(['欢迎', '你', '来', '越南，', '我', '请', '你', '吃饭'], 'Huānyíng nǐ lái Yuènán, wǒ qǐng nǐ chīfàn.', 'Chào mừng bạn đến Việt Nam, tôi mời bạn ăn cơm.', ['给'])],
    bye: ['太好了！祝你一路平安，我们越南见！', 'Tài hǎo le! Zhù nǐ yílù píng’ān, wǒmen Yuènán jiàn!', 'Tuyệt quá! Chúc bạn lên đường bình an, hẹn gặp ở Việt Nam!'], late: ['我们玩儿得太晚了，飞机已经起飞了。', 'Wǒmen wánr de tài wǎn le, fēijī yǐjīng qǐfēi le.', 'Mình chơi muộn quá, máy bay cất cánh mất rồi.'],
  },
  3: {
    shop: say(['哈尔滨', '比', '上海', '冷', '多了，', '我', '需要', '厚', '衣服'], 'Hā’ěrbīn bǐ Shànghǎi lěng duō le, wǒ xūyào hòu yīfu.', 'Cáp Nhĩ Tân lạnh hơn Thượng Hải nhiều, tôi cần quần áo dày.', ['跟']),
    dress: [['先把{X}{V}上，再把{Y}{W}上。', 'Xiān bǎ {X} {V} shang, zài bǎ {Y} {W} shang.', '{V} {X} vào trước, rồi {W} {Y} vào.'], ['{W}{Y}以前，要先{V}{X}。', '{W} {Y} yǐqián, yào xiān {V} {X}.', 'Trước khi {W} {Y}, phải {V} {X} đã.'], ['{Z}太旧了，先{V}{X}，然后{W}{Y}。', '{Z} tài jiù le, xiān {V} {X}, ránhòu {W} {Y}.', '{Z} cũ quá rồi, {V} {X} trước, sau đó {W} {Y}.']],
    off: ['颜色或者顺序不对，你再听一遍。', 'Yánsè huòzhě shùnxù bú duì, nǐ zài tīng yí biàn.', 'Màu hoặc thứ tự chưa đúng, bạn nghe lại nhé.'], warm: ['你看起来像一只小熊，真可爱！', 'Nǐ kàn qǐlai xiàng yì zhī xiǎo xióng, zhēn kě’ài!', 'Trông bạn như chú gấu con, đáng yêu thật!'],
    rent: say(['我', '第一次', '滑冰，', '你', '可以', '教', '我', '吗'], 'Wǒ dì yī cì huábīng, nǐ kěyǐ jiāo wǒ ma?', 'Tôi trượt băng lần đầu, bạn dạy tôi được không?', ['被']),
    ice: [[['把', '帽子', '戴好', '再出去'], '把帽子戴好再出去。', 'Bǎ màozi dài hǎo zài chūqu.', 'Đội mũ cẩn thận rồi hãy ra ngoài.', '被'], [['我', '越滑', '越', '高兴'], '我越滑越高兴。', 'Wǒ yuè huá yuè gāoxìng.', 'Mình càng trượt càng vui.', '更'], [['河里的', '水', '都', '变成', '冰了'], '河里的水都变成冰了。', 'Hé li de shuǐ dōu biànchéng bīng le.', 'Nước sông đều thành băng cả rồi.', '把'], [['雪', '下得', '一天', '比一天', '大'], '雪下得一天比一天大。', 'Xuě xià de yì tiān bǐ yì tiān dà.', 'Tuyết rơi mỗi ngày một dày hơn.', '跟'], [['我们', '一边', '滑冰', '一边聊天'], '我们一边滑冰一边聊天。', 'Wǒmen yìbiān huábīng yìbiān liáotiān.', 'Chúng mình vừa trượt băng vừa trò chuyện.', '一起']],
    slip: ['小心！顺序错了，我们重新开始。', 'Xiǎoxīn! Shùnxù cuò le, wǒmen chóngxīn kāishǐ.', 'Cẩn thận! Sai thứ tự rồi, mình bắt đầu lại.'], skate: ['你刚学就滑得这么好，真聪明！', 'Nǐ gāng xué jiù huá de zhème hǎo, zhēn cōngming!', 'Bạn mới học mà trượt giỏi thế, thông minh thật!'],
    open: ['我把照片都带来了，看看你还记得多少。', 'Wǒ bǎ zhàopiàn dōu dài lai le, kànkan nǐ hái jìde duōshao.', 'Mình mang hết ảnh theo đây, xem bạn còn nhớ được bao nhiêu.'],
    past: { beijing: ['你带着礼物来找我，我特别高兴。', 'Nǐ dài zhe lǐwù lái zhǎo wǒ, wǒ tèbié gāoxìng.', 'Bạn mang quà tới tìm mình, mình vui lắm.'], xian: ['他们在那儿站了两千多年，一点儿也不累。', 'Tāmen zài nàr zhàn le liǎng qiān duō nián, yìdiǎnr yě bú lèi.', 'Họ đứng đó hơn hai nghìn năm mà chẳng mệt chút nào.'], chengdu: ['那个人的脸变得真快，我都没看清楚。', 'Nàge rén de liǎn biàn de zhēn kuài, wǒ dōu méi kàn qīngchu.', 'Mặt người đó đổi nhanh thật, mình chưa kịp nhìn rõ.'], guilin: ['洞里什么都看不见，我们只好用灯慢慢找。', 'Dòng li shénme dōu kàn bu jiàn, wǒmen zhǐhǎo yòng dēng mànmàn zhǎo.', 'Trong hang chẳng thấy gì, mình đành rọi đèn tìm từ từ.'], shanghai: ['你打电话买票，那个号码特别长。', 'Nǐ dǎ diànhuà mǎi piào, nàge hàomǎ tèbié cháng.', 'Bạn gọi điện mua vé, số điện thoại đó dài lắm.'] },
    miss: ['你记错了，那是别的地方。', 'Nǐ jì cuò le, nà shì bié de dìfang.', 'Bạn nhớ nhầm rồi, đó là chỗ khác.'], end: [['明天就要说再见了，我有点儿难过。', 'Míngtiān jiù yào shuō zàijiàn le, wǒ yǒudiǎnr nánguò.', 'Sắp phải nói tạm biệt rồi, mình hơi buồn.'], say(['别', '难过，', '我们', '一定', '会', '再', '见面', '的'], 'Bié nánguò, wǒmen yídìng huì zài jiànmiàn de.', 'Đừng buồn, chúng ta nhất định sẽ gặp lại.', ['才'])],
    bye: ['说好了！下次我去越南，你当我的导游！', 'Shuō hǎo le! Xià cì wǒ qù Yuènán, nǐ dāng wǒ de dǎoyóu!', 'Hứa rồi nhé! Lần sau mình sang Việt Nam, bạn làm hướng dẫn viên cho mình!'], late: ['我们迟到了，回家的飞机刚刚起飞。', 'Wǒmen chídào le, huí jiā de fēijī gānggāng qǐfēi.', 'Mình đến muộn, máy bay về nhà vừa cất cánh.'],
  },
  4: {
    shop: say(['没想到', '外面', '这么', '冷，', '我', '得', '多', '穿', '几件', '衣服'], 'Méi xiǎngdào wàimiàn zhème lěng, wǒ děi duō chuān jǐ jiàn yīfu.', 'Không ngờ bên ngoài lạnh thế, tôi phải mặc thêm mấy lớp áo.', ['少']),
    dress: [['先别急着{W}{Y}，应该先把{X}{V}好。', 'Xiān bié jí zhe {W} {Y}, yīnggāi xiān bǎ {X} {V} hǎo.', 'Khoan vội {W} {Y}, nên {V} {X} cho xong đã.'], ['{Z}不太合适，还是先{V}{X}，再{W}{Y}吧。', '{Z} bú tài héshì, háishi xiān {V} {X}, zài {W} {Y} ba.', '{Z} không hợp lắm, cứ {V} {X} trước, rồi {W} {Y} đi.'], ['出门千万别忘了{W}{Y}，不过得先{V}{X}。', 'Chūmén qiānwàn bié wàng le {W} {Y}, búguò děi xiān {V} {X}.', 'Ra ngoài nhớ đừng quên {W} {Y}, nhưng phải {V} {X} trước.']],
    off: ['好像跟我说的不一样，你重新试试。', 'Hǎoxiàng gēn wǒ shuō de bù yíyàng, nǐ chóngxīn shìshi.', 'Hình như không giống mình nói, bạn thử lại xem.'], warm: ['穿得这么暖和，零下三十度也不怕了！', 'Chuān de zhème nuǎnhuo, língxià sānshí dù yě bú pà le!', 'Mặc ấm thế này, âm ba mươi độ cũng không sợ!'],
    rent: say(['请问', '这儿', '的', '冰', '够', '不够', '厚，', '安全', '吗'], 'Qǐngwèn zhèr de bīng gòu bu gòu hòu, ānquán ma?', 'Xin hỏi băng ở đây có đủ dày không, có an toàn không?', ['危险']),
    ice: [[['只要', '多练习', '就', '能', '学会'], '只要多练习，就能学会。', 'Zhǐyào duō liànxí, jiù néng xué huì.', 'Chỉ cần tập nhiều là học được.', '才'], [['既然', '来了', '就', '多玩儿', '一会儿'], '既然来了，就多玩儿一会儿。', 'Jìrán lái le, jiù duō wánr yíhuìr.', 'Đã đến rồi thì chơi thêm một lúc.', '可是'], [['不管', '多冷', '我们', '都', '要去'], '不管多冷，我们都要去。', 'Bùguǎn duō lěng, wǒmen dōu yào qù.', 'Dù lạnh thế nào mình cũng phải đi.', '因为'], [['虽然', '摔倒了', '但是', '很', '开心'], '虽然摔倒了，但是很开心。', 'Suīrán shuāidǎo le, dànshì hěn kāixīn.', 'Tuy bị ngã nhưng rất vui.', '所以'], [['连', '小孩子', '都', '滑得', '比我好'], '连小孩子都滑得比我好。', 'Lián xiǎo háizi dōu huá de bǐ wǒ hǎo.', 'Đến trẻ con cũng trượt giỏi hơn mình.', '把']],
    slip: ['方向错了，别着急，重新来一遍。', 'Fāngxiàng cuò le, bié zháojí, chóngxīn lái yí biàn.', 'Sai hướng rồi, đừng vội, làm lại lần nữa.'], skate: ['真没想到，你比我这个北方人滑得还好！', 'Zhēn méi xiǎngdào, nǐ bǐ wǒ zhège běifāng rén huá de hái hǎo!', 'Không ngờ thật, bạn trượt còn giỏi hơn dân miền bắc như mình!'],
    open: ['一路上拍了这么多照片，我来考考你的记性。', 'Yílù shang pāi le zhème duō zhàopiàn, wǒ lái kǎokao nǐ de jìxing.', 'Dọc đường chụp bao nhiêu ảnh, để mình kiểm tra trí nhớ của bạn.'],
    past: { beijing: ['当时我还担心，在网上认识的朋友会不会不来。', 'Dāngshí wǒ hái dānxīn, zài wǎngshàng rènshi de péngyou huì bu huì bù lái.', 'Lúc ấy mình còn lo, bạn quen trên mạng liệu có tới không.'], xian: ['在城墙上骑车的时候，风大得帽子都快吹掉了。', 'Zài chéngqiáng shang qí chē de shíhou, fēng dà de màozi dōu kuài chuī diào le.', 'Lúc đạp xe trên tường thành, gió to suýt thổi bay cả mũ.'], chengdu: ['那顿饭辣得我直流眼泪，不过味道确实不错。', 'Nà dùn fàn là de wǒ zhí liú yǎnlèi, búguò wèidào quèshí búcuò.', 'Bữa đó cay chảy cả nước mắt, nhưng ngon thật.'], guilin: ['师傅让咱们往哪边划就往哪边划，差点儿撞上石头。', 'Shīfu ràng zánmen wǎng nǎ biān huá jiù wǎng nǎ biān huá, chàdiǎnr zhuàng shang shítou.', 'Bác lái bảo chèo bên nào thì chèo bên đó, suýt đâm vào đá.'], shanghai: ['光顾着聊天儿，咱们差点儿坐过了站。', 'Guāng gùzhe liáotiānr, zánmen chàdiǎnr zuò guò le zhàn.', 'Mải nói chuyện, mình suýt đi quá ga.'] },
    miss: ['看来你的记性不太好，再仔细想想。', 'Kànlái nǐ de jìxing bú tài hǎo, zài zǐxì xiǎngxiang.', 'Xem ra trí nhớ bạn không tốt lắm, nghĩ kỹ lại xem.'], end: [['这次旅行，给你留下印象最深的是什么？', 'Zhè cì lǚxíng, gěi nǐ liú xià yìnxiàng zuì shēn de shì shénme?', 'Chuyến đi này, điều gì để lại cho bạn ấn tượng sâu nhất?'], say(['最', '难忘', '的', '不是', '风景，', '而是', '认识了', '你'], 'Zuì nánwàng de bú shì fēngjǐng, ér shì rènshi le nǐ.', 'Điều khó quên nhất không phải phong cảnh, mà là đã quen bạn.', ['但是'])],
    bye: ['友谊是最好的礼物。下次换我去越南，咱们不见不散！', 'Yǒuyì shì zuì hǎo de lǐwù. Xià cì huàn wǒ qù Yuènán, zánmen bú jiàn bú sàn!', 'Tình bạn là món quà đẹp nhất. Lần sau tới lượt mình sang Việt Nam, không gặp không về!'], late: ['航班准时起飞了，咱们只好改签明天的机票。', 'Hángbān zhǔnshí qǐfēi le, zánmen zhǐhǎo gǎiqiān míngtiān de jīpiào.', 'Chuyến bay cất cánh đúng giờ, mình đành đổi vé sang mai.'],
  },
};

/* ---------- Sân băng: trượt là trượt tới khi đụng đống tuyết hoặc mép sân ---------- */
const N = 6, STEP = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
const slide = (map, x, y, dir) => { const [a, b] = STEP[dir], path = []; while (x + a >= 0 && x + a < N && y + b >= 0 && y + b < N && map[(y + b) * N + x + a] !== '#') { x += a; y += b; path.push(y * N + x); } return path; };
// Đường ngắn nhất đi qua mọi từ đúng thứ tự; null nếu không có đường
function solve(map, start, count, from = 0) {
  const seen = new Map([[`${start},${from}`, null]]); let line = [[start, from]];
  while (line.length) {
    const next = [];
    for (const [at, got] of line) for (const dir of 'lrud') {
      const path = slide(map, at % N, Math.floor(at / N), dir); if (!path.length) continue; let k = got, bad = false; for (const c of path) { const t = map[c]; if (typeof t !== 'number' || (t >= 0 && t < k)) continue; if (t === k) k++; else { bad = true; break; } if (k === count) break; }
      if (bad) continue; const to = path[path.length - 1], key = `${to},${k}`; if (k === count) { let way = dir, q = `${at},${got}`; while (seen.get(q)) { way = seen.get(q)[1] + way; [q] = seen.get(q); } return way; } if (!seen.has(key)) { seen.set(key, [`${at},${got}`, dir]); next.push([to, k]); }
    } line = next;
  } return null;
}
function rink(count, decoy, level) {
  const want = [[4, 6], [5, 8], [6, 9], [7, 11]][level - 1]; let best = null;
  for (let i = 0; i < 700; i++) {
    const free = shuffled([...Array(N * N).keys()]), map = Array(N * N).fill(''), snow = int(5, 8); for (let j = 0; j < snow; j++) map[free.pop()] = '#'; for (let j = 0; j < count; j++) map[free.pop()] = j; if (decoy) map[free.pop()] = -1; const start = free.pop(), way = solve(map, start, count); if (!way) continue;
    const off = way.length < want[0] ? want[0] - way.length : Math.max(0, way.length - want[1]); if (!best || off < best.off) best = { map, start, way, off }; if (!off) break;
  } return best;
}

const ARROW = { l: 'M15 5l-7 7 7 7', r: 'M9 5l7 7-7 7', u: 'M5 15l7-7 7 7', d: 'M5 9l7 7 7-7' }, WAY = { l: 'Trượt sang trái', r: 'Trượt sang phải', u: 'Trượt lên', d: 'Trượt xuống' };

export const CITY = {
  sights: {
    haerbin: { cn: '哈尔滨', py: 'Hā’ěrbīn', vn: 'Cáp Nhĩ Tân', line: ['哈尔滨的冬天很冷，也很漂亮。', 'Hā’ěrbīn de dōngtiān hěn lěng, yě hěn piàoliang.', 'Mùa đông Cáp Nhĩ Tân rất lạnh mà cũng rất đẹp.'], info: 'Thành phố lớn ở đông bắc Trung Quốc, tháng Giêng thường xuống dưới âm hai mươi độ. Mùa đông nào ở đây cũng có lễ hội băng đăng.' },
    ho: { pair: 'ho', cn: '松花江', py: 'Sōnghuā Jiāng', vn: 'Sông Tùng Hoa', line: ['冬天可以在江上滑冰。', 'Dōngtiān kěyǐ zài jiāng shang huábīng.', 'Mùa đông có thể trượt băng trên sông.'], info: 'Con sông chảy qua Cáp Nhĩ Tân. Mùa đông mặt sông đóng băng dày, người dân ra trượt băng, và băng ở đây được cắt đi xây lâu đài.' },
    le: { pair: 'le0', cn: '冰雪大世界', py: 'Bīngxuě Dà Shìjiè', vn: 'Lễ hội băng', line: ['这些楼都是用冰做的。', 'Zhèxiē lóu dōu shì yòng bīng zuò de.', 'Những tòa nhà này đều làm bằng băng.'], info: 'Mỗi mùa đông, thợ xếp hàng nghìn khối băng thành lâu đài cao như nhà nhiều tầng, đặt đèn màu bên trong. Sang xuân thì tan hết, năm sau xây lại.' },
  },
  spots: SPOTS,
  brief: ['Ghé tiệm áo ấm: nghe 小雨 rồi mặc đúng món, đúng màu, đúng thứ tự.', 'Trượt băng trên sông Tùng Hoa: đẩy một cái là trượt tới khi đụng tuyết. Lướt qua các từ theo đúng thứ tự câu.', 'Tối tới lễ hội băng, cùng 小雨 nhớ lại cả chuyến đi.', 'Chuyến bay về nhà cất cánh lúc 20:30.'],
  hello: { 1: ['哈尔滨到了！太冷了！', 'Hā’ěrbīn dào le! Tài lěng le!', 'Tới Cáp Nhĩ Tân rồi! Lạnh quá!'], 2: ['下雪了！我们先去买衣服，再去玩儿吧。', 'Xià xuě le! Wǒmen xiān qù mǎi yīfu, zài qù wánr ba.', 'Tuyết rơi rồi! Mình đi mua quần áo trước rồi đi chơi nhé.'], 3: ['你穿得太少了，会感冒的！快跟我来。', 'Nǐ chuān de tài shǎo le, huì gǎnmào de! Kuài gēn wǒ lái.', 'Bạn mặc ít quá, cảm lạnh đấy! Mau theo mình.'], 4: ['这是咱们旅行的最后一站，千万别冻感冒了，先去买几件厚衣服吧。', 'Zhè shì zánmen lǚxíng de zuìhòu yí zhàn, qiānwàn bié dòng gǎnmào le, xiān qù mǎi jǐ jiàn hòu yīfu ba.', 'Đây là chặng cuối chuyến đi của mình, nhớ đừng để bị cảm, đi mua mấy bộ đồ dày trước đã.'] },
  text: (level) => TEXT[level] || TEXT[1],

  stages(x, level) {
    const T = TEXT[level] || TEXT[1], { g } = x, tall = (p) => +p.dataset.r < 1, sheet = (n, cols, rows, [i, j]) => `background-image:url(${x.art(n)});background-size:${cols * 100}% ${rows * 100}%;background-position:${i / (cols - 1) * 100}% ${j / (rows - 1) * 100}%`;
    // Đặt một khung vào đúng vùng trên cảnh, đổi hướng máy thì đặt lại
    const pin = (p, el, a, b) => { const put = () => { const [l, t, r, bt] = SPOTS[tall(p) ? a : b]; Object.assign(el.style, { left: `${l * 100}%`, top: `${t * 100}%`, width: `${(r - l) * 100}%`, height: `${(bt - t) * 100}%` }); }, again = () => requestAnimationFrame(put); put(); window.addEventListener('resize', again); return () => window.removeEventListener('resize', again); };
    const outfit = () => g.extra.fit || 'yellow-black', LOOK = ['red-red', 'red-black', 'yellow-red', 'yellow-black'];

    // 1. Tiệm áo ấm: nghe rồi mặc từng món lên người
    async function wear() {
      x.preload(['do', 'ho']); x.load(['mac', 'ung']); await x.compose(T.shop, null, { who: 'Nói với chủ tiệm' }); x.hideAsk(); await x.pay(10); x.play(); x.density(0); g.extra.right = true;
      const p = x.scene({ pair: 'do', to: 1 }), doll = document.createElement('div'); doll.className = 'doll'; doll.innerHTML = `<i style="${sheet('mac', 7, 2, [0, 0])}"></i>`; p.append(doll); x.clean(pin(p, doll, 'fd', 'fn'));
      const on = [], put = (id) => { const k = id.split('-')[0], el = document.createElement('i'); el.dataset.k = k; el.style.cssText = `${sheet('mac', 7, 2, cell(id))};z-index:${WEAR[k].z}`; doll.append(el); el.animate([{ opacity: 0, transform: 'translateY(-9%) scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }, take = (k) => doll.querySelectorAll(`[data-k=${k}]`).forEach((e) => e.remove());
      const pairs = [['sweater', 'coat'], shuffled(['scarf', 'shoe']), shuffled(['glove', 'hat'])], strict = level > 1;
      for (const [i, pair] of pairs.entries()) {
        const right = pair.map((k) => `${k}-${pick(WEAR[k].hue)}`), other = (id) => { const [k, c] = id.split('-'); return `${k}-${WEAR[k].hue.find((h) => h !== c)}`; }, extra = i === 0 ? ['shoe', 'hat'] : i === 1 ? ['glove', 'hat'] : [], list = shuffled([...pair, ...extra].flatMap((k) => WEAR[k].hue.map((c) => `${k}-${c}`)));
        const text = cap(fill(T.dress[i], { X: thing(right[0]), Y: thing(right[1]), Z: thing(other(right[0])), V: verb(right[0]), W: verb(right[1]) })); let made = [];
        x.showAsk(`小雨 chọn đồ cho bạn, lần ${i + 1}/3`, text); g.keys = []; g.solution = right.join(',');
        const pic = (id) => { const k = id.split('-')[0]; if (k === 'shoe') return `<i style="width:100%;height:100%;${sheet('ung', 2, 1.0001, [WEAR.shoe.hue.indexOf(id.split('-')[1]), 0])}"></i>`; const [l, t, r, b] = SPOTS.box[k], [c, row] = cell(id), w = (r - l) / 7, h = (b - t) / 2, ratio = (r - l) * 364 / ((b - t) * 630); return `<i style="aspect-ratio:${ratio};${ratio > 1 ? 'width' : 'height'}:100%;background-image:url(${x.art('mac')});background-size:${100 / w}% ${100 / h}%;background-position:${(c + l) / 7 / (1 - w) * 100}% ${(row + t) / 2 / (1 - h) * 100}%"></i>`; };
        x.setPad(`<div class="rack">${list.map((id) => `<button type="button" data-id="${id}" aria-label="${thing(id)[2]}"><span>${pic(id)}</span>${level < 3 ? `<b lang="zh">${WEAR[id.split('-')[0]].name[0]}</b>` : ''}<em hidden></em></button>`).join('')}</div><button type="button" class="gold" data-t="go" disabled>Xong</button>`, 'wear');
        const sync = () => { x.pad.querySelectorAll('[data-id]').forEach((b) => { const n = made.indexOf(b.dataset.id), e = b.querySelector('em'); b.setAttribute('aria-pressed', n >= 0); e.hidden = n < 0; e.textContent = strict ? n + 1 : '✓'; }); x.pad.querySelector('[data-t=go]').disabled = !made.length; };
        const good = (v) => (strict ? v === right.join(',') : v.split(',').sort().join() === right.slice().sort().join());
        const done = x.answer(good, { onWrong: () => { g.extra.right = false; x.say(T.off[0]); made.forEach((id) => take(id.split('-')[0])); made = []; sync(); } });
        x.tap((b) => {
          if (g.mode !== 'ask') return; const { id, t } = b.dataset; if (t === 'go') { x.pick(made.join(',')); return; } if (!id) return; const k = id.split('-')[0], had = made.find((q) => q.split('-')[0] === k); if (had) { take(k); made = made.filter((q) => q !== had); } if (had !== id) { made.push(id); put(id); } x.sfx.play('float', { vol: 0.5 }); sync();
        }, true); await done; g.solution = null; on.push(...right); x.setPad(''); await x.wait(2.2); x.hideAsk(); await x.pay(10);
      }
      const hue = (k) => on.find((id) => id.startsWith(k)).split('-')[1]; g.extra.fit = `${hue('coat')}-${hue('hat')}`; x.sfx.play('gong', { vol: 0.5 }); await x.reply('小雨', T.warm); x.hideAsk(); const price = int(8, 13) * 10; await x.checkout(price, fill(x.book.shop.bill, { P: money(price) })); await x.pay(10, price); x.hideAsk();
    }

    // 2. Sông Tùng Hoa: trượt qua các từ đúng thứ tự câu vừa nghe
    async function skate() {
      x.preload(['bang', 'le0']); x.load(['truot']); await x.sight('ho', 'Ra sân băng'); x.play(); x.scene({ pair: 'ho', to: 1.04, blur: true, dur: 40 }); await x.wait(0.4); await x.compose(T.rent, null, { who: 'Nói với người cho thuê giày' }); x.hideAsk(); await x.pay(10, 20); x.density(26);
      const p = x.scene({ pair: 'bang', to: 1 }), board = document.createElement('div'); board.className = 'rink'; p.append(board); const unpin = pin(p, board, 'bd', 'bn'); let move = null, queued = null, pos = [0, 0], face = 'd', R = null, got = 0, words = [], me = null, locked = false;
      const spot = (el, c, r) => { el.style.left = `${(c + 0.5) / N * 100}%`; el.style.top = `${(r + 0.5) / N * 100}%`; el.style.zIndex = Math.round(r * 10) + 10; }, sprite = (n) => sheet('truot', 7, 2, [n % 7, Math.floor(n / 7)]);
      const look = () => { me.style.cssText += `;${sprite(LOOK.indexOf(outfit()) * 3 + { d: 0, u: 1, l: 2, r: 2 }[face])}`; me.firstChild.className = ''; me.style.scale = face === 'l' ? '-1 1' : '1 1'; };
      const home = () => { move = queued = null; got = 0; locked = false; face = 'd'; pos = [R.start % N, Math.floor(R.start / N)]; spot(me, ...pos); look(); g.extra.at = R.start; g.extra.got = 0; board.querySelectorAll('.word').forEach((w) => w.classList.remove('done', 'oops')); };
      const build = (q) => {
        words = q[0]; R = rink(words.length, q[4], level); board.innerHTML = ''; R.map.forEach((v, i) => { if (v === '') return; const el = document.createElement('i'); el.className = v === '#' ? 'pile' : 'word'; el.style.cssText = sprite(v === '#' ? 12 : 13); if (v !== '#') { const w = v < 0 ? q[4] : words[v]; el.dataset.n = v; el.innerHTML = `<b lang="zh" data-l="${Math.min(4, w.length)}">${w.length > 3 ? `${w.slice(0, 2)}<br>${w.slice(2)}` : w}</b>`; } spot(el, i % N, Math.floor(i / N)); board.append(el); });
        me = document.createElement('i'); me.className = 'me'; me.innerHTML = '<u></u>'; board.append(me); g.extra.way = R.way; home();
      };
      const go = (dir) => { if (g.mode !== 'ask' || locked) return; if (move) { queued = dir; return; } const path = slide(R.map, ...pos, dir); face = dir; look(); if (!path.length) { x.sfx.play('tick'); return; } move = { path, from: pos.slice(), t: 0, dir }; x.sfx.play('flutter', { vol: 0.5 }); };
      const run = (dt) => {
        if (!move) return; const before = Math.floor(move.t); move.t = Math.min(move.path.length, move.t + dt * 8.5); const [a, b] = STEP[move.dir]; pos = [move.from[0] + a * move.t, move.from[1] + b * move.t]; spot(me, ...pos);
        for (let i = before; i < Math.floor(move.t + 1e-6); i++) { const v = R.map[move.path[i]]; if (typeof v !== 'number' || (v >= 0 && v < got)) continue; const el = board.querySelector(`.word[data-n="${v}"]`);
          if (v !== got) { el.classList.add('oops'); move = queued = null; locked = true; x.pick('sai'); return; } got += 1; g.extra.got = got; el.classList.add('done'); x.sfx.play('count'); if (got === words.length) { const c = move.path[i]; move = queued = null; locked = true; spot(me, c % N, Math.floor(c / N)); x.pick('ok'); return; } }
        if (move.t >= move.path.length) { const c = move.path[move.path.length - 1]; pos = [c % N, Math.floor(c / N)]; spot(me, ...pos); g.extra.at = c; move = null; x.sfx.play('land', { vol: 0.35 }); if (queued) { const d = queued; queued = null; go(d); } }
      };
      const key = (e) => { const d = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (d && g.mode === 'ask' && x.pad.querySelector('.dpad')) { go(d); e.preventDefault(); } }, stage = p.parentNode; let from = null;
      const down = (e) => { from = [e.clientX, e.clientY]; }, up = (e) => { if (!from) return; const a = e.clientX - from[0], b = e.clientY - from[1]; from = null; if (Math.max(Math.abs(a), Math.abs(b)) < 24) return; go(Math.abs(a) > Math.abs(b) ? (a < 0 ? 'l' : 'r') : b < 0 ? 'u' : 'd'); }, lost = () => { from = null; };
      window.addEventListener('keydown', key); stage.addEventListener('pointerdown', down); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', lost); stage.style.touchAction = 'none'; x.loop(run);
      x.clean(() => { unpin(); window.removeEventListener('keydown', key); stage.removeEventListener('pointerdown', down); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', lost); stage.style.touchAction = ''; x.loop(null); });
      const list = shuffled(T.ice).slice(0, 3);
      for (const [i, q] of list.entries()) {
        build(q); x.showAsk(`Trượt qua từng từ, lần ${i + 1}/3`, q.slice(1, 4)); g.keys = []; g.solution = R.way;
        x.setPad(`<div class="dpad">${['u', 'l', 'd', 'r'].map((d) => `<button type="button" data-go="${d}" class="${d}" aria-label="${WAY[d]}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ARROW[d]}"/></svg></button>`).join('')}<button type="button" class="back" data-t="back">Về chỗ đầu</button></div>`, 'skate');
        const done = x.answer((v) => v === 'ok', { onWrong: () => { x.say(T.slip[0]); x.sfx.play('splash', { vol: 0.4 }); x.later(1.5, () => { if (g.mode === 'ask') { home(); x.hear(); } }); } });
        x.tap((b) => { if (b.dataset.go) go(b.dataset.go); else if (b.dataset.t === 'back' && g.mode === 'ask' && !locked) { home(); x.sfx.play('tick'); } }, true); if (!i) x.note('Vuốt hoặc bấm mũi tên để trượt'); await done; g.solution = null; x.setPad(''); await x.wait(2.4); x.hideAsk(); await x.pay(10);
      }
      await x.reply('小雨', T.skate); x.hideAsk(); x.loop(null);
    }

    // 3. Lễ hội băng: nghe 小雨 kể rồi chọn bưu thiếp, mỗi câu đúng thắp sáng một phần lâu đài
    async function recall() {
      await x.pay(60); x.note('Chờ trời tối, −60 phút'); x.preload(['le1']); x.load(['lung', ...CITIES]); await x.sight('le', 'Vào lễ hội'); x.play(); x.density(34);
      const p = x.scene({ pair: 'le0', to: 1 }); p.insertAdjacentHTML('beforeend', `${[0, 1, 2, 3, 4].map(() => '<i class="lit"></i>').join('')}<canvas class="out"></canvas><i class="back you" style="${sheet('lung', 5, 1.0001, [LOOK.indexOf(outfit()), 0])}"></i><i class="back vu" style="${sheet('lung', 5, 1.0001, [4, 0])}"></i>`);
      const lit = p.querySelectorAll('.lit'), cv = p.querySelector('.out'), c = cv.getContext('2d'); let sparks = [], next = 0, party = false;
      const paint = () => { const o = SPOTS[tall(p) ? 'ld' : 'ln'], cut = [0, ...[0, 1, 2, 3].map((i) => (o[i][2] + o[i + 1][0]) / 2 * 100), 100]; lit.forEach((el, i) => { el.style.backgroundImage = `url(${x.art(`le1-${tall(p) ? 'd' : 'n'}`)})`; const a = cut[i], b = cut[i + 1], m = `linear-gradient(90deg, ${i ? `transparent ${a - 4}%, #000 ${a}%` : '#000 0%'}, ${i < 4 ? `#000 ${b}%, transparent ${b + 4}%` : '#000 100%'})`; el.style.webkitMaskImage = m; el.style.maskImage = m; }); }, again = () => requestAnimationFrame(paint); paint(); window.addEventListener('resize', again);
      const burst = (dt) => {
        const W = p.offsetWidth, H = p.offsetHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } c.clearRect(0, 0, W, H); if (!party && !sparks.length) return; next -= dt;
        if (party && next < 0) { next = 0.35 + Math.random() * 0.4; const X = W * (0.14 + Math.random() * 0.72), Y = H * (0.08 + Math.random() * 0.2), col = pick(['#ff5a48', '#ffd04a', '#5affa0', '#5ab4ff', '#ff8ad8', '#ffffff']), R = Math.min(W, H) * (0.11 + Math.random() * 0.12); x.sfx.play('firework', { vol: 0.35 }); for (let i = 0; i < 56; i++) { const a = Math.random() * 6.28, v = R * (0.5 + Math.random() * 0.6); sparks.push({ x: X, y: Y, a: Math.cos(a) * v, b: Math.sin(a) * v, t: 0, c: col }); } }
        c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineWidth = 2; sparks = sparks.filter((q) => (q.t += dt) < 1.6); sparks.forEach((q) => { const at = (t) => { const k = 1 - Math.exp(-Math.max(0, t) * 2.6); return [q.x + q.a * k, q.y + q.b * k + 24 * t * t]; }; c.globalAlpha = Math.max(0, 1 - q.t / 1.6); c.strokeStyle = q.c; c.beginPath(); c.moveTo(...at(q.t - 0.06)); c.lineTo(...at(q.t)); c.stroke(); }); c.globalAlpha = 1;
      };
      x.loop(burst); x.clean(() => { window.removeEventListener('resize', again); x.loop(null); }); const shine = (i) => { lit[i].classList.add('on'); x.sfx.play('gong', { vol: 0.4 }); };
      await x.reply('小雨', T.open); x.hideAsk(); const turn = [0, 4, 1, 3], used = [], show = shuffled(CITIES);
      for (const [i, city] of shuffled(CITIES).slice(0, 4).entries()) {
        x.showAsk(`小雨 đang nói về nơi nào? ${i + 1}/4`, T.past[city]); g.keys = show; g.solution = city; x.setPad(show.map((k) => `<button type="button" data-v="${k}"${used.includes(k) ? ' class="used"' : ''} aria-label="${NAME[k]}"><img src="${x.art(k)}" alt="" draggable="false">${level < 3 ? `<b lang="zh">${NAME[k]}</b>` : ''}</button>`).join(''), 'cards');
        await x.answer((v) => v === city, { onWrong: () => x.say(T.miss[0]) }); g.solution = null; used.push(city); x.pad.querySelector(`[data-v=${city}]`).classList.add('good'); shine(turn[i]); await x.wait(2.6); x.setPad(''); x.hideAsk(); await x.pay(5);
      }
      await x.compose(T.end[1], null, { who: '小雨 hỏi', listen: T.end[0] }); x.hideAsk(); shine(2); x.met(); party = true; await x.wait(2.2); await x.reply('小雨', T.bye); await x.wait(2); x.hideAsk(); await x.wait(1.2); party = false;
    }
    return { wear, skate, recall };
  },
};
