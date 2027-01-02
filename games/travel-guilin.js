/* Du lịch Trung Quốc, chặng Quế Lâm: lái bè theo lời người chèo, rọi đèn tìm khối đá trong hang, hát đối bắt đèn hoa.
   Lời thoại chia theo cấp HSK như travel-data.js. Tải riêng khi chọn chặng này. */
import { say, fill, money } from './travel-data.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffled = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

/* Từ lúc vẽ cảnh: dd, dn là vùng của tám khối đá trên dong-d/n; v là gốc và tỉ lệ của từng vật nổi trên sông */
const SPOTS = /*SPOTS*/{"dd": {"chim": [0.2031, 0.3222, 0.3888, 0.4148], "o": [0.6106, 0.3289, 0.7984, 0.4213], "ca": [0.1748, 0.4329, 0.3742, 0.5316], "meo": [0.6188, 0.4385, 0.8207, 0.5372], "voi": [0.1638, 0.5558, 0.3872, 0.6656], "coc": [0.6401, 0.5574, 0.8667, 0.6672], "hoa": [0.1416, 0.7091, 0.3957, 0.8327], "giay": [0.5797, 0.6984, 0.8373, 0.8222]}, "dn": {"chim": [0.1426, 0.3325, 0.2439, 0.4932], "o": [0.3437, 0.3284, 0.4448, 0.4868], "meo": [0.5549, 0.3338, 0.6571, 0.4921], "ca": [0.7546, 0.338, 0.8594, 0.4986], "hoa": [0.1284, 0.5817, 0.2482, 0.7699], "voi": [0.3316, 0.5977, 0.4548, 0.7889], "coc": [0.5485, 0.5977, 0.6733, 0.7889], "giay": [0.743, 0.5753, 0.8669, 0.7635]}, "v": {"be": {"ox": 299, "oy": 708, "w": 604, "h": 1021, "px": 150.0}, "da": {"ox": 173.6, "oy": 211.8, "w": 336.4, "h": 342.7, "px": 100.0}, "trau": {"ox": 246.4, "oy": 174.5, "w": 396.4, "h": 283.6, "px": 100.0}, "vit": {"ox": 129.1, "oy": 113.6, "w": 249.1, "h": 186.4, "px": 100.0}, "hoa": {"ox": 171.8, "oy": 181.8, "w": 345.5, "h": 296.4, "px": 100.0}, "thuyen": {"ox": 204.5, "oy": 280.9, "w": 413.6, "h": 455.5, "px": 100.0}, "bo": {"ox": 365.6, "oy": 535.3, "w": 925.3, "h": 784.7, "px": 60.0}, "den": {"ox": 153.7, "oy": 140.7, "w": 307.4, "h": 229.4, "px": 130.0}}}/*END*/;
const THING = { trau: ['水牛', 'shuǐniú', 'con trâu'], vit: ['鸭子', 'yāzi', 'đàn vịt'], hoa: ['花', 'huā', 'hoa'], thuyen: ['小船', 'xiǎochuán', 'chiếc thuyền nhỏ'], da: ['石头', 'shítou', 'tảng đá'] };
const STONES = ['meo', 'ca', 'chim', 'voi', 'hoa', 'coc', 'o', 'giay'];

/* Đèn hoa: chữ trên đèn, pinyin và nghĩa hiện khi bắt được */
const WORD = {
  水: ['shuǐ', 'nước'], 茶: ['chá', 'trà'], 牛奶: ['niúnǎi', 'sữa'], 咖啡: ['kāfēi', 'cà phê'], 米饭: ['mǐfàn', 'cơm'], 苹果: ['píngguǒ', 'táo'], 面条: ['miàntiáo', 'mì'], 包子: ['bāozi', 'bánh bao'], 书: ['shū', 'sách'], 车: ['chē', 'xe'], 衣服: ['yīfu', 'quần áo'], 桌子: ['zhuōzi', 'bàn'], 椅子: ['yǐzi', 'ghế'], 手机: ['shǒujī', 'điện thoại'],
  爸爸: ['bàba', 'bố'], 妈妈: ['māma', 'mẹ'], 哥哥: ['gēge', 'anh trai'], 妹妹: ['mèimei', 'em gái'], 老师: ['lǎoshī', 'giáo viên'], 医生: ['yīshēng', 'bác sĩ'], 同学: ['tóngxué', 'bạn học'], 学校: ['xuéxiào', 'trường học'], 医院: ['yīyuàn', 'bệnh viện'],
  红色: ['hóngsè', 'màu đỏ'], 黑色: ['hēisè', 'màu đen'], 白色: ['báisè', 'màu trắng'], 绿色: ['lǜsè', 'màu xanh lá'], 左边: ['zuǒbian', 'bên trái'], 便宜: ['piányi', 'rẻ'], 旁边: ['pángbiān', 'bên cạnh'], 眼睛: ['yǎnjing', 'mắt'], 天气: ['tiānqì', 'thời tiết'],
  坐船: ['zuò chuán', 'đi thuyền'], 坐火车: ['zuò huǒchē', 'đi tàu hỏa'], 坐飞机: ['zuò fēijī', 'đi máy bay'], 开车: ['kāichē', 'lái xe'], 洗澡: ['xǐzǎo', 'tắm'], 唱歌: ['chànggē', 'hát'], 做饭: ['zuòfàn', 'nấu cơm'], 跳舞: ['tiàowǔ', 'nhảy múa'], 睡觉: ['shuìjiào', 'ngủ'],
  月亮: ['yuèliang', 'mặt trăng'], 太阳: ['tàiyáng', 'mặt trời'], 云: ['yún', 'mây'], 星星: ['xīngxing', 'ngôi sao'], 电脑: ['diànnǎo', 'máy tính'], 鞋子: ['xiézi', 'giày'], 商店: ['shāngdiàn', 'cửa hàng'],
  帽子: ['màozi', 'mũ'], 毛衣: ['máoyī', 'áo len'], 大衣: ['dàyī', 'áo khoác dài'], 手套: ['shǒutào', 'găng tay'], 西瓜: ['xīguā', 'dưa hấu'], 冰箱: ['bīngxiāng', 'tủ lạnh'], 筷子: ['kuàizi', 'đũa'], 地图: ['dìtú', 'bản đồ'], 啤酒: ['píjiǔ', 'bia'],
  看医生: ['kàn yīshēng', 'đi khám'], 吃药: ['chī yào', 'uống thuốc'], 多休息: ['duō xiūxi', 'nghỉ ngơi nhiều'], 多喝水: ['duō hē shuǐ', 'uống nhiều nước'], 打篮球: ['dǎ lánqiú', 'chơi bóng rổ'], 爬山: ['páshān', 'leo núi'], 喝啤酒: ['hē píjiǔ', 'uống bia'], 参加比赛: ['cānjiā bǐsài', 'đi thi đấu'], 搬家: ['bānjiā', 'chuyển nhà'],
  黑板: ['hēibǎn', 'bảng đen'], 铅笔: ['qiānbǐ', 'bút chì'], 词典: ['cídiǎn', 'từ điển'], 作业: ['zuòyè', 'bài tập'], 公园: ['gōngyuán', 'công viên'], 河: ['hé', 'sông'], 熊猫: ['xióngmāo', 'gấu trúc'], 飞机: ['fēijī', 'máy bay'],
  幽默: ['yōumò', 'hài hước'], 活泼: ['huópo', 'hoạt bát'], 诚实: ['chéngshí', 'thật thà'], 耐心: ['nàixīn', 'kiên nhẫn'], 凉快: ['liángkuai', 'mát mẻ'], 干燥: ['gānzào', 'khô hanh'], 免费: ['miǎnfèi', 'miễn phí'], 新鲜: ['xīnxiān', 'tươi'], 严重: ['yánzhòng', 'nghiêm trọng'],
  难过: ['nánguò', 'buồn'], 失望: ['shīwàng', 'thất vọng'], 伤心: ['shāngxīn', 'đau lòng'], 烦恼: ['fánnǎo', 'phiền não'], 愉快: ['yúkuài', 'vui vẻ'], 兴奋: ['xīngfèn', 'phấn khích'], 幸福: ['xìngfú', 'hạnh phúc'], 轻松: ['qīngsōng', 'thoải mái'], 高兴: ['gāoxìng', 'vui mừng'],
  登机牌: ['dēngjīpái', 'thẻ lên máy bay'], 行李箱: ['xínglixiāng', 'va li'], 护照: ['hùzhào', 'hộ chiếu'], 航班: ['hángbān', 'chuyến bay'], 沙发: ['shāfā', 'ghế sofa'], 森林: ['sēnlín', 'rừng'], 厨房: ['chúfáng', 'nhà bếp'], 毛巾: ['máojīn', 'khăn mặt'],
};
const w = (t) => t.split(' ');

const TEXT = {
  1: {
    ticket: say(['两', '个', '人，', '坐', '船'], 'Liǎng ge rén, zuò chuán.', 'Hai người, đi bè.', ['本']),
    kinds: ['dir', 'go', 'dir', 'go', 'go'],
    dir: [['往左边走。', 'Wǎng zuǒbian zǒu.', 'Đi sang bên trái.'], ['往前走。', 'Wǎng qián zǒu.', 'Đi thẳng về trước.'], ['往右边走。', 'Wǎng yòubian zǒu.', 'Đi sang bên phải.']],
    go: ['去{X}那儿。', 'Qù {X} nàr.', 'Đến chỗ {X}.'],
    bump: ['不对，不对！', 'Bú duì, bú duì!', 'Không đúng, không đúng!'], land: ['你开得很好！', 'Nǐ kāi de hěn hǎo!', 'Bạn lái giỏi lắm!'],
    cave: [['里面很黑，你怕不怕？', 'Lǐmiàn hěn hēi, nǐ pà bu pà?', 'Bên trong tối lắm, bạn có sợ không?'], say(['我', '不', '怕，', '我们', '走', '吧'], 'Wǒ bú pà, wǒmen zǒu ba.', 'Tôi không sợ, mình đi thôi.', ['没'])],
    stone: { meo: ['它很像一只猫。', 'Tā hěn xiàng yì zhī māo.', 'Nó rất giống một con mèo.'], ca: ['它很像一条鱼。', 'Tā hěn xiàng yì tiáo yú.', 'Nó rất giống một con cá.'], chim: ['它很像一只鸟。', 'Tā hěn xiàng yì zhī niǎo.', 'Nó rất giống một con chim.'], voi: ['它很像一头大象。', 'Tā hěn xiàng yì tóu dàxiàng.', 'Nó rất giống một con voi.'], hoa: ['它很像一朵花。', 'Tā hěn xiàng yì duǒ huā.', 'Nó rất giống một bông hoa.'], coc: ['它很像一个杯子。', 'Tā hěn xiàng yí ge bēizi.', 'Nó rất giống một cái cốc.'], o: ['它很像一把伞。', 'Tā hěn xiàng yì bǎ sǎn.', 'Nó rất giống một cái ô.'], giay: ['它们很像一双鞋。', 'Tāmen hěn xiàng yì shuāng xié.', 'Chúng rất giống một đôi giày.'] },
    no: ['不像，再看看。', 'Bú xiàng, zài kànkan.', 'Không giống, nhìn lại xem.'], wow: ['太漂亮了！', 'Tài piàoliang le!', 'Đẹp quá!'],
    songs: [[['什么可以喝？', 'Shénme kěyǐ hē?', 'Cái gì uống được?'], w('水 茶 牛奶 咖啡'), w('米饭 书 衣服 桌子 手机')], [['什么可以吃？', 'Shénme kěyǐ chī?', 'Cái gì ăn được?'], w('米饭 苹果 面条 包子'), w('书 车 椅子 衣服 手机')], [['家里有谁？', 'Jiā li yǒu shéi?', 'Trong nhà có ai?'], w('爸爸 妈妈 哥哥 妹妹'), w('老师 医生 同学 学校 医院')]],
    sing: ['谢谢你和我一起唱歌！', 'Xièxie nǐ hé wǒ yìqǐ chànggē!', 'Cảm ơn bạn đã hát cùng tôi!'],
    end: [['我们明天去上海，好吗？', 'Wǒmen míngtiān qù Shànghǎi, hǎo ma?', 'Ngày mai mình đi Thượng Hải nhé?'], say(['好，', '我', '很', '喜欢', '上海'], 'Hǎo, wǒ hěn xǐhuan Shànghǎi.', 'Được, tôi rất thích Thượng Hải.', ['想'])],
    late: ['高铁开了，我们明天去上海吧。', 'Gāotiě kāi le, wǒmen míngtiān qù Shànghǎi ba.', 'Tàu chạy rồi, mai mình đi Thượng Hải vậy.'],
  },
  2: {
    ticket: say(['我们', '想', '坐', '船，', '两', '个', '人'], 'Wǒmen xiǎng zuò chuán, liǎng ge rén.', 'Chúng tôi muốn đi bè, hai người.', ['骑']),
    kinds: ['dir', 'go', 'avoid', 'go', 'avoid'],
    dir: [['前面有大石头，快往左边走！', 'Qiánmiàn yǒu dà shítou, kuài wǎng zuǒbian zǒu!', 'Phía trước có đá to, mau sang trái!'], ['别往左，也别往右，一直往前走。', 'Bié wǎng zuǒ, yě bié wǎng yòu, yìzhí wǎng qián zǒu.', 'Đừng sang trái, cũng đừng sang phải, cứ đi thẳng.'], ['前面有大石头，快往右边走！', 'Qiánmiàn yǒu dà shítou, kuài wǎng yòubian zǒu!', 'Phía trước có đá to, mau sang phải!']],
    go: ['看见{X}了吗？从那儿走。', 'Kànjiàn {X} le ma? Cóng nàr zǒu.', 'Thấy {X} chưa? Đi lối đó.'], avoid: ['别去{X}那儿，也别去{Y}那儿。', 'Bié qù {X} nàr, yě bié qù {Y} nàr.', 'Đừng đến chỗ {X}, cũng đừng đến chỗ {Y}.'],
    bump: ['走错了，再来一次。', 'Zǒu cuò le, zài lái yí cì.', 'Đi nhầm rồi, làm lại nào.'], land: ['你第一次开船就开得这么好！', 'Nǐ dì yī cì kāi chuán jiù kāi de zhème hǎo!', 'Lần đầu lái bè mà đã giỏi thế!'],
    cave: [['山洞里有点儿黑，你准备好了吗？', 'Shāndòng li yǒudiǎnr hēi, nǐ zhǔnbèi hǎo le ma?', 'Trong hang hơi tối, bạn sẵn sàng chưa?'], say(['准备', '好', '了，', '我们', '进去', '吧'], 'Zhǔnbèi hǎo le, wǒmen jìnqu ba.', 'Sẵn sàng rồi, mình vào thôi.', ['着'])],
    stone: { meo: ['这块石头像小猫，它在看我们呢。', 'Zhè kuài shítou xiàng xiǎomāo, tā zài kàn wǒmen ne.', 'Khối đá này giống mèo con, nó đang nhìn mình đấy.'], ca: ['这块石头像鱼，好像会游泳。', 'Zhè kuài shítou xiàng yú, hǎoxiàng huì yóuyǒng.', 'Khối đá này giống cá, như thể biết bơi.'], chim: ['这块石头像小鸟，好像要飞走了。', 'Zhè kuài shítou xiàng xiǎoniǎo, hǎoxiàng yào fēi zǒu le.', 'Khối đá này giống chim nhỏ, như sắp bay đi.'], voi: ['这块石头像大象，它的鼻子很长。', 'Zhè kuài shítou xiàng dàxiàng, tā de bízi hěn cháng.', 'Khối đá này giống voi, mũi nó rất dài.'], hoa: ['这块石头像一朵花，真好看。', 'Zhè kuài shítou xiàng yì duǒ huā, zhēn hǎokàn.', 'Khối đá này giống một bông hoa, đẹp thật.'], coc: ['这块石头像杯子，可以喝咖啡。', 'Zhè kuài shítou xiàng bēizi, kěyǐ hē kāfēi.', 'Khối đá này giống cái cốc, uống cà phê được.'], o: ['这块石头像伞，下雨的时候用。', 'Zhè kuài shítou xiàng sǎn, xià yǔ de shíhou yòng.', 'Khối đá này giống cái ô, dùng khi trời mưa.'], giay: ['这两块石头像鞋，可以穿吗？', 'Zhè liǎng kuài shítou xiàng xié, kěyǐ chuān ma?', 'Hai khối đá này giống đôi giày, đi được không nhỉ?'] },
    no: ['我觉得不太像，再找找。', 'Wǒ juéde bú tài xiàng, zài zhǎozhao.', 'Mình thấy không giống lắm, tìm lại đi.'], wow: ['这里的石头真有意思！', 'Zhèlǐ de shítou zhēn yǒu yìsi!', 'Đá ở đây thú vị thật!'],
    songs: [[['哪些是颜色？', 'Nǎxiē shì yánsè?', 'Những từ nào là màu sắc?'], w('红色 黑色 白色 绿色'), w('左边 便宜 旁边 眼睛 天气')], [['怎么来桂林？', 'Zěnme lái Guìlín?', 'Đến Quế Lâm bằng cách nào?'], w('坐船 坐火车 坐飞机 开车'), w('洗澡 唱歌 做饭 跳舞 睡觉')], [['天上有什么？', 'Tiān shang yǒu shénme?', 'Trên trời có gì?'], w('月亮 太阳 云 星星'), w('桌子 电脑 鞋子 商店 椅子')]],
    sing: ['你唱得真好听，欢迎再来桂林！', 'Nǐ chàng de zhēn hǎotīng, huānyíng zài lái Guìlín!', 'Bạn hát hay thật, mời lại đến Quế Lâm!'],
    end: [['到了上海，你最想做什么？', 'Dào le Shànghǎi, nǐ zuì xiǎng zuò shénme?', 'Tới Thượng Hải bạn muốn làm gì nhất?'], say(['我', '最', '想', '坐', '地铁'], 'Wǒ zuì xiǎng zuò dìtiě.', 'Tôi muốn đi tàu điện ngầm nhất.', ['骑'])],
    late: ['我们来晚了，去上海的高铁已经开走了。', 'Wǒmen lái wǎn le, qù Shànghǎi de gāotiě yǐjīng kāi zǒu le.', 'Mình tới muộn, tàu đi Thượng Hải chạy mất rồi.'],
  },
  3: {
    ticket: say(['请问，', '坐', '船', '到', '对面', '要', '多长时间'], 'Qǐngwèn, zuò chuán dào duìmiàn yào duō cháng shíjiān?', 'Xin hỏi, đi bè sang bờ bên kia mất bao lâu?', ['离']),
    kinds: ['go', 'avoid', 'left', 'between', 'right'],
    go: ['{X}那边的水比较深，从那儿过去吧。', '{X} nàbiān de shuǐ bǐjiào shēn, cóng nàr guòqu ba.', 'Nước chỗ {X} sâu hơn, đi lối đó đi.'], avoid: ['离{X}和{Y}远一点儿，走另外那边。', 'Lí {X} hé {Y} yuǎn yìdiǎnr, zǒu lìngwài nàbiān.', 'Tránh xa {X} và {Y} một chút, đi lối còn lại.'],
    left: ['从{X}的左边过去，小心一点儿。', 'Cóng {X} de zuǒbian guòqu, xiǎoxīn yìdiǎnr.', 'Đi qua bên trái {X}, cẩn thận nhé.'], right: ['从{X}的右边过去，小心一点儿。', 'Cóng {X} de yòubian guòqu, xiǎoxīn yìdiǎnr.', 'Đi qua bên phải {X}, cẩn thận nhé.'], between: ['从{X}和{Y}的中间过去。', 'Cóng {X} hé {Y} de zhōngjiān guòqu.', 'Đi qua giữa {X} và {Y}.'],
    bump: ['哎呀，那边的水太浅了！', 'Āiyā, nàbiān de shuǐ tài qiǎn le!', 'Ôi, nước bên đó nông quá!'], land: ['你又聪明又认真，一学就会！', 'Nǐ yòu cōngming yòu rènzhēn, yì xué jiù huì!', 'Bạn vừa thông minh vừa chăm chú, học là biết ngay!'],
    cave: [['山洞里没有灯，你带手机了吗？', 'Shāndòng li méiyǒu dēng, nǐ dài shǒujī le ma?', 'Trong hang không có đèn, bạn mang điện thoại chưa?'], say(['带', '了，', '跟着', '我', '走', '就', '行'], 'Dài le, gēnzhe wǒ zǒu jiù xíng.', 'Mang rồi, cứ đi theo tôi là được.', ['才'])],
    stone: { meo: ['它坐在那儿，耳朵尖尖的，好像在等人喂它。', 'Tā zuò zài nàr, ěrduo jiānjiān de, hǎoxiàng zài děng rén wèi tā.', 'Nó ngồi đó, tai nhọn nhọn, như đang chờ ai cho ăn.'], ca: ['这种动物离开水就不能活。', 'Zhè zhǒng dòngwù líkāi shuǐ jiù bù néng huó.', 'Loài vật này rời nước là không sống được.'], chim: ['它有翅膀，早上喜欢在树上唱歌。', 'Tā yǒu chìbǎng, zǎoshang xǐhuan zài shù shang chànggē.', 'Nó có cánh, buổi sáng thích hót trên cây.'], voi: ['这种动物又高又大，鼻子特别长。', 'Zhè zhǒng dòngwù yòu gāo yòu dà, bízi tèbié cháng.', 'Loài vật này vừa cao vừa to, mũi đặc biệt dài.'], hoa: ['春天公园里到处都能看到它，还很香。', 'Chūntiān gōngyuán li dàochù dōu néng kàndào tā, hái hěn xiāng.', 'Mùa xuân trong công viên đâu cũng thấy nó, lại còn thơm.'], coc: ['你渴了的时候，会用到这个东西。', 'Nǐ kě le de shíhou, huì yòng dào zhège dōngxi.', 'Khi khát bạn sẽ dùng tới thứ này.'], o: ['天气不好的时候，出门要带上它。', 'Tiānqì bù hǎo de shíhou, chūmén yào dàishang tā.', 'Khi thời tiết xấu, ra ngoài phải mang nó theo.'], giay: ['这个东西穿在脚上，走路时才舒服。', 'Zhège dōngxi chuān zài jiǎo shang, zǒulù shí cái shūfu.', 'Thứ này đi vào chân, đi bộ mới dễ chịu.'] },
    no: ['好像不是这块，你再照一照别的地方。', 'Hǎoxiàng bú shì zhè kuài, nǐ zài zhào yi zhào bié de dìfang.', 'Hình như không phải khối này, bạn rọi chỗ khác xem.'], wow: ['这些石头几万年才长成现在这样。', 'Zhèxiē shítou jǐ wàn nián cái zhǎng chéng xiànzài zhèyàng.', 'Những khối đá này mất mấy vạn năm mới thành như bây giờ.'],
    songs: [[['冬天出门穿什么？', 'Dōngtiān chūmén chuān shénme?', 'Mùa đông ra ngoài mặc gì?'], w('帽子 毛衣 大衣 手套'), w('西瓜 冰箱 筷子 地图 啤酒')], [['生病了怎么办？', 'Shēngbìng le zěnme bàn?', 'Bị ốm thì làm thế nào?'], w('看医生 吃药 多休息 多喝水'), w('打篮球 爬山 喝啤酒 参加比赛 搬家')], [['上课会用到什么？', 'Shàngkè huì yòng dào shénme?', 'Đi học sẽ dùng tới gì?'], w('黑板 铅笔 词典 作业'), w('月亮 公园 河 熊猫 飞机')]],
    sing: ['没想到你的中文歌唱得这么好！', 'Méi xiǎngdào nǐ de Zhōngwén gē chàng de zhème hǎo!', 'Không ngờ bạn hát tiếng Trung hay thế!'],
    end: [['听说上海的地铁特别方便，你会坐吗？', 'Tīngshuō Shànghǎi de dìtiě tèbié fāngbiàn, nǐ huì zuò ma?', 'Nghe nói tàu điện ngầm Thượng Hải rất tiện, bạn biết đi không?'], say(['只要', '有', '地图，', '我', '就', '会', '坐'], 'Zhǐyào yǒu dìtú, wǒ jiù huì zuò.', 'Chỉ cần có bản đồ là tôi biết đi.', ['才'])],
    late: ['我们迟到了，去上海的高铁刚刚开走。', 'Wǒmen chídào le, qù Shànghǎi de gāotiě gānggāng kāi zǒu.', 'Mình đến muộn, tàu đi Thượng Hải vừa chạy.'],
  },
  4: {
    ticket: say(['师傅，', '麻烦您', '带', '我们', '顺着', '河', '往下走'], 'Shīfu, máfan nín dài wǒmen shùnzhe hé wǎng xià zǒu.', 'Bác ơi, phiền bác đưa chúng tôi xuôi theo dòng sông.', ['对于']),
    kinds: ['avoid', 'left', 'between', 'right', 'go'],
    go: ['千万别紧张，只要朝着{X}的方向划就没问题。', 'Qiānwàn bié jǐnzhāng, zhǐyào cháozhe {X} de fāngxiàng huá jiù méi wèntí.', 'Đừng căng thẳng, cứ chèo về phía {X} là ổn.'], avoid: ['{X}那儿水太浅，{Y}附近又容易撞上，走剩下的那边吧。', '{X} nàr shuǐ tài qiǎn, {Y} fùjìn yòu róngyì zhuàngshàng, zǒu shèngxia de nàbiān ba.', 'Chỗ {X} nước nông quá, gần {Y} lại dễ va, đi lối còn lại đi.'],
    left: ['别直接冲向{X}，从它左边绕过去更安全。', 'Bié zhíjiē chōng xiàng {X}, cóng tā zuǒbian rào guòqu gèng ānquán.', 'Đừng lao thẳng vào {X}, vòng qua bên trái an toàn hơn.'], right: ['别直接冲向{X}，从它右边绕过去更安全。', 'Bié zhíjiē chōng xiàng {X}, cóng tā yòubian rào guòqu gèng ānquán.', 'Đừng lao thẳng vào {X}, vòng qua bên phải an toàn hơn.'], between: ['保持方向，从{X}和{Y}之间穿过去。', 'Bǎochí fāngxiàng, cóng {X} hé {Y} zhījiān chuān guòqu.', 'Giữ nguyên hướng, luồn qua giữa {X} và {Y}.'],
    bump: ['你没仔细听吧？差点儿就翻船了！', 'Nǐ méi zǐxì tīng ba? Chàdiǎnr jiù fān chuán le!', 'Bạn không nghe kỹ phải không? Suýt nữa thì lật bè!'], land: ['说实话，你比很多当地人划得都稳。', 'Shuō shíhuà, nǐ bǐ hěn duō dāngdì rén huá de dōu wěn.', 'Nói thật, bạn chèo còn vững hơn nhiều người ở đây.'],
    cave: [['芦笛岩里面又湿又滑，你能照顾好自己吗？', 'Lúdíyán lǐmiàn yòu shī yòu huá, nǐ néng zhàogù hǎo zìjǐ ma?', 'Trong hang Sáo Sậy vừa ẩm vừa trơn, bạn tự lo được chứ?'], say(['放心，', '无论', '多', '滑', '我', '都', '不怕'], 'Fàngxīn, wúlùn duō huá wǒ dōu bú pà.', 'Yên tâm, trơn đến mấy tôi cũng không sợ.', ['不管'])],
    stone: { meo: ['它最爱干净，白天懒得动，晚上却特别精神。', 'Tā zuì ài gānjìng, báitiān lǎn de dòng, wǎnshang què tèbié jīngshen.', 'Nó rất ưa sạch, ban ngày lười vận động, ban đêm lại rất tỉnh táo.'], ca: ['它连睡觉的时候都睁着眼睛，一辈子也离不开水。', 'Tā lián shuìjiào de shíhou dōu zhēngzhe yǎnjing, yíbèizi yě lí bu kāi shuǐ.', 'Ngay cả lúc ngủ nó cũng mở mắt, cả đời không rời được nước.'], chim: ['羡慕它吧？想去哪儿就飞去哪儿，不用买票。', 'Xiànmù tā ba? Xiǎng qù nǎr jiù fēi qù nǎr, búyòng mǎi piào.', 'Ghen tị với nó chứ? Muốn đi đâu thì bay tới đó, khỏi mua vé.'], voi: ['它虽然力气很大，性格却很友好，还能用鼻子喝水。', 'Tā suīrán lìqi hěn dà, xìnggé què hěn yǒuhǎo, hái néng yòng bízi hē shuǐ.', 'Tuy rất khỏe nhưng tính nó hiền, lại còn hút nước bằng mũi.'], hoa: ['有人过生日或者结婚，送它总不会错。', 'Yǒu rén guò shēngrì huòzhě jiéhūn, sòng tā zǒng bú huì cuò.', 'Có người sinh nhật hay cưới, tặng nó thì chẳng bao giờ sai.'], coc: ['早上没精神的人，常常离不开它里面的东西。', 'Zǎoshang méi jīngshen de rén, chángcháng lí bu kāi tā lǐmiàn de dōngxi.', 'Người buổi sáng thiếu tỉnh táo thường không rời được thứ bên trong nó.'], o: ['平时总忘了带，真正需要的时候又后悔。', 'Píngshí zǒng wàng le dài, zhēnzhèng xūyào de shíhou yòu hòuhuǐ.', 'Bình thường hay quên mang, tới lúc thật sự cần lại hối hận.'], giay: ['无论多好看，要是不合适，走几步脚就疼了。', 'Wúlùn duō hǎokàn, yàoshi bù héshì, zǒu jǐ bù jiǎo jiù téng le.', 'Dù đẹp đến mấy, nếu không vừa thì đi vài bước là đau chân.'] },
    no: ['猜错了，你再想想我说的是什么。', 'Cāi cuò le, nǐ zài xiǎngxiang wǒ shuō de shì shénme.', 'Đoán sai rồi, bạn nghĩ lại xem mình nói tới cái gì.'], wow: ['大自然真是最伟大的艺术家啊！', 'Dàzìrán zhēn shì zuì wěidà de yìshùjiā a!', 'Thiên nhiên đúng là nghệ sĩ vĩ đại nhất!'],
    songs: [[['怎么形容一个人的性格？', 'Zěnme xíngróng yí ge rén de xìnggé?', 'Tả tính cách một người thế nào?'], w('幽默 活泼 诚实 耐心'), w('凉快 干燥 免费 新鲜 严重')], [['心情不好是什么感觉？', 'Xīnqíng bù hǎo shì shénme gǎnjué?', 'Tâm trạng không vui là cảm giác gì?'], w('难过 失望 伤心 烦恼'), w('愉快 兴奋 幸福 轻松 高兴')], [['在机场会用到什么？', 'Zài jīchǎng huì yòng dào shénme?', 'Ở sân bay sẽ dùng tới gì?'], w('登机牌 行李箱 护照 航班'), w('沙发 森林 厨房 毛巾 冰箱')]],
    sing: ['能遇到会对歌的外国朋友，我太激动了！', 'Néng yùdào huì duìgē de wàiguó péngyou, wǒ tài jīdòng le!', 'Gặp được bạn nước ngoài biết hát đối, tôi xúc động quá!'],
    end: [['离开桂林我真有点儿舍不得，你呢？', 'Líkāi Guìlín wǒ zhēn yǒudiǎnr shěbude, nǐ ne?', 'Rời Quế Lâm mình hơi luyến tiếc, bạn thì sao?'], say(['即使', '舍不得，', '我们', '也', '得', '出发'], 'Jíshǐ shěbude, wǒmen yě děi chūfā.', 'Dù luyến tiếc, chúng ta vẫn phải lên đường.', ['才'])],
    late: ['去上海的高铁准时出发了，咱们只好改签明天的票。', 'Qù Shànghǎi de gāotiě zhǔnshí chūfā le, zánmen zhǐhǎo gǎiqiān míngtiān de piào.', 'Tàu đi Thượng Hải xuất phát đúng giờ, mình đành đổi vé sang mai.'],
  },
};

export const CITY = {
  sights: {
    guilin: { cn: '桂林', py: 'Guìlín', vn: 'Quế Lâm', line: ['桂林的山和水真美。', 'Guìlín de shān hé shuǐ zhēn měi.', 'Núi và nước Quế Lâm đẹp thật.'], info: 'Người Trung Quốc có câu 桂林山水甲天下: sơn thủy Quế Lâm đẹp nhất thiên hạ. Núi đá vôi dựng thẳng hai bên sông Li, bè tre xuôi giữa dòng.' },
    dong: { pair: 'dong', cn: '芦笛岩', py: 'Lúdíyán', vn: 'Hang Sáo Sậy', line: ['山洞里的石头很漂亮。', 'Shāndòng li de shítou hěn piàoliang.', 'Đá trong hang rất đẹp.'], info: 'Hang thạch nhũ ở ngoại ô Quế Lâm. Lau sậy trước cửa hang dùng làm sáo nên có tên này. Vào hang, người ta hay đố nhau khối đá giống cái gì.' },
    dem: { pair: 'dem', cn: '对歌', py: 'Duìgē', vn: 'Hát đối', line: ['她唱一句，你唱一句。', 'Tā chàng yí jù, nǐ chàng yí jù.', 'Cô ấy hát một câu, bạn hát một câu.'], info: 'Người Choang ở Quảng Tây hay hát đối: một bên hát câu hỏi, bên kia hát trả lời. Ban đêm trên sông Li có sân khấu lấy cả núi thật làm phông nền.' },
  },
  spots: SPOTS,
  brief: ['Buổi chiều đi bè trên sông Li. Chỉ bác chèo bè biết chỗ nào nước sâu, nghe bác chỉ đường.', 'Vào hang tối, rọi đèn tìm khối đá 小雨 đang nói tới.', 'Tối hát đối trên sông: nghe câu hỏi, bắt những chiếc đèn hoa mang câu trả lời.', 'Chuyến tàu đêm đi Thượng Hải chạy lúc 20:00.'],
  hello: { 1: ['桂林到了！我们去坐船吧！', 'Guìlín dào le! Wǒmen qù zuò chuán ba!', 'Tới Quế Lâm rồi! Mình đi bè thôi!'], 2: ['你看，这里的山真高！我们先去坐船吧。', 'Nǐ kàn, zhèlǐ de shān zhēn gāo! Wǒmen xiān qù zuò chuán ba.', 'Nhìn này, núi ở đây cao thật! Mình đi bè trước nhé.'], 3: ['这儿的风景像画儿一样！我们坐船去看看吧。', 'Zhèr de fēngjǐng xiàng huàr yíyàng! Wǒmen zuò chuán qù kànkan ba.', 'Phong cảnh ở đây như tranh vẽ! Mình đi bè xem nhé.'], 4: ['怪不得大家都说桂林的风景最美！咱们先坐船，再去看山洞，晚上听人对歌。', 'Guàibude dàjiā dōu shuō Guìlín de fēngjǐng zuì měi! Zánmen xiān zuò chuán, zài qù kàn shāndòng, wǎnshang tīng rén duìgē.', 'Thảo nào ai cũng nói phong cảnh Quế Lâm đẹp nhất! Mình đi bè trước, rồi xem hang, tối nghe hát đối.'] },
  text: (level) => TEXT[level] || TEXT[1],

  stages(x, level) {
    const T = TEXT[level] || TEXT[1], { g } = x;

    // 1. Sông Li: vật trôi dần tới theo ba luồng nước, đổi luồng theo lời bác chèo bè
    async function river() {
      x.preload(['song', 'dong']); await x.sight('guilin', 'Xuống bến'); x.play(); x.scene({ pair: 'song', to: 1.05, blur: true, dur: 30 }); await x.wait(0.4);
      await x.compose(T.ticket, null, { who: 'Nói với bác chèo bè' }); x.hideAsk(); await x.pay(10, 90);
      x.density(6); const p = x.scene({ pair: 'song', to: 1 }), pics = Object.fromEntries(['be', 'bo', ...Object.keys(THING)].map((k) => [k, x.img(`v-${k}`)]));
      p.insertAdjacentHTML('beforeend', '<canvas class="river"></canvas>'); const cv = p.querySelector('canvas'), c = cv.getContext('2d'), LANE = 2.9, FAR = 46, pace = (FAR - 12) / [8, 9, 9.5, 10][level - 1];
      let lane = 1, bx = 0, vx = 0, row = null, far = 0, shake = 0, t = 0; g.extra.right = true; const banks = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ z: 8 + i * 9, s: i % 2 ? 1 : -1, k: 0.85 + (i * 37 % 10) / 30 })), foam = Array.from({ length: 46 }, () => ({ x: Math.random() * 40 - 20, z: 5 + Math.random() * 50, w: 0.4 + Math.random() }));
      const draw = (dt) => {
        const tall = p.dataset.r < 1, k = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(p.offsetWidth * k), H = Math.round(p.offsetHeight * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (!W) return;
        const F = tall ? W : W * 0.62, up = tall ? 5.2 : 4, near = tall ? 11 : 13, X = (a, z) => W / 2 + F * a / z, Y = (z) => H * 0.42 + F * up / z; t += dt;
        const sprite = (id, a, z, s = 1, flip = false, lift = 0, turn = 0) => { const q = SPOTS.v[id], im = pics[id], r = F / z / q.px * s; if (!im.complete || !im.naturalWidth) return; c.save(); c.globalAlpha = Math.min(1, Math.max(0, (FAR + 6 - z) / 8)) * Math.min(1, Math.max(0, (z - 3.2) / 2.2)); c.translate(X(a, z), Y(z) + lift); c.rotate(turn); c.scale(flip ? -r : r, r); c.drawImage(im, -q.ox, -q.oy, q.w, q.h); c.restore(); };
        c.clearRect(0, 0, W, H); const go = pace * dt; far += go;
        foam.forEach((f) => { f.z -= go; if (f.z < 4) { f.z = 55; f.x = Math.random() * 40 - 20; } const s = F / f.z; c.globalAlpha = 0.16 * Math.min(1, (56 - f.z) / 12); c.fillStyle = '#f4fff8'; c.beginPath(); c.ellipse(X(f.x, f.z), Y(f.z), s * f.w, s * 0.045, 0, 0, 7); c.fill(); }); c.globalAlpha = 1;
        bx += (lane - 1) * LANE * 0 + ((lane - 1) * LANE - bx) * Math.min(1, dt * 3.4); vx += ((lane - 1) * LANE - bx - vx) * Math.min(1, dt * 6); shake = Math.max(0, shake - dt);
        const items = banks.map((b) => { b.z -= go; if (b.z < 4) { b.z += 72; b.k = 0.8 + Math.random() * 0.4; } return [b.z, () => sprite('bo', b.s * (15 + b.k * 3), b.z, b.k, b.s < 0)]; });
        if (row) {
          const R = row; R.z -= go; const close = Math.max(0, Math.min(1, (near + 10 - R.z) / 9)), ease = close * close * (3 - 2 * close);
          R.cells.forEach((id, i) => {
            // Vật nằm đúng luồng của bè thì dạt sang bên nhường đường, hai vật bên cũng giãn ra
            const out = i === 2 || (i === 1 && R.side > 0) ? 1 : -1, goal = R.z < near - 6 ? R.off[i] : ease * (i === lane ? 1.95 : lane === 1 ? 0.95 : 0); R.off[i] += (goal - R.off[i]) * Math.min(1, dt * 5); const a = (i - 1) * LANE + out * R.off[i];
            items.push([R.z + i * 0.01, () => sprite(id, a, R.z, 0.8, false, Math.sin(t * 1.7 + i) * H * 0.0015)]);
            if (level < 3 && R.z > near - 1) items.push([3 + i * 0.01, () => { const f = Math.max(14 * k, Math.min(24 * k, F / R.z * 0.6)), y = Y(R.z) - F / R.z * 1.75 - f * 0.4; c.globalAlpha = Math.min(1, (R.z - near + 1) / 2, (FAR - R.z) / 4); c.font = `700 ${f}px "Noto Serif SC", "Songti SC", serif`; c.textAlign = 'center'; c.lineWidth = f * 0.26; c.lineJoin = 'round'; c.strokeStyle = 'rgba(28,14,6,.85)'; c.fillStyle = '#fff3d8'; const u = (i - 1) * Math.max(LANE * F / R.z, f * 2.5) - (i - 1) * LANE * F / R.z; c.strokeText(THING[id][0], X(a, R.z) + u, y); c.fillText(THING[id][0], X(a, R.z) + u, y); c.globalAlpha = 1; }]);
          });
          if (!row.done && row.z < near + 3) { row.done = true; x.pick(String(lane)); } if (row.z < 3.6) row = null;
        }
        items.push([near, () => sprite('be', bx, near, 1, false, Math.sin(t * 1.5) * H * 0.003, -vx * 0.035 + (shake ? Math.sin(t * 40) * 0.05 * shake : 0))]); items.sort((a, b) => b[0] - a[0]).forEach((q) => q[1]());
      };
      x.loop(draw); const steer = (d) => { if (g.mode !== 'ask' || lane + d < 0 || lane + d > 2) return; lane += d; g.extra.lane = lane; x.sfx.play('tick'); };
      const key = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { steer(e.key === 'ArrowLeft' ? -1 : 1); e.preventDefault(); } }; let down = null;
      const start = (e) => { down = e.clientX; }, end = (e) => { if (down === null) return; const d = e.clientX - down; down = null; steer(Math.abs(d) > 24 ? Math.sign(d) : e.clientX > window.innerWidth / 2 ? 1 : -1); };
      window.addEventListener('keydown', key); p.addEventListener('pointerdown', start); p.addEventListener('pointerup', end); x.clean(() => { window.removeEventListener('keydown', key); x.loop(null); });
      for (const [i, kind] of T.kinds.entries()) {
        lane = 1; g.extra.lane = 1; await x.wait(0.9); const q = make(kind), send = () => { row = { z: FAR, cells: q.cells, off: [0, 0, 0], side: Math.random() < 0.5 ? 1 : -1, done: false }; }; send();
        x.showAsk(`Bác chèo bè, khúc ${i + 1}/${T.kinds.length}`, q.text); g.keys = []; g.solution = String(q.at); x.setPad('<div class="shoot"><button type="button" class="turn" data-t="left" aria-label="Sang trái">‹</button><button type="button" class="turn" data-t="right" aria-label="Sang phải">›</button></div>', 'tip steer solo');
        const done = x.answer((v) => v === String(q.at), { onWrong: () => { g.extra.right = false; shake = 1; lane = 1; g.extra.lane = 1; x.sfx.play('splash', { vol: 0.6 }); x.say(T.bump[0]); x.later(1.6, () => { if (g.mode === 'ask') { send(); x.hear(); } }); } }); x.tap((b) => { if (b.dataset.t === 'left' || b.dataset.t === 'right') steer(b.dataset.t === 'left' ? -1 : 1); });
        await done; g.solution = null; x.setPad(''); await x.wait(1.9); x.hideAsk(); await x.pay(5);
      }
      await x.reply('Bác chèo bè', T.land); x.hideAsk(); x.loop(null);
    }
    // Một hàng ba vật: ô nào cũng có vật nên nhìn không đoán được, phải nghe. Đá không bao giờ nằm trên luồng đúng.
    function make(kind) {
      const at = kind === 'between' ? 1 : kind === 'left' ? pick([0, 1]) : kind === 'right' ? pick([1, 2]) : pick([0, 1, 2]), free = shuffled(['trau', 'vit', 'hoa', 'thuyen']), rest = kind === 'dir' ? free.slice(1) : shuffled([...free.slice(1), 'da']), cells = [0, 1, 2].map((i) => (i === at ? free[0] : rest.pop())), others = shuffled([0, 1, 2].filter((i) => i !== at)).map((i) => THING[cells[i]]);
      const X = kind === 'go' ? THING[free[0]] : kind === 'left' ? THING[cells[at + 1]] : kind === 'right' ? THING[cells[at - 1]] : others[0]; return { at, cells, text: cap(kind === 'dir' ? T.dir[at] : fill(T[kind], { X, Y: others[1] })) };
    }

    // 2. Hang tối: ngón tay là đèn pin, chỉ chỗ được rọi mới thấy
    async function cave() {
      x.preload(['dem']); await x.sight('dong', 'Vào hang'); x.play(); x.density(0); x.scene({ pair: 'dong', to: 1.04, blur: true, dur: 30 }); await x.wait(0.4);
      await x.compose(T.cave[1], null, { who: '小雨 hỏi', listen: T.cave[0] }); x.hideAsk(); await x.pay(10, 60);
      const p = x.scene({ pair: 'dong', to: 1 }), found = []; p.classList.add('dark'); p.insertAdjacentHTML('beforeend', '<div class="lit"></div>'); const lit = p.querySelector('.lit'); let at = [0.5, 0.46], on = null;
      const map = () => (p.dataset.r < 1 ? SPOTS.dd : SPOTS.dn), mid = (k) => { const [l, t, r, b] = map()[k]; return [(l + r) / 2, (t + b) / 2]; };
      const shine = () => {
        const R = Math.min(p.offsetParent.clientWidth, p.offsetParent.clientHeight) * 0.21, spot = ([a, b], s) => `radial-gradient(circle ${R * s}px at ${a * 100}% ${b * 100}%, #000 62%, transparent 100%)`, m = [spot(at, 1.15), ...found.map((k) => spot(mid(k), 0.95))].join(',');
        lit.style.backgroundImage = `url(${p.firstChild.src})`; lit.style.webkitMaskImage = m; lit.style.maskImage = m; const near = STONES.map((k) => { const q = mid(k); return [Math.hypot((q[0] - at[0]) * p.offsetWidth, (q[1] - at[1]) * p.offsetHeight), k]; }).sort((a, b) => a[0] - b[0])[0]; on = near[0] < R * 0.9 && !found.includes(near[1]) ? near[1] : null; g.extra.on = on; const b = x.pad.querySelector('[data-t=take]'); if (b) { b.disabled = !on; b.textContent = on ? 'Chọn khối đá này' : 'Chưa rọi trúng khối đá'; }
      }, aim = (e) => { const q = p.getBoundingClientRect(); at = [Math.max(0, Math.min(1, (e.clientX - q.left) / q.width)), Math.max(0, Math.min(1, (e.clientY - q.top) / q.height))]; shine(); }, sheet = () => requestAnimationFrame(shine);
      p.addEventListener('pointerdown', (e) => { p.setPointerCapture(e.pointerId); aim(e); }); p.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) aim(e); });
      const key = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { at = [Math.max(0, Math.min(1, at[0] + d[0] * 0.05)), Math.max(0, Math.min(1, at[1] + d[1] * 0.04))]; shine(); e.preventDefault(); } else if (e.key === 'Enter' && on && g.mode === 'ask' && !e.target.closest('button')) x.pick(on); };
      window.addEventListener('resize', sheet); window.addEventListener('keydown', key); x.clean(() => { window.removeEventListener('resize', sheet); window.removeEventListener('keydown', key); }); shine();
      for (const [i, id] of shuffled(STONES).slice(0, 4).entries()) {
        x.showAsk(`小雨 chỉ khối đá ${i + 1}/4`, T.stone[id]); g.keys = []; g.solution = id; x.setPad('<p class="tipline">Nghe 小雨 tả hình gì, rồi rọi đèn vào khối đá giống hình đó</p><button type="button" class="gold" data-t="take">Chọn khối đá này</button>', 'tip torch'); shine();
        const done = x.answer((v) => v === id, { onWrong: () => x.say(T.no[0]) }); x.tap((b) => { if (b.dataset.t === 'take' && on && g.mode === 'ask') x.pick(on); }); await done; g.solution = null; x.setPad(''); found.push(id); at = mid(id); shine(); x.sfx.play('door'); await x.wait(2.2); await x.pay(5);
      }
      p.classList.add('bright'); await x.reply('小雨', T.wow); x.hideAsk();
    }

    // 3. Hát đối: đèn hoa trôi ngang mang chữ, bắt ba chiếc trả lời đúng câu hỏi
    async function song() {
      await x.pay(120); x.note('Chờ trời tối, −120 phút'); await x.sight('dem', 'Ngồi xem'); x.play(); x.density(8); const p = x.scene({ pair: 'dem', to: 1.04, dur: 40 }), price = pick([28, 34, 36, 38, 42]) * 2;
      await x.checkout(price, fill(x.book.shop.bill, { P: money(price) })); await x.pay(10, price); x.hideAsk();
      p.parentElement.insertAdjacentHTML('beforeend', '<div class="flow"></div>'); const flow = p.parentElement.querySelector('.flow'); let lamps = [], deck = [], pool = [], good = [], got = [];
      const deal = () => { const live = lamps.map((q) => q.word); if (!deck.length) deck = shuffled(pool); const i = deck.findIndex((v) => !live.includes(v) && !got.includes(v)); return i < 0 ? null : deck.splice(i, 1)[0]; };
      const put = (q) => { const v = deal(); q.word = v; q.el.hidden = !v; if (!v) return; q.el.dataset.v = v; q.el.innerHTML = `<b>${v}</b>${level === 1 ? `<i>${WORD[v][0]}</i>` : ''}`; q.el.style.opacity = 1; q.el.className = 'lamp'; }, size = () => { const W = flow.clientWidth, H = flow.clientHeight; return { W, H, w: Math.min(150, Math.max(112, W * 0.13), H * 0.42) }; };
      const drift = (dt) => { const { W, H, w: s } = size(), n = Math.max(2, Math.floor(W / (s * 1.6))); if (lamps.length !== n * 3) { lamps.forEach((q) => q.el.remove()); lamps = Array.from({ length: n * 3 }, (_, i) => { const el = document.createElement('button'); el.type = 'button'; flow.append(el); return { el, r: i % 3, u: (Math.floor(i / 3) + (i % 3) * 0.37) / n, word: null, gone: 0 }; }); lamps.forEach(put); }
        lamps.forEach((q) => { const span = W + s * 1.4; q.u -= dt * [26, 32, 38][q.r] * (1 + level * 0.1) / span; if (q.u < 0) { q.u += 1; put(q); } if (q.gone > 0) { q.gone -= dt; if (q.gone <= 0) { q.word = null; q.el.hidden = true; } } const y = H * [0.04, 0.34, 0.64][q.r] + Math.sin(q.u * 40 + q.r) * 4, k = [0.84, 0.94, 1.04][q.r]; q.el.style.width = `${s}px`; q.el.style.transform = `translate(${q.u * span - s * 1.2}px, ${y}px) scale(${k})`; }); };
      x.clean(() => { x.loop(null); flow.remove(); });
      for (const [i, [text, yes, no]] of shuffled(T.songs).entries()) {
        got = []; good = yes; pool = [...yes, ...no]; deck = []; x.showAsk(`Cô ca sĩ hát, câu ${i + 1}/3`, text); g.keys = []; g.solution = yes; lamps.forEach((q) => q.el.remove()); lamps = []; x.loop(drift); x.sfx.play('float');
        const show = () => x.setPad(`<p class="caught">${[0, 1, 2].map((j) => `<b class="${got[j] ? 'on' : ''}">${got[j] || ''}</b>`).join('')}</p>`, 'tip song'); show();
        const done = x.answer((v) => v === 'xong', {}); x.tap((b) => {
          const v = b.dataset.v, q = lamps.find((o) => o.el === b); if (!q || g.mode !== 'ask' || q.gone > 0 || !v) return; q.gone = 1.1;
          if (good.includes(v)) { got.push(v); b.classList.add('good'); x.say(v); x.sfx.play('tick'); x.note(`${v} ${WORD[v][0]}, ${WORD[v][1]}`); show(); if (got.length === 3) x.pick('xong'); } else { b.classList.add('bad'); x.pick(v); }
        }, true);
        await done; g.solution = null; lamps.forEach((q) => q.el.classList.add('off')); await x.wait(2); x.loop(null); x.setPad(''); x.hideAsk(); await x.pay(5);
      }
      flow.remove(); await x.reply('Cô ca sĩ', T.sing); x.hideAsk(); x.met(); x.scene({ src: 'guilin', to: 1.08, dur: 40, fx: 0.55 }); await x.wait(0.6); await x.compose(T.end[1], null, { who: '小雨 hỏi', listen: T.end[0] }); x.hideAsk();
    }
    return { river, cave, song };
  },
};
const cap = (t) => [t[0], ...t.slice(1).map((s) => s[0].toUpperCase() + s.slice(1))];
