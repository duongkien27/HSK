"""Cắt một tờ 12 tranh (4 cột, 3 hàng) thành assets/giai-tu/tranh/<mã chữ>.webp.
Chạy: python cat-tranh.py <ảnh> <x> <y> <rộng> <cao> <12 chữ theo thứ tự>   (cần Pillow, numpy, opencv)
Mỗi tranh lấy trọn các nét thuộc ô của nó kể cả khi lấn sang ô bên, rồi đặt giữa khung vuông 400px."""
import os, sys
import cv2, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "giai-tu", "tranh")
x, y, w, h = map(int, sys.argv[2:6]); chars = sys.argv[6]; assert len(chars) == 12
a = np.asarray(Image.open(sys.argv[1]).convert("RGB").crop((x, y, x + w, y + h))).astype(np.int16)
bg = np.median(np.concatenate([a[8:30].reshape(-1, 3), a[-30:-8].reshape(-1, 3)]), axis=0)
ink = (np.abs(a - bg).max(axis=2) > 26).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.dilate(ink, np.ones((9, 9), np.uint8)))
cell = {}
for i in range(1, n):
    if st[i, 4] < 250: continue
    cell.setdefault(min(3, int(cen[i][0] * 4 / w)) + 4 * min(2, int(cen[i][1] * 3 / h)), []).append(i)
for k, c in enumerate(chars):
    m = np.isin(lab, cell[k]); ys, xs = np.where(m & (ink > 0)); t, b, l, r = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    p = np.where(m[..., None], a, bg)[t:b, l:r].astype(np.float32)
    p = np.clip(p * (np.array([255, 255, 255]) / bg), 0, 255).astype(np.uint8) # nền kem thành trắng để trang phủ màu nền của nó
    s = 372 / max(p.shape[:2]); im = Image.fromarray(p).resize((max(1, round((r - l) * s)), max(1, round((b - t) * s))), Image.LANCZOS)
    o = Image.new("RGB", (400, 400), "white"); o.paste(im, ((400 - im.width) // 2, (400 - im.height) // 2)); o.save(f"{OUT}/{ord(c):x}.webp", quality=82, method=6)
    print(c, r - l, b - t)
