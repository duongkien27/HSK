"""Tạo từ chu.txt và mo-rong.txt: assets/giai-tu/data.json (danh sách), loi/<chương>.json (lời giải), goi-nho.json (câu gợi nhớ và tranh cho trang từ vựng, flashcard), ba phông chữ rút gọn, tranh/ (hình tự vẽ, xem ghep.py) và le/ (chữ lệ thư).
Chạy: python build.py <CWJiaGu.otf> <全字庫說文解字.ttf> <MoeLI.ttf> <ma-shan-zheng-chinese-simplified.woff2>   (cần fonttools, brotli, svgelements, numpy)
Phông gốc: npm @banagiouhc/cw-universal (giáp cốt văn), npm @fontpkg/ebas (tiểu triện). Giấy phép: assets/giai-tu/NGUON.txt"""
import glob, hashlib, json, os, re, sys, tempfile
from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(ROOT, "assets", "giai-tu")
sys.path.insert(0, HERE)
import ghep, ghep2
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

NAMES = {"ng": "Con người", "co": "Cơ thể", "cx": "Cảm xúc và lời nói", "hd": "Hành động", "vat": "Con vật", "cay": "Cây cỏ", "tn": "Thiên nhiên", "troi": "Trời đất và thời gian", "do": "Nhà cửa và đồ vật",
         "an": "Ăn uống", "so": "Số và lượng", "mo": "Tính chất", "nghe": "Của cải và nghề nghiệp", "chien": "Chiến trận và luật lệ", "te": "Cúng tế và tín ngưỡng", "benh": "Bệnh và thuốc"}
# chương cũ của chu.txt gộp vào chương chung
OLD = {"Con người": "ng", "Gia đình và con người": "ng", "Cơ thể và động tác": "co", "Thiên nhiên": "tn", "Con vật": "vat", "Nhà cửa và đồ vật": "do", "Quanh ta": "do", "Việc làm hằng ngày": "hd", "Hành động": "hd",
       "Số đếm": "so", "Nhiều ít, trước sau": "so", "Trời đất và phương hướng": "troi", "Cảm xúc và lời nói": "cx"}
MOVE = {c: k for k, v in {"mo": "新美高长困力公正明", "cx": "名因", "co": "足", "hd": "有习行至走步休立比化保育", "troi": "年向先后初北春", "te": "福祝", "tn": "州风气田光", "vat": "鸡鼠", "an": "肉米酒", "cay": "竹", "so": "品", "chien": "弓"}.items() for c in v}
rows, key = [], ""
for line in open(os.path.join(HERE, "chu.txt"), encoding="utf-8").read().splitlines()[1:]:
    if line.startswith("# "): key = OLD[line[2:]]
    elif line: rows.append([MOVE.get(line[0], key), *(line.split("|") + [None])[:9]]) # cột 9 (nếu có): công thức tranh thay cho ghep.py
for line in open(os.path.join(HERE, "mo-rong.txt"), encoding="utf-8").read().splitlines()[1:]: rows.append(line.split("|"))
assert len({r[1] for r in rows}) == len(rows)

# dạng cổ hoặc dị thể cùng một chữ, dùng khi phông không có chính chữ đó
ALT = {"启": "啟", "寝": "寑", "暖": "煖", "岳": "嶽", "霍": "靃", "其": "箕", "求": "裘", "艺": "蓺", "间": "閒", "扫": "埽", "雍": "雝", "抄": "鈔", "烟": "煙", "悬": "縣", "渔": "𩼪", "享": "亯", "妆": "妝"}
by = {k: {"name": n, "items": []} for k, n in NAMES.items()}; detail = {k: {} for k in NAMES}
use, miss = {k: (set(), set(), set()) for k in NAMES}, {k: "" for k in ("giáp cốt", "triện", "lệ", "khải", "tranh")}
for key, c, trad, py, hv, vn, kind, hook, text, pic in rows:
    o = next((x for x in (c, trad, ALT.get(c)) if x and ord(x) in cm[0]), ""); s = next((x for x in (trad, c, ALT.get(c)) if x and ord(x) in cm[1]), "")
    pic = put(f"{OUT}/tranh/{ord(c):x}.svg", ghep2.svg(pic) if pic else ghep.svg(c))
    lc = next((x for x in (trad, c) if x and ord(x) in li_map), ""); le = put(f"{OUT}/le/{ord(c):x}.svg", glyph(lc)) if lc else 0
    k = ord(c) in kai_map
    for f, x in zip(use[key], (o, s, c if k else "")): f |= set(x)
    for n, v in zip(miss, (o, s, le, k, pic)): miss[n] += "" if v else c
    ws = sorted(words.get(c, {}).values(), key=lambda w: (len(w[0]) == 1, w[0].index(c)))[:4] # sort ổn định: giữ thứ tự cấp độ
    by[key]["items"].append({"c": c, "t": trad, "py": py, "hv": hv, "vn": vn, "o": o, "s": s})
    detail[key][c] = {"kind": kind, "hook": hook, "text": text, "pic": pic, "le": le, "k": k, "w": ws}
groups = [{"name": g["name"], "id": k, "v": put(f"{OUT}/loi/{k}.json", json.dumps(detail[k], ensure_ascii=False, separators=(",", ":"))), "items": g["items"]} for k, g in by.items()]

json.dump({r[1]: [r[7], detail[r[0]][r[1]]["pic"]] for r in rows}, open(f"{OUT}/goi-nho.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(groups, open(f"{OUT}/data.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
# rút mỗi phông gốc còn đúng các chữ cần rồi mới cắt mảnh cho nhanh
tmp, small = tempfile.mkdtemp(), {}
for n, src in enumerate((oracle, seal, kai)):
    opt = subset.Options(); opt.layout_features = []; opt.name_IDs = ["*"]; f = subset.load_font(src, opt); sub = subset.Subsetter(opt)
    sub.populate(text="".join("".join(u[n]) for u in use.values()) + "日月山水解字"); sub.subset(f); small[src] = f"{tmp}/{n}.ttf"; subset.save_font(f, small[src], opt)
def font(src, chars, name):
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = []; opt.name_IDs = ["*"]
    f = subset.load_font(small[src], opt); sub = subset.Subsetter(opt); sub.populate(text="".join(chars)); sub.subset(f)
    if src == seal: # phông triện có vài chữ lệch hẳn khỏi ô: dời ngang vào giữa
        for g in f.getGlyphOrder():
            gl = f["glyf"][g]
            if gl.numberOfContours <= 0: continue
            w = f["hmtx"][g][0]; dx = round(w / 2 - (gl.xMin + gl.xMax) / 2)
            gl.coordinates.translate((dx, 0)); gl.recalcBounds(f["glyf"]); f["hmtx"][g] = (w, gl.xMin)
    os.makedirs(f"{OUT}/phong", exist_ok=True); subset.save_font(f, f"{OUT}/phong/{name}.woff2", opt)
    return f"phong/{name}.woff2?v=" + hashlib.md5(open(f"{OUT}/phong/{name}.woff2", "rb").read()).hexdigest()[:8] # đổi phông là tải lại ngay
# Mỗi chương một mảnh phông, trình duyệt chỉ tải mảnh có chữ đang hiện (unicode-range).
css = "/* build.py tạo ra, đừng sửa tay */\n"
for n, (src, fam, short) in enumerate(((oracle, "Giap Cot", "giap"), (seal, "Tieu Trien", "trien"), (kai, "Khai Thu", "khai"))):
    done = set()
    for k in NAMES:
        ch = use[k][n] - done; done |= ch
        if ch: css += f'@font-face {{ font-family: "{fam}"; src: url("{font(src, ch, short + "-" + k)}") format("woff2"); font-display: block; unicode-range: {",".join(f"U+{ord(x):X}" for x in sorted(ch))}; }}\n'
open(f"{OUT}/phong.css", "w", encoding="utf-8").write(css)
print("bìa sách (style.css):", font(oracle, "日月山水", "bia-giap"), font(seal, "解字", "bia-trien"))
print(len(rows), "chữ;", {g["name"]: len(g["items"]) for g in groups}, "thiếu:", miss)
