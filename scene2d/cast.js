/* Nhân vật: ảnh bán thân đã bỏ miệng (assets/toon) và các mốc trên mặt, tính theo điểm ảnh.
   face, eyes: [tâm x, tâm y, nửa rộng, nửa cao] · mouth: [x, y] · mw, mo: nửa rộng và độ mở của miệng
   roll: độ nghiêng của mặt trong ảnh · neck: tâm xoay đầu · hair: biên độ tóc đung đưa · turn: hướng mặt sẵn có (1 = sang phải)
   size: tầm vóc so với người lớn */
const F = { lip: '#eb9a8e', lipH: 9, line: '#4a2320', under: '#dc9a80' }, M = { lip: '', lipH: 0, line: '#33201a', under: '#cf9466' };
export const CAST = {
  王一雪: { src: 'wyx', face: [505, 365, 150, 215], eyes: [[425, 356, 38, 18], [577, 343, 38, 18]], mouth: [507, 494], mw: 56, mo: 48, roll: -0.05, neck: [500, 735], hair: 5, ...F },
  王一飞: { src: 'wyf', face: [545, 400, 155, 220], eyes: [[452, 382, 42, 20], [617, 375, 42, 20]], mouth: [545, 520], mw: 58, mo: 48, roll: -0.03, neck: [540, 740], hair: 4, ...F },
  李文: { src: 'lw', face: [550, 400, 150, 228], eyes: [[470, 370, 42, 18], [622, 367, 42, 18]], mouth: [548, 520], mw: 60, mo: 48, roll: 0, neck: [550, 760], hair: 0, ...M },
  刘明: { src: 'lm', face: [553, 350, 150, 205], eyes: [[478, 326, 38, 16], [620, 309, 38, 16]], mouth: [564, 446], mw: 62, mo: 46, roll: -0.11, neck: [565, 690], hair: 0, ...M },
  杨同乐: { src: 'ytl', face: [555, 370, 150, 230], eyes: [[468, 347, 42, 18], [622, 340, 40, 18]], mouth: [555, 492], mw: 60, mo: 46, roll: -0.04, neck: [555, 725], hair: 0, ...M },
  刘小雪: { src: 'xx', face: [560, 400, 150, 212], eyes: [[500, 382, 38, 24], [645, 382, 32, 24]], mouth: [573, 512], mw: 54, mo: 48, roll: 0, neck: [500, 730], hair: 3, turn: 1, size: 0.93, ...F, lipH: 6 },
  刘小明: { src: 'xm', face: [400, 450, 165, 222], eyes: [[315, 442, 38, 30], [475, 442, 38, 28]], mouth: [398, 566], mw: 58, mo: 52, roll: 0, neck: [410, 780], hair: 0, size: 0.8, ...M, under: '#e0a184' },
  小语: { src: 'xy', face: [490, 410, 158, 218], eyes: [[403, 432, 44, 36], [560, 408, 42, 36]], mouth: [496, 532], mw: 56, mo: 52, roll: -0.09, neck: [500, 745], hair: 4, ...F, lipH: 6 },
};
