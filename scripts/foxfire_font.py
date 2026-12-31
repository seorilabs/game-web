# python3 scripts/foxfire_font.py DoHyeon-Regular.ttf: keeps only the letters Foxfire Maze shows (needs fonttools and brotli).
import re
import sys
from pathlib import Path
from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
CSS = ROOT/'assets'/'foxfire'/'game.css'
text = ''.join(p.read_text() for p in [ROOT/'play'/'foxfire-maze'/'index.html', *sorted((ROOT/'src'/'foxfire').glob('*.mjs'))])
letters = sorted({ord(c) for c in text+'한국어' if '가' <= c <= '힣'})
options = subset.Options(flavor='woff2', layout_features=['*'], notdef_outline=True)
font = subset.load_font(sys.argv[1], options)
tool = subset.Subsetter(options)
tool.populate(unicodes=[*range(0x20, 0x7f), *letters])
tool.subset(font)
subset.save_font(font, str(CSS.with_name('font.woff2')), options)
wanted = ','.join(['U+20-7E', *(f'U+{c:X}' for c in letters)])
CSS.write_text(re.sub(r'/\*RANGE\*/.*?/\*END\*/', f'/*RANGE*/{wanted}/*END*/', CSS.read_text()))
print(len(letters), 'letters', CSS.with_name('font.woff2').stat().st_size, 'bytes')
