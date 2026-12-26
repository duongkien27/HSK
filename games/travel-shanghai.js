/* Du lịch Trung Quốc, chặng Thượng Hải: tàu điện ngầm xuống đúng ga, nghe số bấm điện thoại, thắp đèn các tòa tháp bên sông Hoàng Phố.
   Lời thoại chia theo cấp HSK như travel-data.js. Tải riêng khi chọn chặng này. */
import { say, fill, money } from './travel-data.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffled = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

/* Từ lúc vẽ cảnh: td, tn là khung cửa tàu; ga là bảng tên trên sân ga; d, n là vùng chạm năm tòa tháp */
const SPOTS = /*SPOTS*/{"td": [0.3134, 0.3638, 0.6866, 0.6592], "tn": [0.3866, 0.2961, 0.6134, 0.8633], "ga": [0.4329, 0.3237, 0.5671, 0.4068], "d": {"0": [0.1167, 0.3115, 0.2832, 0.5845], "1": [0.2387, 0.5023, 0.4513, 0.5845], "2": [0.424, 0.3762, 0.556, 0.5845], "3": [0.5682, 0.305, 0.7117, 0.5845], "4": [0.7363, 0.3471, 0.8637, 0.5845]}, "n": {"0": [0.1162, 0.1856, 0.2144, 0.6288], "1": [0.2464, 0.5107, 0.3693, 0.6288], "2": [0.4416, 0.2958, 0.5212, 0.6288], "3": [0.6121, 0.1746, 0.6978, 0.6288], "4": [0.7713, 0.2462, 0.8484, 0.6288]}}/*END*/;

/* ---------- Số: đọc từng chữ số như số điện thoại (1 đọc là yāo), hoặc đọc cả số ---------- */
const DIGIT = [['零', 'líng'], ['幺', 'yāo'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ']];
const read = (s, n = 4) => { const part = s.match(new RegExp(`.{1,${n}}`, 'g')); return [0, 1].map((i) => part.map((q) => [...q].map((d) => DIGIT[+d][i]).join(i ? ' ' : '')).join(i ? ', ' : '，')).concat(part.join(' ')); };
const whole = (n) => { const m = money(n); return [m[0].replace('块', ''), m[1].replace(' kuài', ''), String(n)]; };
const digits = (n) => { let s = ''; while (s.length < n) { const d = String(int(s ? 0 : 2, 9)); if (d !== s[s.length - 1]) s += d; } return s; };
const COUNT = [null, null, ['两', 'liǎng', 'hai'], ['三', 'sān', 'ba'], ['四', 'sì', 'bốn']];

/* ---------- Tuyến và ga có thật, đúng thứ tự ---------- */
const LINES = {
  2: { color: '#8ec31f', at: [['中山公园', 'Zhōngshān Gōngyuán'], ['江苏路', 'Jiāngsū Lù'], ['静安寺', 'Jìng’ān Sì'], ['南京西路', 'Nánjīng Xīlù'], ['人民广场', 'Rénmín Guǎngchǎng'], ['南京东路', 'Nánjīng Dōnglù'], ['陆家嘴', 'Lùjiāzuǐ']] },
  8: { color: '#1c9ad6', at: [['人民广场', 'Rénmín Guǎngchǎng'], ['曲阜路', 'Qūfù Lù'], ['中兴路', 'Zhōngxīng Lù'], ['西藏北路', 'Xīzàng Běilù'], ['虹口足球场', 'Hóngkǒu Zúqiúchǎng'], ['曲阳路', 'Qūyáng Lù']] },
  10: { color: '#b79ccb', at: [['四平路', 'Sìpíng Lù'], ['邮电新村', 'Yóudiàn Xīncūn'], ['海伦路', 'Hǎilún Lù'], ['四川北路', 'Sìchuān Běilù'], ['天潼路', 'Tiāntóng Lù'], ['南京东路', 'Nánjīng Dōnglù'], ['豫园', 'Yùyuán'], ['老西门', 'Lǎoxīmén']] },
};
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u0304\u030c]/g, '').normalize('NFC'), station = ([cn, py]) => [cn, py, `ga ${plain(py)}`];

/* ---------- Năm tòa tháp từ trái sang phải và màu đèn ---------- */
const LIGHT = { red: ['红色', 'hóngsè', 'màu đỏ', '#ff2316'], yellow: ['黄色', 'huángsè', 'màu vàng', '#ffc21a'], green: ['绿色', 'lǜsè', 'màu xanh lá', '#2fe06a'], blue: ['蓝色', 'lánsè', 'màu xanh dương', '#2f86ff'], white: ['白色', 'báisè', 'màu trắng', '#f4f6ff'] };
const TOWER = ['Tháp Đông Phương Minh Châu', 'Nhà hát mái cong', 'Tháp Kim Mậu', 'Tháp Thượng Hải', 'Trung tâm Tài chính'];

const TEXT = {
  1: {
    ticket: say(['我们', '坐', '地铁', '去', '外滩'], 'Wǒmen zuò dìtiě qù Wàitān.', 'Chúng ta đi tàu điện ngầm đến Bến Thượng Hải.', ['开']), ask: 'Nói với 小雨',
    kinds: ['name', 'count', 'name'],
    name: ['我们在{X}下车。', 'Wǒmen zài {X} xià chē.', 'Mình xuống ở {X}.'], count: ['我们坐{N}站，下车。', 'Wǒmen zuò {N} zhàn, xià chē.', 'Mình đi {N} ga rồi xuống.'],
    past: ['我们没下车！再坐一次。', 'Wǒmen méi xià chē! Zài zuò yí cì.', 'Mình chưa xuống! Đi lại nào.'], early: ['不是这里，请上车。', 'Bú shì zhèlǐ, qǐng shàng chē.', 'Không phải chỗ này, mời lên tàu.'], out: ['到了！外滩真漂亮！', 'Dào le! Wàitān zhēn piàoliang!', 'Tới rồi! Bến Thượng Hải đẹp thật!'],
    call: ['坐船的电话是{N}。', 'Zuò chuán de diànhuà shì {N}.', 'Điện thoại đi thuyền là {N}.'], code: ['你们的票是{N}。', 'Nǐmen de piào shì {N}.', 'Vé của các bạn là {N}.'], seat: ['你们坐{P}号。', 'Nǐmen zuò {P} hào.', 'Các bạn ngồi số {P}.'],
    hello: ['喂，你好！', 'Wéi, nǐ hǎo!', 'A lô, xin chào!'], buy: say(['我们', '要', '两', '张', '票'], 'Wǒmen yào liǎng zhāng piào.', 'Chúng tôi cần hai vé.', ['本']),
    wrong: ['不对，请再听一次。', 'Bú duì, qǐng zài tīng yí cì.', 'Không đúng, nghe lại nhé.'], bye: ['好，晚上见！', 'Hǎo, wǎnshang jiàn!', 'Được, tối gặp nhé!'],
    tower: [['第一个楼', 'dì yī ge lóu', 'tòa thứ nhất'], ['第二个楼', 'dì èr ge lóu', 'tòa thứ hai'], ['第三个楼', 'dì sān ge lóu', 'tòa thứ ba'], ['第四个楼', 'dì sì ge lóu', 'tòa thứ tư'], ['第五个楼', 'dì wǔ ge lóu', 'tòa thứ năm']],
    shows: ['one', 'one', 'two'], one: ['{X}是{C}的。', '{X} shì {C} de.', '{X} là {C}.'], two: ['{X}是{C}的，{Y}是{D}的。', '{X} shì {C} de, {Y} shì {D} de.', '{X} là {C}, {Y} là {D}.'],
    no: ['不是这样，再看看。', 'Bú shì zhèyàng, zài kànkan.', 'Không phải thế này, nhìn lại nhé.'], wow: ['太漂亮了！我爱上海！', 'Tài piàoliang le! Wǒ ài Shànghǎi!', 'Đẹp quá! Mình yêu Thượng Hải!'],
    end: [['明天我们去哈尔滨，那里很冷！', 'Míngtiān wǒmen qù Hā’ěrbīn, nàlǐ hěn lěng!', 'Mai mình đi Cáp Nhĩ Tân, ở đó lạnh lắm!'], say(['没关系，', '我', '有', '很多', '衣服'], 'Méi guānxi, wǒ yǒu hěn duō yīfu.', 'Không sao, tôi có nhiều quần áo lắm.', ['都'])],
    late: ['高铁开了，我们明天去哈尔滨吧。', 'Gāotiě kāi le, wǒmen míngtiān qù Hā’ěrbīn ba.', 'Tàu chạy rồi, mai mình đi Cáp Nhĩ Tân vậy.'],
  },
  2: {
    ticket: say(['请问，', '去', '外滩', '要', '坐', '几', '号线'], 'Qǐngwèn, qù Wàitān yào zuò jǐ hào xiàn?', 'Xin hỏi, đi Bến Thượng Hải phải đi tuyến số mấy?', ['谁']), ask: 'Hỏi nhân viên nhà ga',
    kinds: ['name', 'next', 'before'],
    name: ['我们要在{X}下车，别睡觉！', 'Wǒmen yào zài {X} xià chē, bié shuìjiào!', 'Mình phải xuống ở {X}, đừng ngủ nhé!'], count: ['再坐{N}站就到了。', 'Zài zuò {N} zhàn jiù dào le.', 'Đi thêm {N} ga nữa là tới.'], next: ['到了{X}别下车，再坐一站。', 'Dào le {X} bié xià chē, zài zuò yí zhàn.', 'Tới {X} đừng xuống, đi thêm một ga nữa.'], before: ['我们下车的地方在{X}的前一站。', 'Wǒmen xià chē de dìfang zài {X} de qián yí zhàn.', 'Chỗ mình xuống là ga ngay trước {X}.'],
    past: ['我们坐过了！再坐回去吧。', 'Wǒmen zuò guò le! Zài zuò huíqu ba.', 'Mình đi quá rồi! Đi lại vậy.'], early: ['还没到呢，快上车！', 'Hái méi dào ne, kuài shàng chē!', 'Chưa tới mà, mau lên tàu!'], out: ['到了！从这儿走路去外滩很近。', 'Dào le! Cóng zhèr zǒulù qù Wàitān hěn jìn.', 'Tới rồi! Từ đây đi bộ ra Bến Thượng Hải rất gần.'],
    call: ['船票的电话是{N}，你来打吧。', 'Chuánpiào de diànhuà shì {N}, nǐ lái dǎ ba.', 'Điện thoại bán vé thuyền là {N}, bạn gọi đi.'], code: ['这是你们的号码：{N}，别忘了。', 'Zhè shì nǐmen de hàomǎ: {N}, bié wàng le.', 'Đây là mã của các bạn: {N}, đừng quên nhé.'], seat: ['你们的座位是{P}号，在二楼。', 'Nǐmen de zuòwèi shì {P} hào, zài èr lóu.', 'Chỗ ngồi của các bạn là số {P}, ở tầng hai.'],
    hello: ['喂，您好！请问您要买票吗？', 'Wéi, nín hǎo! Qǐngwèn nín yào mǎi piào ma?', 'A lô, xin chào! Bạn muốn mua vé phải không?'], buy: say(['我', '想', '买', '两', '张', '晚上', '的', '船票'], 'Wǒ xiǎng mǎi liǎng zhāng wǎnshang de chuánpiào.', 'Tôi muốn mua hai vé thuyền buổi tối.', ['件']),
    wrong: ['您说错了，我再说一次。', 'Nín shuō cuò le, wǒ zài shuō yí cì.', 'Bạn nói sai rồi, tôi nói lại lần nữa.'], bye: ['好的，请您晚上七点来坐船。', 'Hǎo de, qǐng nín wǎnshang qī diǎn lái zuò chuán.', 'Vâng, mời bạn bảy giờ tối đến đi thuyền.'],
    tower: [['最左边的楼', 'zuì zuǒbian de lóu', 'tòa ngoài cùng bên trái'], ['最小的楼', 'zuì xiǎo de lóu', 'tòa nhỏ nhất'], ['中间的楼', 'zhōngjiān de lóu', 'tòa ở giữa'], ['最高的楼', 'zuì gāo de lóu', 'tòa cao nhất'], ['最右边的楼', 'zuì yòubian de lóu', 'tòa ngoài cùng bên phải']],
    shows: ['one', 'two', 'both'], one: ['我想让{X}变成{C}。', 'Wǒ xiǎng ràng {X} biànchéng {C}.', 'Mình muốn {X} thành {C}.'], two: ['{X}要{C}的灯，{Y}要{D}的灯。', '{X} yào {C} de dēng, {Y} yào {D} de dēng.', '{X} cần đèn {C}, {Y} cần đèn {D}.'], both: ['{X}和{Y}都要{C}的灯。', '{X} hé {Y} dōu yào {C} de dēng.', '{X} và {Y} đều cần đèn {C}.'],
    no: ['颜色不对，再看一下。', 'Yánsè bú duì, zài kàn yíxià.', 'Màu không đúng, xem lại nhé.'], wow: ['你看，大楼都在跳舞呢！', 'Nǐ kàn, dàlóu dōu zài tiàowǔ ne!', 'Nhìn kìa, các tòa nhà đang nhảy múa!'],
    end: [['哈尔滨现在正在下雪，你怕冷吗？', 'Hā’ěrbīn xiànzài zhèngzài xià xuě, nǐ pà lěng ma?', 'Cáp Nhĩ Tân đang có tuyết, bạn sợ lạnh không?'], say(['我', '不', '怕', '冷，', '我', '喜欢', '下雪'], 'Wǒ bú pà lěng, wǒ xǐhuan xià xuě.', 'Tôi không sợ lạnh, tôi thích tuyết rơi.', ['没'])],
    late: ['我们来晚了，去哈尔滨的高铁已经开走了。', 'Wǒmen lái wǎn le, qù Hā’ěrbīn de gāotiě yǐjīng kāi zǒu le.', 'Mình tới muộn, tàu đi Cáp Nhĩ Tân chạy mất rồi.'],
  },
  3: {
    ticket: say(['去', '外滩', '的话，', '坐', '地铁', '比', '打车', '方便', '吗'], 'Qù Wàitān de huà, zuò dìtiě bǐ dǎchē fāngbiàn ma?', 'Nếu đi Bến Thượng Hải thì tàu điện ngầm tiện hơn taxi không?', ['最']), ask: 'Hỏi nhân viên nhà ga',
    kinds: ['count', 'next', 'before'],
    name: ['到了{X}你叫我一下，我们在那儿下车。', 'Dào le {X} nǐ jiào wǒ yíxià, wǒmen zài nàr xià chē.', 'Tới {X} thì gọi mình nhé, mình xuống ở đó.'], count: ['不用记站名，坐{N}站就下车。', 'Búyòng jì zhànmíng, zuò {N} zhàn jiù xià chē.', 'Không cần nhớ tên ga, đi {N} ga thì xuống.'], next: ['过了{X}以后，下一站就下车。', 'Guò le {X} yǐhòu, xià yí zhàn jiù xià chē.', 'Qua {X} rồi, ga kế tiếp thì xuống.'], before: ['别坐到{X}，在它前面一站下车。', 'Bié zuò dào {X}, zài tā qiánmiàn yí zhàn xià chē.', 'Đừng đi tới {X}, xuống trước đó một ga.'],
    past: ['哎呀，坐过站了！我们只好坐回去。', 'Āiyā, zuò guò zhàn le! Wǒmen zhǐhǎo zuò huíqu.', 'Ôi, quá ga rồi! Mình đành đi ngược lại.'], early: ['下早了，等下一辆车吧。', 'Xià zǎo le, děng xià yí liàng chē ba.', 'Xuống sớm quá, đợi chuyến sau vậy.'], out: ['终于到了！从这儿走十分钟就是外滩。', 'Zhōngyú dào le! Cóng zhèr zǒu shí fēnzhōng jiù shì Wàitān.', 'Cuối cùng cũng tới! Đi bộ mười phút là ra Bến Thượng Hải.'],
    call: ['电话号码是{N}。对不起，最后一个数字不是{A}，是{B}。', 'Diànhuà hàomǎ shì {N}. Duìbuqǐ, zuìhòu yí ge shùzì bú shì {A}, shì {B}.', 'Số điện thoại là {N}. Xin lỗi, số cuối không phải {A} mà là {B}.'], code: ['上船的时候要用这个号码：{N}。', 'Shàng chuán de shíhou yào yòng zhège hàomǎ: {N}.', 'Lúc lên thuyền phải dùng mã này: {N}.'], seat: ['{Q}号已经有人坐了，你们坐{P}号吧。', '{Q} hào yǐjīng yǒu rén zuò le, nǐmen zuò {P} hào ba.', 'Số {Q} có người ngồi rồi, các bạn ngồi số {P} nhé.'],
    hello: ['您好！您打算什么时候坐船？', 'Nín hǎo! Nín dǎsuàn shénme shíhou zuò chuán?', 'Xin chào! Bạn định đi thuyền lúc nào?'], buy: say(['今天', '晚上，', '请', '给', '我', '留', '两', '张', '票'], 'Jīntiān wǎnshang, qǐng gěi wǒ liú liǎng zhāng piào.', 'Tối nay, xin giữ cho tôi hai vé.', ['位']),
    wrong: ['号码不对，请您再听一遍。', 'Hàomǎ bú duì, qǐng nín zài tīng yí biàn.', 'Số không đúng, mời bạn nghe lại.'], bye: ['没问题，船七点半准时开，别迟到。', 'Méi wèntí, chuán qī diǎn bàn zhǔnshí kāi, bié chídào.', 'Không vấn đề gì, thuyền chạy đúng bảy rưỡi, đừng muộn nhé.'],
    tower: [['有两个大球的那座楼', 'yǒu liǎng ge dà qiú de nà zuò lóu', 'tòa có hai quả cầu lớn'], ['最矮的那座楼', 'zuì ǎi de nà zuò lóu', 'tòa thấp nhất'], ['中间那座楼', 'zhōngjiān nà zuò lóu', 'tòa ở giữa'], ['最高的那座楼', 'zuì gāo de nà zuò lóu', 'tòa cao nhất'], ['上面有个洞的那座楼', 'shàngmiàn yǒu ge dòng de nà zuò lóu', 'tòa có lỗ hổng bên trên']],
    shows: ['two', 'both', 'left'], two: ['先把{X}变成{C}，再把{Y}变成{D}。', 'Xiān bǎ {X} biànchéng {C}, zài bǎ {Y} biànchéng {D}.', 'Trước hết đổi {X} thành {C}, rồi đổi {Y} thành {D}.'], both: ['把{X}和{Y}都变成{C}。', 'Bǎ {X} hé {Y} dōu biànchéng {C}.', 'Đổi cả {X} và {Y} thành {C}.'], left: ['把{X}变成{C}，它左边的变成{D}。', 'Bǎ {X} biànchéng {C}, tā zuǒbian de biànchéng {D}.', 'Đổi {X} thành {C}, tòa bên trái nó thành {D}.'],
    no: ['好像跟我说的不一样，你再检查一下。', 'Hǎoxiàng gēn wǒ shuō de bù yíyàng, nǐ zài jiǎnchá yíxià.', 'Hình như không giống mình nói, bạn kiểm tra lại đi.'], wow: ['这是我见过的最漂亮的晚上！', 'Zhè shì wǒ jiàn guo de zuì piàoliang de wǎnshang!', 'Đây là buổi tối đẹp nhất mình từng thấy!'],
    end: [['哈尔滨的冬天特别冷，你的衣服够吗？', 'Hā’ěrbīn de dōngtiān tèbié lěng, nǐ de yīfu gòu ma?', 'Mùa đông Cáp Nhĩ Tân lạnh lắm, quần áo của bạn đủ không?'], say(['除了', '帽子', '以外，', '别的', '我', '都', '带', '了'], 'Chúle màozi yǐwài, biéde wǒ dōu dài le.', 'Trừ mũ ra, thứ khác tôi mang cả rồi.', ['才'])],
    late: ['我们迟到了，去哈尔滨的高铁刚刚开走。', 'Wǒmen chídào le, qù Hā’ěrbīn de gāotiě gānggāng kāi zǒu.', 'Mình đến muộn, tàu đi Cáp Nhĩ Tân vừa chạy.'],
  },
  4: {
    ticket: say(['现在', '堵车', '这么', '严重，', '咱们', '还是', '坐', '地铁', '吧'], 'Xiànzài dǔchē zhème yánzhòng, zánmen háishi zuò dìtiě ba.', 'Giờ tắc đường nặng thế này, mình cứ đi tàu điện ngầm đi.', ['或者']), ask: 'Bàn với 小雨',
    kinds: ['before', 'next', 'before'],
    name: ['咱们得在{X}下车，千万别坐过站了。', 'Zánmen děi zài {X} xià chē, qiānwàn bié zuò guò zhàn le.', 'Mình phải xuống ở {X}, nhớ đừng đi quá ga.'], count: ['按照地图，咱们坐{N}站就该下车了。', 'Ànzhào dìtú, zánmen zuò {N} zhàn jiù gāi xià chē le.', 'Theo bản đồ, mình đi {N} ga là phải xuống.'], next: ['听到{X}的广播先别着急下，再坐一站才对。', 'Tīngdào {X} de guǎngbō xiān bié zháojí xià, zài zuò yí zhàn cái duì.', 'Nghe loa báo {X} thì khoan xuống, đi thêm một ga mới đúng.'], before: ['{X}人太多了，咱们提前一站下车，走过去。', '{X} rén tài duō le, zánmen tíqián yí zhàn xià chē, zǒu guòqu.', '{X} đông quá, mình xuống sớm một ga rồi đi bộ.'],
    past: ['光顾着聊天儿，咱们坐过站了！', 'Guāng gùzhe liáotiānr, zánmen zuò guò zhàn le!', 'Mải nói chuyện, mình đi quá ga rồi!'], early: ['你是不是听错了？还没到该下的站呢。', 'Nǐ shì bu shì tīng cuò le? Hái méi dào gāi xià de zhàn ne.', 'Bạn nghe nhầm à? Chưa tới ga cần xuống mà.'], out: ['顺利到达！出了站往东走，就能看见黄浦江。', 'Shùnlì dàodá! Chū le zhàn wǎng dōng zǒu, jiù néng kànjiàn Huángpǔ Jiāng.', 'Đến nơi suôn sẻ! Ra khỏi ga đi về phía đông là thấy sông Hoàng Phố.'],
    call: ['麻烦您记一下，电话是{N}，打通以后再按{A}。', 'Máfan nín jì yíxià, diànhuà shì {N}, dǎ tōng yǐhòu zài àn {A}.', 'Phiền bạn ghi lại, điện thoại là {N}, gọi được rồi bấm tiếp {A}.'], code: ['您的号码是{N}。抱歉，我看错了，前两个数字应该是{A}。', 'Nín de hàomǎ shì {N}. Bàoqiàn, wǒ kàn cuò le, qián liǎng ge shùzì yīnggāi shì {A}.', 'Mã của bạn là {N}. Xin lỗi, tôi nhìn nhầm, hai số đầu phải là {A}.'], seat: ['您原来的座位是{Q}号，不过我们免费给您换到了{P}号。', 'Nín yuánlái de zuòwèi shì {Q} hào, búguò wǒmen miǎnfèi gěi nín huàn dào le {P} hào.', 'Chỗ ban đầu của bạn là số {Q}, nhưng chúng tôi đổi miễn phí cho bạn sang số {P}.'],
    hello: ['您好，感谢您的来电，请问您需要什么帮助？', 'Nín hǎo, gǎnxiè nín de láidiàn, qǐngwèn nín xūyào shénme bāngzhù?', 'Xin chào, cảm ơn bạn đã gọi, bạn cần giúp gì ạ?'], buy: say(['麻烦您', '帮', '我', '留', '两', '张', '今晚', '的', '船票'], 'Máfan nín bāng wǒ liú liǎng zhāng jīnwǎn de chuánpiào.', 'Phiền bạn giữ giúp tôi hai vé thuyền tối nay.', ['把']),
    wrong: ['您记的号码不正确，我再重复一遍。', 'Nín jì de hàomǎ bú zhèngquè, wǒ zài chóngfù yí biàn.', 'Số bạn ghi không đúng, tôi nhắc lại lần nữa.'], bye: ['已经安排好了，祝您今晚玩儿得愉快！', 'Yǐjīng ānpái hǎo le, zhù nín jīnwǎn wánr de yúkuài!', 'Đã sắp xếp xong, chúc bạn tối nay chơi vui!'],
    tower: [['有两个大球的那座', 'yǒu liǎng ge dà qiú de nà zuò', 'tòa có hai quả cầu lớn'], ['最矮的那座', 'zuì ǎi de nà zuò', 'tòa thấp nhất'], ['正中间的那座', 'zhèng zhōngjiān de nà zuò', 'tòa chính giữa'], ['最高的那座', 'zuì gāo de nà zuò', 'tòa cao nhất'], ['顶上有个洞的那座', 'dǐng shang yǒu ge dòng de nà zuò', 'tòa có lỗ hổng trên đỉnh']],
    shows: ['left', 'beside', 'except'], left: ['把{X}变成{C}，它左边的那座换成{D}。', 'Bǎ {X} biànchéng {C}, tā zuǒbian de nà zuò huànchéng {D}.', 'Đổi {X} thành {C}, tòa bên trái nó đổi sang {D}.'], beside: ['先别动{X}，只把它两边的楼都变成{C}。', 'Xiān bié dòng {X}, zhǐ bǎ tā liǎngbiān de lóu dōu biànchéng {C}.', 'Khoan đụng tới {X}, chỉ đổi hai tòa hai bên nó thành {C}.'], except: ['除了{X}以外，其他的楼都变成{C}。', 'Chúle {X} yǐwài, qítā de lóu dōu biànchéng {C}.', 'Trừ {X} ra, các tòa khác đều đổi thành {C}.'],
    no: ['这跟我的计划不太一样，你重新调一下。', 'Zhè gēn wǒ de jìhuà bú tài yíyàng, nǐ chóngxīn tiáo yíxià.', 'Chưa giống kế hoạch của mình lắm, bạn chỉnh lại nhé.'], wow: ['难怪大家都说，没看过外滩的夜景就等于没来过上海！', 'Nánguài dàjiā dōu shuō, méi kàn guo Wàitān de yèjǐng jiù děngyú méi lái guo Shànghǎi!', 'Thảo nào ai cũng nói chưa ngắm Bến Thượng Hải về đêm là chưa tới Thượng Hải!'],
    end: [['听说哈尔滨现在零下二十多度，你受得了吗？', 'Tīngshuō Hā’ěrbīn xiànzài língxià èrshí duō dù, nǐ shòu de liǎo ma?', 'Nghe nói Cáp Nhĩ Tân đang âm hơn hai mươi độ, bạn chịu nổi không?'], say(['只要', '多', '穿', '几件', '衣服，', '我', '就', '受得了'], 'Zhǐyào duō chuān jǐ jiàn yīfu, wǒ jiù shòu de liǎo.', 'Chỉ cần mặc thêm vài lớp áo là tôi chịu được.', ['才'])],
    late: ['去哈尔滨的高铁准时出发了，咱们只好改签明天的票。', 'Qù Hā’ěrbīn de gāotiě zhǔnshí chūfā le, zánmen zhǐhǎo gǎiqiān míngtiān de piào.', 'Tàu đi Cáp Nhĩ Tân xuất phát đúng giờ, mình đành đổi vé sang mai.'],
  },
};

export const CITY = {
  sights: {
    shanghai: { cn: '上海', py: 'Shànghǎi', vn: 'Thượng Hải', fx: 0.62, line: ['上海有很多高楼。', 'Shànghǎi yǒu hěn duō gāo lóu.', 'Thượng Hải có rất nhiều nhà cao tầng.'], info: 'Thành phố đông dân nhất Trung Quốc. Tháp Thượng Hải cao 632 mét, còn tàu điện ngầm dài hơn 800 km, thuộc loại dài nhất thế giới.' },
    tan: { pair: 'tan', cn: '外滩', py: 'Wàitān', vn: 'Bến Thượng Hải', line: ['从外滩可以看见东方明珠。', 'Cóng Wàitān kěyǐ kànjiàn Dōngfāng Míngzhū.', 'Từ Bến Thượng Hải nhìn thấy tháp Đông Phương Minh Châu.'], info: 'Dải bờ tây sông Hoàng Phố. Sau lưng là dãy nhà kiểu châu Âu đầu thế kỷ 20, trước mặt là rừng nhà cao tầng Phố Đông.' },
    hp: { pair: 'hp', cn: '黄浦江', py: 'Huángpǔ Jiāng', vn: 'Sông Hoàng Phố', line: ['晚上坐船看灯，真漂亮！', 'Wǎnshang zuò chuán kàn dēng, zhēn piàoliang!', 'Buổi tối đi thuyền ngắm đèn, đẹp thật!'], info: 'Con sông chia Thượng Hải thành Phố Tây và Phố Đông. Tối đến, đèn trên các tòa tháp hai bờ sáng lên như một buổi diễn.' },
  },
  spots: SPOTS,
  brief: ['Đi tàu điện ngầm: nghe 小雨 dặn xuống ga nào, cửa mở thì bấm xuống cho kịp.', 'Ra Bến Thượng Hải, gọi điện đặt vé thuyền: nghe số rồi bấm cho đúng.', 'Tối lên thuyền, thắp đèn các tòa tháp theo ý 小雨.', 'Chuyến tàu đêm đi Cáp Nhĩ Tân chạy lúc 20:30.'],
  hello: { 1: ['上海到了！我们去坐地铁吧！', 'Shànghǎi dào le! Wǒmen qù zuò dìtiě ba!', 'Tới Thượng Hải rồi! Mình đi tàu điện ngầm thôi!'], 2: ['上海的地铁很快，我们坐地铁去外滩吧。', 'Shànghǎi de dìtiě hěn kuài, wǒmen zuò dìtiě qù Wàitān ba.', 'Tàu điện ngầm Thượng Hải nhanh lắm, mình đi tàu ra Bến Thượng Hải nhé.'], 3: ['我想先去外滩，晚上再坐船看夜景，怎么样？', 'Wǒ xiǎng xiān qù Wàitān, wǎnshang zài zuò chuán kàn yèjǐng, zěnmeyàng?', 'Mình muốn ra Bến Thượng Hải trước, tối đi thuyền ngắm cảnh đêm, được không?'], 4: ['来上海怎么能不看外滩的夜景呢？咱们得先打电话把船票订好。', 'Lái Shànghǎi zěnme néng bú kàn Wàitān de yèjǐng ne? Zánmen děi xiān dǎ diànhuà bǎ chuánpiào dìng hǎo.', 'Tới Thượng Hải sao có thể không ngắm Bến Thượng Hải về đêm? Mình phải gọi điện đặt vé thuyền trước.'] },
  text: (level) => TEXT[level] || TEXT[1],

  stages(x, level) {
    const T = TEXT[level] || TEXT[1], { g } = x;

    // 1. Tàu điện ngầm: tàu tự chạy qua từng ga, cửa mở một lúc rồi đóng, bấm xuống đúng ga 小雨 dặn
    async function metro() {
      x.preload(['mt', 'mc', 'tan']); await x.sight('shanghai', 'Vào ga tàu điện ngầm'); x.play(); x.scene({ pair: 'mt', to: 1.03, blur: true, dur: 30 }); await x.wait(0.4);
      await x.compose(T.ticket, null, { who: T.ask }); x.hideAsk(); await x.pay(10, 8); g.extra.right = true;
      const p = x.scene({ pair: 'mt', to: 1 }), ga = x.img('ga'); p.classList.add('metro'); p.insertAdjacentHTML('beforeend', '<canvas class="out"></canvas><i class="leaf l"></i><i class="leaf r"></i>');
      const cv = p.querySelector('.out'), c = cv.getContext('2d'), leaves = p.querySelectorAll('.leaf'); const DWELL = [4.2, 3.9, 3.5, 3.1][level - 1]; let list = [], idx = 0, phase = 'off', t = 0, len = 1, dist = 0, open = 0, dir = 1, shift = 9, goal = -1, name = null; const lamps = Array.from({ length: 9 }, (_, i) => i / 9);
      const go = (ph, sec) => { phase = ph; t = 0; len = sec; }, ready = () => { const b = x.pad.querySelector('[data-t=off]'); if (b) b.disabled = phase !== 'stop'; };
      const run = (first) => { go('run', first ? [6.4, 6.4, 7, 7.4][level - 1] : 3.2); name = null; ready(); if (!first) x.later(0.5, () => { if (g.mode === 'ask' && phase === 'run') x.say(`下一站，${list[idx][0]}。`); }); };
      const draw = (dt) => {
        const tall = p.dataset.r < 1, k = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(p.offsetWidth * k), H = Math.round(p.offsetHeight * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (!W) return; t += dt; const u = Math.min(1, t / len);
        let speed = 0; if (phase === 'run') speed = Math.min(1, u * 5); else if (phase === 'in') { shift = (1 - u) ** 2; speed = 1 - u; } else if (phase === 'out') { shift = -(u * u); speed = u; } else if (phase === 'stop') shift = 0; else speed = 1; dist += dt * speed * 1.9;
        const want = phase === 'stop' && t > 0.25 && t < len - 0.7 ? 1 : 0; open += (want - open) * Math.min(1, dt * 6); const box = tall ? SPOTS.td : SPOTS.tn, w = (box[2] - box[0]) / 2 * 100, src = x.art(`mc-${tall ? 'd' : 'n'}`); leaves.forEach((q, i) => { if (q.dataset.src !== src) { q.dataset.src = src; q.style.backgroundImage = `url(${src})`; } q.style.transform = `translateX(${(i ? 1 : -1) * w * 0.94 * open}%)`; });
        c.fillStyle = '#0c1118'; c.fillRect(0, 0, W, H); // hầm tối, đèn hầm vút qua
        lamps.forEach((q) => { const X = (1.15 - ((q + dist) % 1) * 1.3) * W, L = W * (0.03 + speed * 0.16), y = H * (tall ? 0.425 : 0.42), s = c.createLinearGradient(X, 0, X + L, 0); s.addColorStop(0, 'rgba(255,226,170,.95)'); s.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = s; c.fillRect(X, y, L, H * 0.007); });
        c.fillStyle = 'rgba(150,170,190,.16)'; [0.455, 0.47, 0.56].forEach((q) => c.fillRect(0, H * (tall ? 0.47 + (q - 0.5) * 0.52 : q), W, H * 0.003));
        if (phase !== 'run' && phase !== 'off' && ga.complete && ga.naturalWidth) {
          const f = tall ? 1500 / 1620 / 1080 : 1 / 1920, gw = 3000 * f * W, gh = 1080 * f * W, gx = W / 2 - gw / 2 + shift * (W / 2 + gw / 2), gy = H * (tall ? 0.47 : 0.5) - gh / 2; c.drawImage(ga, gx, gy, gw, gh);
          const [l, tp, r, b] = SPOTS.ga, X = gx + (l + r) / 2 * gw, bw = (r - l) * gw, bh = (b - tp) * gh, Y = gy + tp * gh, st = list[idx]; if (st) { let s = bh * 0.5; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b2430'; c.font = `700 ${s}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`; const m = c.measureText(st[0]).width; if (m > bw * 0.88) { s *= bw * 0.88 / m; c.font = `700 ${s}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`; } c.fillText(st[0], X, Y + bh * 0.36); c.font = `600 ${bh * 0.2}px Inter, system-ui, sans-serif`; c.fillText(st[1], X, Y + bh * 0.72, bw * 0.9); }
        }
        if (t < len || phase === 'off') return;
        if (phase === 'run') { go('in', 1.5); x.sfx.play('float', { vol: 0.5 }); strip(); } else if (phase === 'in') { go('stop', DWELL); x.sfx.play('door'); if (g.mode === 'ask') x.say(`${list[idx][0]}，到了。`); ready(); }
        else if (phase === 'stop') { go('out', 1.3); ready(); if (g.mode === 'ask' && idx >= goal) x.pick('qua'); } else if (phase === 'out') { if (g.mode === 'ask' && idx < list.length - 1) { idx += 1; g.extra.at = idx; run(); } else go('run', 1e9); }
      };
      let color = '#fff', from = null; const strip = () => { const s = x.pad.querySelector('.line'); const now = phase === 'run' || phase === 'off' ? idx - 1 : idx; if (s) s.querySelectorAll('li').forEach((q, i) => { q.className = i - 1 < now ? 'past' : i - 1 === now ? 'now' : ''; }); };
      x.loop(draw); x.clean(() => x.loop(null));
      for (const [i, kind] of T.kinds.entries()) {
        const id = [2, 8, 10][i], all = LINES[id].at; color = LINES[id].color; const min = kind === 'next' || kind === 'count' ? 1 : 0;
        if (id === 10) { goal = pick([1, 2, 3]); const at = all.findIndex((q) => q[0] === '南京东路') - goal; list = all.slice(at, at + 5); from = all[at - 1]; } else { goal = int(min, 3); const at = int(1, all.length - 5); list = all.slice(at, at + 5); from = all[at - 1]; }
        const text = fill(T[kind], { X: station(list[goal + (kind === 'next' ? -1 : kind === 'before' ? 1 : 0)]), N: COUNT[goal + 1] }); idx = 0; g.extra.at = 0;
        x.showAsk(`Tuyến số ${id}, chuyến ${i + 1}/3`, text); g.keys = []; g.solution = String(goal);
        x.setPad(`${level < 3 ? `<ol class="line" style="--c:${color}">${[from, ...list].map((q) => `<li><b>${q[0]}</b></li>`).join('')}</ol>` : ''}<button type="button" class="gold" data-t="off" disabled>Xuống tàu</button>`, 'tip ride'); run(true); strip();
        const done = x.answer((v) => v === String(goal), { onWrong: (v) => { g.extra.right = false; x.say(v === 'qua' ? T.past[0] : T.early[0]); x.note(v === 'qua' ? 'Quá ga rồi, −5 phút' : 'Chưa phải ga này, −5 phút', true); go('out', 1.3); ready(); x.later(2.4, () => { if (g.mode === 'ask') { idx = 0; g.extra.at = 0; run(true); strip(); x.hear(); } }); } });
        x.tap((b) => { if (b.dataset.t === 'off' && phase === 'stop' && g.mode === 'ask') x.pick(String(idx)); });
        await done; g.solution = null; go('stop', 3.4); t = 0.4; x.setPad(''); await x.wait(2.4); go('off', 1); x.hideAsk(); await x.pay(10);
        if (i < 2) go('run', 1e9);
      }
      go('stop', 1e9); await x.reply('小雨', T.out); x.hideAsk(); x.loop(null);
    }

    // 2. Bến Thượng Hải: nghe số rồi bấm bàn phím điện thoại
    async function call() {
      x.preload(['hp']); await x.sight('tan', 'Gọi đặt vé thuyền'); x.play(); x.density(5); x.scene({ pair: 'tan', to: 1.06, dur: 60 }); await x.wait(0.4); let typed = '', size = 4;
      const key = (e) => { if (g.mode !== 'ask' || !x.pad.querySelector('.keys')) return; if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter' && !e.target.closest('button')) press('ok'); else return; e.preventDefault(); }; window.addEventListener('keydown', key); x.clean(() => window.removeEventListener('keydown', key));
      const show = () => { const o = x.pad.querySelector('output'); if (o) { o.innerHTML = typed.replace(new RegExp(`(.{${size}})(?=.)`, 'g'), '$1 ') || '<em>Bấm số bạn nghe được</em>'; x.pad.querySelectorAll('[data-k=del], [data-k=ok]').forEach((b) => { b.disabled = !typed; }); } };
      const press = (k) => { if (k === 'ok') { if (typed) x.pick(typed); return; } if (k === 'del') typed = typed.slice(0, -1); else if (typed.length < 12) typed += k; x.sfx.play('tick'); show(); };
      const dial = async (who, text, right, ok, n) => {
        typed = ''; size = n; x.showAsk(who, text); g.keys = []; g.solution = right;
        x.setPad(`<output aria-live="polite"></output><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" data-k="del" aria-label="Xóa số cuối">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">${ok}</button></div>`, 'solo phone'); show();
        const done = x.answer((v) => v === right, { onWrong: () => { typed = ''; show(); x.say(T.wrong[0]); x.later(2.4, () => { if (g.mode === 'ask') x.hear(); }); } }); x.tap((b) => { if (b.dataset.k && g.mode === 'ask') press(b.dataset.k); }); await done; g.solution = null; x.setPad(''); await x.wait(2); x.hideAsk(); await x.pay(5);
      };
      let no = digits(level === 1 ? 6 : 8), right = no, map = { N: read(no, level === 1 ? 3 : 4) };
      if (level === 3) { const b = String((+no[7] + int(1, 8)) % 10); right = no.slice(0, 7) + b; map = { ...map, A: read(no[7]), B: read(b) }; } if (level === 4) { const a = digits(3); right = no + a; map.A = read(a); }
      if (level === 1) x.note('Trong số điện thoại, 1 đọc là 幺 yāo'); await dial('小雨 đọc số trên bảng quảng cáo', fill(T.call, map), right, 'Gọi', level === 1 ? 3 : 4); x.sfx.play('count');
      await x.compose(T.buy, null, { who: 'Nhân viên bán vé', listen: T.hello }); x.hideAsk(); const who = 'Nhân viên bán vé, qua điện thoại';
      no = digits([4, 5, 6, 6][level - 1]); right = no; map = { N: read(no, level === 1 ? 4 : 3) }; if (level === 4) { let a = digits(2); while (a === no.slice(0, 2)) a = digits(2); right = a + no.slice(2); map.A = read(a); } await dial(who, fill(T.code, map), right, 'Xong', level === 1 ? 4 : 3);
      const seat = level === 1 ? int(2, 9) * 10 + int(1, 9) : pick([int(1, 9) * 100 + int(2, 9), int(1, 9) * 100 + int(2, 9) * 10 + int(1, 9)]); let other = seat; while (other === seat) other = pick([seat + 1, seat - 1, int(1, 9) * 100 + int(21, 99)]); await dial(who, fill(T.seat, { P: whole(seat), Q: whole(other) }), String(seat), 'Xong', 9);
      await x.reply(who, T.bye); x.hideAsk();
    }

    // 3. Đêm Hoàng Phố: chọn màu rồi chạm tòa tháp, thắp đúng như lời 小雨
    async function show() {
      await x.pay(120); x.note('Chờ trời tối, −120 phút'); await x.sight('hp', 'Lên thuyền'); x.play(); x.density(0); const p = x.scene({ pair: 'hp', to: 1 }), price = pick([45, 48, 52, 55, 58, 63, 65]) * 2;
      await x.checkout(price, fill(x.book.shop.bill, { P: money(price) })); await x.pay(10, price); x.hideAsk();
      p.insertAdjacentHTML('beforeend', `${TOWER.map(() => '<i class="glow"></i>').join('')}<canvas class="out"></canvas>`); const glow = p.querySelectorAll('.glow'), cv = p.querySelector('.out'), c = cv.getContext('2d'); let lit = [null, null, null, null, null], color = 'red', sparks = [], next = 0, party = false;
      const paint = () => { const d = p.dataset.r < 1 ? 'd' : 'n'; glow.forEach((q, i) => { const u = `url(${x.art(`hp${i}-${d}`)})`; q.style.webkitMaskImage = u; q.style.maskImage = u; q.style.setProperty('--c', lit[i] ? LIGHT[lit[i]][3] : 'transparent'); q.classList.toggle('on', !!lit[i]); }); };
      x.load(TOWER.map((_, i) => `hp${i}-${p.dataset.r < 1 ? 'd' : 'n'}`)); paint(); const sheet = () => requestAnimationFrame(paint); window.addEventListener('resize', sheet);
      const burst = (dt) => { const W = p.offsetWidth, H = p.offsetHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } c.clearRect(0, 0, W, H); if (!party && !sparks.length) return; next -= dt; if (party && next < 0) { next = 0.45 + Math.random() * 0.4; const X = W * (0.12 + Math.random() * 0.76), Y = H * (p.dataset.r < 1 ? 0.16 + Math.random() * 0.16 : 0.12 + Math.random() * 0.2), col = pick(Object.values(LIGHT))[3], R = Math.min(W, H) * (0.12 + Math.random() * 0.1); x.sfx.play('firework', { vol: 0.35 }); for (let i = 0; i < 54; i++) { const a = Math.random() * 6.28, v = R * (0.55 + Math.random() * 0.6); sparks.push({ x: X, y: Y, a: Math.cos(a) * v * 1.6, b: Math.sin(a) * v * 1.6, t: 0, c: col }); } const cut = pick([0, 1, 2, 3, 4]); lit[cut] = pick(Object.keys(LIGHT)); paint(); }
        c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; sparks = sparks.filter((q) => (q.t += dt) < 1.5); sparks.forEach((q) => { const k = 1 - Math.exp(-q.t * 2.6), at = (z) => [q.x + q.a * z / 1.6, q.y + q.b * z / 1.6 + 26 * q.t * q.t], [X, Y] = at(k), [Z, V] = at(Math.max(0, k - 0.09)); c.globalAlpha = Math.max(0, 1 - q.t / 1.5); c.strokeStyle = q.c; c.lineWidth = 2; c.beginPath(); c.moveTo(Z, V); c.lineTo(X, Y); c.stroke(); }); c.globalAlpha = 1; };
      x.loop(burst); x.spots(p, SPOTS, ['0', '1', '2', '3', '4'], 'tower', (k) => TOWER[k]); x.also(() => { window.removeEventListener('resize', sheet); x.loop(null); });
      for (const [i, kind] of T.shows.entries()) {
        const q = order(kind); lit = lit.map(() => null); paint(); x.showAsk(`Thắp đèn, lần ${i + 1}/3`, q.text); g.keys = []; g.solution = q.want.map((k) => k || '-').join(',');
        x.setPad(`<p class="tipline">${level === 1 ? 'Đếm tòa nhà từ trái sang. ' : ''}Chọn màu rồi chạm vào tòa nhà</p><div class="paint">${Object.entries(LIGHT).map(([k, v]) => `<button type="button" data-c="${k}" style="--c:${v[3]}" aria-label="${v[2]}" aria-pressed="${k === color}"></button>`).join('')}<button type="button" class="gold" data-t="go">Xong</button></div>`, 'tip lights');
        const ok = x.pad.querySelector('[data-t=go]'), sync = () => { ok.disabled = !lit.some(Boolean); }; sync();
        const done = x.answer((v) => v === q.want.map((k) => k || '-').join(','), { onWrong: () => x.say(T.no[0]) }); x.tap((b) => {
          if (g.mode !== 'ask') return; if (b.dataset.c) { color = b.dataset.c; x.pad.querySelectorAll('[data-c]').forEach((o) => o.setAttribute('aria-pressed', o === b)); x.sfx.play('tick'); } else if (b.dataset.t === 'go') x.pick(lit.map((k) => k || '-').join(',')); else if (b.classList.contains('tower')) { const n = +b.dataset.v; lit[n] = lit[n] === color ? null : color; paint(); sync(); x.sfx.play('tick'); }
        }, true); await done; g.solution = null; x.setPad(''); await x.wait(2.2); x.hideAsk(); await x.pay(5);
      }
      p.querySelectorAll('.spot').forEach((b) => b.remove()); lit = shuffled(Object.keys(LIGHT)); paint(); party = true; x.met(); await x.wait(1.6); await x.reply('小雨', T.wow); await x.wait(1.2); x.hideAsk(); party = false; await x.compose(T.end[1], null, { who: '小雨 hỏi', listen: T.end[0] }); x.hideAsk();
    }
    // Một yêu cầu: chữ và màu phải có ở từng tòa; tòa không nhắc tới thì để tối
    function order(kind) {
      const want = [null, null, null, null, null], [C, D] = shuffled(Object.keys(LIGHT)), n = shuffled([0, 1, 2, 3, 4]); let a = n[0], b = n[1];
      if (kind === 'left') { a = int(1, 4); want[a] = C; want[a - 1] = D; } else if (kind === 'beside') { a = int(1, 3); want[a - 1] = want[a + 1] = C; } else if (kind === 'except') want.forEach((_, i) => { if (i !== a) want[i] = C; }); else { want[a] = C; if (kind !== 'one') want[b] = kind === 'both' ? C : D; }
      return { want, text: cap(fill(T[kind], { X: T.tower[a], Y: T.tower[b], C: LIGHT[C], D: LIGHT[D] })) };
    }
    return { metro, call, show };
  },
};
const cap = (t) => [t[0], ...t.slice(1).map((s) => s[0].toUpperCase() + s.slice(1))];
