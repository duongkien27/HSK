"""Ghép tranh theo công thức ở cột cuối của mo-rong.txt.
'a b' cạnh nhau, 'a/b' trên dưới, 'a(b)' b nằm trong a, '(a b)' một nhóm; sau tên: '-' nhỏ lại, '~' lật ngang."""
import re
from svgelements import SVG
from hinh import *
from hinh import H as H0
from nguoi import N as N1
from vat import N as N2
from do import N as N3, giot, hat
from them import N as N4
SH = {**H0, **{("muanhay" if k == "mua" else k): v for k, v in N1.items()}, **N2, **{({"to": "tochim", "co": "cot"}.get(k, k)): v for k, v in N3.items()}, **N4}
SH["hat3"] = "".join(f'<g transform="translate({x} {y}) scale(1.4)">{hat([(0, 0, r)])}</g>' for x, y, r in ((40, 60, 0), (90, 40, 40), (70, 110, -30), (120, 96, 10), (40, 150, 20), (104, 156, -20)))
SH["giot3"] = giot(20, 60, 1.6) + giot(56, 100, 1.6) + giot(20, 140, 1.6)
SH["giotmau"] = giot(100, 60, 4)
# khoảng trống bên trong các hình bao (theo khung gốc của hình); số cuối: lót nền trắng hay không
IN = {"nha": (52, 98, 98, 108, 0), "tron": (56, 66, 88, 88, 0), "cua": (52, 60, 96, 116, 1), "thanh": (58, 96, 84, 98, 1), "tamchieu": (44, 48, 112, 124, 0), "hop": (46, 80, 108, 88, 1),
      "gieng": (70, 76, 62, 64, 1), "tui": (62, 90, 80, 90, 1), "cuaso": (50, 60, 100, 100, 1)}
GROUND = set("namdung namquy nuquy be cugia chay bau thay cay nha thanh lau lauchong cho ngua voi heo huou khi mo go nui linh kho bat noi dinh binh daubat cuamot cua dangtay ga cao chan".split())
FLAT = set("matroi mattrang loi gio toa tim sao tien voc hai_tay tayngang muiten hop hopnap mucnuoc giotmau trai ngoc".split())
_bb = {}
def bb(n):
    if n not in _bb:
        import io
        _bb[n] = SVG.parse(io.StringIO(f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">{SH[n]}</svg>')).bbox()
    return _bb[n]
def place(p, x, y, s=1.0):
    return f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.3f})">{p}</g>' if s != 1 else f'<g transform="translate({x:.0f} {y:.0f})">{p}</g>'
def atom(n, small, flip):
    x0, y0, x1, y1 = bb(n); w, h = x1 - x0, y1 - y0; k = .66 ** small
    g = f'<g transform="matrix({-k if flip else k:.3f} 0 0 {k:.3f} {(x1 if flip else -x0) * k:.1f} {-y0 * k:.1f})">{SH[n]}</g>'
    return g, w * k, h * k, n
def fit(box, w, h):
    return min(1, w / box[1], h / box[2])
def row(bs):
    if len(bs) == 1: return bs[0]
    H = max(b[2] for b in bs); x = 0; out = ""
    for b in bs:
        y = H - b[2] if (b[3] in GROUND or b[2] > .8 * H) else (H - b[2]) / 2
        out += place(b[0], x, y); x += b[1] + 14
    return out, x - 14, H, ""
def col(bs):
    if len(bs) == 1: return bs[0]
    W = max(b[1] for b in bs); y = 0; out = ""
    for b in bs: out += place(b[0], (W - b[1]) / 2, y); y += b[2] + 8
    s = min(1, 215 / (y - 8)); return place(out, 0, 0, s), W * s, (y - 8) * s, ""
def parse(t):
    toks = re.findall(r"[a-z_0-9]+|[()/~-]|\s+", t.strip()); i = 0
    def seq(): # hàng ngang
        nonlocal i; r = [stack()]
        while i < len(toks) and toks[i].isspace(): i += 1; r.append(stack())
        return row(r)
    def stack():
        nonlocal i; r = [one()]
        while i < len(toks) and toks[i] == "/": i += 1; r.append(one())
        return col(r)
    def one():
        nonlocal i
        if toks[i] == "(":
            i += 1; b = seq(); i += 1; n = None
        else: n = toks[i]; i += 1; b = None
        inner = None
        if n and i < len(toks) and toks[i] == "(": i += 1; inner = seq(); i += 1
        small = flip = 0
        while i < len(toks) and toks[i] in "-~":
            if toks[i] == "-": small += 1
            else: flip = 1
            i += 1
        if n is None:
            k = .66 ** small; return (place(b[0], 0, 0, k), b[1] * k, b[2] * k, "") if small else b
        g = atom(n, 0, flip)
        if inner:
            x0, y0, _, _ = bb(n); X, Y, W, HH, bg = IN[n]; s = min(1, W / inner[1], HH / inner[2]); w, h = inner[1] * s, inner[2] * s
            x = X - x0 + (W - w) / 2; y = Y - y0 + (HH - h if n == "nha" else (HH - h) / 2)
            back = f'<rect x="{x - 5:.0f}" y="{y - 4:.0f}" width="{w + 10:.0f}" height="{h + 8:.0f}" rx="8" fill="#fff"/>' if bg else ""
            g = (g[0] + back + place(inner[0], x, y, s), g[1], g[2], n)
        k = .66 ** small; return (place(g[0], 0, 0, k), g[1] * k, g[2] * k, n) if small else g
    return seq()
def svg(t):
    g, w, h, _ = parse(t); return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 {w + 12:.0f} {h + 12:.0f}" width="{w + 12:.0f}" height="{h + 12:.0f}">{g}</svg>'
