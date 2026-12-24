/* Ngoại hình từng nhân vật chibi.
   hair: k kiểu, b mái, s mái lệch bên nào, c màu · t: kiểu áo, c: màu áo, in: áo trong/tạp dề, sl: dài tay áo (0–1)
   p: màu quần, pl: dài quần (0–1), skirt: [màu, dài] · shoe · h: tỉ lệ chiều cao */
const BLACK = 0x2b2226, BROWN = 0x5b3626, JEAN = 0x4a6d94;
const FAIR = 0xffc6a0, WARM = 0xfcbc8e, TAN = 0xeba878;
export const LOOKS = {
  xiaoyu: { girl: 1, skin: 0xf8b584, hair: { k: 'long', b: 'part', c: 0x33211f, len: 0.4, wave: 0.024, w: 0.07 }, eye2: '#c27a45', t: 'hsk', c: 0xfaf6ee, p: 0x4b5f86, pl: 0.4, shoe: 0xe8663c },
  wangyifei: { girl: 1, skin: FAIR, hair: { k: 'long', b: 'soft', c: BLACK, len: 0.4 }, t: 'tee', c: 0xfdfbf6, sl: 0.36, p: JEAN, shoe: 0xf0f0ee },
  baijiayue: { girl: 1, skin: FAIR, hair: { k: 'long', b: 'full', c: 0xe9bd62, len: 0.25, wave: 0.02, flick: 0.05 }, eye: '#2f6a8f', eye2: '#7cc3dc', brow: '#a87a35', t: 'sweater', c: 0x36343c, rim: 0x36343c, p: 0x6f93b8, shoe: 0xf3ece0 },
  annie: { girl: 1, skin: FAIR, hair: { k: 'long', b: 'middle', c: 0x8a4a2a, len: 0.38, wave: 0.018 }, eye: '#4f6a3a', eye2: '#a9bd6a', brow: '#6b3a22', t: 'knit', c: 0xc9bfae, skirt: [0x4a3b44, 0.2], p: 0x4a3b44, pl: 0.1, shoe: 0x6b3f2c },
  chentianzhong: { skin: WARM, hair: { k: 'mullet', b: 'middle', c: BLACK }, t: 'sweater', c: 0x2f3038, p: 0x8b98a6, shoe: 0xf1f1ef },
  liwen: { skin: WARM, hair: { k: 'short', b: 'part', s: -1, c: 0x3e2823 }, t: 'zip', c: 0x9cc7e6, rim: 0x6da3cc, p: 0x3a4150, shoe: 0xffffff },
  wangyixue: { girl: 1, skin: FAIR, hair: { k: 'long', b: 'part', s: -1, c: 0x2d2023, len: 0.32, wave: 0.02, flick: 0.05 }, t: 'suit', c: 0xf0b9a8, in: 0xfffaf4, p: 0x52607a, shoe: 0xb9554a },
  liuming: { skin: TAN, hair: { k: 'short', b: 'back', c: BLACK }, t: 'suit', c: 0x3c4a66, in: 0xffffff, tie: 0xb8443a, p: 0x333f58, shoe: 0x4a3028 },
  liuxiaoxue: { girl: 1, skin: FAIR, hair: { k: 'pony', b: 'full', c: BLACK, tie: 0xe8566a }, t: 'cardigan', c: 0x8a77c4, in: 0xffffff, p: 0x6f8fb8, shoe: 0xf2a0b4, h: 0.88 },
  liuxiaoming: { skin: WARM, hair: { k: 'buzz', c: BLACK }, t: 'stripe', c: 0xfdfaf2, in: 0xe8703c, sl: 0.4, p: 0x4a7a9c, pl: 0.45, shoe: 0x3f8a5c, h: 0.78 },
  yangtongle: { skin: WARM, hair: { k: 'short', b: 'swept', c: BLACK }, t: 'shirt', c: 0xfcfcfa, p: 0x4b5262, shoe: 0x5a3a2a },
  landlord: { skin: TAN, old: 1, hair: { k: 'short', b: 'back', c: 0x5a5552 }, brow: '#4d4644', t: 'cardigan', c: 0x6f7f4e, in: 0xf4ead4, p: 0x6b5a48, shoe: 0x5a3a2a },
  uncle: { skin: TAN, glasses: 0x3a2f2c, hair: { k: 'short', b: 'crop', c: 0x35292a }, t: 'polo', c: 0xb06a3c, in: 0xf6ead8, sl: 0.42, p: 0x4d5566, shoe: 0x5a3a2a },
  grandpa: { skin: WARM, old: 1, hair: { k: 'bald', c: 0xf1eee9 }, beard: 0xf1eee9, brow: '#cfc8bf', t: 'tang', c: 0x9c3230, p: 0x3d3a40, shoe: 0x2f2a2c, h: 0.97 },
  aunt: { girl: 1, skin: WARM, hair: { k: 'perm', c: 0x4a2c26 }, t: 'floral', c: 0x9a5a9c, p: 0x4a4458, shoe: 0x7a3f4c },
  neighbor: { girl: 1, skin: WARM, hair: { k: 'bob', b: 'part', c: 0x4b2d24 }, t: 'cardigan', c: 0xf0b445, in: 0xffffff, p: JEAN, shoe: 0xffffff },
  teacher: { girl: 1, skin: FAIR, glasses: 0x7a3f32, hair: { k: 'bun', b: 'part', c: 0x33242a }, t: 'shirt', c: 0x7cc0b4, skirt: [0x3d4c66, 0.23], p: 0x3d4c66, pl: 0.1, shoe: 0x3a3340 },
  doctor: { skin: WARM, glasses: 0x4a5560, hair: { k: 'short', b: 'part', c: BLACK }, t: 'lab', c: 0xfbfcfc, in: 0xa8cfe6, tie: 0x3f6d9c, p: 0x55606e, shoe: 0x3a3340 },
  nurse: { girl: 1, skin: FAIR, capN: 1, hair: { k: 'bun', b: 'soft', low: 1, c: 0x4a2f2a }, t: 'nurse', c: 0xf7b9c4, sl: 0.42, p: 0xffffff, shoe: 0xffffff },
  agent: { girl: 1, skin: FAIR, hair: { k: 'bun', b: 'part', low: 1, c: BLACK }, t: 'suit', c: 0x2f4d86, in: 0xffffff, neckerchief: 0xe0533c, skirt: [0x2f4d86, 0.19], p: 0x2f4d86, pl: 0.1, shoe: 0x26283a },
  colleague: { girl: 1, skin: WARM, hair: { k: 'bob', b: 'full', c: 0x6b3f2a }, t: 'shirt', c: 0xf6e3b4, p: 0x7a5a48, shoe: 0x5a3a2a },
  clerk_f: { girl: 1, skin: FAIR, hair: { k: 'pony', b: 'soft', c: 0x3a2624, tie: 0xf0a732 }, t: 'apron', c: 0xfffaf0, in: 0xd8503e, p: 0x4b5262, shoe: 0xffffff },
  clerk_m: { skin: WARM, hair: { k: 'short', b: 'crop', c: BROWN }, t: 'apron', c: 0xfffaf0, in: 0x3f8a68, p: 0x4b5262, shoe: 0xffffff },
  classmate: { girl: 1, skin: WARM, hair: { k: 'twin', b: 'full', c: 0x6b4028 }, t: 'stripe', c: 0xf59a4a, in: 0xffe9cf, p: JEAN, shoe: 0xffffff, h: 0.9 },
};
const COAT = { navy: 0x3b4d74, grey: 0x6f7885, cream: 0xf3e6cc, orange: 0xe07a3a, green: 0x5f8468, rose: 0xdb7f88, blue: 0x5f9ccb, black: 0x3a3b44 }, SCARF = { scarf: 0xc8935a, scarf_grey: 0x8b97a6, scarf_red: 0xcc4a36 };
/* wear: chuỗi trong kịch bản, vd. 'cream scarf' hay 'pack' */
export function lookOf(model, wear = '') {
  const k = { sl: 1, pl: 1, h: 1, ...(LOOKS[model] || LOOKS.colleague) };
  wear.split(' ').forEach((w) => { if (COAT[w]) Object.assign(k, { t: 'puffer', c: COAT[w], rim: COAT[w], sl: 1, coat: 1 }); if (SCARF[w]) k.scarf = SCARF[w]; if (w === 'pack') k.pack = 1; });
  return k;
}
