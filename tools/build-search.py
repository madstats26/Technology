"""Builds data/search-jc.js, the search index for the Junior Cycle home page.
Run from the repository folder after adding or changing a Junior Cycle page:  python3 tools/build-search.py"""
import re, json, glob, html
from bs4 import BeautifulSoup

PAGES = sorted(glob.glob("junior-*.html"))
out = []
def clean(s): return re.sub(r"\s+", " ", html.unescape(s)).strip()

for f in PAGES:
    src = open(f, encoding="utf-8").read()
    s = BeautifulSoup(src, "html.parser")
    title = clean(s.title.get_text()) if s.title else f
    h1 = clean(s.h1.get_text(" ")) if s.h1 else title
    out.append({"t": h1, "d": title, "u": f, "w": 3})
    m = re.search(r"var tabs=(\[\[.*?\]\])", src)
    tabs = json.loads(m.group(1).replace("'", '"')) if m else []
    tabname = {t[0]: t[1] for t in tabs}
    for sec in s.find_all("section"):
        sid = sec.get("id")
        where = h1 + (" › " + tabname[sid] if sid in tabname else "")
        url = f + ("#" + sid if sid in tabname else "")
        if sid in tabname:
            out.append({"t": tabname[sid] + ": " + h1, "d": where, "u": url, "w": 1})
        for h in sec.find_all(["h2", "h3", "h4", "summary"]):
            t = clean(h.get_text(" "))
            if 2 < len(t) < 90:
                nxt = h.find_next(["p", "li", "td"])
                k = clean(nxt.get_text(" "))[:140] if nxt else ""
                out.append({"t": t, "d": where, "u": url, "k": k})
seen = set(); idx = []
for e in out:
    key = (e["t"].lower(), e["u"])
    if key in seen: continue
    seen.add(key); idx.append(e)
open("data/search-jc.js", "w", encoding="utf-8").write(
    "/* Built by tools/build-search.py. Do not edit by hand. */\nvar JC_SEARCH=" + json.dumps(idx, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(idx), "entries")
