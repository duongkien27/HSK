"""Tạo chữ cho một thiệp trong event-card.js: assets/cards/<id>/net-chu.json (nét của tiêu đề) và chu.woff2 (phông rút gọn).
Chạy: python build.py <id> <tiêu đề> "<bìa + lời chúc>" <thư mục hanzi-writer-data đã giải nén> <MaShanZheng.ttf>
Cần fonttools, brotli. Ví dụ: python build.py nam-moi 新年快乐 "贺新年祝你学习进步，万事如意！" package MaShanZheng.ttf"""
import json, pathlib, subprocess, sys
cid, title, text, data, font = sys.argv[1:]
out = pathlib.Path(__file__).resolve().parents[2] / "assets/cards" / cid; out.mkdir(parents=True, exist_ok=True)
nets = {}
for c in title:
    d = json.load(open(pathlib.Path(data) / f"{c}.json"))
    nets[c] = [[s, "M" + "L".join(f"{x} {y}" for x, y in m)] for s, m in zip(d["strokes"], d["medians"])]
(out / "net-chu.json").write_text(json.dumps(nets, ensure_ascii=False, separators=(",", ":")))
subprocess.run([sys.executable, "-m", "fontTools.subset", font, "--text=" + text + "亲爱的同学开，！：0123456789", "--flavor=woff2", f"--output-file={out / 'chu.woff2'}"], check=True)
