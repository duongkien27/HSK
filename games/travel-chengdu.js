/* Du lịch Trung Quốc, chặng Thành Đô: lia máy ảnh tìm gấu trúc, chụp đúng lúc đổi mặt nạ, nhúng lẩu đúng thứ tự.
   Lời thoại chia theo cấp HSK như travel-data.js. Tải riêng khi chọn chặng này. */
import { say, fill, money } from './travel-data.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffled = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

/* Vị trí trên ảnh lúc vẽ cảnh: gấu trúc trên bức toàn cảnh gau, mặt nạ trên kich-d/n, đĩa đồ nhúng trên lau-d/n */
const SPOTS = /*SPOTS*/{"gau": {"mom": [0.034, 0.4734, 0.1063, 0.762], "ball": [0.1277, 0.5289, 0.2063, 0.8002], "tree": [0.2794, 0.2478, 0.3475, 0.5359], "sleep": [0.357, 0.572, 0.4908, 0.7212], "drink": [0.4969, 0.5932, 0.6079, 0.7875], "bam": [0.6358, 0.517, 0.7223, 0.7788], "bath": [0.7673, 0.4869, 0.8632, 0.7893], "apple": [0.8861, 0.5095, 0.9669, 0.7653]}, "kd": {"mat": [0.2953703703703704, 0.38697916666666665, 0.7046296296296296, 0.553125]}, "kn": {"mat": [0.3958333333333333, 0.3527777777777778, 0.6041666666666666, 0.6194444444444445]}, "ld": {"bo": [0.1336, 0.5567, 0.3965, 0.6558], "tom": [0.3703, 0.5667, 0.6206, 0.6684], "cai": [0.6113, 0.5567, 0.8409, 0.6558], "dau": [0.0839, 0.6364, 0.3835, 0.7558], "nam": [0.3527, 0.6473, 0.6356, 0.7696], "khoai": [0.6264, 0.6364, 0.8835, 0.7558], "ngo": [0.1541, 0.7389, 0.4903, 0.8871], "mi": [0.5107, 0.7389, 0.8149, 0.8871]}, "ln": {"bo": [0.186, 0.5529, 0.3432, 0.7121], "tom": [0.6728, 0.5529, 0.7849, 0.7121], "dau": [0.0659, 0.5352, 0.2302, 0.6884], "khoai": [0.7967, 0.5352, 0.8948, 0.6884], "cai": [0.197, 0.6836, 0.3821, 0.892], "nam": [0.6324, 0.6836, 0.7696, 0.892], "ngo": [0.037, 0.667, 0.2357, 0.8689], "mi": [0.7963, 0.667, 0.9131, 0.8689]}}/*END*/;
const PANDA = ['mom', 'ball', 'tree', 'sleep', 'drink', 'bam', 'bath', 'apple'], WIDE = 3200 / 1100;
const MASKS = ['do-cuoi', 'do-gian', 'xanh-cuoi', 'xanh-gian', 'vang-cuoi', 'vang-gian', 'trang-cuoi', 'trang-gian'];
const COLOR = { do: ['红', 'hóng', 'đỏ'], xanh: ['蓝', 'lán', 'xanh dương'], vang: ['黄', 'huáng', 'vàng'], trang: ['白', 'bái', 'trắng'] };
const FOOD = {
  bo: { n: ['牛肉', 'niúròu', 'thịt bò'], cost: 16 }, tom: { n: ['虾', 'xiā', 'tôm'], cost: 16 }, cai: { n: ['白菜', 'báicài', 'cải thảo'], cost: 5 }, dau: { n: ['豆腐', 'dòufu', 'đậu phụ'], cost: 6 },
  nam: { n: ['蘑菇', 'mógu', 'nấm'], cost: 8 }, khoai: { n: ['土豆', 'tǔdòu', 'khoai tây'], cost: 6 }, ngo: { n: ['玉米', 'yùmǐ', 'ngô'], cost: 6 }, mi: { n: ['面条', 'miàntiáo', 'mì'], cost: 5 },
};
const POT = 48, HOT = [['不辣', 'Không cay'], ['微辣', 'Hơi cay'], ['中辣', 'Cay vừa'], ['特辣', 'Rất cay']];

const TEXT = {
  1: {
    ticket: say(['两', '张', '票，', '谢谢'], 'Liǎng zhāng piào, xièxie.', 'Hai vé, cảm ơn.', ['个']),
    look: {
      mom: ['它是妈妈。', 'Tā shì māma.', 'Nó là gấu mẹ.'], ball: ['它在玩球。', 'Tā zài wán qiú.', 'Nó đang chơi bóng.'], tree: ['它在树上。', 'Tā zài shù shang.', 'Nó ở trên cây.'], sleep: ['它在睡觉。', 'Tā zài shuìjiào.', 'Nó đang ngủ.'],
      drink: ['它在喝水。', 'Tā zài hē shuǐ.', 'Nó đang uống nước.'], bam: ['它在吃竹子。', 'Tā zài chī zhúzi.', 'Nó đang ăn trúc.'], bath: ['它在洗澡。', 'Tā zài xǐzǎo.', 'Nó đang tắm.'], apple: ['它在吃苹果。', 'Tā zài chī píngguǒ.', 'Nó đang ăn táo.'],
    },
    no: ['不是它。', 'Bú shì tā.', 'Không phải nó.'], wow: ['大熊猫太可爱了！', 'Dàxióngmāo tài kě’ài le!', 'Gấu trúc đáng yêu quá!'],
    show: [['我们去看变脸，好吗？', 'Wǒmen qù kàn biànliǎn, hǎo ma?', 'Mình đi xem đổi mặt nạ nhé?'], say(['好，', '我', '很', '想', '看'], 'Hǎo, wǒ hěn xiǎng kàn.', 'Được, tôi rất muốn xem.', ['都'])],
    mask: { cuoi: ['我要{C}色的。', 'Wǒ yào {C}sè de.', 'Mình muốn mặt màu {C}.'], gian: ['我要{C}色的。', 'Wǒ yào {C}sè de.', 'Mình muốn mặt màu {C}.'] },
    miss: ['不是这个。', 'Bú shì zhège.', 'Không phải mặt này.'], bravo: ['太好看了！', 'Tài hǎokàn le!', 'Đẹp quá!'],
    hot: { 0: ['我不要辣的。', 'Wǒ bú yào là de.', 'Mình không ăn cay.'], 1: ['我要一点儿辣的。', 'Wǒ yào yìdiǎnr là de.', 'Mình ăn cay một chút.'], 3: ['我要很辣的！', 'Wǒ yào hěn là de!', 'Mình muốn thật cay!'] },
    cook: [['先吃{X}，再吃{Y}。', 'Xiān chī {X}, zài chī {Y}.', 'Ăn {X} trước, rồi ăn {Y}.'], ['先吃{X}，再吃{Y}，{Z}最后吃。', 'Xiān chī {X}, zài chī {Y}, {Z} zuìhòu chī.', 'Ăn {X} trước, rồi {Y}, {Z} ăn sau cùng.']],
    drink: say(['我', '想', '喝', '水'], 'Wǒ xiǎng hē shuǐ.', 'Tôi muốn uống nước.', ['吃']),
    end: [['我们明天去桂林，好吗？', 'Wǒmen míngtiān qù Guìlín, hǎo ma?', 'Ngày mai mình đi Quế Lâm nhé?'], say(['好，', '我们', '一起', '去'], 'Hǎo, wǒmen yìqǐ qù.', 'Được, chúng ta cùng đi.', ['在'])],
    late: ['火车开了，我们明天去桂林吧。', 'Huǒchē kāi le, wǒmen míngtiān qù Guìlín ba.', 'Tàu chạy rồi, mai mình đi Quế Lâm vậy.'],
  },
  2: {
    ticket: say(['我', '想', '买', '两', '张', '票'], 'Wǒ xiǎng mǎi liǎng zhāng piào.', 'Tôi muốn mua hai vé.', ['从']),
    look: {
      mom: ['它抱着自己的孩子，真可爱。', 'Tā bàozhe zìjǐ de háizi, zhēn kě’ài.', 'Nó đang ôm con mình, đáng yêu thật.'], ball: ['它正在玩球呢，玩得很高兴。', 'Tā zhèngzài wán qiú ne, wán de hěn gāoxìng.', 'Nó đang chơi bóng, chơi rất vui.'], tree: ['快看，它爬到树上去了！', 'Kuài kàn, tā pá dào shù shang qù le!', 'Nhìn kìa, nó trèo lên cây rồi!'], sleep: ['它累了，正在睡觉呢。', 'Tā lèi le, zhèngzài shuìjiào ne.', 'Nó mệt rồi, đang ngủ.'],
      drink: ['它渴了，正在喝水呢。', 'Tā kě le, zhèngzài hē shuǐ ne.', 'Nó khát, đang uống nước.'], bam: ['它饿了，正在吃竹子呢。', 'Tā è le, zhèngzài chī zhúzi ne.', 'Nó đói, đang ăn trúc.'], bath: ['天气太热了，它正在洗澡呢。', 'Tiānqì tài rè le, tā zhèngzài xǐzǎo ne.', 'Trời nóng quá, nó đang tắm.'], apple: ['它不吃竹子，它在吃苹果。', 'Tā bù chī zhúzi, tā zài chī píngguǒ.', 'Nó không ăn trúc, nó đang ăn táo.'],
    },
    no: ['不是这只，再找找。', 'Bú shì zhè zhī, zài zhǎozhao.', 'Không phải con này, tìm lại đi.'], wow: ['你拍得真好，我要发给妈妈看。', 'Nǐ pāi de zhēn hǎo, wǒ yào fā gěi māma kàn.', 'Bạn chụp đẹp thật, mình sẽ gửi cho mẹ xem.'],
    show: [['你以前看过变脸吗？', 'Nǐ yǐqián kànguo biànliǎn ma?', 'Trước đây bạn từng xem đổi mặt nạ chưa?'], say(['没', '看过，', '我', '很', '想', '看看'], 'Méi kànguo, wǒ hěn xiǎng kànkan.', 'Chưa xem, tôi rất muốn xem thử.', ['不'])],
    mask: { cuoi: ['等他换成{C}色的脸，我要笑的那张。', 'Děng tā huàn chéng {C}sè de liǎn, wǒ yào xiào de nà zhāng.', 'Đợi ông ấy đổi sang mặt màu {C}, mình muốn mặt cười.'], gian: ['等他换成{C}色的脸，我要生气的那张。', 'Děng tā huàn chéng {C}sè de liǎn, wǒ yào shēngqì de nà zhāng.', 'Đợi ông ấy đổi sang mặt màu {C}, mình muốn mặt giận.'] },
    miss: ['不是这张，再等等。', 'Bú shì zhè zhāng, zài děngdeng.', 'Không phải mặt này, đợi thêm chút.'], bravo: ['他换脸换得真快！', 'Tā huàn liǎn huàn de zhēn kuài!', 'Ông ấy đổi mặt nhanh thật!'],
    hot: { 0: ['我不能吃辣的，要不辣的吧。', 'Wǒ bù néng chī là de, yào bú là de ba.', 'Mình không ăn được cay, lấy loại không cay nhé.'], 1: ['我能吃一点儿辣，别太辣。', 'Wǒ néng chī yìdiǎnr là, bié tài là.', 'Mình ăn được cay một chút, đừng cay quá.'], 3: ['我最喜欢吃辣的，要最辣的！', 'Wǒ zuì xǐhuan chī là de, yào zuì là de!', 'Mình thích ăn cay nhất, lấy loại cay nhất!'] },
    cook: [['先放{X}，再放{Y}，然后放{Z}。', 'Xiān fàng {X}, zài fàng {Y}, ránhòu fàng {Z}.', 'Bỏ {X} trước, rồi {Y}, sau đó bỏ {Z}.'], ['{Z}最后放。先放{X}，再放{Y}。', '{Z} zuìhòu fàng. Xiān fàng {X}, zài fàng {Y}.', '{Z} bỏ sau cùng. Bỏ {X} trước, rồi {Y}.']],
    drink: say(['服务员，', '请', '给', '我', '一', '杯', '水'], 'Fúwùyuán, qǐng gěi wǒ yì bēi shuǐ.', 'Phục vụ ơi, cho tôi một cốc nước.', ['让']),
    end: [['桂林的山和水非常漂亮，你想怎么玩儿？', 'Guìlín de shān hé shuǐ fēicháng piàoliang, nǐ xiǎng zěnme wánr?', 'Núi non sông nước Quế Lâm rất đẹp, bạn muốn chơi thế nào?'], say(['我', '想', '坐', '船', '看', '山'], 'Wǒ xiǎng zuò chuán kàn shān.', 'Tôi muốn đi thuyền ngắm núi.', ['骑'])],
    late: ['我们来晚了，去桂林的火车已经开走了。', 'Wǒmen lái wǎn le, qù Guìlín de huǒchē yǐjīng kāi zǒu le.', 'Mình tới muộn, tàu đi Quế Lâm chạy mất rồi.'],
  },
  3: {
    ticket: say(['请', '给', '我们', '两', '张', '学生', '票'], 'Qǐng gěi wǒmen liǎng zhāng xuéshēng piào.', 'Cho chúng tôi hai vé học sinh.', ['把']),
    look: {
      mom: ['大熊猫妈妈抱着小熊猫，哪儿也不去。', 'Dàxióngmāo māma bàozhe xiǎo xióngmāo, nǎr yě bú qù.', 'Gấu trúc mẹ ôm gấu con, chẳng đi đâu cả.'], ball: ['它坐在草地上，玩儿一个彩色的球。', 'Tā zuò zài cǎodì shang, wánr yí ge cǎisè de qiú.', 'Nó ngồi trên bãi cỏ, chơi quả bóng nhiều màu.'], tree: ['别的都在地上，只有它爬到树上去了。', 'Bié de dōu zài dì shang, zhǐyǒu tā pá dào shù shang qù le.', 'Con khác đều ở dưới đất, chỉ có nó trèo lên cây.'], sleep: ['它吃饱了，躺在木头上睡着了。', 'Tā chī bǎo le, tǎng zài mùtou shang shuìzháo le.', 'Nó ăn no rồi, nằm ngủ trên sàn gỗ.'],
      drink: ['它低着头，在水边喝水。', 'Tā dīzhe tóu, zài shuǐ biān hē shuǐ.', 'Nó cúi đầu uống nước bên bờ nước.'], bam: ['它一边坐着休息，一边吃竹子。', 'Tā yìbiān zuòzhe xiūxi, yìbiān chī zhúzi.', 'Nó vừa ngồi nghỉ vừa ăn trúc.'], bath: ['它坐在木桶里洗澡，头上还有泡泡呢。', 'Tā zuò zài mùtǒng li xǐzǎo, tóu shang hái yǒu pàopao ne.', 'Nó ngồi tắm trong thùng gỗ, trên đầu còn có bọt.'], apple: ['它对竹子不感兴趣，正在吃一个又大又红的苹果。', 'Tā duì zhúzi bù gǎn xìngqù, zhèngzài chī yí ge yòu dà yòu hóng de píngguǒ.', 'Nó không mê trúc, đang ăn một quả táo vừa to vừa đỏ.'],
    },
    no: ['我说的不是这只，你再听一遍。', 'Wǒ shuō de bú shì zhè zhī, nǐ zài tīng yí biàn.', 'Mình không nói con này, bạn nghe lại lần nữa đi.'], wow: ['照片照得真清楚，连它的牙都能看见。', 'Zhàopiàn zhào de zhēn qīngchu, lián tā de yá dōu néng kànjiàn.', 'Ảnh rõ thật, thấy được cả răng của nó.'],
    show: [['听说变脸是四川最有名的表演，你感兴趣吗？', 'Tīngshuō biànliǎn shì Sìchuān zuì yǒumíng de biǎoyǎn, nǐ gǎn xìngqù ma?', 'Nghe nói đổi mặt nạ là tiết mục nổi tiếng nhất Tứ Xuyên, bạn có thích không?'], say(['我', '对', '变脸', '非常', '感兴趣'], 'Wǒ duì biànliǎn fēicháng gǎn xìngqù.', 'Tôi rất hứng thú với đổi mặt nạ.', ['跟'])],
    mask: { cuoi: ['请拍{C}脸，要正在笑的，别拍生气的。', 'Qǐng pāi {C} liǎn, yào zhèngzài xiào de, bié pāi shēngqì de.', 'Chụp mặt {C} nhé, lấy mặt đang cười, đừng chụp mặt giận.'], gian: ['请拍{C}脸，等他看起来很生气的时候再拍。', 'Qǐng pāi {C} liǎn, děng tā kàn qǐlai hěn shēngqì de shíhou zài pāi.', 'Chụp mặt {C} nhé, đợi lúc trông ông ấy rất giận hãy chụp.'] },
    miss: ['这张不对，等下一次吧。', 'Zhè zhāng bú duì, děng xià yí cì ba.', 'Mặt này không đúng, đợi lượt sau nhé.'], bravo: ['我一直看着他，还是没看清楚他是怎么变的。', 'Wǒ yìzhí kànzhe tā, háishi méi kàn qīngchu tā shì zěnme biàn de.', 'Mình nhìn suốt mà vẫn không thấy rõ ông ấy đổi thế nào.'],
    hot: { 0: ['我最近嗓子疼，一点儿辣的都不能吃。', 'Wǒ zuìjìn sǎngzi téng, yìdiǎnr là de dōu bù néng chī.', 'Dạo này mình đau họng, không ăn được chút cay nào.'], 1: ['我不太会吃辣，有一点儿辣味就行。', 'Wǒ bú tài huì chī là, yǒu yìdiǎnr làwèi jiù xíng.', 'Mình ăn cay không giỏi, có chút vị cay là được.'], 2: ['不辣没意思，太辣又不舒服，选中间的吧。', 'Bú là méi yìsi, tài là yòu bù shūfu, xuǎn zhōngjiān de ba.', 'Không cay thì chán, cay quá lại khó chịu, chọn loại giữa đi.'], 3: ['来四川当然要吃最辣的！', 'Lái Sìchuān dāngrán yào chī zuì là de!', 'Tới Tứ Xuyên tất nhiên phải ăn loại cay nhất!'] },
    cook: [['放{Y}以前先放{X}，最后再放{Z}。', 'Fàng {Y} yǐqián xiān fàng {X}, zuìhòu zài fàng {Z}.', 'Trước khi bỏ {Y} thì bỏ {X}, cuối cùng mới bỏ {Z}.'], ['先把{X}放进去，然后放{Y}。{W}最后放，放{W}以前别忘了{Z}。', 'Xiān bǎ {X} fàng jìnqu, ránhòu fàng {Y}. {W} zuìhòu fàng, fàng {W} yǐqián bié wàng le {Z}.', 'Bỏ {X} vào trước, sau đó bỏ {Y}. {W} bỏ sau cùng, trước khi bỏ {W} đừng quên {Z}.']],
    drink: say(['太', '辣', '了，', '请', '再', '拿', '两', '瓶', '水'], 'Tài là le, qǐng zài ná liǎng píng shuǐ.', 'Cay quá, cho thêm hai chai nước.', ['又']),
    end: [['到了桂林，我们可以坐船，也可以爬山，你觉得呢？', 'Dào le Guìlín, wǒmen kěyǐ zuò chuán, yě kěyǐ páshān, nǐ juéde ne?', 'Tới Quế Lâm mình có thể đi thuyền, cũng có thể leo núi, bạn thấy sao?'], say(['我', '觉得', '坐船', '比', '爬山', '舒服'], 'Wǒ juéde zuò chuán bǐ páshān shūfu.', 'Tôi thấy đi thuyền dễ chịu hơn leo núi.', ['最'])],
    late: ['我们迟到了，去桂林的火车刚刚开走。', 'Wǒmen chídào le, qù Guìlín de huǒchē gānggāng kāi zǒu.', 'Mình đến muộn, tàu đi Quế Lâm vừa chạy.'],
  },
  4: {
    ticket: say(['麻烦您，', '我们', '要', '两', '张', '成人票'], 'Máfan nín, wǒmen yào liǎng zhāng chéngrén piào.', 'Phiền chị, chúng tôi lấy hai vé người lớn.', ['条']),
    look: {
      mom: ['它连休息的时候也舍不得放下自己的孩子。', 'Tā lián xiūxi de shíhou yě shěbude fàngxià zìjǐ de háizi.', 'Ngay cả lúc nghỉ nó cũng không nỡ đặt con xuống.'], ball: ['那个球又圆又漂亮，难怪它玩儿得这么开心。', 'Nàge qiú yòu yuán yòu piàoliang, nánguài tā wánr de zhème kāixīn.', 'Quả bóng vừa tròn vừa đẹp, thảo nào nó chơi vui thế.'], tree: ['它大概是想看看远处的风景，竟然爬得那么高。', 'Tā dàgài shì xiǎng kànkan yuǎnchù de fēngjǐng, jìngrán pá de nàme gāo.', 'Chắc nó muốn ngắm cảnh phía xa, trèo cao đến thế cơ mà.'], sleep: ['周围这么热闹，它却一点儿也没被吵醒。', 'Zhōuwéi zhème rènao, tā què yìdiǎnr yě méi bèi chǎoxǐng.', 'Xung quanh ồn ào thế mà nó chẳng hề bị đánh thức.'],
      drink: ['它渴得厉害，头都快碰到水面了。', 'Tā kě de lìhai, tóu dōu kuài pèng dào shuǐmiàn le.', 'Nó khát lắm, đầu sắp chạm mặt nước rồi.'], bam: ['它手里的竹子还带着叶子，看起来特别新鲜。', 'Tā shǒu li de zhúzi hái dàizhe yèzi, kàn qǐlai tèbié xīnxiān.', 'Cành trúc trên tay nó còn nguyên lá, trông rất tươi.'], bath: ['它真爱干净，弄得头上全是泡沫。', 'Tā zhēn ài gānjìng, nòng de tóu shang quán shì pàomò.', 'Nó ưa sạch sẽ thật, bọt xà phòng đầy trên đầu.'], apple: ['别的大熊猫都爱吃竹子，它却只对水果感兴趣。', 'Bié de dàxióngmāo dōu ài chī zhúzi, tā què zhǐ duì shuǐguǒ gǎn xìngqù.', 'Gấu trúc khác đều mê trúc, riêng nó chỉ thích hoa quả.'],
    },
    no: ['恐怕你看错了，再仔细找找。', 'Kǒngpà nǐ kàn cuò le, zài zǐxì zhǎozhao.', 'E là bạn nhìn nhầm rồi, tìm kỹ lại đi.'], wow: ['这几张照片太精彩了，完全可以拿去参加比赛。', 'Zhè jǐ zhāng zhàopiàn tài jīngcǎi le, wánquán kěyǐ ná qù cānjiā bǐsài.', 'Mấy tấm này tuyệt quá, đem đi thi được luôn.'],
    show: [['你知道演员是怎么在一秒内换一张脸的吗？', 'Nǐ zhīdào yǎnyuán shì zěnme zài yì miǎo nèi huàn yì zhāng liǎn de ma?', 'Bạn có biết diễn viên đổi mặt trong một giây bằng cách nào không?'], say(['虽然', '不知道，', '但是', '我', '特别', '好奇'], 'Suīrán bù zhīdào, dànshì wǒ tèbié hàoqí.', 'Tuy không biết nhưng tôi rất tò mò.', ['因为'])],
    mask: { cuoi: ['等{C}脸出现再按，不过得是笑得很开心的那张。', 'Děng {C} liǎn chūxiàn zài àn, búguò děi shì xiào de hěn kāixīn de nà zhāng.', 'Đợi mặt {C} xuất hiện hãy bấm, nhưng phải là mặt cười thật tươi.'], gian: ['{C}脸有两张，我要的不是笑的，而是发脾气的那张。', '{C} liǎn yǒu liǎng zhāng, wǒ yào de bú shì xiào de, ér shì fā píqi de nà zhāng.', 'Mặt {C} có hai cái, mình không cần cái cười mà cần cái nổi giận.'] },
    miss: ['可惜没拍到，别着急，还会再出现的。', 'Kěxī méi pāi dào, bié zháojí, hái huì zài chūxiàn de.', 'Tiếc quá, chưa chụp được, đừng vội, sẽ còn xuất hiện nữa.'], bravo: ['动作这么快，我到现在也没弄明白他是怎么做到的。', 'Dòngzuò zhème kuài, wǒ dào xiànzài yě méi nòng míngbai tā shì zěnme zuò dào de.', 'Động tác nhanh quá, đến giờ mình vẫn chưa hiểu ông ấy làm cách nào.'],
    hot: { 0: ['医生提醒我别吃刺激的东西，今天只好放弃辣味了。', 'Yīshēng tíxǐng wǒ bié chī cìjī de dōngxi, jīntiān zhǐhǎo fàngqì làwèi le.', 'Bác sĩ dặn mình kiêng đồ kích thích, hôm nay đành bỏ vị cay.'], 1: ['辣味只要有一点点就够了，多了我可受不了。', 'Làwèi zhǐyào yǒu yìdiǎndiǎn jiù gòu le, duō le wǒ kě shòubuliǎo.', 'Chỉ cần cay một chút là đủ, nhiều hơn mình không chịu nổi.'], 2: ['微辣不够香，特辣又怕肚子疼，选个中间的吧。', 'Wēilà bú gòu xiāng, tèlà yòu pà dùzi téng, xuǎn ge zhōngjiān de ba.', 'Hơi cay thì chưa đủ thơm, rất cay lại sợ đau bụng, chọn loại giữa đi.'], 3: ['既然来了成都，不试试最辣的多可惜啊！', 'Jìrán lái le Chéngdū, bú shìshi zuì là de duō kěxī a!', 'Đã tới Thành Đô mà không thử loại cay nhất thì tiếc lắm!'] },
    cook: [['{Z}别着急放。先放{X}，接着放{Y}，剩下的最后放。', '{Z} bié zháojí fàng. Xiān fàng {X}, jiēzhe fàng {Y}, shèngxia de zuìhòu fàng.', '{Z} đừng vội bỏ. Bỏ {X} trước, tiếp theo là {Y}, thứ còn lại bỏ sau cùng.'], ['{X}要第一个放，{W}得留到最后，中间先放{Y}，再放{Z}。', '{X} yào dì yī ge fàng, {W} děi liú dào zuìhòu, zhōngjiān xiān fàng {Y}, zài fàng {Z}.', '{X} phải bỏ đầu tiên, {W} để đến cuối, ở giữa bỏ {Y} trước rồi tới {Z}.']],
    drink: say(['除了', '水', '以外，', '请', '再', '来', '两', '碗', '米饭'], 'Chúle shuǐ yǐwài, qǐng zài lái liǎng wǎn mǐfàn.', 'Ngoài nước ra, cho thêm hai bát cơm.', ['无论']),
    end: [['大家都说桂林的风景是中国最美的，你相信吗？', 'Dàjiā dōu shuō Guìlín de fēngjǐng shì Zhōngguó zuì měi de, nǐ xiāngxìn ma?', 'Mọi người đều nói phong cảnh Quế Lâm đẹp nhất Trung Quốc, bạn tin không?'], say(['只有', '亲眼', '看到，', '我', '才', '相信'], 'Zhǐyǒu qīnyǎn kàndào, wǒ cái xiāngxìn.', 'Chỉ khi tận mắt nhìn thấy tôi mới tin.', ['就'])],
    late: ['去桂林的火车准时出发了，咱们只好改签明天的票。', 'Qù Guìlín de huǒchē zhǔnshí chūfā le, zánmen zhǐhǎo gǎiqiān míngtiān de piào.', 'Tàu đi Quế Lâm xuất phát đúng giờ, mình đành đổi vé sang mai.'],
  },
};

export const CITY = {
  sights: {
    chengdu: { cn: '成都', py: 'Chéngdū', vn: 'Thành Đô', line: ['成都的晚上真漂亮。', 'Chéngdū de wǎnshang zhēn piàoliang.', 'Buổi tối ở Thành Đô đẹp thật.'], info: 'Thủ phủ Tứ Xuyên, quê của gấu trúc, kịch đổi mặt nạ và lẩu cay. Trong tranh là cầu An Thuận bắc qua sông Cẩm, trên cầu có cả một dãy lầu.' },
    gau: { r: WIDE, fx: 0.714, cn: '大熊猫', py: 'Dàxióngmāo', vn: 'Gấu trúc', line: ['大熊猫一天要吃很多竹子。', 'Dàxióngmāo yì tiān yào chī hěn duō zhúzi.', 'Một ngày gấu trúc phải ăn rất nhiều trúc.'], info: 'Phần lớn gấu trúc hoang dã sống ở núi Tứ Xuyên. Mỗi con ăn hơn chục cân trúc một ngày, ăn xong thì ngủ.' },
    kich: { pair: 'kich', cn: '变脸', py: 'Biànliǎn', vn: 'Đổi mặt nạ', line: ['他会换很多张脸。', 'Tā huì huàn hěn duō zhāng liǎn.', 'Ông ấy biết đổi rất nhiều khuôn mặt.'], info: 'Tuyệt kỹ của kịch Tứ Xuyên. Diễn viên phất tay một cái là khuôn mặt đổi màu, cách làm được giữ kín trong nghề.' },
    lau: { pair: 'lau', cn: '火锅', py: 'Huǒguō', vn: 'Lẩu', line: ['四川火锅又香又辣。', 'Sìchuān huǒguō yòu xiāng yòu là.', 'Lẩu Tứ Xuyên vừa thơm vừa cay.'], info: 'Nồi hai ngăn gọi là lẩu uyên ương: một bên cay với ớt và hoa tiêu, một bên nước trong cho người không ăn cay.' },
  },
  spots: SPOTS,
  brief: ['Hai người có một buổi chiều ở Thành Đô, quê của gấu trúc.', 'Chụp giúp 小雨 ba con gấu trúc, rồi bắt đúng lúc diễn viên đổi mặt nạ.', 'Tối ăn lẩu: chọn đúng độ cay, nhúng đúng thứ tự 小雨 dặn.', 'Chuyến tàu đi Quế Lâm chạy lúc 18:30, đừng để lỡ.'],
  hello: { 1: ['我们到成都了！去看大熊猫吧！', 'Wǒmen dào Chéngdū le! Qù kàn dàxióngmāo ba!', 'Mình tới Thành Đô rồi! Đi xem gấu trúc thôi!'], 2: ['成都到了！我们先去看大熊猫，再去吃火锅。', 'Chéngdū dào le! Wǒmen xiān qù kàn dàxióngmāo, zài qù chī huǒguō.', 'Tới Thành Đô rồi! Mình đi xem gấu trúc trước, rồi đi ăn lẩu.'], 3: ['我终于来到大熊猫的家了！你帮我多拍几张照片吧。', 'Wǒ zhōngyú lái dào dàxióngmāo de jiā le! Nǐ bāng wǒ duō pāi jǐ zhāng zhàopiàn ba.', 'Cuối cùng mình cũng tới quê gấu trúc! Bạn chụp giúp mình nhiều ảnh nhé.'], 4: ['成都是个来了就不想离开的城市。咱们抓紧时间，先看大熊猫，再看变脸，最后吃火锅。', 'Chéngdū shì ge lái le jiù bù xiǎng líkāi de chéngshì. Zánmen zhuājǐn shíjiān, xiān kàn dàxióngmāo, zài kàn biànliǎn, zuìhòu chī huǒguō.', 'Thành Đô là nơi đã tới thì chẳng muốn đi. Mình tranh thủ nhé, xem gấu trúc trước, rồi xem đổi mặt nạ, cuối cùng ăn lẩu.'] },
  text: (level) => TEXT[level] || TEXT[1],

  stages(x, level) {
    const T = TEXT[level] || TEXT[1], { g } = x, album = () => [];

    // 1. Vườn gấu trúc: kéo để lia máy ảnh trên bức toàn cảnh, đưa đúng con vào khung rồi bấm chụp
    async function panda() {
      x.load(['gau']); x.preload(['kich']); await x.sight('gau', 'Vào mua vé'); x.play(); x.scene({ src: 'gau', r: WIDE, fx: 0.3, to: 1.03, blur: true, dur: 30 }); await x.wait(0.4);
      await x.compose(T.ticket, null, { who: 'Nói với người bán vé' }); x.hideAsk(); await x.pay(10, 60);
      const p = x.scene({ src: 'gau', r: WIDE, fx: 0.5, to: 1 }), at = Object.fromEntries(PANDA.map((k) => [k, (SPOTS.gau[k][0] + SPOTS.gau[k][2]) / 2])), shots = album(); let aim = 0.44, held = null, glide = null;
      p.classList.add('wide'); p.insertAdjacentHTML('beforeend', '<i class="finder"></i>'); const box = p.querySelector('.finder');
      const look = (v) => { aim = Math.max(0.05, Math.min(0.95, v)); const w = p.offsetParent.clientWidth, bw = p.offsetWidth, room = bw - w, off = Math.max(0, Math.min(room, aim * bw - w / 2)); p.dataset.fx = room > 1 ? off / room : 0.5; p.style.left = `${-off}px`; box.style.left = `${aim * 100}%`; }, again = () => look(aim);
      const go = (to) => { cancelAnimationFrame(glide); const from = aim, t0 = performance.now(), tick = (t) => { const k = Math.min(1, (t - t0) / 420); look(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && p.isConnected) glide = requestAnimationFrame(tick); }; tick(t0); };
      p.addEventListener('pointerdown', (e) => { cancelAnimationFrame(glide); held = [e.clientX, aim, 0]; p.setPointerCapture(e.pointerId); }); p.addEventListener('pointermove', (e) => { if (!held) return; const d = e.clientX - held[0]; held[2] = Math.max(held[2], Math.abs(d)); look(held[1] - d / p.offsetWidth); });
      p.addEventListener('pointerup', (e) => { if (held && held[2] < 7) go((e.clientX - p.getBoundingClientRect().left) / p.offsetWidth); held = null; }); p.addEventListener('pointercancel', () => { held = null; });
      const key = (e) => { if (g.mode === 'ask' && p.isConnected && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { go(aim + (e.key === 'ArrowLeft' ? -0.09 : 0.09)); e.preventDefault(); } };
      window.addEventListener('resize', again); window.addEventListener('keydown', key); x.clean(() => { window.removeEventListener('resize', again); window.removeEventListener('keydown', key); }); look(aim);
      for (const [i, id] of shuffled(PANDA).slice(0, 3).entries()) {
        x.showAsk(`小雨 nhờ chụp, ảnh ${i + 1}/3`, T.look[id]); shutter(shots, true); g.keys = []; g.solution = id;
        const done = x.answer((v) => v === id, { onWrong: () => x.say(T.no[0]) }); x.tap((b) => { if (g.mode !== 'ask') return; const { t } = b.dataset; if (t === 'left' || t === 'right') { go(aim + (t === 'left' ? -0.11 : 0.11)); x.sfx.play('tick'); } else if (t === 'shot') { x.flash(); const hit = PANDA.find((k) => Math.abs(at[k] - aim) < 0.052); if (hit) x.pick(hit); else x.note('Chưa có con nào trong khung', true); } });
        await done; x.sfx.play('door'); go(at[id]); box.classList.add('got'); shots.push(`<i style="background-image:url(${p.firstChild.src});background-size:${100 / 0.1}% auto;background-position:${(at[id] - 0.05) / 0.9 * 100}% ${id === 'tree' ? 34 : 72}%"></i>`); shutter(shots, false); await x.wait(2); box.classList.remove('got'); await x.pay(5);
      }
      g.solution = null; box.remove(); x.setPad(''); await x.reply('小雨', T.wow); x.hideAsk();
    }
    const shutter = (shots, ready, arrows = true) => x.setPad(`${shots.length ? `<div class="album">${shots.join('')}</div>` : ''}${ready ? `<div class="shoot">${arrows ? '<button type="button" class="turn" data-t="left" aria-label="Lia sang trái">‹</button>' : ''}<button type="button" class="shot" data-t="shot" aria-label="Chụp"></button>${arrows ? '<button type="button" class="turn" data-t="right" aria-label="Lia sang phải">›</button>' : ''}</div>` : ''}`, `tip cam${arrows ? '' : ' solo'}`);

    // 2. Sân khấu: khuôn mặt đổi liên tục, bấm máy đúng lúc hiện mặt 小雨 muốn
    async function opera() {
      x.preload(['lau', 'mat']); await x.sight('kich', 'Vào xem'); x.play(); x.scene({ pair: 'kich', to: 1.05, blur: true, dur: 30 }); await x.wait(0.4);
      await x.compose(T.show[1], null, { who: '小雨 hỏi', listen: T.show[0] }); x.hideAsk(); await x.pay(10, 60);
      const p = x.scene({ pair: 'kich', to: 1 }), shots = [], beat = [2, 1.7, 1.45, 1.25][level - 1] || 1.5; x.spots(p, { d: { mat: SPOTS.kd.mat }, n: { mat: SPOTS.kn.mat } }, ['mat'], 'mask', () => 'Chụp khuôn mặt'); const face = p.querySelector('.mask');
      let now = 'do-cuoi', prev = '', since = 0, on = true, need = ''; const clock = () => performance.now() / 1000;
      const wear = (id) => { prev = now; now = id; since = clock(); g.extra.mask = id; face.style.setProperty('--i', MASKS.indexOf(id)); face.dataset.id = id; face.getAnimations().forEach((a) => a.cancel()); face.animate([{ filter: 'brightness(2.6) blur(5px)' }, { filter: 'none' }], { duration: 170 }); x.sfx.play('tick', { vol: 0.5 }); };
      const side = () => (p.firstChild.src.includes('kich-d') ? 'd' : 'n'), skin = () => { face.style.backgroundImage = `url(${x.art(`mat-${side()}`)})`; }, sheet = () => requestAnimationFrame(skin); skin(); x.also(() => window.removeEventListener('resize', sheet)); window.addEventListener('resize', sheet);
      // Mỗi vòng tám mặt trộn lại, mặt cần chụp luôn hiện sau ba đến năm lần đổi
      (async () => { while (on) { const deck = shuffled(MASKS.filter((m) => m !== need && m !== now)).slice(0, 3 + Math.floor(Math.random() * 3)); if (need) deck.push(need); for (const m of deck) { if (!on) return; wear(m); await x.wait(beat); while (on && g.mode !== 'ask' && need) await x.wait(0.2); } } })();
      const list = shuffled(Object.keys(COLOR)).slice(0, 3).map((c) => `${c}-${pick(['cuoi', 'gian'])}`);
      for (const [i, id] of list.entries()) {
        const [c, m] = id.split('-'), ok = (v) => (level === 1 ? v.split('-')[0] === c : v === id); need = id; x.showAsk(`Chụp đúng lúc, ảnh ${i + 1}/3`, fill(T.mask[m], { C: COLOR[c] })); shutter(shots, true, false); g.keys = []; g.solution = id; let got = '';
        const done = x.answer((v) => ok(v), { onWrong: () => x.say(T.miss[0]) }); x.tap((b) => { if (g.mode !== 'ask' || (b.dataset.t !== 'shot' && b !== face)) return; x.flash(); got = !ok(now) && ok(prev) && clock() - since < 0.3 ? prev : now; x.pick(got); }, true);
        await done; x.sfx.play('door'); if (now !== got) wear(got); shots.push(`<i style="background-image:url(${x.art(`mat-${side()}`)});background-size:800% 100%;background-position:${MASKS.indexOf(got) / 7 * 100}% 0"></i>`); shutter(shots, false, false); await x.wait(2); await x.pay(5);
      }
      on = false; need = ''; g.solution = null; x.setPad(''); await x.reply('小雨', T.bravo); x.hideAsk();
    }

    // 3. Quán lẩu: chọn độ cay, bấm đồ nhúng theo thứ tự được dặn, gọi thêm nước rồi trả tiền
    async function hotpot() {
      x.preload(['lau']); await x.sight('lau', 'Vào bàn'); x.play(); x.density(0); const p = x.scene({ pair: 'lau', to: 1 }); g.extra.right = true;
      const spicy = pick(Object.keys(T.hot)); x.showAsk('小雨 chọn độ cay', T.hot[spicy]); g.keys = ['0', '1', '2', '3']; g.solution = spicy; x.options(HOT.map(([cn, vn], i) => [String(i), cn, vn]), 'menu quiz');
      await x.answer((v) => v === spicy, { onWrong: () => { g.extra.right = false; x.hear(); } }); await x.wait(1.6); x.setPad(''); x.hideAsk(); await x.pay(5);
      x.spots(p, { d: SPOTS.ld, n: SPOTS.ln }, Object.keys(FOOD), 'dish mid', (k) => FOOD[k].n[0]); const deck = shuffled(Object.keys(FOOD)), n = [level === 1 ? 2 : 3, level > 2 ? 4 : 3], a = deck.slice(0, n[0]), b = deck.slice(n[0], n[0] + n[1]);
      await cook(p, 'Nhúng lượt 1/2', T.cook[0], a); await cook(p, 'Nhúng lượt 2/2', T.cook[1], b); p.querySelectorAll('.spot').forEach((s) => s.remove());
      await x.compose(T.drink, null, { who: 'Gọi người phục vụ' }); x.hideAsk(); await x.pay(5);
      const sum = POT + [...a, ...b].reduce((s, k) => s + FOOD[k].cost, 0); await x.checkout(sum, fill(x.book.shop.bill, { P: money(sum) })); await x.pay(10, sum); await x.wait(1.2);
      x.met(); x.scene({ pair: 'lau', to: 1.08, dur: 40 }); await x.wait(0.6); await x.compose(T.end[1], null, { who: '小雨 hỏi', listen: T.end[0] }); x.hideAsk();
    }
    async function cook(p, who, text, want) {
      let made = []; x.showAsk(who, fill(text, Object.fromEntries(want.map((k, i) => [i === want.length - 1 && want.length === 4 ? 'W' : 'XYZ'[i], FOOD[k].n])))); x.setPad('<div class="acts"><button type="button" class="ghost" data-t="wipe">Bỏ chọn</button><button type="button" class="gold" data-t="order">Nhúng</button></div>', 'serve mid');
      const draw = () => { p.querySelectorAll('.spot').forEach((s) => { const i = made.indexOf(s.dataset.v); s.classList.toggle('good', i >= 0); s.querySelector('em').textContent = i >= 0 ? `${i + 1}. ${FOOD[s.dataset.v].n[0]}` : ''; }); x.pad.querySelectorAll('button').forEach((q) => { q.disabled = !made.length; }); }; draw(); g.solution = want; g.keys = [];
      const done = x.answer((v) => v === want.join(), { onWrong: () => { g.extra.right = false; made = []; draw(); x.hear(); } });
      x.tap((q) => { if (g.mode !== 'ask') return; const k = q.dataset.v; if (k) made = made.includes(k) ? made.filter((o) => o !== k) : [...made, k]; else if (q.dataset.t === 'wipe') made = []; else if (q.dataset.t === 'order') { x.pick(made.join()); return; } x.sfx.play('tick'); draw(); }, true);
      await done; g.solution = null; x.setPad(''); x.sfx.play('splash', { vol: 0.5 }); await x.wait(2); x.hideAsk(); made = []; draw(); await x.pay(5);
    }
    return { panda, opera, hotpot };
  },
};
