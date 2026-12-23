/* Phân cảnh cho từng bài hội thoại: "cấp/bài/thứ tự bài khóa".
   r: bối cảnh (rooms.js) · sit: ngồi quanh bàn (true hoặc danh sách tên) · t: món trên bàn
   hold: đồ cầm tay suốt cảnh · give: [đồ, người đưa, người nhận, câu thứ, khi đọc tới chữ]
   sofa: ngồi chung sofa · desk: ngồi bàn học (1 = mỗi người một bàn, 'one' = chung bàn)
   walk: vừa đi vừa nói (true = từ đầu, số = từ câu thứ mấy) · extra: người có mặt nhưng không nói
   far: người ở xa [mẫu, x, z, hướng, động tác] · wear: áo khoác (màu), khăn, ba lô · at/order: chỗ đứng/thứ tự
   enter: người bước vào lúc mở đầu · m: đổi mẫu người · bags: vali [x, z]
   x: hành động thêm [câu, chữ, tên, {tư thế}]. Còn lại do direct.js suy từ lời thoại. */
export const SCRIPTS = {
  /* HSK1 */
  'hsk1/1/0': { r: 'office', sit: ['王一飞'], t: 'laptop' }, 'hsk1/1/1': { r: 'classroom', sit: ['白家月', '安妮', '陈天中'], desk: 1 }, 'hsk1/1/2': { r: 'classroom', sit: ['白家月', '安妮', '陈天中'], desk: 1 },
  'hsk1/2/0': { r: 'classroom', sit: ['陈天中'], desk: 1 }, 'hsk1/2/1': { r: 'walk:lane', enter: '陈天中' }, 'hsk1/2/2': { r: 'yard', enter: '李文' },
  'hsk1/3/0': { r: 'yard', sit: 1, t: 'vase cup cup' }, 'hsk1/3/1': { r: 'classroom', sit: 1, desk: 'one', hold: { 陈天中: 'phone' } }, 'hsk1/3/2': { r: 'phone:office|home', phone: 1 },
  'hsk1/4/0': { r: 'home', sit: 1, sofa: 1, t: 'fruit cup' }, 'hsk1/4/1': { r: 'kitchen:pantry', hold: { 王一雪: 'cup', 杨同乐: 'cup' } }, 'hsk1/4/2': { r: 'yard', order: ['王一雪', '刘小明', '杨同乐'], extra: ['刘小明'] },
  'hsk1/5/0': { r: 'home:cal', sit: 1, sofa: 1, t: 'cup cup' }, 'hsk1/5/1': { r: 'kitchen:cook' }, 'hsk1/5/2': { r: 'office', sit: ['杨同乐'], t: 'laptop', hold: { 王一雪: 'satchel' } },
  'hsk1/6/0': { r: 'yard', sit: 1, t: 'vase', hold: { 李文: 'phone', 白家月: 'phone' } }, 'hsk1/6/1': { r: 'walk:campus', walk: true }, 'hsk1/6/2': { r: 'home', sit: ['王一雪', '刘明'], sofa: 1, t: 'fruit cup cup' },
  'hsk1/7/0': { r: 'phone:home|campus', phone: 1 }, 'hsk1/7/1': { r: 'walk:lane' }, 'hsk1/7/2': { r: 'phone:office|home', phone: 1 },
  'hsk1/8/0': { r: 'out:campus cat', cat: 1 }, 'hsk1/8/1': { r: 'phone:class|campus', phone: 1 }, 'hsk1/8/2': { r: 'hospital', sit: ['胡医生'], t: 'laptop' },
  'hsk1/9/0': { r: 'walk:campus', walk: true }, 'hsk1/9/1': { r: 'classroom', give: ['book', '白家月', '陈天中', 1, '我的书'] }, 'hsk1/9/2': { r: 'office' },
  'hsk1/10/0': { r: 'shop:goods', hold: { 售货员: 'cup' } }, 'hsk1/10/1': { r: 'shop:fruit', m: { 售货员: 'clerk_m' }, hold: { 售货员: 'apple' } }, 'hsk1/10/2': { r: 'shop:clothes', hold: { 王一雪: 'dress' } },
  'hsk1/11/0': { r: 'phone:street|car', phone: 1, sit: ['李文'] }, 'hsk1/11/1': { r: 'restaurant', sit: 1, t: 'pot cup cup dumpling' }, 'hsk1/11/2': { r: 'home' },
  'hsk1/12/0': { r: 'phone:home|home wet', phone: 1 }, 'hsk1/12/1': { wear: { 王一雪: 'cream', 杨同乐: 'navy scarf_grey' }, r: 'elevator' }, 'hsk1/12/2': { r: 'hospital', sit: 1, order: ['杨同乐', '胡医生'], t: 'laptop', x: [[0, '我病了', '杨同乐', { R: 'belly' }]] },
  'hsk1/13/0': { r: 'classroom', hold: { 王一飞: 'book' } }, 'hsk1/13/1': { r: 'cafe', sit: ['王一雪'], t: 'cup', hold: { 服务员: 'paper' } }, 'hsk1/13/2': { r: 'restaurant', sit: ['刘明'], t: 'pot', m: { 服务员: 'clerk_m' }, hold: { 服务员: 'paper' } },
  'hsk1/14/0': { r: 'classroom', sit: 1, desk: 'one' }, 'hsk1/14/1': { r: 'classroom', sit: ['白家月', '陈天中'], desk: 1 }, 'hsk1/14/2': { r: 'home:night', sit: 1, sofa: 1, t: 'cup cup', hold: { 王一雪: 'photo' } },
  'hsk1/15/0': { r: 'restaurant', sit: 1, t: 'fish veg dumpling meat bowl noodle' }, 'hsk1/15/1': { r: 'walk:lane' }, 'hsk1/15/2': { r: 'classroom' },
  /* HSK2 */
  'hsk2/1/0': { r: 'hall:airport', enter: '白家月', bags: [[-1.35, -0.6], [-1.75, -0.45, 0xc8443a]] }, 'hsk2/1/1': { r: 'vehicle:car back', sit: 1, drive: '王一雪', order: ['白家月', '安妮', '王一雪'] }, 'hsk2/1/2': { r: 'phone:campus|car', phone: 1, sit: ['白家月'] },
  'hsk2/2/0': { r: 'lobby', order: ['安妮', '白家月', '服务员'], at: [[-1.05, 0.1, 0.85], [-0.2, 0.3, 0.95], [1.2, -0.6, -0.85]] }, 'hsk2/2/1': { r: 'out:pku' }, 'hsk2/2/2': { r: 'out:pku film' },
  'hsk2/3/0': { r: 'home:door night', enter: '刘明', hold: { 刘明: 'satchel' } }, 'hsk2/3/1': { r: 'home', sit: 1, sofa: 1, t: 'fruit cup cup', hold: { 刘明: 'phone' } }, 'hsk2/3/2': { r: 'home', sit: 1, t: 'fruit cup' },
  'hsk2/4/0': { r: 'out:street mall' }, 'hsk2/4/1': { r: 'shop:clothes', hold: { 刘小雪: 'trousers', 王一雪: 'red_trousers' } }, 'hsk2/4/2': { r: 'shop:bags', x: [[4, '绿色', '刘小雪', { prop: 'schoolbag' }]] },
  'hsk2/5/0': { r: 'phone:street|home', phone: 1 }, 'hsk2/5/1': { r: 'home', enter: '白家月', give: ['gift', '白家月', '刘爷爷', 5, '太客气'] }, 'hsk2/5/2': { r: 'home:dine', sit: 1, order: ['王一雪', '安妮', '刘爷爷', '白家月'], extra: ['安妮', '刘爷爷'], t: 'fish veg dumpling meat bowl noodle', hold: { 白家月: 'milktea' } },
  'hsk2/6/0': { r: 'home:night', sit: 1, sofa: 1, t: 'cup cup' }, 'hsk2/6/1': { r: 'home:bday dine', sit: 1, t: 'cake noodle veg meat fish', give: ['gift', '王一雪', '刘小雪', 4, '画笔'] }, 'hsk2/6/2': { r: 'home:bday dine', sit: 1, t: 'cake noodle fish meat' },
  'hsk2/7/0': { r: 'out:court', enter: '陈天中', hold: { 陈天中: 'ball' } }, 'hsk2/7/1': { r: 'out:court', hold: { 陈天中: 'ball' } }, 'hsk2/7/2': { r: 'out:court' },
  'hsk2/8/0': { r: 'shop:watch', hold: { 王一雪: 'watch' } }, 'hsk2/8/1': { r: 'cinema', hold: { 刘明: 'phone' } }, 'hsk2/8/2': { r: 'restaurant', sit: 1, t: 'fish veg dumpling meat', x: [[4, '看看这是', '刘明', { prop: 'watch', R: 'give' }]] },
  'hsk2/9/0': { r: 'shop:clothes', hold: { 王一雪: 'black_trousers' } }, 'hsk2/9/1': { r: 'out:street tea' }, 'hsk2/9/2': { r: 'walk:street', walk: 3, hold: { 王一雪: 'bag' } },
  'hsk2/10/0': { r: 'bedroom:kid bag' }, 'hsk2/10/1': { r: 'bedroom:kid night', sit: ['刘小雪'], t: 'book lamp', hold: { 刘小雪: 'book' } }, 'hsk2/10/2': { r: 'home:dine door', enter: '刘小雪', x: [[2, '谢谢', '刘小雪', { prop: 'milktea', R: 'hold' }]] },
  'hsk2/11/0': { r: 'classroom', sit: ['白家月'], desk: 1, x: [[1, '头疼', '白家月', { R: 'head', keep: 1 }], [5, '谢谢', '白家月', { R: 'self' }]] }, 'hsk2/11/1': { wear: { 李文: 'blue' }, r: 'phone:car snow|snow', phone: ['李文', '白家月'], order: ['王一飞', '白家月', '李文'], px: [-1.5, -0.62, 1.05], sit: ['王一飞', '白家月'] }, 'hsk2/11/2': { r: 'home:snow', sit: ['李文', '白家月'], sofa: 1, t: 'fruit cup' },
  'hsk2/12/0': { wear: { 白家月: 'rose' }, r: 'phone:couch|snow', phone: 1, sit: ['王一雪'] }, 'hsk2/12/1': { r: 'phone:couch|home white', phone: 1, sit: ['王一雪'] }, 'hsk2/12/2': { r: 'phone:campus|home', phone: 1 },
  'hsk2/13/0': { wear: { 白家月: 'rose scarf_grey', 陈天中: 'navy' }, r: 'out:campus snow' }, 'hsk2/13/1': { r: 'classroom', sit: ['白家月', '安妮'], desk: 1, hold: { 王一飞: 'book' } }, 'hsk2/13/2': { r: 'cafe', sit: 1, t: 'cup cup', give: ['book', '安妮', '白家月', 5, '谢谢'] },
  'hsk2/14/0': { wear: { 李文: 'blue', 王一飞: 'cream scarf', 杨同乐: 'black' }, r: 'yard:snow home', hold: { 李文: 'umbrella' }, order: ['李文', '王一飞', '杨同乐'], extra: ['杨同乐'], at: [[-0.75, 0.35, 0.6], [0.35, 0.35, -0.6], [0.95, -1.05, 0.1]] }, 'hsk2/14/1': { wear: { 李文: 'blue', 王一飞: 'cream scarf', 杨同乐: 'black' }, r: 'yard:snow home', enter: '王一飞', hold: { 杨同乐: 'satchel' } }, 'hsk2/14/2': { r: 'kitchen:living snow' },
  'hsk2/15/0': { r: 'classroom', sit: ['白家月', '陈天中'], desk: 1, t: 'paper', hold: { 王一飞: 'paper' } }, 'hsk2/15/1': { r: 'walk:campus', walk: true }, 'hsk2/15/2': { r: 'yard', sit: 1, t: 'vase cup cup' },
  /* HSK3 */
  'hsk3/1/0': { r: 'home', sit: 1, sofa: 1, t: 'cup cup', hold: { 刘明: 'phone' } }, 'hsk3/1/1': { r: 'hall:airport belt' }, 'hsk3/1/2': { r: 'hall:airport', far: [['liwen', -0.32, -1.75, 0.1, 'wave'], ['baijiayue', 0.22, -1.75, 0, 'wave']] },
  'hsk3/2/0': { r: 'restaurant', sit: 1, t: 'pot cup cup', hold: { 王一雪: 'menu' } }, 'hsk3/2/1': { r: 'restaurant', sit: ['王一雪', '李文', '白家月'], order: ['王一雪', '李文', '白家月', '服务员'], extra: ['李文'], at: [[-0.96, 0.3, 1], [-0.1, -0.34, 0], [0.96, 0.3, -1], [0.72, -1.05, -0.25]], t: 'fish veg dumpling meat cup cup' }, 'hsk3/2/2': { r: 'restaurant', sit: 1, t: 'meat bowl veg cup', hold: { 李文: 'menu' } },
  'hsk3/3/0': { r: 'home', sit: 1, sofa: 1, t: 'cup cup', hold: { 刘明: 'phone' } }, 'hsk3/3/1': { r: 'kitchen' }, 'hsk3/3/2': { r: 'home:dine', sit: 1, t: 'cup cup', hold: { 王一雪: 'card' } }, 'hsk3/3/3': { r: 'home:boxes' },
  'hsk3/4/0': { r: 'cafe', sit: 1, t: 'cup cup' }, 'hsk3/4/1': { r: 'bedroom:pack', hold: { 王一飞: 'phone' } }, 'hsk3/4/2': { r: 'hall:airport', hold: { 杨同乐: 'satchel' }, bags: [[1.25, -0.3]] },
  'hsk3/5/0': { r: 'walk:campus', walk: true }, 'hsk3/5/1': { r: 'cafe', sit: 1, t: 'cup cup', hold: { 白家月: 'photo' } }, 'hsk3/5/2': { wear: { 王一雪: 'cream', 白家月: 'rose scarf_grey' }, r: 'walk:autumn', hold: { 白家月: 'phone' } },
  'hsk3/6/0': { r: 'cafe', hold: { 李文: 'phone' } }, 'hsk3/6/1': { r: 'vehicle:car', sit: 1, drive: '刘明' }, 'hsk3/6/2': { r: 'hall:station', hold: { 李文: 'satchel' }, bags: [[-1.35, -0.4, 0xc8443a]] },
  'hsk3/7/0': { r: 'out:street home bike' }, 'hsk3/7/1': { r: 'shop:clothes', hold: { 王一雪: 'dress' } }, 'hsk3/7/2': { r: 'shop:fruit', hold: { 店员: 'plate' } },
  'hsk3/8/0': { r: 'gym' }, 'hsk3/8/1': { r: 'classroom', sit: 1, desk: 'one', x: [[1, '耳朵', '陈天中', { R: 'ear' }]] }, 'hsk3/8/2': { r: 'hospital:ward', sit: ['陈天中'], hold: { 安妮: 'flowers' } },
  'hsk3/9/0': { r: 'walk:lane', enter: '李文', give: ['card', '李文', '白家月', 1, '没关系'] }, 'hsk3/9/1': { r: 'gym:net', hold: { 李文: 'racket' } }, 'hsk3/9/2': { r: 'home:night', sit: 1, sofa: 1, t: 'fruit cup cup dumpling' },
  'hsk3/10/0': { r: 'classroom:kids', sit: 1, desk: 'one', hold: { 刘小雪: 'book' } }, 'hsk3/10/1': { r: 'classroom:kids', sit: 1, desk: 'one' }, 'hsk3/10/2': { r: 'office:teacher', sit: ['李老师'], t: 'book', hold: { 同学: 'book' } },
  'hsk3/11/0': { r: 'office', sit: ['杨同乐'], t: 'laptop', hold: { 王一雪: 'book' } }, 'hsk3/11/1': { r: 'meeting' }, 'hsk3/11/2': { r: 'office', sit: ['王一雪'], t: 'laptop' },
  'hsk3/12/0': { r: 'walk:bloom', walk: true }, 'hsk3/12/1': { r: 'walk:lane rain', walk: 6, hold: { 王一飞: 'umbrella' } }, 'hsk3/12/2': { r: 'corridor' },
  'hsk3/13/0': { r: 'restaurant', sit: 1, t: 'pot fish cup cup', hold: { 杨同乐: 'menu' } }, 'hsk3/13/1': { r: 'kitchen' }, 'hsk3/13/2': { r: 'home:bday dine night', give: ['pens', '杨同乐', '刘小明', 4, '啊'] },
  'hsk3/14/0': { r: 'cafe', sit: 1, t: 'cup cup', give: ['book', '李文', '白家月', 1, '下午'] }, 'hsk3/14/1': { r: 'out:campus lib' }, 'hsk3/14/2': { r: 'out:campus guitar' },
  'hsk3/15/0': { r: 'kitchen:pantry', hold: { 王一雪: 'cup', 杨同乐: 'cup' } }, 'hsk3/15/1': { r: 'office' }, 'hsk3/15/2': { r: 'home', sit: 1, sofa: 1, t: 'fruit', hold: { 王一雪: 'book' } },
  'hsk3/16/0': { r: 'cafe:cat', cat: 1 }, 'hsk3/16/1': { r: 'out:zoo' }, 'hsk3/16/2': { r: 'out:zoo' },
  'hsk3/17/0': { r: 'corridor:office' }, 'hsk3/17/1': { r: 'library', sit: ['陈天中'], t: 'book', hold: { 陈天中: 'book' } }, 'hsk3/17/2': { r: 'walk:lane' },
  'hsk3/18/0': { r: 'home:fest', sit: 1, t: 'dumpling fruit cup cup' }, 'hsk3/18/1': { r: 'home:fest', enter: '白家月', give: ['gift', '白家月', '李叔叔', 1, '谢谢'] }, 'hsk3/18/2': { r: 'home:fest', sit: 1, sofa: 1, t: 'fruit cup cup', hold: { 张阿姨: 'photo' } },
  /* HSK4 上 */
  'hsk4/1/0': { r: 'office:teacher', sit: ['老师'], t: 'laptop', give: ['paper', '白家月', '老师', 3, '办好'] }, 'hsk4/1/1': { r: 'walk:campus', walk: true },
  'hsk4/2/0': {
    r: 'apartment', enter: '白家月', order: ['房东', '白家月'], at: [[0.52, 0, -0.5], [-0.5, 0.04, 0.5]],
    lines: [
      [
        { on: '请进', who: 0, R: 'invite', L: 'rest', eye: 1, nod: 1, shot: 'wide' },
        { on: '介绍', who: 0, R: 'open', L: 'open', eye: 1 },
        { on: '这个房子', who: 0, R: 'show', L: 'show', eye: 'room' }, { on: '这个房子', who: 1, eye: 'room' },
        { on: '两个', who: 0, R: 'two', L: 'rest', eye: 1, shot: 'a' }, { on: '两个', who: 1, eye: 0 },
        { on: '那个大房间', who: 0, L: '@bedroom', R: 'rest', eye: 'bedroom', yaw: 0.55, shot: 'wide' }, { on: '大房间', who: 1, eye: 'bedroom' },
        { on: '房租', who: 0, L: 'rest', R: 'beat', eye: 1, yaw: -0.5, shot: 'a' }, { on: '每月', who: 1, eye: 0 },
        { on: '现在', who: 0, L: 'open', R: 'open', eye: 1 }, { on: '收拾好', who: 1, nod: 1 },
        { on: '想租', who: 0, R: 'beat', L: 'rest', shot: 'mid' }, { on: '今天', who: 0, R: 'invite', nod: 1 },
      ],
      [
        { on: '嗯', who: 1, nod: 1, eye: 0, shot: 'b' }, { on: '嗯', who: 0, L: 'rest', R: 'relaxed', eye: 1 },
        { on: '这个房间', who: 1, L: 'open', eye: 'bedroom' }, { on: '真不小', who: 1, L: 'show', R: 'show', eye: 'room' },
        { on: '还挺亮', who: 1, R: '@window', L: 'rest', eye: 'window', yaw: -0.5, shot: 'wide' }, { on: '挺亮', who: 0, eye: 'window' },
        { on: '小区', who: 1, R: 'beat', eye: 0, yaw: 0.5, shot: 'b' }, { on: '小区', who: 0, eye: 1, nod: 1 }, { on: '也不远', who: 1, R: 'open', L: 'open' },
      ],
      [
        { on: '是的', who: 0, nod: 1, R: 'rest', eye: 1, shot: 'a' }, { on: '是的', who: 1, L: 'rest', R: 'relaxed', eye: 0 },
        { on: '地铁站', who: 0, R: '@window', eye: 'window', shot: 'wide' }, { on: '地铁站', who: 1, eye: 'window' },
        { on: '生活', who: 0, R: 'open', L: 'open', eye: 1, shot: 'a' }, { on: '生活', who: 1, eye: 0, nod: 1 },
        { on: '如果', who: 0, L: 'rest', R: 'beat' }, { on: '告诉我', who: 0, R: 'self', nod: 1, shot: 'mid' },
      ],
      [
        { on: '好的', who: 1, nod: 1, eye: 0, shot: 'b' }, { on: '好的', who: 0, R: 'rest', L: 'rest', eye: 1 },
        { on: '外边', who: 1, R: '@window', L: 'rest', eye: 'window', yaw: -0.35, shot: 'wide' }, { on: '外边', who: 0, eye: 'window', nod: 1 },
        { on: '环境', who: 1, eye: 0, yaw: 0.5 }, { on: '境', who: 0, eye: 1 },
      ],
    ],
  },
  'hsk4/2/1': { r: 'walk:garden', walk: true },
  'hsk4/3/0': { r: 'walk:street', walk: 2, m: { 同学: 'colleague' } }, 'hsk4/3/1': { r: 'restaurant', sit: 1, t: 'noodle noodle veg cup', hold: { 陈天中: 'phone' } },
  'hsk4/4/0': { r: 'hall:metro', hold: { 陈天中: 'phone' } }, 'hsk4/4/1': { r: 'yard:home shopping', hold: { 邻居: 'groceries' }, give: ['groceries', '邻居', '白家月', 5, '辛苦'] },
  'hsk4/5/0': { r: 'home:dine', sit: 1, order: ['王一雪', '刘明', '白家月', '李文'], extra: ['李文'], t: 'fish veg bowl meat cup' }, 'hsk4/5/1': { r: 'home:dine', sit: 1, t: 'fish veg bowl meat cup dumpling' },
  'hsk4/6/0': { r: 'phone:home bed|home', phone: 1, sit: ['白家月'], x: [[2, '咳嗽', '白家月', { L: 'sip' }]] }, 'hsk4/6/1': { r: 'hospital:hall', give: ['paper', '护士', '李文', 2, '我写好'] },
  'hsk4/7/0': { r: 'office', sit: ['王一雪'], t: 'laptop', hold: { 同事: 'paper' } }, 'hsk4/7/1': { r: 'office', sit: ['杨同乐'], t: 'laptop' },
  'hsk4/8/0': { r: 'walk:campus', walk: true }, 'hsk4/8/1': { r: 'walk:forest', walk: true, wear: { 李文: 'pack', 杨同乐: 'pack' } }, 'hsk4/9/0': { r: 'cafe', give: ['flowers', '李文', '白家月', 1, '好漂亮'] }, 'hsk4/9/1': { r: 'home', sit: 1, sofa: 1, t: 'cup fruit cup', hold: { 王一雪: 'photo' } },
  'hsk4/10/0': { r: 'home:snow', sit: 1, sofa: 1, t: 'cup cup', hold: { 刘明: 'phone' } }, 'hsk4/10/1': { r: 'walk:autumn', walk: true, order: ['白家月', '王一飞', '陈天中'], wear: { 王一飞: 'cream scarf', 白家月: 'grey', 陈天中: 'orange' } },
  /* HSK4 下 */
  'hsk4-2/11/0': { r: 'out:park', far: [['grandpa', -0.55, -3.1, 0.2, 'taichi'], ['aunt', 0.45, -3.3, 0, 'taichi'], ['uncle', -1.5, -3.5, 0.3, 'taichi']] }, 'hsk4-2/11/1': { r: 'walk:campus', walk: true, hold: { 安妮: 'book' } },
  'hsk4-2/12/0': { r: 'shop:clothes', hold: { 王一飞: 'sweater' } }, 'hsk4-2/12/1': { r: 'home:door', enter: '刘明', hold: { 刘明: 'satchel' } },
  'hsk4-2/13/0': { r: 'out:zoo tiger' }, 'hsk4-2/13/1': { r: 'home:dine night', sit: 1, t: 'mooncake fruit cup mooncake pot cup' },
  'hsk4-2/14/0': { r: 'shop:tea', m: { 售货员: 'clerk_m' } }, 'hsk4-2/14/1': { r: 'shop:shoes', hold: { 售货员: 'shoe' } },
  'hsk4-2/15/0': { r: 'walk:lane', walk: true }, 'hsk4-2/15/1': { r: 'cafe', sit: 1, t: 'cup cup' },
  'hsk4-2/16/0': { r: 'cafe', sit: 1, t: 'cup cup' }, 'hsk4-2/16/1': { r: 'office', sit: ['王一雪'], t: 'laptop', hold: { 杨同乐: 'paper' } },
  'hsk4-2/17/0': { r: 'elevator', hold: { 王一雪: 'satchel' } }, 'hsk4-2/17/1': { r: 'kitchen:pantry', hold: { 杨同乐: 'cup' } },
  'hsk4-2/18/0': { r: 'cafe', order: ['白家月', '安妮', '陈天中'], enter: '安妮' }, 'hsk4-2/18/1': { r: 'cafe', order: ['白家月', '安妮', '陈天中'], sit: 1, t: 'cup cup cup', hold: { 安妮: 'phone' } },
  'hsk4-2/19/0': { r: 'home', sit: 1, sofa: 1, t: 'fruit cup cup' }, 'hsk4-2/19/1': { r: 'out:campus' },
  'hsk4-2/20/0': { r: 'vehicle:train', sit: ['安妮', '白家月'] }, 'hsk4-2/20/1': { r: 'hall:airport', hold: { 白家月: 'book', 陈天中: 'book', 安妮: 'book' }, bags: [[1.8, -0.6]] },
};

/* Người nói → mẫu 3D trong assets/people. Mỗi nhân vật dùng chung cho mọi cấp độ. */
export const MODEL = {
  小语: 'xiaoyu', 王一飞: 'wangyifei', 白家月: 'baijiayue', 安妮: 'annie', 陈天中: 'chentianzhong', 李文: 'liwen', 王一雪: 'wangyixue', 刘明: 'liuming', 刘小雪: 'liuxiaoxue', 刘小明: 'liuxiaoming', 杨同乐: 'yangtongle',
  房东: 'landlord', 李叔叔: 'uncle', 刘爷爷: 'grandpa', 张阿姨: 'aunt', 邻居: 'neighbor', 李老师: 'teacher', 老师: 'teacher', 胡医生: 'doctor', 护士: 'nurse', 值机员: 'agent', 同事: 'colleague', 路人: 'colleague', 同学: 'classmate',
  售货员: 'clerk_f', 服务员: 'clerk_f', 店员: 'clerk_m', 小李: 'clerk_m',
};
/* Mẫu trẻ em cao khoảng 1,4 m; 刘小明 5 tuổi nên thu nhỏ. 李文 cao hơn 杨同乐 theo HSK3 bài 1. */
export const SCALE = { liuxiaoming: 0.8, liuxiaoxue: 1.02, yangtongle: 0.965, liwen: 1.0, wangyixue: 0.99 };
