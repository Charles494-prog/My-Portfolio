import json
import pathlib
import re

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
AXES = {'wght': 700, 'wdth': 118, 'opsz': 48, 'slnt': 0, 'ital': 0}

data = (ROOT / 'src/data/portfolio.js').read_text()
name = re.search(r"export const person = \{.*?\bname: '([^']+)'", data, re.S).group(1)
font = TTFont(ROOT / 'src/lofi/fonts/mona-sans-latin.woff2')
present = {a.axisTag for a in font['fvar'].axes}
font = instantiateVariableFont(font, {k: v for k, v in AXES.items() if k in present})
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()


def path(char):
    pen = SVGPathPen(glyphs, lambda n: f'{round(n, 1):g}')
    glyphs[cmap[ord(char)]].draw(pen)
    return pen.getCommands()


shapes = {c: path(c) for c in sorted(set(name.replace(' ', '')))}
out = f"export const EM = {font['head'].unitsPerEm};\nexport const ASCENT = {font['hhea'].ascent};\nexport const SHAPES = {json.dumps(shapes, indent=4)};\n"
(ROOT / 'src/lofi/name-shapes.js').write_text(out)
print(name, sorted(present), len(shapes), 'letters', round(len(out) / 1024, 1), 'KB')
