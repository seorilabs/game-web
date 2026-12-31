"""AC-1, AC-6 and AC-7 for the board games. python3 tests/board_browser.py [game ...]: every part runs in its own browser, a few at a time."""
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649')
SHOTS = os.getenv('QA_SHOTS')
expect.set_options(timeout=10000) # A busy computer can stop a browser for seconds.
HANGUL = re.compile('[가-힣]')
SPOTS = re.compile(r'[a-o]\d+')
# moves: a game in progress. win: a whole game for two that the first side wins. name: what the pages call it.
GAMES = {
    'gomoku': {'name': ('오목', 'Gomoku'), 'stones': True, 'moves': 'h8 i9 h9 h10 i8 g8', 'win': 'h8 a1 i8 b1 j8 c1 k8 d1 l8'},
    'chess': {'name': ('체스', 'Chess'), 'stones': False, 'moves': 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5', 'win': 'f2f3 e7e5 g2g4 d8h4'},
    'janggi': {'name': ('장기', 'Janggi'), 'stones': False, 'options': {'setup': [3, 3]}, 'moves': 'h1g3 b10c8 h3e3 b8e8 a4b4 i7h7',
               'win': 'e2d3 e7f7 i4h4 g7g6 b3e3 e9f8 i1i7 g6h6 i7f7'},
}
SIZES = [(320, 568, 16), (390, 844, 16), (768, 1024, 16), (1280, 800, 16), (844, 390, 16), (568, 320, 16), (390, 844, 24), (320, 568, 24)]


class Player:
    def __init__(self, browser, game, lang='ko', touch=False, size=(390, 844), context=None, **more):
        self.game, self.touch, self.key = game, touch, 'seori:board:v1:'+game
        self.url = ORIGIN+('/ko' if lang == 'ko' else '')+f'/play/{game}/'
        self.context = context or browser.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=touch,
                                                      locale='ko-KR' if lang == 'ko' else 'en-US', reduced_motion='reduce', **more)
        self.p, self.errors = self.context.new_page(), []
        self.p.set_default_timeout(8000)
        self.p.on('pageerror', lambda e: self.errors.append(str(e)))

    def go(self):
        self.p.goto(self.url)
        self.p.locator('#play:not([hidden]) #board, #choices [data-act=start]').first.wait_for()
        return self.ready()

    def ready(self):
        self.p.wait_for_function('performance.now()>600')  # A page just opened does not take a press any sooner.
        return self

    def near(self, selector, below):
        # A press that just misses, and then the one that was meant.
        box = self.p.locator(selector).last.bounding_box()
        x, y, h, miss = box['x']+box['width']/2, box['y'], box['height'], 18 if self.touch else 8  # A finger reaches further.
        for at in ((y+h+miss, y+h-8) if below else (y-miss, y+8)):
            self.p.touchscreen.tap(x, at) if self.touch else self.p.mouse.click(x, at)
            self.p.wait_for_timeout(100)

    def twice(self, selector):
        # Quick presses in one place, whatever is there by the second.
        box = self.p.locator(selector).last.bounding_box()
        for _ in range(2):
            at = box['x']+box['width']/2, box['y']+box['height']/2
            self.p.touchscreen.tap(*at) if self.touch else self.p.mouse.click(*at)
            self.p.wait_for_timeout(80)
        self.p.wait_for_timeout(520)

    def saved(self):
        return json.loads(self.p.evaluate('k=>localStorage.getItem(k)', self.key) or 'null')

    def store(self, value):
        self.p.evaluate('([k,v])=>localStorage.setItem(k,v)', [self.key, value if isinstance(value, str) else json.dumps(value)])

    def press(self, selector):
        spot = self.p.locator(selector)
        spot.tap() if self.touch else spot.click()

    def act(self, name):
        if self.p.locator('#sheet[data-page=end][open]').count():
            self.p.wait_for_timeout(300)  # Any sooner, a press was aimed at what was there before.
        self.press(f'#sheet [data-act={name}]' if self.p.locator('#sheet[open]').count() else f'[data-act={name}]:visible')

    def begin(self, foe, side=0):
        self.press(f'[data-set=foe][data-value="{foe}"]')
        if foe != 3:
            self.press(f'[data-set=side][data-value="{side}"]')
        self.act('start')
        self.p.wait_for_timeout(650)  # A tap in the same place any sooner is half of a double tap.

    def play(self, move):
        if GAMES[self.game]['stones']:
            self.press(f'[data-spot={move}]')
            if self.touch:
                self.act('place')
            return
        if move == 'rest':
            return self.act('rest')
        here, there = SPOTS.findall(move)
        self.press(f'[data-spot={here}]')
        expect(self.p.locator(f'[data-spot={there}]')).to_have_class('free')
        self.press(f'[data-spot={there}]')
        if move != here+there:
            self.press(f'[data-move={move}]')

    def moves(self):
        game = self.saved()['game']
        return game['moves'] if game else None

    def my_turn(self):
        expect(self.p.locator('#mine.on, #sheet[data-page=end][open]').first).to_be_visible()
        return not self.p.locator('#sheet[open]').count()

    def best(self):
        # The strongest level, asked from the page, plays for the visitor.
        return self.p.evaluate('''async([game,key])=>{
          const [{think},rules,{replay}]=await Promise.all([import(`/src/board/${game}/engine.mjs`),import(`/src/board/${game}/rules.mjs`),import('/src/board/save.mjs')])
          return think(replay(rules,JSON.parse(localStorage.getItem(key)).game),2,{limit:150})}''', [self.game, self.key])

    def close(self):
        assert not self.errors, self.errors
        self.context.close()


def fits(browser, game, size, lang):
    w, h, px = size
    s = Player(browser, game, lang, touch=w < 1000, size=(w, h))
    p = s.p
    p.add_init_script(f"document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='{px}px')")
    s.go()
    name = GAMES[game]['name'][lang == 'en']
    assert p.title().startswith(name+' - ')

    def check(what, whole):
        words = p.locator('body').inner_text().replace('한국어', '')
        assert not HANGUL.search(words) if lang == 'en' else HANGUL.search(words), (what, words)
        assert not re.search('undefined|null|NaN', words), (what, words)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), what
        small = p.evaluate('''()=>[...document.querySelectorAll('button,a')].filter(e=>!e.dataset.spot&&!e.disabled&&e.checkVisibility()).map(e=>[e.outerHTML.slice(0,70),e.getBoundingClientRect()])
          .filter(([,r])=>r.width<43.5||r.height<43.5).map(([e,r])=>e+r.width+'x'+r.height)''')
        assert not small, (what, small)
        cut = p.evaluate('''()=>[...document.querySelectorAll('.strip,.strip strong,.strip small,[data-act],[data-set],[data-set] strong,h1,h2,#hint')].filter(e=>e.checkVisibility()&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.outerHTML.slice(0,90))''')
        assert not cut, (what, cut)
        if whole:
            out = p.evaluate('''()=>['.strip#foe','#board','.strip#mine','#hint','#acts'].filter(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top<-1||r.bottom>innerHeight+1||r.left<-1||r.right>innerWidth+1})''')
            assert not out and p.evaluate('document.documentElement.scrollHeight<=innerHeight'), (what, out)
        if SHOTS:
            p.screenshot(path=f'{SHOTS}/{game}-{w}x{h}-{px}-{lang}-{what}.png')

    def shown(what, selector):
        # Every one of these can be pressed where it stands, right up to its edges, without scrolling.
        hidden = p.evaluate('''selector=>[...document.querySelectorAll(selector)].filter(e=>{const r=e.getBoundingClientRect();
          return [[.5,.5],[.1,.12],[.9,.88]].some(([x,y])=>!e.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)))}).map(e=>e.outerHTML.slice(0,80))''', selector)
        assert not hidden, (what, hidden)

    check('setup', False)
    if px == 16 and (game, h) != ('janggi', 320): # Its setups do not fit beside the rest on the lowest screen, so that one scrolls.
        shown('setup', '#choices button')
    # The largest text on the smallest phone scrolls. Everywhere else the whole table fits.
    s.store({'settings': {}, 'record': [], 'game': {'foe': 1, 'side': 0, 'options': GAMES[game].get('options', {}), 'moves': GAMES[game]['moves'].split()}})
    s.go()
    check('play', size != (320, 568, 24))
    s.press('#menu')
    check('menu', False)
    p.keyboard.press('Escape')
    s.act('resign')
    shown('resign', '#page button')
    s.act('give')
    expect(p.locator('#sheet[data-page=end]')).to_be_visible()
    check('end', False)
    shown('end', '#page button')
    s.act('close')
    check('over', size != (320, 568, 24))
    s.close()


def journey(browser, game, touch, lang):
    # From the home page to a finished game against the computer, then again and back home.
    s = Player(browser, game, lang, touch=touch)
    p = s.p
    p.goto(ORIGIN+('/ko/' if lang == 'ko' else '/'))
    p.locator(f'#boards a[href="play/{game}/"]').scroll_into_view_if_needed()
    s.press(f'#boards a[href="play/{game}/"]')
    p.wait_for_url(s.url)
    s.ready()
    s.begin(0)
    for turn in range(150):
        if not s.my_turn():
            break
        if turn == 1:
            before = s.moves()
            s.act('undo')
            assert s.moves() == before[:-2] and p.locator('#mine.on').count()
        s.play(s.best())
    expect(p.locator('#sheet-title')).to_have_text(re.compile('이겼어요!|You won!'))
    saved = s.saved()
    assert saved['game'] is None and saved['record'][0] == [1, 0, 0], saved
    s.act('close')
    expect(p.locator('#hint')).to_contain_text(re.compile('이겼어요!|You won!'))
    s.act('again')
    expect(p.locator('#mine.on')).to_be_visible()
    assert s.moves() == []
    s.press('.brand')
    p.wait_for_url(re.compile('/(ko/)?#boards$'))
    s.close()


def pair(browser, game):
    # Two people on one device: one move back at a time, no record, and the winner is named by side.
    s = Player(browser, game, 'en', touch=True).go()
    s.begin(3)
    win = GAMES[game]['win'].split()
    for move in win[:3]:
        s.play(move)
    s.act('undo')
    assert s.moves() == win[:2]
    for move in win[2:]:
        s.play(move)
    expect(s.p.locator('#sheet-title')).to_have_text(re.compile('^(Black|White|Cho|Han) wins\\.$'))
    assert s.saved()['record'] == [[0, 0, 0]]*3 and s.saved()['game'] is None
    s.act('close')
    s.press('#menu')
    s.act('fresh')
    expect(s.p.locator('#sheet')).not_to_be_visible()
    expect(s.p.locator('[data-act=start]')).to_be_visible()
    s.close()


def keys(browser, game):
    s = Player(browser, game, 'ko').go()
    p = s.p
    s.press('[data-set=foe][data-value="3"]')

    def enter(selector):
        p.locator(selector).focus()
        p.keyboard.press('Shift') # Reaching it takes a Tab, so this Enter is not the second half of a double press.
        p.keyboard.press('Enter')

    enter('[data-act=start]')
    # Each step leaves the focus somewhere useful: on the board, back on the board, and on the start button.
    on_board = 'document.activeElement.matches("#cells button")'
    assert p.evaluate(on_board)
    enter('[data-act=resign]')
    p.keyboard.press('Escape')
    assert p.evaluate('document.activeElement.dataset.act') == 'resign'
    enter('#menu')
    enter('[data-act=fresh]')
    enter('#sheet [data-act=leave]')
    assert p.evaluate('document.activeElement.matches("[data-set=foe][aria-pressed=true]")')
    enter('[data-act=start]')
    assert p.evaluate(on_board)
    columns = p.evaluate('i=>[...document.querySelectorAll("[data-spot]")].findIndex(e=>e.offsetTop>document.querySelector("[data-spot]").offsetTop)', 0)

    def walk(to):
        here, there = p.evaluate('''to=>{const all=[...document.querySelectorAll('[data-spot]')],on=all.find(e=>e.tabIndex===0);on.focus();return [all.indexOf(on),all.findIndex(e=>e.dataset.spot===to)]}''', to)
        p.keyboard.press('Shift')
        for key, n in (('ArrowRight', there % columns-here % columns), ('ArrowDown', there//columns-here//columns)):
            for _ in range(abs(n)):
                p.keyboard.press(key if n > 0 else {'ArrowRight': 'ArrowLeft', 'ArrowDown': 'ArrowUp'}[key])
        assert p.evaluate('document.activeElement.dataset.spot') == to

    for i, move in enumerate(GAMES[game]['win'].split()):
        if GAMES[game]['stones']:
            walk(move)
            p.keyboard.press(('Enter', 'Space')[i % 2])
        else:
            for spot in SPOTS.findall(move):
                walk(spot)
                p.keyboard.press(('Enter', 'Space')[i % 2])
        assert p.locator('[data-spot][tabindex="0"]').count() == 1
    expect(p.locator('#sheet-title')).to_contain_text('이겼어요')
    p.keyboard.press('Escape')
    expect(p.locator('#sheet')).not_to_be_visible()
    s.close()


def thinking(browser, game):
    # Taking back, leaving and resigning while the computer is still working never lets an old answer through.
    s = Player(browser, game, 'ko').go()
    p = s.p
    first = GAMES[game]['moves'].split()[0]
    s.begin(2)
    s.play(first)
    expect(p.locator('#foe .dots')).to_be_visible()
    s.act('undo')
    assert s.moves() == []
    p.wait_for_timeout(2500)
    assert s.moves() == [] and p.locator('#mine.on').count()
    s.play(first)
    s.press('#menu')
    s.act('fresh')
    s.act('close')
    expect(p.locator('#mine.on')).to_be_visible()
    s.play(s.best())
    s.press('#menu')
    s.act('fresh')
    s.act('leave')
    p.wait_for_timeout(2500)
    expect(p.locator('[data-act=start]')).to_be_visible()
    # A game that was given up does not come back.
    s.go()
    expect(p.locator('[data-act=start]')).to_be_visible()
    s.begin(2, 1)
    expect(p.locator('#mine.on')).to_be_visible()
    assert len(s.moves()) == 1 and p.locator('[data-act=undo]').is_disabled()
    s.act('resign')
    s.act('close')
    s.act('resign')
    s.act('give')
    expect(p.locator('#sheet-title')).to_have_text('올빼미가 이겼어요.')
    expect(p.locator('#hint')).to_contain_text('기권')
    assert s.saved()['record'][2] == [0, 0, 1]
    s.close()


def returning(browser, game):
    # The same position, turn and opponent after a reload, in either language, and the record is not counted twice.
    s = Player(browser, game, 'ko').go()
    p = s.p
    if p.locator('[data-set=mark]').count(): # Until it is chosen, each language starts with its own kind of pieces.
        s.press('[data-set=mark][data-value="0"]')
    s.begin(1)
    s.play(GAMES[game]['moves'].split()[0])
    expect(p.locator('#mine.on')).to_be_visible()
    moves, art = s.moves(), 'document.querySelector("#art").innerHTML'
    p.reload()
    expect(p.locator('#mine.on')).to_be_visible()
    s.ready()
    before = p.evaluate(art)
    assert s.moves() == moves and '너구리' in p.locator('#foe').inner_text()
    p.locator('#language').click()
    p.wait_for_url(ORIGIN+f'/play/{game}/')
    s.ready()
    assert 'Raccoon' in p.locator('#foe').inner_text() and p.evaluate(art) == before and s.moves() == moves
    assert not HANGUL.search(p.locator('#play').inner_text())
    s.press('#menu')
    assert not HANGUL.search(p.locator('#sheet').inner_text().replace('한국어', ''))
    p.keyboard.press('Escape')
    # Reloading while the computer thinks asks it again.
    s.store({**s.saved(), 'game': {'foe': 2, 'side': 0, 'options': GAMES[game].get('options', {}), 'moves': GAMES[game]['moves'].split()[:5]}})
    p.goto(ORIGIN+f'/play/{game}/')
    expect(p.locator('#mine.on')).to_be_visible()
    assert len(s.moves()) == 6
    # Another tab.
    other = Player(browser, game, 'en', context=s.context).go()
    for each in (s, other):
        each.act('resign')
        each.act('give')
        expect(each.p.locator('#sheet[data-page=end]')).to_be_visible()
    assert s.saved()['record'][2] == [0, 0, 2]
    other.p.reload()
    assert 'Hard0W 0D 2L' in other.p.locator('[data-set=foe][data-value="2"]').inner_text().replace('\n', '')
    assert not other.errors
    s.close()


def trouble(browser, game):
    s = Player(browser, game, 'ko').go()
    for broken in ('{', '[]', json.dumps({'settings': 3, 'record': [[4, 1, 2], 'x'], 'game': {'foe': 1, 'side': 0, 'moves': ['zz']}})):
        s.store(broken)
        s.go()
        expect(s.p.locator('[data-act=start]')).to_be_visible()
    expect(s.p.locator('[data-set=foe][data-value="0"]')).to_contain_text('4승 1무 2패')
    s.close()

    for blocked in ("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})", "Storage.prototype.setItem=()=>{throw Error('full')}"):
        s = Player(browser, game, 'ko')
        s.p.add_init_script(blocked)
        s.go()
        s.begin(3)
        for move in GAMES[game]['win'].split()[:2]:
            s.play(move)
        expect(s.p.locator('#notice')).to_have_text('지금 탭에서만 기록을 볼 수 있어요.')
        assert s.p.evaluate('document.documentElement.scrollHeight<=innerHeight')
        s.close()

    # The search file cannot load, then it can. After that it goes silent.
    s = Player(browser, game, 'ko')
    p, mode = s.p, ['fail']
    s.context.route('**/src/board/brain.mjs', lambda route: route.abort() if mode[0] == 'fail' else
                    route.fulfill(content_type='text/javascript', body='onmessage=()=>{}') if mode[0] == 'silent' else route.continue_())
    s.go()
    s.begin(1)
    s.play(GAMES[game]['moves'].split()[0])
    expect(p.locator('#hint')).to_contain_text('컴퓨터가 답하지 못했어요')
    assert len(s.moves()) == 1
    mode[0] = 'work'
    p.wait_for_timeout(300)  # It has just taken the place of other buttons.
    s.act('retry')
    expect(p.locator('#mine.on')).to_be_visible()
    assert len(s.moves()) == 2
    mode[0] = 'silent'
    s.go()
    p.clock.install()
    p.clock.run_for(700)  # This clock starts again from zero.
    s.play(s.best())
    p.clock.fast_forward(9000)
    expect(p.locator('#foe .dots')).to_be_visible()
    p.clock.fast_forward(1500)
    expect(p.locator('[data-act=retry]')).to_be_visible()
    p.clock.run_for(300)
    s.act('undo')
    assert len(s.moves()) == 2 and p.locator('#mine.on').count()
    s.close()


def settings(browser, game):
    # Choices, sound and the visit statistics stay where they were put.
    s = Player(browser, game, 'ko').go()
    p = s.p
    s.press('[data-set=foe][data-value="2"]')
    s.press('[data-set=side][data-value="1"]')
    s.press('#menu')
    s.act('sound')
    assert p.evaluate('localStorage.getItem("seori:mini:sound")') == 'off'
    s.act('close')
    p.locator('#setup #stats-no').click()
    p.reload()
    for chosen in ('[data-set=foe][data-value="2"]', '[data-set=side][data-value="1"]'):
        expect(p.locator(chosen)).to_have_attribute('aria-pressed', 'true')
    s.ready().act('start')
    expect(p.locator('#mine.on')).to_be_visible()
    s.press('#menu')
    expect(p.locator('#sheet #stats-open')).to_be_visible()
    expect(p.locator('#sheet [data-act=sound]')).to_have_text('소리 켜기')
    # Every link leads somewhere in both languages, the ones the script writes included.
    for start in ('/ko', ''):
        p.goto(f'{ORIGIN}{start}/play/{game}/')
        s.ready().press('#menu')
        links = [link for link in p.locator('a').evaluate_all('all=>all.map(a=>a.href)') if link.startswith(ORIGIN)]
        assert any('licenses' in link for link in links)
        assert [link for link in links if not p.request.get(link).ok] == []
    s.close()


def senses(browser, game):
    # Large text, a screen reader's live region, reduced motion, and buttons that hold still while the computer moves.
    first = GAMES[game]['moves'].split()[0]
    for lang in ('ko', 'en'):
        s = Player(browser, game, lang)
        p = s.p
        p.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='24px');Storage.prototype.setItem=()=>{throw Error('full')}")
        s.context.route('**/src/board/brain.mjs', lambda route: route.abort())
        s.go()
        s.begin(1)
        s.play(first)
        expect(p.locator('[data-act=retry]')).to_be_visible()
        expect(p.locator('#news')).to_contain_text(re.compile('컴퓨터가 답하지 못했어요|No answer came'))
        assert p.evaluate('document.documentElement.scrollHeight<=innerHeight'), lang
        s.press('#menu')
        s.act('fresh')
        s.act('leave')
        assert p.evaluate('(r=>r.top>=0&&r.bottom<=innerHeight)(document.activeElement.getBoundingClientRect())')
        s.close()
    # The board stays where it is while the computer thinks, however large the text.
    for lang, w, h, px in (('en', 320, 568, 24), ('en', 360, 740, 24), ('ko', 375, 667, 24), ('en', 360, 640, 24), ('ko', 430, 600, 24), ('en', 390, 844, 24), ('ko', 390, 844, 20), ('en', 390, 844, 16)):
        s = Player(browser, game, lang, size=(w, h))
        s.p.add_init_script(f"document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='{px}px')")
        s.context.route('**/src/board/brain.mjs', lambda route: route.fulfill(content_type='text/javascript', body=''))
        s.go()
        for foe in (0, 1, 2):
            tops = []
            for moves in (2, 1):
                s.store({'settings': {}, 'record': [], 'game': {'foe': foe, 'side': 0, 'options': {'setup': [3, 3]} if game == 'janggi' else {}, 'moves': GAMES[game]['moves'].split()[:moves]}})
                s.go()
                assert s.p.locator('#foe .dots').count() == 2 - moves
                tops.append(s.p.evaluate('scrollY+document.querySelector("#board").getBoundingClientRect().top'))
            assert w == 320 or s.p.evaluate('document.documentElement.scrollHeight<=innerHeight'), (lang, w, px, foe) # Only the narrowest scrolls.
            # A hint of two lines does not move it either: here the end of the game, below the computer giving no answer.
            s.act('resign')
            s.act('give')
            s.act('close')
            tops.append(s.p.evaluate('scrollY+document.querySelector("#board").getBoundingClientRect().top'))
            assert max(tops) - min(tops) < .5, (lang, w, px, foe, tops)
            assert w == 320 or s.p.evaluate('document.documentElement.scrollHeight<=innerHeight'), (lang, w, px, foe, 'end')
        s.context.unroute('**/src/board/brain.mjs')
        s.context.route('**/src/board/brain.mjs', lambda route: route.abort())
        s.store({'settings': {}, 'record': [], 'game': {'foe': 1, 'side': 0, 'options': {'setup': [3, 3]} if game == 'janggi' else {}, 'moves': GAMES[game]['moves'].split()[:1]}})
        s.go()
        s.p.locator('#acts [data-act=retry]').wait_for()
        tops.append(s.p.evaluate('scrollY+document.querySelector("#board").getBoundingClientRect().top'))
        assert abs(tops[-1] - tops[0]) < .5, (lang, w, px, 'stuck', tops)
        s.close()
    s = Player(browser, game, 'ko', size=(568, 320)).go()
    p = s.p
    s.begin(2)
    s.play(first)
    expect(p.locator('#foe .dots')).to_be_visible()
    assert p.evaluate('document.getAnimations().length') == 0
    s.press('#menu')
    p.evaluate('document.querySelector("#sheet").scrollTop=200')
    expect(p.locator('#mine.on')).to_be_visible()
    assert p.evaluate('document.querySelector("#sheet").scrollTop') == 200
    p.keyboard.press('Escape')
    expect(p.locator('#sheet')).not_to_be_visible()
    s.play(s.best())
    p.locator('[data-act=resign]').hover()
    p.mouse.down()
    expect(p.locator('#mine.on')).to_be_visible()
    p.mouse.up()
    expect(p.locator('#sheet[data-page=resign]')).to_be_visible()
    # Pressing twice still shows the result, and the last move is named on the board.
    p.locator('[data-act=give]').dblclick()
    expect(p.locator('#sheet[data-page=end]')).to_be_visible()
    assert s.saved()['record'][2] == [0, 0, 1]
    expect(p.locator('#news')).to_contain_text('올빼미가 이겼어요. 내가 기권했어요.')
    assert '전적' in p.evaluate('document.querySelector("#sheet").getAttribute("aria-describedby").split(" ").map(id=>document.getElementById(id).textContent).join(" ")')
    assert p.locator('[data-spot][aria-label$="마지막 수"]').count() == 1
    # A double click on Play again or Start is not a move.
    p.wait_for_timeout(300)
    p.locator('[data-act=again]').last.dblclick()
    expect(p.locator('#sheet')).not_to_be_visible()
    assert s.moves() == [] and p.locator('#cells [aria-label*="골랐어요"]').count() == 0
    s.press('#menu')
    s.act('fresh')
    s.act('leave')
    p.locator('[data-act=start]').dblclick()
    assert s.moves() == []
    s.close()
    # Your own move is seen moving while the computer thinks. A window opened by a double press stays open,
    # and closing one gives the keyboard its place back.
    c = browser.new_context(viewport={'width': 1280, 'height': 800}, locale='ko-KR')
    s = Player(browser, game, 'ko', context=c).go()
    p = s.p
    s.begin(2)
    s.play(first)
    expect(p.locator('#foe .dots')).to_be_visible()
    assert p.locator('#art :is(.drop,.slide)').count() == 1
    expect(p.locator('#mine.on')).to_be_visible()
    for button in ('[data-act=resign]', '#menu'):
        s.twice(button)
        expect(p.locator('#sheet')).to_be_visible()
        # Dragging from inside the window to outside it, or back in, is not pressing outside.
        for start, stop in ((None, (5, 795)), ((5, 795), None)):
            box = p.locator('#sheet button').last.bounding_box()
            inside = (box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
            p.mouse.move(*(start or inside))
            p.mouse.down()
            p.mouse.move(*(stop or inside), steps=4)
            p.mouse.up()
            p.wait_for_timeout(100)
            expect(p.locator('#sheet')).to_be_visible()
        p.mouse.click(5, 795)
        expect(p.locator('#sheet')).not_to_be_visible()
        p.locator(button).click()
        p.keyboard.press('Escape')
        expect(p.locator('#sheet')).not_to_be_visible()
        p.wait_for_function('b=>document.activeElement.matches(b+",#cells button")', arg=button, timeout=1500)
    s.close()
    # Only what has just appeared is protected. A press right after one that missed counts, and so does a press after waiting.
    for touch in (False, True):
        s = Player(browser, game, 'ko', touch=touch).go()
        p = s.p
        s.press('[data-set=foe][data-value="3"]')
        s.act('start') if touch else s.near('[data-act=start]', below=False)  # A finger that near an opponent picks that one.
        expect(p.locator('#play')).to_be_visible()
        p.wait_for_timeout(650)
        options = s.saved()['game']['options']
        s.store({**s.saved(), 'game': {'foe': 3, 'side': 0, 'options': options, 'moves': GAMES[game]['moves'].split()[:2]}})
        s.go()
        s.near('#acts [data-act=undo]', below=True)
        assert len(s.moves()) == 1
        # The result has its own first button, whatever window it takes the place of.
        s.act('resign')
        p.evaluate('document.querySelector("[data-act=give]").click();document.querySelector("#menu").onclick()')
        assert p.locator('#sheet[data-page=menu]').count()
        expect(p.locator('#sheet[data-page=end]')).to_be_visible()
        assert p.evaluate('document.activeElement.dataset.act') == 'again'
        s.close()
    # The second half of a double press on the way in is not a move and does not lead back out, and a key held down is one press.
    s = Player(browser, game, 'ko').go()
    p = s.p
    s.store({'settings': {}, 'record': [], 'game': {'foe': 3, 'side': 0, 'options': options, 'moves': GAMES[game]['moves'].split()[:2]}})
    p.add_init_script('''new MutationObserver((_,o)=>{const it=document.querySelector('#cells .free')??document.querySelector('#cells button:last-child');if(it){o.disconnect();setTimeout(()=>{window.early=performance.now()<550;if(early){it.click();document.querySelector('.brand').click()}})}}).observe(document,{childList:true,subtree:true})''')
    s.go()
    assert p.url == s.url
    assert not p.evaluate('window.early') or len(s.moves()) == 2 and not p.locator('#cells [aria-label*="골랐어요"]').count()
    p.locator('#acts [data-act=resign]').focus()
    p.keyboard.down('Enter')
    p.wait_for_timeout(700)
    p.keyboard.down('Enter')
    expect(p.locator('#sheet[data-page=resign]')).to_be_visible()
    p.keyboard.up('Enter')
    s.close()
    # A phone held sideways with large text keeps a board worth touching, and nothing covers anything else.
    for lang in ('ko', 'en'):
        s = Player(browser, game, lang, size=(568, 320))
        p = s.p
        p.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='24px')")
        s.context.route('**/src/board/brain.mjs', lambda route: route.abort())
        s.go()
        s.store({'settings': {}, 'record': [], 'game': {'foe': 1, 'side': 0, 'options': options, 'moves': GAMES[game]['moves'].split()[:1]}})
        s.go()
        p.locator('#acts [data-act=retry]').wait_for()
        fits = lambda: p.evaluate('''()=>{const at=s=>document.querySelector(s).getBoundingClientRect(),hint=document.createRange(),d=document.documentElement,sheet=document.querySelector('#sheet')
          hint.selectNodeContents(document.querySelector('#hint')); const h=hint.getBoundingClientRect()
          return h.top>at('#foe').bottom-1&&h.bottom<at('#mine').top+1&&d.scrollWidth<=innerWidth&&at('#board').height>200&&(!sheet.open||sheet.scrollHeight<=sheet.clientHeight+1)}''')
        assert fits(), (lang, 'stuck')
        s.act('resign')
        s.act('give')
        p.locator('#sheet[data-page=end]').wait_for()
        assert fits(), (lang, 'result')
        s.act('close')
        assert fits(), (lang, 'end')
        # What was read out is not left behind in the other language.
        assert p.locator('#news').inner_text()
        s.press('#language')
        assert not p.locator('#news').inner_text()
        s.close()
    # On a slow line the page is drawn before its scripts arrive, and the way out does not take the second press then either.
    s = Player(browser, game, 'ko')
    p = s.p
    slow = lambda route: (time.sleep(.4), route.continue_())
    s.context.route('**/src/board/table.mjs', slow)
    p.add_init_script('''new MutationObserver((_,o)=>{const it=document.querySelector('[data-game] .brand');if(it){o.disconnect();window.early=performance.now()<550;if(early) it.click()}}).observe(document,{childList:true,subtree:true})''')
    s.go()
    assert p.url == s.url
    s.press('.brand')
    p.wait_for_url(re.compile('/ko/#boards$'))
    s.close()
    # Pressed twice, a button does what it does when pressed once. The second press never reaches what is behind it.
    for touch, size in ((False, (1280, 800)), (True, (390, 844)), (True, (320, 568))):
        s = Player(browser, game, 'ko', touch=touch, size=size).go()
        p = s.p
        still = lambda: s.moves() == [] and p.locator('#cells [aria-label*="골랐어요"]').count() == 0
        s.press('[data-set=foe][data-value="3"]')
        s.twice('[data-act=start]')
        assert still(), 'start'
        s.press('#menu')
        s.twice('#sheet [data-act=close]')
        assert still() and not p.locator('#sheet[open]').count(), 'close'
        s.press('#menu')
        s.act('fresh')
        assert p.evaluate('document.activeElement.dataset.act') == 'close'
        s.act('close')
        s.press('#menu')
        p.wait_for_timeout(600)
        s.twice('#sheet [data-act=fresh]')
        expect(p.locator('#sheet[data-page=quit]')).to_be_visible()
        s.twice('#sheet [data-act=close]')
        assert still(), 'keep playing'
        s.act('resign')
        s.twice('#sheet [data-act=give]')
        expect(p.locator('#sheet[data-page=end]')).to_be_visible()
        p.wait_for_timeout(500)
        s.twice('#sheet [data-act=again]')
        assert still(), 'again'
        s.press('#menu')
        s.act('fresh')
        p.wait_for_timeout(600)
        s.twice('#sheet [data-act=leave]')
        expect(p.locator('#choices [data-act=start]')).to_be_visible()
        # The same with the keyboard.
        p.locator('[data-act=start]').focus()
        p.keyboard.press('Enter')
        p.wait_for_timeout(150)
        p.keyboard.press('Enter')
        p.wait_for_timeout(300)
        assert still(), 'Enter'
        s.close()


def gomoku(browser, game):
    # A finger that missed can correct itself at once, even by one line on the smallest screen.
    s = Player(browser, game, 'ko', touch=True, size=(320, 568)).go()
    s.begin(3)
    for spot in ('h8', 'i8'):
        box = s.p.locator(f'[data-spot={spot}]').bounding_box()
        s.p.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
        s.p.wait_for_timeout(120)
    assert s.p.locator('#cells [aria-label*="골랐어요"]').get_attribute('data-spot') == 'i8'
    s.close()
    # Pressing one spot again and again while the computer thinks is not lost once it is your turn.
    s = Player(browser, game, 'ko').go()
    s.begin(2)
    s.play('h8')
    s.p.wait_for_timeout(650)
    for _ in range(30):
        s.p.locator('[data-spot=a1]').click()
        s.p.wait_for_timeout(250)
        if len(s.moves()) > 2:
            break
    assert s.moves()[2] == 'a1'
    # The first press on your turn counts, however soon it follows one that came too early.
    expect(s.p.locator('#foe .dots')).to_be_visible()
    late = s.p.evaluate('''()=>new Promise(done=>{let from=0;const spot=document.querySelector('[data-spot=o1]'),timer=setInterval(()=>{
      if(document.querySelector('#mine.on')) from||=performance.now()
      spot.click()
      if(from&&!spot.classList.contains('free')){ clearInterval(timer); done(performance.now()-from) }},100)})''')
    assert late < 300 and s.moves()[4] == 'o1', late
    s.close()
    # The computer wins while the visitor is being asked about resigning: one loss, for the reason it really ended.
    s = Player(browser, game, 'ko', touch=True)
    p = s.p
    # The computer takes its time, so the question is open before it wins.
    p.add_init_script('const post=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m){setTimeout(()=>post.call(this,m),1500)}')
    s.go()
    s.store({'settings': {}, 'record': [], 'game': {'foe': 2, 'side': 0, 'options': {}, 'moves': 'a1 h8 c2 i8 e1 j8 g2 k8'.split()}})
    s.go()
    s.play('o15')
    s.act('resign')
    expect(p.locator('#sheet[data-page=resign]')).to_be_visible()
    p.wait_for_function('!document.querySelector("#sheet").open')
    expect(p.locator('#sheet[data-page=end]')).to_contain_text('다섯 개를 먼저')
    assert s.saved()['record'][2] == [0, 0, 1]
    expect(p.locator('#news')).to_contain_text('올빼미가 이겼어요. 다섯 개를 먼저')
    # With the keyboard on a button that goes away, the focus moves to the board.
    for button in ('undo', 'resign'):
        s.store({'settings': {}, 'record': [], 'game': {'foe': 2, 'side': 0, 'options': {}, 'moves': 'a1 h8 c2 i8 e1 j8 g2 k8'.split()}})
        s.go()
        s.play('o15')
        p.locator(f'[data-act={button}]').focus()
        p.wait_for_function('document.activeElement.matches("#cells button")')
        expect(p.locator('#sheet[data-page=end]')).to_be_visible()
        p.keyboard.press('Escape')
        p.wait_for_function('document.activeElement.matches("#cells button")')
    # The computer wins just as a button is pressed. What takes its place, the result included, is not pressed instead.
    p.add_init_script('''new MutationObserver((_,o)=>{const it=document.querySelector('#sheet[data-page=end][open] [data-act=again]');if(it){o.disconnect();it.click()}}).observe(document,{attributes:true,childList:true,subtree:true})''')
    for button in ('undo', 'resign'):
        s.store({'settings': {}, 'record': [], 'game': {'foe': 2, 'side': 0, 'options': {}, 'moves': 'a1 h8 c2 i8 e1 j8 g2 k8'.split()}})
        s.go()
        s.play('o15')
        box = p.locator(f'[data-act={button}]').bounding_box()
        p.locator('#acts [data-act=again]').wait_for()
        p.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
        expect(p.locator('#sheet[data-page=end]')).to_be_visible()
        p.wait_for_timeout(400)
        expect(p.locator('#sheet[data-page=end]')).to_be_visible()
        assert s.saved()['record'][2] == [0, 0, 1] and p.locator('#acts :disabled').count() == 0
        s.act('close')
    # A spot that was only picked is not a stone.
    s.act('again')
    s.press('[data-spot=h8]')
    assert p.locator('#art .ghost').count() == 1
    s.act('resign')
    s.act('give')
    s.act('close')
    assert p.locator('#art .ghost').count() == 0
    s.close()


# Fourteen pieces taken by White and twelve by Black. After the last move Black is to think.
# Cho is in check and the kings face each other, with few pieces left.
FACING = 'h1f4 g7f7 e2e3 a7b7 i4h4 a10a4 i1i7 a4a1 i7h7 f10e10 h7h8 a1a8 h8b8 a8b8 b3b8 c10b8 h3h10 i10h10 d1d2 h10h4 e4e5 h4g4 f4c6 c7c6 g1i2 g4c4 e5f5 c4c1 i2h4 c1f1 f5g5 f1b1 e3f3 f7g7 h4f5 e9d8 d2d3 b1c1 f5g7 b8d7 f3e3 c1c3 g7h5 c3d3 e3d3 g10i9 g5g6 b7c7 g6g7 i9h7 g7h7 d7e5'.split()
PROMOTE = 'a2a4 b7b5 a4b5 a7a6 b5a6 c8b7 a6b7 b8c6'.split()  # Next, b7 takes a8.
TAKEN = ('b1c3 c7c6 h2h3 b7b5 c3b5 c6b5 e2e4 e7e5 g1e2 g8f6 h3h4 f6e4 b2b3 e4f2 a2a4 f2h1 a4b5 d8h4 g2g3 h1g3 a1a7 g3e2 e1e2 a8a7 '
         'c2c3 h4b4 c3b4 f8b4 b5b6 b4d2 b6a7 d2c1 d1c1 d7d6 a7b8b f7f5 b8d6 e5e4 c1c8 e8f7 c8f5 f7e8 f5e4 e8d7 e4h7 d7d6 h7g7').split()


def crowded(browser, game):
    # However many pieces were taken, each player's strip stays one row high and nothing runs over anything else.
    look = """()=>{const tall=e=>e.getBoundingClientRect().height>1.7*parseFloat(getComputedStyle(e).fontSize)
      return {over:[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth],bad:['#foe','#mine'].flatMap(id=>{
        const strip=document.querySelector(id),box=strip.getBoundingClientRect(),kids=[...strip.children].map(e=>e.getBoundingClientRect()),pile=[...strip.querySelectorAll('.pile svg')].map(e=>e.getBoundingClientRect()),taken=strip.querySelector('.taken')?.getBoundingClientRect()
        if(!taken) return []
        return [[...strip.querySelectorAll('strong,small,b')].some(tall)&&id+' wraps',strip.querySelector('div').scrollWidth>Math.ceil(kids[1].width)+1&&id+' name cut',kids.some((k,i)=>k.right>(kids[i+1]?.left??box.right)+.5)&&id+' overlap',pile.some(k=>k.width&&(k.left<taken.left-.5||k.right>(strip.querySelector('.taken b')?.getBoundingClientRect().left??taken.right)+.5))&&id+' pile',pile.length&&(strip.querySelector('.taken b')?.getBoundingClientRect().left??taken.right)-Math.max(...pile.map(k=>k.right))>9*parseFloat(getComputedStyle(document.documentElement).fontSize)/16&&id+' gap'].filter(Boolean)})}}"""
    for lang in ('ko', 'en'):
        for w, h, px in ((320, 568, 16), (320, 568, 24), (340, 740, 24), (360, 740, 24), (360, 740, 16), (390, 844, 16), (390, 844, 24), (412, 915, 16), (568, 320, 16), (640, 400, 24), (844, 390, 16), (768, 1024, 16), (1280, 800, 16)):
            s = Player(browser, game, lang, size=(w, h))
            s.p.add_init_script(f"document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='{px}px')")
            s.context.route('**/src/board/brain.mjs', lambda route: route.fulfill(content_type='text/javascript', body=''))  # The computer stays thinking.
            s.go()
            large = px == 24 and w < 390  # There the page may scroll down.
            for foe in (0, 1, 2) if large else (1,):
                for moves in ('e2e4 d7d5 g1f3 d5e4'.split(), 'e2e4 d7d5 e4d5'.split(), TAKEN[:12], TAKEN[:30], TAKEN[:46], TAKEN[:47]):
                    s.store({'settings': {}, 'record': [], 'game': {'foe': foe, 'side': 0, 'options': {}, 'moves': moves}})
                    s.go()
                    seen = s.p.evaluate(look)
                    assert (large or seen['over'][0] <= 0) and seen['over'][1] == 0 and not seen['bad'], (lang, w, h, px, foe, len(moves), seen)
            # All four choices of a promotion are whole, two by two where there is room.
            s.store({'settings': {}, 'record': [], 'game': {'foe': 3, 'side': 0, 'options': {}, 'moves': PROMOTE}})
            s.go()
            s.press('[data-spot=b7]')
            s.press('[data-spot=a8]')
            cut, rows = s.p.evaluate('''()=>{const box=document.querySelector('#sheet').getBoundingClientRect(),all=[...document.querySelectorAll('#sheet [data-move]')],at=all.map(e=>e.getBoundingClientRect())
              return [all.filter((e,i)=>at[i].left<box.left+8||at[i].right>box.right-8||e.scrollWidth>e.clientWidth+1).length,new Set(at.map(r=>r.top)).size]}''')
            assert not cut and rows in ((2, 4) if px == 24 else (2,)), (lang, w, h, px, cut, rows)
            s.close()


def chess(browser, game):
    crowded(browser, game)
    # Picking, changing and dropping a piece, the turned board, castling, promotion, check and what was taken.
    s = Player(browser, game, 'ko').go()
    p = s.p
    s.begin(3)
    for spot, free in (('e2', 2), ('g1', 2), ('g1', 0), ('e7', 0), ('a1', 0)):
        p.wait_for_timeout(650)
        s.press(f'[data-spot={spot}]')
        assert p.locator('#cells .free').count() == free, spot
    expect(p.locator('#hint')).to_have_text('이 말은 지금 움직일 수 없어요.')
    p.keyboard.press('Escape')
    expect(p.locator('#hint')).to_have_text('옮길 말을 누르세요.')
    p.locator('[data-spot=e2]').dblclick()
    assert p.locator('#cells .free').count() == 2
    p.keyboard.press('Escape')
    for move in 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1'.split():
        s.play(move)
    assert [p.locator(f'[data-spot={at}]').get_attribute('aria-label') for at in ('f1', 'g1', 'h1')] == ['f1, 백 룩', 'g1, 백 킹, 마지막 수', 'h1, 빈칸']
    expect(p.locator('#news')).to_contain_text('킹 e1에서 g1, 캐슬링')
    s.act('undo')
    assert p.locator('[data-spot=h1]').get_attribute('aria-label') == 'h1, 백 룩'
    s.store({'settings': {}, 'record': [], 'game': {'foe': 3, 'side': 0, 'options': {}, 'moves': PROMOTE}})
    s.go()
    expect(p.locator('#mine .taken')).to_have_attribute('aria-label', '잡은 말: 비숍, 폰, 폰, +5')
    s.press('[data-spot=b7]')
    p.locator('[data-spot=a8]').dblclick(delay=20)
    p.wait_for_timeout(300)
    s.act('close')
    assert s.moves()[-1] == 'b8c6'
    s.press('[data-spot=b7]')
    p.wait_for_timeout(650)
    s.play('b7a8n')
    expect(p.locator('[data-spot=a8]')).to_have_attribute('aria-label', 'a8, 백 나이트, 마지막 수')
    assert p.evaluate('document.activeElement.matches("#cells button")')
    s.play('d8a8')
    for move in 'e2e4 e7e6 d1h5 a8b8'.split():
        s.play(move)
    s.play('h5f7')
    expect(p.locator('#hint')).to_have_text('체크예요! 킹을 지키세요.')
    assert '체크' in p.locator('#news').inner_text()
    s.press('#menu')
    s.act('fresh')
    s.act('leave')
    # Playing Black, the board is turned around and Black sits at the bottom.
    s.begin(0, 1)
    expect(p.locator('#mine.on')).to_be_visible()
    top, low = (p.locator(f'[data-spot={at}]').bounding_box() for at in ('h1', 'a8'))
    assert top['x'] < low['x'] and top['y'] < low['y']
    s.play(s.best())
    expect(p.locator('#mine.on')).to_be_visible()
    assert len(s.moves()) == 3
    s.close()


def janggi(browser, game):
    # Setups, both kinds of pieces, resting, points, facing kings, a third repetition and the turned board.
    s = Player(browser, game, 'ko').go()
    p = s.p
    label = lambda at: p.locator(f'[data-spot={at}]').get_attribute('aria-label').split(', ')[1]
    theirs = p.locator('.theirs').inner_text().split(': ')[1]
    s.press('[data-set=setup][data-value="0"]')
    s.begin(1)
    assert [label(at) for at in ('b1', 'c1', 'g1', 'h1')] == ['초 '+n for n in '상마상마']
    assert [label(at) for at in ('h10', 'g10', 'c10', 'b10')] == ['한 '+n for n in theirs]
    assert p.locator('#art text').count() == 32
    s.press('#menu')
    s.press('#sheet [data-set=mark][data-value="1"]')
    s.act('close')
    assert p.locator('#art text').count() == 0
    s.press('#menu')
    s.act('fresh')
    s.act('leave')
    # Two people: each side has its own setup.
    s.press('[data-set=foe][data-value="3"]')
    s.press('[data-set=setup][data-value="2"]')
    s.press('[data-set=other][data-value="1"]')
    s.act('start')
    assert [label(at) for at in ('b1', 'c1', 'g1', 'h1')] == ['초 상', '초 마', '초 마', '초 상']
    assert [label(at) for at in ('h10', 'g10', 'c10', 'b10')] == ['한 마', '한 상', '한 마', '한 상']
    s.play('a4a5')
    s.play('a7a6')
    s.play('a5a6')
    assert '71.5' in p.locator('#foe').inner_text() and '72' in p.locator('#mine').inner_text()
    s.act('rest')
    expect(p.locator('#hint')).to_have_text('상대가 쉬었어요. 나도 쉬면 점수로 끝나요.')
    s.act('undo')
    # Pressed twice by mistake, it is one side resting and not both.
    s.twice('[data-act=rest]')
    assert s.moves()[3:] == ['rest'] and not p.locator('#sheet[open]').count()
    s.act('rest')
    expect(p.locator('#sheet-title')).to_have_text('초가 이겼어요.')
    expect(p.locator('#sheet')).to_contain_text('두 쪽이 잇달아 쉬었어요. 초 72점, 한 71.5점이에요.')
    s.act('close')
    # The third time is marked and explained instead of being offered.
    s.store({'settings': {}, 'record': [], 'game': {'foe': 3, 'side': 0, 'options': {'setup': [3, 3]}, 'moves': 'a1a2 a10a9 a2a1 a9a10 a1a2 a10a9 a2a1'.split()}})
    s.go()
    s.press('[data-spot=a9]')
    expect(p.locator('#hint')).to_contain_text('같은 국면이 세 번째')
    assert not p.locator('[data-spot=a10].free').count() and '둘 수 없어요' in p.locator('[data-spot=a10]').get_attribute('aria-label')
    s.press('[data-spot=a10]')
    expect(p.locator('#hint')).to_contain_text('같은 국면이 세 번째')
    p.keyboard.press('Escape')
    # Playing Han, the board is turned around.
    s.press('#menu')
    s.act('fresh')
    s.act('leave')
    s.begin(0, 1)
    expect(p.locator('#mine.on')).to_be_visible()
    top, low = (p.locator(f'[data-spot={at}]').bounding_box() for at in ('i1', 'a10'))
    assert top['x'] < low['x'] and top['y'] < low['y']
    s.play(s.best())
    expect(p.locator('#mine.on')).to_be_visible()
    assert len(s.moves()) == 3
    # In check with the kings face to face, both have to be answered, and the hint says so. The score is never split over two lines.
    for w in (360, 375, 390):
        p.set_viewport_size({'width': w, 'height': 844})
        s.store({'settings': {}, 'record': [], 'game': {'foe': 3, 'side': 0, 'options': {'setup': [2, 2]}, 'moves': FACING}})
        s.go()
        expect(p.locator('#hint')).to_contain_text('장군이고 빅장이에요')
        s.play('d3d2')
        expect(p.locator('#sheet-title')).to_have_text('한이 이겼어요.')
        assert p.evaluate('[...document.querySelectorAll(".whole")].map(e=>e.getClientRects().length)') == [1]*4
    s.close()
    # Large text on a narrow screen never breaks a name in two.
    for lang in ('ko', 'en'):
        for w, h in ((320, 568), (360, 740), (390, 844), (568, 320)):
            s = Player(browser, game, lang, size=(w, h))
            s.p.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='24px')")
            s.context.route('**/src/board/brain.mjs', lambda route: route.fulfill(content_type='text/javascript', body=''))
            s.go()
            for foe in (0, 1, 2, 3):
                s.store({'settings': {}, 'record': [], 'game': {'foe': foe, 'side': 0, 'options': {'setup': [3, 3]}, 'moves': ['a4a5']}})
                s.go()
                bad = s.p.evaluate('''()=>[...document.querySelectorAll('.strip strong')].filter(e=>e.getBoundingClientRect().height>1.7*parseFloat(getComputedStyle(e).fontSize)).map(e=>e.textContent)''')
                assert not bad, (lang, w, h, foe, bad)
            s.close()
    # The longest hints and result fit the smallest screens with large text too.
    for w, h in ((568, 320), (320, 568), (360, 740), (412, 640)):
        s = Player(browser, game, 'en', size=(w, h))
        p = s.p
        p.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='24px')")
        s.go()
        tops = []
        for setup, moves in (([3, 3], []), ([3, 3], 'a1a2 a10a9 a2a1 a9a10 a1a2 a10a9 a2a1'.split()), ([2, 2], FACING)):
            s.store({'settings': {}, 'record': [], 'game': {'foe': 3, 'side': 0, 'options': {'setup': setup}, 'moves': moves}})
            s.go()
            if len(moves) == 7:
                s.press('[data-spot=a9]')
            tops.append(p.evaluate('scrollY+document.querySelector("#board").getBoundingClientRect().top'))
            assert w == 320 or h == 320 or p.evaluate('document.documentElement.scrollHeight<=innerHeight'), (w, h, len(moves))
        s.play('d3d2')
        p.locator('#sheet[data-page=end]').wait_for()
        assert p.evaluate('document.querySelector("#sheet").scrollHeight<=document.querySelector("#sheet").clientHeight+1'), w
        assert max(tops) - min(tops) < 1, (w, tops)
        s.close()
    # Resting on the first move only passes the turn, and the narrowest screen has room for all of it.
    s = Player(browser, game, 'en', size=(320, 568)).go()
    p = s.p
    s.begin(1)
    s.act('rest')
    expect(p.locator('#foe .dots')).to_be_visible()
    assert p.evaluate('document.documentElement.scrollHeight<=innerHeight')
    expect(p.locator('#mine.on')).to_be_visible()
    assert s.moves()[0] == 'rest' and s.moves()[1] != 'rest'
    s.close()


def run(job):
    engine, check, args = job
    with sync_playwright() as w:
        browser = getattr(w, engine).launch()
        try:
            check(browser, *args)
        except Exception as error:
            return f'{engine} {check.__name__} {args}: {type(error).__name__} {str(error)[:1500]}'
        finally:
            browser.close()
    return None


if __name__ == '__main__':
    jobs = []
    for engine in os.getenv('BROWSER', 'chromium,webkit').split(','):
        for game in sys.argv[1:] or GAMES:
            jobs += [(engine, fits, (game, size, lang)) for size in SIZES for lang in ('ko', 'en')]
            jobs += [(engine, journey, (game, True, 'ko')), (engine, journey, (game, False, 'en'))]
            jobs += [(engine, check, (game,)) for check in (pair, keys, thinking, returning, trouble, settings, senses)]
            jobs += [(engine, only, (game,)) for only in (gomoku, chess, janggi) if only.__name__ == game]
    with ThreadPoolExecutor(4) as pool:
        failed = [line for line in pool.map(run, jobs) if line]
    print('\n'.join(failed) or f'{len(jobs)} parts ok')
    sys.exit(bool(failed))
