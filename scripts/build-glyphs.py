"""Magik Glyphs: the few glyphs Magik draws itself, from scratch, on the Source Code Pro cell.
- All 256 braille patterns U+2800-28FF, as round dots (for the spinners).
- The bar squares ▪ U+25AA and ▫ U+25AB, on one outer box, so a filled cell and an empty cell
  always round to the same pixel rows (Source Code Pro's own pair are hinted apart by 1px at 13px).
Source Code Pro, Plex Mono and the Nerd-patched Sauce have no braille, so without this every
braille loader falls back to a system font (Segoe UI Symbol, Apple Braille ...) of another width.
The dot grid is 2 x 4 on the Source Code Pro cell (advance 600, block box -400..1000).
usage: python scripts/build-glyphs.py fonts/MagikGlyphs-Regular.woff2 (needs fontTools + brotli) [bottom top] [dot-diameter]"""
import math, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

out = sys.argv[1]
B, T = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (-400, 1000)
D = int(sys.argv[4]) if len(sys.argv) > 4 else 170
W = 600
COLX = (W * 0.25, W * 0.75)
ROWY = [T - (T - B) * (i + 0.5) / 4 for i in range(4)]          # top row first
# dot number -> (col, row): 1 2 3 7 down the left, 4 5 6 8 down the right
DOT = {0: (0, 0), 1: (0, 1), 2: (0, 2), 3: (1, 0), 4: (1, 1), 5: (1, 2), 6: (0, 3), 7: (1, 3)}

def circle(pen, cx, cy, r, n=8):
    # quadratic circle: n on-curve points with off-curve control points between them
    k = r / math.cos(math.pi / n)
    pts = []
    for i in range(n):
        a0 = 2 * math.pi * i / n
        a1 = a0 + math.pi / n
        pts.append((round(cx + r * math.cos(a0)), round(cy + r * math.sin(a0))))
        pts.append((round(cx + k * math.cos(a1)), round(cy + k * math.sin(a1))))
    pen.moveTo(pts[0])
    for i in range(n):
        on_next = pts[(2 * i + 2) % (2 * n)]
        pen.qCurveTo(pts[2 * i + 1], on_next)
    pen.closePath()

def box(pen, x0, y0, x1, y1, clockwise=True):
    pts = [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]
    if not clockwise: pts.reverse()
    pen.moveTo(pts[0])
    for p in pts[1:]: pen.lineTo(p)
    pen.closePath()

# squares: Source Code Pro's ▪ is centred at y 262; one outer box for both, the open one a frame
SQ = (150, 112, 450, 412)
STROKE = 62
names = ['.notdef', 'space', 'uni25AA', 'uni25AB'] + ['uni%04X' % (0x2800 + b) for b in range(256)]
glyphs = {'.notdef': TTGlyphPen(None).glyph(), 'space': TTGlyphPen(None).glyph()}
pen = TTGlyphPen(None); box(pen, *SQ); glyphs['uni25AA'] = pen.glyph()
pen = TTGlyphPen(None); box(pen, *SQ)
box(pen, SQ[0] + STROKE, SQ[1] + STROKE, SQ[2] - STROKE, SQ[3] - STROKE, clockwise=False)
glyphs['uni25AB'] = pen.glyph()
for b in range(256):
    pen = TTGlyphPen(None)
    for bit, (c, r) in DOT.items():
        if b >> bit & 1:
            circle(pen, COLX[c], ROWY[r], D / 2)
    glyphs['uni%04X' % (0x2800 + b)] = pen.glyph()

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(names)
fb.setupCharacterMap({0x20: 'space', 0x25AA: 'uni25AA', 0x25AB: 'uni25AB', **{0x2800 + b: 'uni%04X' % (0x2800 + b) for b in range(256)}})
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (W, 0) for n in names})
fb.setupHorizontalHeader(ascent=984, descent=-273)
fb.setupNameTable({'familyName': 'Magik Glyphs', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=750, sTypoDescender=-250, sTypoLineGap=0, usWinAscent=984, usWinDescent=273, achVendID='MGK ')
fb.setupPost()
fb.font.flavor = 'woff2' if out.endswith('woff2') else None
fb.save(out)
print('saved', out, 'rows', [round(y) for y in ROWY], 'dot', D)
