/* Cảnh nền cho từng bài hội thoại: "cấp/bài/thứ tự bài khóa".
   bg: tên ảnh trong assets/toon/bg; hai ảnh = gọi điện, chia đôi khung · order: thứ tự đứng từ trái sang (mặc định theo lượt nói) */
import { CAST } from './cast.js';

// Ảnh nền đã có trong assets/toon/bg
const BG = ['living', 'office', 'classroom', 'lane', 'campus'];
const s = (bg, order) => ({ bg: bg.split('|'), order });
export const SCENES = {
  'hsk1/1/0': s('office'), 'hsk1/1/1': s('classroom', ['王一飞', '小语', '白家月', '陈天中', '安妮']), 'hsk1/1/2': s('classroom', ['王一飞', '小语', '白家月', '陈天中', '安妮']),
  'hsk1/2/0': s('classroom'), 'hsk1/2/1': s('lane'), 'hsk1/2/2': s('campus'),
  'hsk1/3/0': s('campus'), 'hsk1/3/1': s('classroom'), 'hsk1/3/2': s('office|bedroom'),
  'hsk1/4/0': s('living'), 'hsk1/4/1': s('pantry'), 'hsk1/4/2': s('campus'),
  'hsk1/5/0': s('living'), 'hsk1/5/1': s('pantry'), 'hsk1/5/2': s('office'),
  'hsk1/6/0': s('campus'), 'hsk1/6/1': s('path'), 'hsk1/6/2': s('living', ['刘小雪', '王一雪', '刘明', '刘小明']),
  'hsk1/7/0': s('bedroom|campus'), 'hsk1/7/1': s('lane'), 'hsk1/7/2': s('office|living'),
  'hsk1/8/0': s('cat'), 'hsk1/8/1': s('classroom|bookshop'), 'hsk1/8/2': s('hospital'),
  'hsk1/9/0': s('path'), 'hsk1/9/1': s('classroom'), 'hsk1/9/2': s('office'),
  'hsk1/10/0': s('goods'), 'hsk1/10/1': s('fruit'), 'hsk1/10/2': s('clothes'),
  'hsk1/11/0': s('street|taxi'), 'hsk1/11/1': s('restaurant'), 'hsk1/11/2': s('living'),
  'hsk1/12/0': s('living|rain'), 'hsk1/12/1': s('elevator'), 'hsk1/12/2': s('hospital'),
  'hsk1/13/0': s('classroom'), 'hsk1/13/1': s('cafe'), 'hsk1/13/2': s('restaurant'),
  'hsk1/14/0': s('classroom'), 'hsk1/14/1': s('classroom'), 'hsk1/14/2': s('night'),
  'hsk1/15/0': s('restaurant'), 'hsk1/15/1': s('lane'), 'hsk1/15/2': s('classroom'),
};
/* Đủ nền và đủ nhân vật thì mới diễn bằng hoạt hình */
export const ready = (id, names) => !!SCENES[id] && SCENES[id].bg.every((b) => BG.includes(b)) && names.every((n) => CAST[n]);
