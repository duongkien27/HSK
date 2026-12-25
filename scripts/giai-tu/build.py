"""Tạo từ chu.txt: assets/giai-tu/data.json, ba phông chữ rút gọn, tranh/ (hình tự vẽ, xem ghep.py) và le/ (chữ lệ thư).
Chạy: python build.py <CWJiaGu.otf> <全字庫說文解字.ttf> <MoeLI.ttf> <ma-shan-zheng-chinese-simplified.woff2>   (cần fonttools, brotli, svgelements, numpy)
Phông gốc: npm @banagiouhc/cw-universal (giáp cốt văn), npm @fontpkg/ebas (tiểu triện). Giấy phép: assets/giai-tu/NGUON.txt"""
import glob, hashlib, json, os, re, sys, unicodedata
from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(ROOT, "assets", "giai-tu")
sys.path.insert(0, HERE)
import ghep
oracle, seal, li, kai = sys.argv[1:5]
cm = [set(TTFont(f).getBestCmap()) for f in (oracle, seal)]

words = {}
for lv, d in [("HSK 1", "hsk1"), ("HSK 2", "hsk2"), ("HSK 3", "hsk3"), ("HSK 4 上", "hsk4"), ("HSK 4 下", "hsk4-2")]:
    for f in sorted(glob.glob(f"{ROOT}/{d}/data/lessons/*.json"), key=lambda p: int(re.findall(r"\d+", os.path.basename(p))[0])):
        lesson = int(re.findall(r"\d+", os.path.basename(f))[0])
        for v in json.load(open(f, encoding="utf-8"))["vocab"]:
            if "riêng" in v.get("pos", "") or not re.fullmatch(r"[\u4e00-\u9fff]+", v["hanzi"]): continue
            for c in set(v["hanzi"]): words.setdefault(c, {}).setdefault(v["hanzi"], [v["hanzi"], v["pinyin"], v["vn"], lv, d, lesson])

LI = TTFont(li); li_map = LI.getBestCmap(); kai_map = TTFont(kai).getBestCmap()
def glyph(c): # nguyên nét chữ lệ của phông gốc
    gs = LI.getGlyphSet(); g = gs[li_map[ord(c)]]; p = SVGPathPen(gs); g.draw(p); b = BoundsPen(gs); g.draw(b)
    x0, y0, x1, y1 = b.bounds; m = max(x1 - x0, y1 - y0)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{(x0 + x1 - m) / 2:g} {-(y0 + y1 + m) / 2:g} {m:g} {m:g}" width="100" height="100"><path transform="scale(1 -1)" d="{p.getCommands()}"/></svg>'
def put(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True); open(path, "w", encoding="utf-8").write(text)
    return hashlib.md5(text.encode()).hexdigest()[:6] # mã theo nội dung để đổi tranh là tải lại

groups, o_chars, s_chars, k_chars = [], set(), set("解字"), set() # 解字: bìa sách ở trang chọn cấp
for line in open(os.path.join(HERE, "chu.txt"), encoding="utf-8").read().splitlines()[1:]:
    if line.startswith("# "): groups.append({"name": line[2:], "items": []}); continue
    if not line: continue
    c, trad, py, hv, vn, kind, hook, text = line.split("|")
    o = next((x for x in (c, trad) if x and ord(x) in cm[0]), ""); s = next((x for x in (trad, c) if x and ord(x) in cm[1]), "")
    if o: o_chars.add(o)
    if s: s_chars.add(s)
    pic = put(f"{OUT}/tranh/{ord(c):x}.svg", ghep.svg(c)) if c in ghep.T else 0
    lc = next((x for x in (trad, c) if x and ord(x) in li_map), ""); le = put(f"{OUT}/le/{ord(c):x}.svg", glyph(lc)) if lc else 0
    if ord(c) in kai_map: k_chars.add(c)
    ws = sorted(words.get(c, {}).values(), key=lambda w: (len(w[0]) == 1, w[0].index(c)))[:4] # sort ổn định: giữ thứ tự cấp độ
    groups[-1]["items"].append({"c": c, "t": trad, "py": py, "hv": hv, "vn": vn, "kind": kind, "hook": hook, "text": text, "o": o, "s": s, "pic": pic, "le": le, "k": ord(c) in kai_map, "w": ws})

json.dump(groups, open(f"{OUT}/data.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
for src, chars, name in ((oracle, o_chars, "giap-cot"), (seal, s_chars, "tieu-trien"), (kai, k_chars, "khai-thu")):
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = []; opt.name_IDs = ["*"]
    f = subset.load_font(src, opt); sub = subset.Subsetter(opt); sub.populate(text="".join(chars)); sub.subset(f)
    if name == "tieu-trien": # phông triện có vài chữ lệch hẳn khỏi ô: dời ngang vào giữa
        for g in f.getGlyphOrder():
            gl = f["glyf"][g]
            if gl.numberOfContours <= 0: continue
            w = f["hmtx"][g][0]; dx = round(w / 2 - (gl.xMin + gl.xMax) / 2)
            gl.coordinates.translate((dx, 0)); gl.recalcBounds(f["glyf"]); f["hmtx"][g] = (w, gl.xMin)
    subset.save_font(f, f"{OUT}/{name}.woff2", opt)
    # Trình duyệt giữ phông cũ tới một giờ: gắn mã theo nội dung vào style.css để đổi phông là tải lại ngay.
    v = hashlib.md5(open(f"{OUT}/{name}.woff2", "rb").read()).hexdigest()[:8]; p = f"{ROOT}/style.css"; css = open(p, encoding="utf-8").read()
    css, n = re.subn(rf'(giai-tu/{name}\.woff2)(\?v=\w+)?"', rf'\1?v={v}"', css); assert n == 1
    open(p, "w", encoding="utf-8").write(css)
print(sum(len(g["items"]) for g in groups), "chữ; thiếu giáp cốt:", [i["c"] for g in groups for i in g["items"] if not i["o"]], "thiếu tranh:", [i["c"] for g in groups for i in g["items"] if not i["pic"]], "thiếu lệ:", [i["c"] for g in groups for i in g["items"] if not i["le"]], "thiếu khải:", [i["c"] for g in groups for i in g["items"] if not i["k"]], "thiếu triện:", [i["c"] for g in groups for i in g["items"] if not i["s"]])
