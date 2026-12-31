"""Ghép bai-van-1.txt, bai-van-2.txt (đề 21 trở đi) vào assets/essays.json. Chạy: python build.py [--check]
Cần pypinyin, jieba. Định dạng: # nhóm|đề|nghĩa, dòng dàn ý ba phần, > câu=nghĩa ({…} là vế bỏ trống ở bài điền đoạn văn, >> là xuống dòng),
p: mẫu câu, w: lý do của từng chỗ trống. --check so pinyin tự sinh với 20 bài đầu (đã soát tay)."""
import json, re, sys, pathlib
import jieba
from pypinyin import lazy_pinyin, Style, load_phrases_dict
from pypinyin.contrib.tone_sandhi import ToneSandhiMixin
from pypinyin.contrib.neutral_tone import NeutralToneWith5Mixin
root = pathlib.Path(__file__).resolve().parents[2]; out = root / "assets/essays.json"
GROUPS = ["Kể chuyện và tả người", "Giới thiệu và dự định", "Nêu ý kiến", "Thư và đơn"]
HAN = r"[\u4e00-\u9fff]"
fix = {}
for f in sorted(root.glob("hsk*/data/lessons/*.json")):          # đọc theo từ điển bài học trước
    for v in json.load(open(f))["vocab"]:
        h = v["hanzi"]
        if re.fullmatch(HAN + "{2,}", h): fix.setdefault(h, v["pinyin"])
VOW = "aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ"
def syl(py, n):
    p = re.findall(rf"(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[{VOW}]+(?:ng(?![{VOW}])|n(?![{VOW}])|r(?![{VOW}]))?", py.lower().replace("’", "'"))
    return p if len(p) == n else None
words = {h: s for h, p in fix.items() if (s := syl(p, len(h)))}
EXTRA = {"量血压": "liáng xuè yā", "马虎": "mǎ hu", "灯笼": "dēng long", "收拾": "shōu shi", "麻烦": "má fan", "有时候": "yǒu shí hou", "的时候": "de shí hou", "时候": "shí hou", "那时候": "nà shí hou", "还是": "hái shi", "看中国": "kàn zhōng guó", "消息": "xiāo xi", "凉快": "liáng kuai", "咳嗽": "ké sou", "教我": "jiāo wǒ", "教了": "jiāo le", "漂亮": "piào liang", "告诉": "gào su", "朋友": "péng you", "睡不着": "shuì bu zháo", "明白": "míng bai", "舒服": "shū fu", "便宜": "pián yi", "意思": "yì si", "没意思": "méi yì si", "有意思": "yǒu yì si", "认识": "rèn shi", "关系": "guān xi", "长大": "zhǎng dà", "银行": "yín háng", "一行": "yì háng", "音乐": "yīn yuè", "好处": "hǎo chù", "爱好": "ài hào", "到处": "dào chù", "办公室": "bàn gōng shì", "旅行社": "lǚ xíng shè", "干净": "gān jìng", "觉得": "jué de", "睡觉": "shuì jiào", "睡不着觉": "shuì bù zháo jiào", "记得住": "jì de zhù", "的话": "de huà", "懒觉": "lǎn jiào", "为了": "wèi le", "因为": "yīn wèi", "得到": "dé dào", "懂得": "dǒng de", "还得": "hái děi", "聊聊天儿": "liáo liao tiān ér", "散散步": "sàn san bù", "谁都": "shéi dōu", "干脆": "gān cuì", "热闹": "rè nao", "倒掉": "dào diào", "当成": "dàng chéng", "数字": "shù zì", "只小狗": "zhī xiǎo gǒu", "种习惯": "zhǒng xí guàn"}
words.update({k: v.split() for k, v in EXTRA.items()})
load_phrases_dict({h: [[x] for x in s] for h, s in words.items()})
for h in words: jieba.add_word(h, 10 ** 6 if h in EXTRA else None)
TONE = {}
for row in ("aāáǎà", "eēéěè", "iīíǐì", "oōóǒò", "uūúǔù", "üǖǘǚǜ"):
    for t, c in enumerate(row): TONE[c] = t
tone = lambda s: max((TONE.get(c, 0) for c in s), default=0)
def pinyin(cn):
    res, han = [], []
    for w in jieba.cut(cn):
        if not re.search(HAN, w): han.append(None); continue
        py = words.get(w) or lazy_pinyin(w, style=Style.TONE, neutral_tone_with_five=False)
        for c, p in zip(re.findall(HAN, w), py): res.append([c, p]); han.append(len(res) - 1)
    for i, (c, p) in enumerate(res):                              # 一, 不 đổi thanh theo chữ sau
        nxt = tone(res[i + 1][1]) if i + 1 < len(res) else 0; prev = res[i - 1][0] if i else ""
        num = prev in "第十二三四五六七八九周期" and prev or (i + 1 < len(res) and res[i + 1][0] in "月二三四五六七八九十两号") or (i and i + 1 < len(res) and prev == res[i + 1][0])
        if c == "一" and not num and nxt: res[i][1] = "yí" if nxt == 4 or res[i + 1][0] == "个" else "yì"
        elif c == "一" and res[i + 1:i + 2] and res[i + 1][0] == "个" and prev != "第": res[i][1] = "yí"
        if c == "不" and nxt == 4: res[i][1] = "bú"
    for i, (c, p) in enumerate(res):                              # thanh nhẹ, chữ nhiều âm mà bộ tách từ hay nhầm
        a, b = "".join(r[0] for r in res[max(0, i - 2):i]), "".join(r[0] for r in res[i + 1:i + 3])
        if c == "儿" and a[-1:] not in ("", "女", "幼") and b[:1] not in ("子", "童"): res[i][1] = "r"
        elif c == "得": res[i][1] = "děi" if a[-1:] == "还" or b[:1] in ("想", "花") else "dé" if b[:1] == "到" else "de"
        elif c == "地": res[i][1] = "dì" if a[-1:] in ("洗", "当", "外", "各", "土") or b[:1] in ("方", "铁", "图", "址", "球", "点") else "de"
        elif c == "还" and b[:1] not in ("钱", "给"): res[i][1] = "hái"
        elif c == "谁": res[i][1] = "shéi"
        elif c == "看" and a[-1:] == "看" or c == "试" and a[-1:] == "试" or c == "说" and a == "说一" or c == "想" and a == "想了" and 0: res[i][1] = {"看": "kan", "试": "shi", "说": "shuo"}[c]
        elif c == "上" and a[-1:] in ("路", "网", "墙", "晚", "早", "身", "手", "脸", "面", "船", "桌", "子", "作", "铁", "边") and b[:1] not in ("课", "班", "学", "购", "传"): res[i][1] = "shang"
        elif c == "不" and i and i + 1 < len(res) and (a[-1:] + "不" + b[:1]) in ("听不懂", "睡不着", "买不到", "做不了", "受不了", "替不了", "聊不完", "离不开"): res[i][1] = "bu"
    return " ".join(p for _, p in res)
data = [x for x in json.load(open(out)) if x["id"] <= 20]
if "--check" in sys.argv:
    bad = n = 0
    for x in data:
        for s in x["s"]:
            a, b, han = s[1].split(), pinyin(s[0]).split(), re.findall(HAN, s[0])
            assert len(a) == len(b) == len(han), s[0]
            for i, (p, q) in enumerate(zip(a, b)):
                n += 1
                if p != q: bad += 1; print("".join(han[max(0, i - 2):i]) + "[" + han[i] + "]" + "".join(han[i + 1:i + 3]), p, q, end=" · ")
    print(f"\nkhác {bad}/{n}"); sys.exit()
for name in ("bai-van-1.txt", "bai-van-2.txt"):
    for block in re.split(r"(?m)^# ", (pathlib.Path(__file__).parent / name).read_text())[1:]:
        head, plan, *rest = [l for l in block.strip().split("\n") if l]
        g, cn, vn = head.split("|"); x = {"id": len(data) + 1, "g": GROUPS[int(g) - 1], "cn": cn, "vn": vn, "d": plan.split("|"), "s": [], "p": [], "f": []}
        for l in rest:
            if l[0] == ">":
                brk = l.startswith(">>"); c, v = l.lstrip("> ").rsplit("=", 1)
                for m in re.findall(r"\{(.+?)\}", c): x["f"].append([len(x["s"]), m])
                c = re.sub(r"[{}]", "", c); x["s"].append([c, pinyin(c), v] + ([1] if brk else []))
            elif l.startswith("p: "): x["p"] = [i.rsplit("=", 1) for i in l[3:].split("|")]
            elif l.startswith("w: "): why = l[3:].split("|")
        assert len(x["d"]) == 3 and len(x["p"]) == 3 and len(x["f"]) == len(why) == 4, (cn, len(x["f"]), len(why))
        for f, w in zip(x["f"], why):
            assert x["s"][f[0]][0].count(f[1]) == 1, f
            f.append(w)
        assert len({f[1] for f in x["f"]}) == 4 and all(len(s[1].split()) == len(re.findall(HAN, s[0])) for s in x["s"]), cn
        data.append(x)
out.write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in data) + "\n]\n")
print(len(data), "bài;", [len("".join(s[0] for s in x["s"])) for x in data[20:]])
