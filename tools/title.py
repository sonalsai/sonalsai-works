"""Changes the big 3D title. From the project folder:

    uvx --from 'fonttools[woff]' --with uharfbuzz python tools/title.py "New title"
"""
import io, json, sys
from pathlib import Path
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

text, root = sys.argv[1], Path(__file__).parent.parent
font = instantiateVariableFont(TTFont(root / 'public/fonts/Archivo-Expanded.woff2'), {'wght': 700})
font.flavor = None
data = io.BytesIO(); font.save(data)

buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
hb.shape(hb.Font(hb.Face(data.getvalue())), buf)
glyphs, names, x = font.getGlyphSet(), font.getGlyphOrder(), 0
pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v, 1)))
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    if info.codepoint == 0: sys.exit(f'The font has no letter for {text[info.cluster]!r}')
    glyphs[names[info.codepoint]].draw(TransformPen(pen, (1, 0, 0, 1, x + pos.x_offset, 0)))
    x += pos.x_advance

os2, hhea = font['OS/2'], font['hhea']
typo = os2.fsSelection & 128
out = dict(text=text, em=font['head'].unitsPerEm, width=x,
           ascent=os2.sTypoAscender if typo else hhea.ascent,
           descent=-(os2.sTypoDescender if typo else hhea.descent), d=pen.getCommands())
(root / 'src/title.json').write_text(json.dumps(out))
print(f'Title is now "{text}"')
