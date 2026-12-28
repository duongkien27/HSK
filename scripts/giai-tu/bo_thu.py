"""Tạo assets/bo-thu/ (data.json, tranh/, ba phông rút gọn) cho trang 214 bộ thủ từ bo-thu.txt, bo_thu_tranh.py và tranh sẵn của trang Giải tự.
Chạy: python bo_thu.py <CWJiaGu.otf> <全字庫說文解字.ttf> <thư mục files của npm @fontsource/lxgw-wenkai-tc> <dictionary.txt của makemeahanzi>
dictionary.txt chỉ dùng để biết mỗi chữ thuộc bộ nào, không đưa vào web. Cần fonttools, brotli, svgelements, numpy. Giấy phép: assets/bo-thu/NGUON.txt"""
import glob, hashlib, json, os, re, sys, tempfile
from fontTools import subset, merge
from fontTools.ttLib import TTFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(ROOT, "assets", "bo-thu")
sys.path.insert(0, HERE)
import ghep2
from bo_thu_tranh import TRANH
oracle, seal, wenkai, dic = sys.argv[1:5]
NET = [(1, 6), (2, 29), (3, 60), (4, 94), (5, 117), (6, 146), (7, 166), (8, 175), (9, 186), (10, 194), (11, 200), (12, 204), (13, 208), (14, 210), (15, 211), (16, 213), (17, 214)] # số nét: bộ cuối cùng
CHI_NET = "一丨丶丿乙亅二亠冂" # chỉ là nét, không xếp vào nhóm hay gặp
rows = [l.split("|") for l in open(os.path.join(HERE, "bo-thu.txt"), encoding="utf-8").read().splitlines()[1:]]
assert len(rows) == 214 and all(len(r) == 8 for r in rows)

# chữ thuộc bộ nào
of = {r[0]: r[0] for r in rows}
for r in rows:
    for v in [r[2], *re.findall(r"[^\s,()a-zà-ỹ]", r[1])]: of.setdefault(v, r[0])
FIX = {**{c: "邑" for c in "那都部郊邮邻郑郎"}, "民": "氏", "虎": "虍", "卫": "卩", "冬": "冫", "声": "士", "电": ""}
BO = {}
for l in open(dic, encoding="utf-8"):
    x = json.loads(l); r = of.get(x["radical"]); BO[x["character"]] = "阜" if x["radical"] == "阝" else r
BO.update(FIX)
# 冬 có hai chấm ở dưới, 声 có 士 ở trên. Chữ lấy từ từ vựng của web, theo thứ tự cấp độ.
ex, seen = {}, set()
for lv, d in [("HSK 1", "hsk1"), ("HSK 2", "hsk2"), ("HSK 3", "hsk3"), ("HSK 4 上", "hsk4"), ("HSK 4 下", "hsk4-2")]:
    for f in sorted(glob.glob(f"{ROOT}/{d}/data/lessons/*.json"), key=lambda p: int(re.findall(r"\d+", os.path.basename(p))[0])):
        n = int(re.findall(r"\d+", os.path.basename(f))[0])
        for v in json.load(open(f, encoding="utf-8"))["vocab"]:
            if "riêng" in v.get("pos", ""): continue
            for c in re.findall(r"[\u4e00-\u9fff]", v["hanzi"]):
                if BO.get(c) and c not in seen: seen.add(c); ex.setdefault(BO[c], []).append([c, v["hanzi"], v["pinyin"], v["vn"], lv, d, n])

def put(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True); open(path, "w", encoding="utf-8").write(text)
    return hashlib.md5(text.encode()).hexdigest()[:6]
old = {}
for g in json.load(open(f"{ROOT}/assets/giai-tu/data.json", encoding="utf-8")):
    for i in g["items"]:
        old[i["c"]] = i["c"]
        if i["t"]: old.setdefault(i["t"], i["c"])
goi = json.load(open(f"{ROOT}/assets/giai-tu/goi-nho.json", encoding="utf-8"))
cm = [set(TTFont(f).getBestCmap()) for f in (oracle, seal)]
ALT = {"冂": "冋", "冫": "仌", "匸": "匸", "厶": "厶", "攴": "攵", "靑": "青", "艸": "艸", "襾": "襾", "玉": "玉"}
def forms(c, n): # chữ cổ: tìm cả ở khối "bộ Khang Hy" của Unicode
    return [next((x for x in (c, chr(0x2EFF + n), ALT.get(c)) if x and ord(x) in m), "") for m in cm]
data, use = [], ["", "", ""]
hot = {r[0] for r in sorted((r for r in rows if r[0] not in CHI_NET), key=lambda r: -len(ex.get(r[0], [])))[:50]}
for n, (c, var, simp, py, hv, vn, hook, note) in enumerate(rows, 1):
    if c in TRANH: pic = f"bo-thu/tranh/{ord(c):x}.svg?v=" + put(f"{OUT}/tranh/{ord(c):x}.svg", ghep2.svg(TRANH[c]))
    else: pic = f"giai-tu/tranh/{ord(old[c]):x}.svg?v={goi[old[c]][1]}"
    o, s = forms(c, n); use[0] += o; use[1] += s; use[2] += c + simp + re.sub(r"[\s,()a-zà-ỹ]", "", var)
    e = ex.get(c, []); e.sort(key=lambda w: w[0] in (c, simp)) # chính nó để sau
    data.append({"c": c, "var": var, "s": simp, "py": py, "hv": hv, "vn": vn, "net": next(k for k, m in NET if n <= m), "hot": int(c in hot), "hook": hook, "note": note, "pic": pic, "o": o, "t": s, "gt": old.get(c, ""), "n": len(e), "ex": e[:8]})
def font(src, chars, name, extra=()):
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = []; opt.name_IDs = ["*"]
    f = subset.load_font(src, opt); sub = subset.Subsetter(opt); sub.populate(text=chars); sub.subset(f)
    if src == seal:
        for g in f.getGlyphOrder():
            gl = f["glyf"][g]
            if gl.numberOfContours <= 0: continue
            w = f["hmtx"][g][0]; gl.coordinates.translate((round(w / 2 - (gl.xMin + gl.xMax) / 2), 0)); gl.recalcBounds(f["glyf"]); f["hmtx"][g] = (w, gl.xMin)
    os.makedirs(f"{OUT}/phong", exist_ok=True); p = f"{OUT}/phong/{name}.woff2"; subset.save_font(f, p, opt)
    return f"phong/{name}.woff2?v=" + hashlib.md5(open(p, "rb").read()).hexdigest()[:8]
# LXGW WenKai TC trên npm bị cắt thành nhiều mảnh: rút chữ cần ở từng mảnh rồi ghép lại
tmp, parts, need = tempfile.mkdtemp(), [], {ord(x) for x in use[2]}
for f in sorted(glob.glob(f"{wenkai}/*-400-normal*.woff2")):
    t = TTFont(f); have = need & set(t.getBestCmap())
    if not have: continue
    need -= have; opt = subset.Options(); opt.layout_features = []; opt.name_IDs = ["*"]; sub = subset.Subsetter(opt); sub.populate(unicodes=have); sub.subset(t)
    for k in ("GSUB", "GPOS", "GDEF", "vhea", "vmtx", "VORG"):
        if k in t: del t[k]
    t.flavor = None; parts.append(f"{tmp}/{len(parts)}.ttf"); t.save(parts[-1])
m = merge.Merger().merge(parts); m.save(f"{tmp}/bo.ttf")
css = "/* bo_thu.py tạo ra, đừng sửa tay */\n"
for fam, src, ch, name in (("Bo Giap", oracle, use[0], "giap"), ("Bo Trien", seal, use[1], "trien"), ("Bo Khai", f"{tmp}/bo.ttf", use[2], "khai")):
    css += f'@font-face {{ font-family: "{fam}"; src: url("{font(src, ch, name)}") format("woff2"); font-display: block; }}\n'
put(f"{OUT}/phong.css", css); print("bìa sách (style.css):", font(seal, "部首", "bia"))
put(f"{OUT}/data.json", json.dumps(data, ensure_ascii=False, separators=(",", ":")))
print("phông thiếu:", "".join(map(chr, need)), "| không có chữ cổ:", "".join(d["c"] for d in data if not d["o"] and not d["t"]), "| hay gặp:", "".join(d["c"] for d in data if d["hot"]), "| không có ví dụ:", sum(not d["n"] for d in data))
