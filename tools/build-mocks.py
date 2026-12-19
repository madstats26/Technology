#!/usr/bin/env python3
"""Build Leaving Cert Technology Higher Level mock papers from past SEC questions in data/lc-bank.js.
Run from the repo root:  python3 tools/build-mocks.py
Writes mocks/senior-mock-N-paper.pdf (students) and, OUTSIDE the site, build/senior-mock-N-solutions.pdf
(marking schemes for the teacher). Solutions are kept out of the site until the teacher chooses to release them."""
import json, os, re, sys
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
src = open("data/lc-bank.js", encoding="utf-8").read()
i0 = src.index("[", src.index("var BANK")); BANK = json.loads(src[i0:src.rindex("]") + 1])
def find(y, s, q):
    for b in BANK:
        if b[0] == y and b[1] == s and b[2] == q:
            return b
    sys.exit("Missing %s %s %s" % (y, s, q))

MOCKS = [
    {"n": 1, "title": "Mock exam 1", "A": [(2025, 1), (2024, 2), (2023, 3), (2024, 4), (2019, 14), (2021, 10), (2023, 10), (2024, 8), (2025, 6), (2022, 7), (2023, 5), (2018, 9), (2023, 7), (2025, 14), (2023, 15)],
     "B": [(2023, 2), (2019, 3)], "C": [(2020, 2), (2024, 3)]},
    {"n": 2, "title": "Mock exam 2", "A": [(2026, 1), (2021, 2), (2024, 9), (2025, 12), (2026, 6), (2023, 13), (2024, 11), (2026, 8), (2024, 6), (2026, 11), (2025, 10), (2022, 14), (2022, 12), (2025, 2), (2024, 15)],
     "B": [(2025, 2), (2024, 3)], "C": [(2019, 2), (2023, 3)]},
]
W, H = A4
M = 15 * mm
CREST = "assets/crest-large.png"
try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception:
    FONT = ImageFont.load_default()

def renumber(path, n, tmpdir):
    """Find the original question number (glyph-sized dark shapes in the top-left corner, not frame lines),
    blank it and write the mock's number in its place."""
    im = Image.open(path).convert("RGB"); g = im.convert("L"); W0, H0 = g.size; px = g.load()
    RW, RH = min(170, W0), min(70, H0)
    seen = set(); comps = []
    for y in range(RH):
        for x in range(RW):
            if (x, y) in seen or px[x, y] >= 120:
                continue
            st = [(x, y)]; seen.add((x, y)); pts = []
            while st:
                a, b = st.pop(); pts.append((a, b))
                for da, db in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
                    c, d = a + da, b + db
                    if 0 <= c < RW and 0 <= d < RH and (c, d) not in seen and px[c, d] < 120:
                        seen.add((c, d)); st.append((c, d))
            xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
            bw, bh = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
            if 2 <= bh <= 30 and bw <= 30 and len(pts) >= 4:   # glyph-sized, so not a frame line or arc
                comps.append((min(xs), min(ys), max(xs), max(ys)))
    comps.sort()
    box = None
    if comps:
        x0, y0, x1, y1 = comps[0]; cy = (y0 + y1) / 2
        for c in comps[1:]:
            if c[0] - x1 > 9 or abs((c[1] + c[3]) / 2 - cy) > 14:
                if c[0] - x1 > 9: break
                continue
            x1 = max(x1, c[2]); y0 = min(y0, c[1]); y1 = max(y1, c[3])
        box = (x0, y0, x1, y1)
    d = ImageDraw.Draw(im)
    if box:
        d.rectangle([box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], fill="white")
        d.text((box[0] - 2, box[1] - 4), "%d." % n, fill="black", font=FONT)
    out = os.path.join(tmpdir, "A%02d.jpg" % n)
    im.save(out, quality=90)
    return out

def header(c, title, sub):
    if os.path.exists(CREST):
        c.drawImage(CREST, M, H - M - 22 * mm, width=17 * mm, height=22 * mm, preserveAspectRatio=True, mask="auto")
    c.setFont("Helvetica-Bold", 11); c.drawString(M + 22 * mm, H - M - 5 * mm, "St. Joseph's College · Technology · Mr Madden")
    c.setFont("Helvetica-Bold", 18); c.drawString(M + 22 * mm, H - M - 13 * mm, title)
    c.setFont("Helvetica", 10); c.drawString(M + 22 * mm, H - M - 19 * mm, sub)
    c.line(M, H - M - 25 * mm, W - M, H - M - 25 * mm)
    return H - M - 30 * mm

def footer(c, title):
    c.setFont("Helvetica", 8); c.drawString(M, 8 * mm, title + " · Leaving Certificate Technology, Higher Level")
    c.drawRightString(W - M, 8 * mm, "Page %d" % c.getPageNumber())

def build_paper(mk, tmp):
    name = "mocks/senior-mock-%d-paper.pdf" % mk["n"]
    c = canvas.Canvas(name, pagesize=A4)
    t = mk["title"] + " (Higher Level)"
    y = header(c, t, "2 hours 30 minutes · 160 marks · questions taken from past SEC papers")
    c.setFont("Helvetica-Bold", 12); c.drawString(M, y, "Instructions"); y -= 7 * mm
    lines = ["Section A: answer any 12 of the 15 questions. 6 marks each (72 marks). Suggested time: 55 minutes.",
             "Section B: answer Question 2 and Question 3. 24 marks each (48 marks). Suggested time: 45 minutes.",
             "  In each, answer (a) and (b), then (c) or (d).",
             "Section C: answer ONE option question: Electronics and Control, or ICT (40 marks). Suggested time: 35 minutes.",
             "Use 5 minutes at the start to choose your questions and 10 minutes at the end to check your work.",
             "Show all working in calculations: the formula, the numbers in, and the answer with its unit.",
             "Use annotated sketches wherever they help your answer.",
             "",
             "Name: ______________________________________   Class: __________   Date: ______________"]
    c.setFont("Helvetica", 10.5)
    for l in lines:
        c.drawString(M, y, l); y -= 6.5 * mm
    y -= 4 * mm
    c.setFont("Helvetica-Bold", 11); c.drawString(M, y, "For the teacher"); y -= 6 * mm
    c.setFont("Helvetica", 9.5)
    c.drawString(M, y, "Section A  ____ / 72      Section B  ____ / 48      Section C  ____ / 40      Total  ____ / 160      ____ %"); y -= 10 * mm
    c.setFont("Helvetica-Oblique", 8.5)
    c.drawString(M, y, "Questions © State Examinations Commission, reproduced for non-commercial educational use. Some questions are from papers adjusted for COVID-19.")
    footer(c, t); c.showPage()
    # Section A
    y = header(c, "Section A: Core (72 marks)", "Answer any 12 questions. 6 marks each.")
    for i, (yr, q) in enumerate(mk["A"], 1):
        b = find(yr, "A", q); img = renumber(b[4] if isinstance(b[4], str) else b[4][0], i, tmp)
        iw, ih = Image.open(img).size; w = W - 2 * M; h = w * ih / iw
        if h > H - 2 * M - 40 * mm:
            h = H - 2 * M - 40 * mm; w = h * iw / ih
        if y - h < 16 * mm:
            footer(c, t); c.showPage(); y = H - M
        c.drawImage(ImageReader(img), M, y - h, width=w, height=h)
        y -= h + 7 * mm
    footer(c, t); c.showPage()
    # Sections B and C: full pages
    for sec, title_, qs in [("B", "Section B: Core (48 marks)", mk["B"]), ("C", "Section C: Options (40 marks)", mk["C"])]:
        for k, (yr, q) in enumerate(qs):
            b = find(yr, sec, q); imgs = b[4] if isinstance(b[4], list) else [b[4]]
            for j, p in enumerate(imgs):
                top = H - M
                if k == 0 and j == 0:
                    c.setFont("Helvetica-Bold", 14); c.drawString(M, top - 5 * mm, title_)
                    c.setFont("Helvetica", 10)
                    c.drawString(M, top - 11 * mm, "Answer Question 2 and Question 3." if sec == "B" else "Answer ONE question: Electronics and Control, or ICT.")
                    top -= 16 * mm
                if sec == "C":
                    c.setFont("Helvetica-Bold", 11); c.drawString(M, top - 4 * mm, ["Option: Electronics and Control", "Option: Information and Communications Technology"][k] + ("" if j == 0 else " (continued)")); top -= 8 * mm
                iw, ih = Image.open(p).size; avail = top - 14 * mm; w = W - 2 * M; h = w * ih / iw
                if h > avail:
                    h = avail; w = h * iw / ih
                c.drawImage(ImageReader(p), (W - w) / 2, top - h, width=w, height=h)
                footer(c, t); c.showPage()
    c.save(); return name

def build_solutions(mk):
    os.makedirs("build", exist_ok=True)
    name = "build/senior-mock-%d-solutions.pdf" % mk["n"]
    c = canvas.Canvas(name, pagesize=A4); t = mk["title"] + ": marking scheme"
    y = header(c, t, "Marking schemes from the SEC, by question. For the teacher.")
    items = [("A", i, k) for i, k in enumerate(mk["A"], 1)] + [("B", n + 2, k) for n, k in enumerate(mk["B"])] + [("C", ["E&C", "ICT"][n], k) for n, k in enumerate(mk["C"])]
    for sec, num, (yr, q) in items:
        b = find(yr, sec, q)
        head = "Section %s, Question %s  (from %d, Section %s, Question %d)" % (sec, num, yr, sec, q)
        text = re.sub(r"[^\x20-\x7E\u00A0-\u024F\u2013\u2014\u2018-\u201D\u00D7\u00F7\u03A9\u00B0\u00B5]", " ", b[5])
        lines = []
        for para in text.split("\n"):
            para = para.strip()
            while len(para) > 105:
                cut = para.rfind(" ", 0, 105); cut = cut if cut > 40 else 105
                lines.append(para[:cut]); para = para[cut:].strip()
            if para: lines.append(para)
        if y < 40 * mm:
            footer(c, t); c.showPage(); y = H - M
        c.setFont("Helvetica-Bold", 10.5); c.drawString(M, y, head); y -= 5.5 * mm
        c.setFont("Helvetica", 8.6)
        for l in lines:
            if y < 16 * mm:
                footer(c, t); c.showPage(); y = H - M; c.setFont("Helvetica", 8.6)
            try:
                c.drawString(M + 3 * mm, y, l)
            except Exception:
                c.drawString(M + 3 * mm, y, l.encode("latin-1", "replace").decode("latin-1"))
            y -= 4 * mm
        y -= 4 * mm
    footer(c, t); c.save(); return name

if __name__ == "__main__":
    import tempfile
    tmp = tempfile.mkdtemp()
    os.makedirs("mocks", exist_ok=True)
    for mk in MOCKS:
        print(build_paper(mk, tmp)); print(build_solutions(mk))
