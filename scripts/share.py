# python3 scripts/share.py [game ...]: draws assets/share/<game>.png (1200x630) from the game's cover, assets/<game>.svg.
# Without names it draws the home page's picture and every mini game's.
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT/'assets'
games = sorted(cover.stem for cover in ASSETS.glob('*.svg') if (ROOT/'play'/cover.stem).is_dir())
HOME = ['snake', 'mines', 'solitaire', 'sky-ray', 'chirp-echo', 'bricks']
STYLE = '''*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#e3f2e8;display:grid;place-content:center;justify-items:center;gap:22px}
img{display:block}
.covers{display:grid;grid-template-columns:repeat(var(--columns),auto);gap:18px}
.covers img{width:var(--width);border-radius:28px;box-shadow:0 6px 0 #b9d8c5}
.brand{display:flex;align-items:center;gap:12px;font:850 40px/1 system-ui,sans-serif;letter-spacing:-.05em;color:#123c39}'''


def picture(covers, columns, width):
    art = ''.join((ASSETS/(name+'.svg')).as_uri().join(['<img src="', '">']) for name in covers)
    mark = (ASSETS/'mark.svg').as_uri()
    return f'''<!doctype html><meta charset="utf-8"><style>{STYLE}</style>
<div class="covers" style="--columns:{columns};--width:{width}px">{art}</div>
<div class="brand"><img src="{mark}" width="48" height="48">Seori Arcade</div>'''


with sync_playwright() as w:
    page = w.chromium.launch().new_page(viewport={'width': 1200, 'height': 630})
    draft = ROOT/'assets'/'share'/'draft.html'
    try:
        for name in sys.argv[1:] or ['home', *games]:
            draft.write_text(picture(HOME, 3, 290) if name == 'home' else picture([name], 1, 590))
            page.goto(draft.as_uri())
            page.screenshot(path=draft.with_name(name+'.png'))
            print(name)
    finally:
        draft.unlink(missing_ok=True)
