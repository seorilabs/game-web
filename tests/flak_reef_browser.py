"""Build with scripts/build.mjs, serve it and point GAME_ORIGIN to that origin.
Every journey uses the published page and real input. Later waves start from a saved run made by the game's own rules.
  python3 tests/flak_reef_browser.py [chromium|webkit] [journey ...]
Run the two engines side by side to save time."""
import json
import os
import re
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649').rstrip('/')
SHOTS = os.getenv('QA_SHOTS')
KEY = 'seori:flak-reef:v1'
GAME = '/play/flak-reef/'
HANGUL = re.compile('[가-힣]')


class Player:
    def __init__(self, browser, errors, size=(1280, 720), touch=False, lang='en', **more):
        self.context = browser.new_context(locale='en-US', viewport={'width': size[0], 'height': size[1]}, has_touch=touch, **more)
        self.page = self.context.new_page()
        self.page.set_default_timeout(9000)
        self.page.on('pageerror', lambda e: errors.append(str(e)))
        self.touch, self.engine, self.base = touch, browser.browser_type.name, '/ko' if lang == 'ko' else ''

    def open(self, run=None, **data):
        """run: JavaScript that changes a new run `s` with the rules `R` before it is saved."""
        if run is not None or data:
            self.page.goto(ORIGIN+'/404.html')
            self.page.evaluate("""async([key,run,data])=>{
              const R=await import('/src/flak-reef/rules.mjs'),s=R.fresh({map:data.map??0,level:data.level??'normal',seed:7})
              const put=(kind,x,y,level=1,spec=null)=>{const had=s.crystals;s.crystals=1e6;const t=R.build(s,kind,x,y);s.crystals=had;if(!t)throw Error([kind,x,y]);s.jobs=s.jobs.filter(j=>j.id!==t.id);for(const r of s.robots)r.job=null;Object.assign(t,{ready:true,level,spec});R.refresh(s)}
              if(run)new Function('R','s','put',run)(R,s,put)
              const packed=run===null?null:R.pack(s);if(packed&&!R.unpack(JSON.parse(JSON.stringify(packed))))throw Error('bad run')
              localStorage.setItem(key,JSON.stringify({v:1,prefs:{sound:true,volume:60,motion:true,timed:true,...data.prefs},best:data.best??{},run:packed,past:packed?[packed]:[]}))
            }""", [KEY, run, data])
        self.page.goto(ORIGIN+self.base+GAME)
        expect(self.at('#begin')).to_be_enabled()
        return self

    def at(self, selector):
        return self.page.locator(selector)

    def press(self, selector):
        if self.touch:
            self.page.wait_for_timeout(380)  # The panel ignores a finger for a moment after it has changed.
        self.at(selector).tap() if self.touch else self.at(selector).click()

    def plate(self, x, y):
        # Where the game draws a plate, from the game's own view.
        return self.plates([(x, y)])[0]

    def plates(self, places):
        return self.page.evaluate("""async places=>{const {makeView}=await import('/src/flak-reef/view.mjs'),c=document.querySelector('#scene'),v=makeView(c);v.resize()
          await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f))) // The game draws again first.
          const r=c.getBoundingClientRect();return places.map(([x,y])=>{const p=v.spot(x,y);return [r.left+p.x,r.top+p.y]})}""", places)

    def deck(self, x, y):
        spot = self.plate(x, y)
        self.page.touchscreen.tap(*spot) if self.touch else self.page.mouse.click(*spot)

    def saved(self):
        return json.loads(self.page.evaluate('k=>localStorage.getItem(k)', KEY))

    def number(self, selector):
        return int(re.match(r'\d+', self.at(selector).inner_text()).group())

    def fast(self):
        while self.at('#speed').inner_text() != '3×':
            self.press('#speed')

    def snap(self, name):
        if SHOTS:
            self.page.screenshot(path=Path(SHOTS)/f'{self.engine}-{name}.png')


def first_wave(new):
    """From the home page: read, build, wait for the robot, start, hold the first wave."""
    p = new()
    p.page.goto(ORIGIN+'/')
    p.at('a[href="play/flak-reef/"]').first.click()
    p.page.wait_for_url(ORIGIN+GAME)
    expect(p.at('#resume')).to_be_hidden()
    p.snap('title')
    p.press('#begin')
    expect(p.at('#info')).to_contain_text('Pick a turret')
    assert p.number('#crystals') == 220
    p.deck(9, 2)
    expect(p.at('#notice')).to_contain_text('Pick a turret first')
    expect(p.at('#shop button:disabled')).to_have_count(4)
    p.press('[data-kind=gun]')
    expect(p.at('#info')).to_contain_text('Fast and cheap')
    for x in (5, 6, 7):
        p.deck(x, 2)
    assert p.number('#crystals') == 70
    p.deck(5, 1)
    expect(p.at('#notice')).to_contain_text('empty deck plates')
    p.deck(7, 2)
    expect(p.at('#info')).to_contain_text('building')
    expect(p.at('#shop [aria-pressed=true]')).to_have_count(0)
    p.press('[data-do=sell]')
    assert p.number('#crystals') == 120, 'An order that is not finished is free to cancel'
    p.page.wait_for_function('k=>{const r=JSON.parse(localStorage.getItem(k)).run;return r.turrets.length===2&&r.turrets.every(t=>t.ready)}', arg=KEY)
    p.fast()
    p.press('#launch')
    expect(p.at('#launch')).to_be_disabled()
    expect(p.at('#launch small')).to_contain_text('left')
    p.page.wait_for_timeout(1200)
    p.snap('fight')
    expect(p.at('#wave')).to_have_text('2/30', timeout=30000)
    assert p.number('#core') == 20 and p.number('#gas') == 3
    assert p.saved()['run']['wave'] == 1 and p.saved()['best']['dawn']['normal'] == {'wave': 1, 'stars': 0}
    expect(p.at('#launch small')).to_contain_text('in ')
    p.context.close()


def touch_build(new):
    """A finger previews first, then confirms. Selecting covers the shop without moving the deck."""
    p = new(size=(390, 844), touch=True, lang='ko').open('s.crystals=2000;s.gas=40;s.wave=6')
    assert not p.at('#title').evaluate('e=>e.scrollWidth>e.clientWidth')
    p.press('#resume')
    stage = p.at('#stage').bounding_box()
    p.press('[data-kind=missile]')
    expect(p.at('[data-do=place]')).to_be_disabled()
    expect(p.at('[data-do=place]')).to_contain_text('빈칸을 누르세요')
    p.deck(5, 2)
    expect(p.at('[data-do=place]')).to_be_enabled()
    assert p.number('#crystals') == 2000
    p.snap('touch-preview')
    p.press('[data-do=place]')
    assert p.number('#crystals') == 1900
    p.deck(6, 2)
    p.deck(6, 2)
    assert p.number('#crystals') == 1800
    assert p.at('#stage').bounding_box() == stage
    p.press('[data-do=cancel]')
    p.page.wait_for_function('k=>JSON.parse(localStorage.getItem(k)).run.turrets.every(t=>t.ready)', arg=KEY)
    p.deck(5, 2)
    expect(p.at('#info')).to_contain_text('1단계')
    for level in ('2단계', '3단계'):
        p.press('[data-do=up]')
        expect(p.at('[data-do=up]')).to_be_disabled()
        expect(p.at('#info')).to_contain_text(level, timeout=12000)
    expect(p.at('[data-do=spec-salvo]')).to_be_disabled()
    expect(p.at('[data-do=spec-salvo]')).to_contain_text('폭약 연구 0/3')
    p.press('[data-do=close]')
    expect(p.at('#info')).to_contain_text('가스가 모였어요')
    p.press('#tabLab')
    gas = p.number('#gas')
    p.press('[data-do=tech-blast]')
    assert p.number('#gas') == gas-4
    expect(p.at('[data-do=tech-blast]')).to_contain_text('+33%')
    p.press('[data-do=tech-blast]')
    p.deck(5, 2)
    expect(p.at('[data-do=spec-salvo]')).to_contain_text('폭약 연구 2/3')
    p.press('[data-do=close]')
    p.press('#tabLab')
    p.press('[data-do=tech-blast]')
    expect(p.at('#notice')).to_contain_text('특화가 열렸어요')
    p.deck(5, 2)
    p.press('[data-do=spec-salvo]')
    expect(p.at('[data-do=spec-salvo]')).to_have_count(0, timeout=12000)
    expect(p.at('#info')).to_contain_text('삼연장', timeout=12000)
    p.press('[data-do=mode]')
    expect(p.at('[data-do=mode]')).to_contain_text('튼튼한 적')
    p.snap('touch-special')
    p.press('[data-do=close]')
    p.press('#tabLab')
    p.press('[data-do=mine]')
    p.press('[data-do=robot]')
    p.snap('touch-lab')
    run = p.saved()['run']
    assert (run['tech']['blast'], run['miner'], run['robots']) == (3, 1, 2)
    assert next(t for t in run['turrets'] if t['x'] == 5)['spec'] == 'salvo'
    p.context.close()


def keys_only(new):
    p = new().open()
    p.at('#maps [aria-checked=true]').focus()
    p.page.keyboard.press('ArrowRight')
    expect(p.at('[data-map="1"]')).to_be_focused()
    p.page.keyboard.press('ArrowLeft')
    p.at('#levels [aria-checked=true]').focus()
    p.page.keyboard.press('ArrowLeft')
    expect(p.at('[data-level=easy]')).to_have_attribute('aria-checked', 'true')
    p.at('#begin').focus()
    p.page.keyboard.press('Enter')
    expect(p.at('#core')).to_have_text('30')
    p.page.keyboard.press('1')
    expect(p.at('#scene')).to_be_focused()
    for key in ('ArrowRight', 'ArrowRight', 'Enter', 'ArrowRight', 'Enter', 'ArrowRight', 'Space'):
        p.page.keyboard.press(key)
    assert p.number('#crystals') == 70
    p.page.keyboard.press('ArrowUp')
    expect(p.at('#notice')).to_contain_text('Lane')
    p.page.keyboard.press('Escape')
    p.page.keyboard.press('ArrowDown')
    p.page.wait_for_function('k=>JSON.parse(localStorage.getItem(k)).run.turrets.every(t=>t.ready)', arg=KEY, timeout=30000)
    p.page.keyboard.press('Enter')
    expect(p.at('#info')).to_contain_text('Level 1')
    p.page.keyboard.press('u')
    expect(p.at('#info')).to_contain_text('Level 2', timeout=9000)
    p.page.keyboard.press('t')
    expect(p.at('[data-do=mode]')).to_contain_text('Strongest')
    p.page.keyboard.press('x')
    expect(p.at('[data-do=sell]')).to_contain_text('Again')
    assert len(p.saved()['run']['turrets']) == 3
    p.page.keyboard.press('x')
    assert len(p.saved()['run']['turrets']) == 2
    # Q and E choose a specialization, and say why when research has not opened it.
    q = new().open("s.wave=12;s.crystals=900;s.gas=40;s.tech.blast=3;put('gun',5,2,3);put('missile',6,2,3)")
    q.press('#resume')
    q.deck(5, 2)
    q.page.keyboard.press('q')
    expect(q.at('#notice')).to_contain_text('Bullets research at level 3')
    q.page.keyboard.press('Escape')
    q.deck(6, 2)
    q.page.keyboard.press('e')
    expect(q.at('#info h3')).to_contain_text('Warhead', timeout=30000)
    assert q.number('#gas') == 32
    q.context.close()
    # The arrows work right after the mouse, and the letters with a Korean keyboard.
    p.press('[data-kind=gun]')
    p.page.keyboard.press('ArrowRight')
    expect(p.at('#notice')).to_contain_text('Column')
    p.page.keyboard.press('Escape')
    for _ in range(4):
        p.page.keyboard.down('2')  # A held key repeats.
    expect(p.at('[data-kind=pulse]')).to_have_attribute('aria-pressed', 'true')
    p.page.keyboard.up('2')
    p.page.keyboard.press('Escape')
    p.page.evaluate("document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ㅔ',code:'KeyP',bubbles:true}))")
    expect(p.at('#halt')).to_be_visible()
    p.page.keyboard.press('p')
    p.page.keyboard.press('f')
    expect(p.at('#speed')).to_have_text('2×')
    p.page.keyboard.press('n')
    expect(p.at('#launch')).to_be_disabled()
    p.page.keyboard.press('Escape')
    expect(p.at('#panel')).to_be_visible()
    p.page.keyboard.press('Escape')
    expect(p.at('#panel')).to_be_hidden()
    expect(p.at('#scene')).to_be_focused()
    p.context.close()


def pause_and_resume(new):
    """Orders work while paused. Leaving or reloading in a fight returns to just before the wave."""
    p = new().open("s.wave=3;s.crystals=300;put('gun',5,2);put('gun',6,2)")
    expect(p.at('#resume')).to_contain_text('Dawn Deck, wave 4')
    p.press('#resume')
    p.press('#launch')
    p.page.wait_for_timeout(500)
    p.press('#pause')
    left = p.at('#launch small').inner_text()
    p.press('[data-kind=gun]')
    p.deck(7, 2)
    assert p.number('#crystals') == 250
    p.page.wait_for_timeout(700)
    assert p.at('#launch small').inner_text() == left
    p.page.reload()
    p.press('#resume')
    expect(p.at('#wave')).to_have_text('4/30')
    assert p.number('#crystals') == 300 and len(p.saved()['run']['turrets']) == 2
    p.press('#launch')
    p.press('#menu')
    expect(p.at('#leaveNote')).to_contain_text('just before this wave')
    p.at('[data-pref=timed]').uncheck()
    p.at('[data-pref=sound]').uncheck()
    p.press('[data-go=leave]')
    expect(p.at('#resume')).to_be_focused()
    p.press('#resume')
    expect(p.at('#launch small')).to_be_empty()
    assert p.saved()['prefs'] == {'sound': False, 'volume': 60, 'motion': True, 'timed': False}
    p.press('#menu')
    p.press('[data-go=again]')
    expect(p.at('[data-go=again]')).to_contain_text('Really')
    p.press('[data-go=again]')
    expect(p.at('#wave')).to_have_text('1/30')
    p.press('#menu')
    p.press('[data-go=leave]')
    p.press('#begin')
    expect(p.at('#begin')).to_contain_text('again')
    p.press('#begin')
    expect(p.at('#wave')).to_have_text('1/30')
    p.context.close()

    # The reward for an early start stays with the wave that was started early.
    p = new().open("s.wave=3;s.crystals=300;s.timer=20;put('gun',5,2)")
    p.press('#resume')
    expect(p.at('#pause')).to_have_attribute('aria-pressed', 'true')
    p.press('#launch')
    assert p.number('#crystals') == 313
    p.press('#menu')
    p.press('[data-go=leave]')
    p.press('#resume')
    expect(p.at('#launch small')).to_contain_text('in 20s')
    assert p.number('#crystals') == 300
    p.context.close()

    # Another app in front pauses the fight, and both ways on are within reach of a finger on every phone.
    for size in [(430, 932), (440, 956), (667, 375)]:
        p = new(size=size, touch=True, lang='ko').open("s.wave=3;put('gun',5,2)")
        p.press('#resume')
        p.press('#launch')
        for way in ('#pause', '[data-go=back]'):
            p.page.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden")
            expect(p.at('#halt')).to_be_visible()
            box = p.at('#pause').bounding_box()
            assert box['x'] + box['width'] <= size[0] and box['width'] >= 40, (size, box)
            if way != '#pause':
                p.press('#menu')
            p.press(way)
            expect(p.at('#halt')).to_be_hidden()
        p.context.close()


def lost_and_retry(new):
    """A loss goes back to before the money was spent, or further, and nothing is thrown away by one press."""
    best = {'dawn': {'normal': {'wave': 9, 'stars': 0}}}
    p = new(size=(844, 390), touch=True).open("s.wave=3;s.core=1;s.crystals=900;put('gun',3,0);put('gun',4,0);put('gun',5,0);put('gun',6,0);put('gun',7,0);put('pulse',5,2);put('pulse',6,2);put('pulse',4,2)", best=best)
    p.press('#resume')
    p.fast()
    p.press('#launch')
    expect(p.at('#wave')).to_have_text('5/30', timeout=30000)
    money = p.number('#crystals')
    for x, y in ((3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (5, 2), (6, 2), (4, 2)):
        p.deck(x, y)
        p.press('[data-do=sell]')
        p.press('[data-do=sell]')
    for _ in range(5):
        p.press('#tabLab') if _ == 0 else None
        if p.at('[data-do=mine]').is_enabled():
            p.press('[data-do=mine]')
    spent = p.number('#crystals')
    p.press('#launch')
    expect(p.at('#panel')).to_be_visible(timeout=30000)
    expect(p.at('#panelTitle')).to_have_text('The refinery is down')
    expect(p.at('.score')).to_contain_text('9')
    p.snap('lost')
    for _ in range(3):
        p.page.keyboard.press('Escape')
    expect(p.at('#panel')).to_be_visible()
    p.press('[data-go=again]')
    expect(p.at('[data-go=again]')).to_contain_text('Really')
    p.press('[data-go=retry]')
    expect(p.at('#core')).to_have_text('1')
    expect(p.at('#wave')).to_have_text('5/30')
    assert p.number('#crystals') == money != spent and len(p.saved()['run']['turrets']) == 8
    expect(p.at('#launch small')).to_be_empty()
    assert p.saved()['best']['dawn']['normal'] == {'wave': 9, 'stars': 0}
    for x, y in ((3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (5, 2), (6, 2), (4, 2)):
        p.deck(x, y)
        p.press('[data-do=sell]')
        p.press('[data-do=sell]')
    p.press('#launch')
    # The menu cannot open between the loss and its result, and the language button stays.
    p.page.wait_for_function("()=>document.querySelector('#core').textContent==='0'", timeout=30000)
    p.page.keyboard.press('Escape')
    expect(p.at('#panelTitle')).to_have_text('The refinery is down')
    p.press('[data-go=rewind]')
    expect(p.at('#wave')).to_have_text('4/30')
    assert p.number('#crystals') == 900
    p.press('#menu')
    expect(p.at('#panel #language')).to_be_visible()
    p.press('[data-go=leave]')
    expect(p.at('#langHome #language')).to_be_visible()
    p.context.close()


def steady_hands(new):
    """Fast and double presses: no row moves under the finger, nothing is sold or bought by accident."""
    for size in [(390, 844), (320, 568), (844, 390)]:
        p = new(size=size, touch=True, lang='ko').open("s.wave=12;s.crystals=2000;s.gas=40;put('gun',5,2);put('missile',6,2,2);put('pulse',7,2)")
        p.press('#resume')
        stage = p.at('#stage').bounding_box()
        p.deck(5, 2)
        p.page.wait_for_timeout(400)
        box = p.at('[data-do=up]').bounding_box()
        for _ in range(3):
            p.page.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
            time.sleep(.1)
        run = p.saved()['run']
        assert len(run['turrets']) == 3 and len(run['jobs']) == 1 and run['crystals'] == 1955
        rows = [p.at(f'[data-do={k}]').bounding_box() for k in ('up', 'sell', 'close')]
        expect(p.at('[data-do=up]')).to_be_enabled(timeout=9000)
        assert rows == [p.at(f'[data-do={k}]').bounding_box() for k in ('up', 'sell', 'close')]
        p.press('[data-do=close]')
        p.deck(6, 2)
        p.press('[data-do=up]')
        rows = [p.at(f'[data-do={k}]').bounding_box() for k in ('sell', 'close')]
        expect(p.at('[data-do=spec-salvo]')).to_be_visible(timeout=9000)
        assert rows == [p.at(f'[data-do={k}]').bounding_box() for k in ('sell', 'close')], size
        p.snap(f'steady-{size[0]}')
        box = p.at('[data-do=close]').bounding_box()
        for _ in range(2):
            p.page.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
            time.sleep(.1)
        expect(p.at('#shop')).to_be_visible()
        expect(p.at('#shop [aria-pressed=true]')).to_have_count(0)
        p.press('#tabLab')
        assert p.at('#stage').bounding_box() == stage, 'The deck never moves'
        p.context.close()


def nothing_moves(new):
    """Every panel of every turret keeps its rows in place and on screen, and the header keeps its buttons at any width."""
    run = ("s.wave=29;s.timer=20;s.crystals=9990;s.gas=990;s.tech={shot:10,blast:10,wave:10};const K=['gun','pulse','missile','cryo','radar','rail'];"
           "K.forEach((k,i)=>{put(k,3+i,2,1);put(k,3+i,3,2);put(k,3+i,0,3);put(k,3+i,7,4,R.TURRETS[k].specs[i%2])})")
    mild = run.replace('{shot:10,blast:10,wave:10}', '{shot:2,blast:1,wave:0}')
    order = ('ko', 'en')  # Full research in one language, closed specializations in the other, and the other way round on the next screen.
    rows = """()=>{const info=document.querySelector('#info').getBoundingClientRect(),y=q=>{const e=document.querySelector('#info '+q);return e?Math.round(e.getBoundingClientRect().top):0}
      const last=document.querySelector('#info .row:last-child').getBoundingClientRect(),cut=[...document.querySelectorAll('#info button,#info .facts,#info .facts b,#lab button')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.textContent)
      return {rows:[y('.row.up'),y('.row.fixed')],last:last.bottom,edge:Math.min(info.bottom,innerHeight),cut}}"""
    # Nothing in the panel may pass its sides, a whole button or chip included.
    out = """()=>{const edge=document.querySelector('#info').getBoundingClientRect(),a=[]
      for(const e of document.querySelectorAll('#info *')){const r=document.createRange();r.selectNodeContents(e);for(const b of [e.getBoundingClientRect(),r.getBoundingClientRect()])if(b.width&&(b.right>edge.right-1||b.left<edge.left+1))a.push([e.tagName,e.textContent,b.right-edge.right])}return a}"""
    for size in [(320, 568), (360, 640), (390, 844), (844, 390), (740, 360), (568, 320), (1280, 580), (1024, 600), (1366, 641), (1280, 720), (1440, 900), (1920, 1080)]:
        order = order[::-1]
        for lang in order:
            p = new(size=size, lang=lang).open(run if lang == order[0] else mild)
            p.press('#resume')
            seen, lab = set(), p.at('#lab').bounding_box() if size[0] > 1000 else None
            places = [(x, y) for x in range(3, 9) for y in (2, 3, 0, 7)]
            for (x, y), spot in zip(places, p.plates(places)):
                p.page.mouse.click(*spot)
                expect(p.at('[data-do=close]')).to_be_visible()
                got = p.page.evaluate(rows)
                seen.add(tuple(got['rows']))
                p.page.keyboard.press('x')
                assert p.page.evaluate(rows)['last'] == got['last'], (size, lang, x, y, 'the armed sale')
                assert (got['last'] <= got['edge'] + .5 or size[1] < 350) and not got['cut'] and not p.page.evaluate(out), (size, lang, x, y, got, p.page.evaluate(out))
                p.page.keyboard.press('Escape')
            assert len(seen) == 1, (size, lang, seen)
            if not lab:
                p.at('#tabLab').click()
            over = p.page.evaluate("""()=>[...document.querySelectorAll('#lab button')].map(b=>{const r=document.createRange(),o=b.getBoundingClientRect();r.selectNodeContents(b);const i=r.getBoundingClientRect()
              return [b.textContent,Math.max(i.right-o.right,o.left-i.left,i.bottom-o.bottom,o.top-i.top)]}).filter(([,n])=>n>-1)""")
            assert not over, (size, lang, over)
            split = p.page.evaluate("()=>[...document.querySelectorAll('#lab .cost')].filter(c=>c.querySelector('svg')&&c.getBoundingClientRect().height>24).map(c=>c.textContent)")
            assert not split, (size, lang, 'an icon over its number', split)
            for kind in ('gun', 'pulse', 'missile', 'cryo', 'radar', 'rail'):
                p.page.keyboard.press(str(1 + ['gun', 'pulse', 'missile', 'cryo', 'radar', 'rail'].index(kind)))
                expect(p.at('[data-do=cancel]')).to_be_visible()
                assert not p.page.evaluate(out), (size, lang, kind, p.page.evaluate(out))
                p.page.keyboard.press('Escape')
            if lab:
                for kind in ('gun', 'pulse', 'missile', 'cryo', 'radar', 'rail'):
                    p.press(f'[data-kind={kind}]')
                    assert p.at('#lab').bounding_box() == lab and lab['y'] + lab['height'] <= size[1], (size, lang, kind)
                    box, button = p.at('#info').bounding_box(), p.at('[data-do=cancel]').bounding_box()
                    assert button['y'] + button['height'] <= box['y'] + box['height'], (size, lang, kind)
                    p.page.keyboard.press('Escape')
            p.context.close()
    # The longest labels of the last row: an order that can still be cancelled, and the strongest target.
    for size in [(320, 568), (390, 844), (568, 320), (640, 360), (844, 390), (1280, 580), (1366, 641), (1920, 1080)]:
        for lang in ('ko', 'en'):
            p = new(size=size, lang=lang).open("s.wave=5;s.crystals=900;put('gun',6,2);s.turrets[0].mode='strong';R.build(s,'gun',5,2)")
            p.press('#resume')
            p.press('#pause')
            for (x, label), spot in zip([(5, ('취소', 'Cancel')), (6, ('튼튼한 적', 'Strongest'))], p.plates([(5, 2), (6, 2)])):
                p.page.mouse.click(*spot)
                expect(p.at('#info .row.fixed')).to_contain_text(label[lang == 'en'])
                past = p.page.evaluate("""()=>[...document.querySelectorAll('#info .row button')].map(b=>{const r=document.createRange(),o=b.getBoundingClientRect();r.selectNodeContents(b);const i=r.getBoundingClientRect()
                  return [b.textContent,Math.max(i.right-o.right,o.left-i.left,i.bottom-o.bottom,o.top-i.top)]}).filter(([,n])=>n>-1)""")
                assert not past, (size, lang, past)
                p.page.keyboard.press('Escape')
            p.context.close()
    # Cryo has four numbers, and research and a radar give them decimals.
    for size in [(320, 568), (844, 390), (1280, 720), (1920, 1080)]:
        p = new(size=size)
        for level in (0, 1, 3, 5, 8):
            p.open("s.wave=20;s.crystals=900;s.tech.shot=%d;put('cryo',5,2,1);put('cryo',6,2,2);put('cryo',5,3,3);put('radar',6,3,3)" % level)
            p.press('#resume')
            places = [(5, 2), (6, 2), (5, 3)]
            for (x, y), spot in zip(places, p.plates(places)):
                p.page.mouse.click(*spot)
                expect(p.at('#info')).to_contain_text('Slow')
                over = p.page.evaluate("()=>{const f=document.querySelector('.facts');return Math.max(...[...f.querySelectorAll('b')].map(b=>{const r=document.createRange();r.selectNodeContents(b);return r.getBoundingClientRect().right}))-f.getBoundingClientRect().right}")
                assert over <= .5, (size, level, x, y, over, p.at('.facts').inner_text())
                p.page.keyboard.press('Escape')
        p.context.close()
    p = new(lang='en').open(run)
    p.press('#resume')
    for height in (360, 560, 620, 956):
        for width in [*range(568 if height < 600 else 320, 1000, 12), 428 + 240 * (height < 600), 430 + 237 * (height < 600)]:
            p.page.set_viewport_size({'width': width, 'height': height})
            bad = p.page.evaluate("""()=>{const all=[...document.querySelector('header').children].filter(e=>!e.hidden&&e.getBoundingClientRect().width),out=[]
              const edge=document.querySelector('header').getBoundingClientRect().right;let end=0
              for(const e of all){const r=e.getBoundingClientRect();if(r.left<end-.5||r.right>Math.min(edge,innerWidth)+.5||e.scrollWidth>e.clientWidth+1||e.matches('button')&&r.width<40)out.push([e.id,r.left,r.right,e.scrollWidth,e.clientWidth]);end=r.right}return out}""")
            assert not bad, (width, height, bad)
    p.context.close()


def last_wave(new):
    """The thirtieth wave with two whales, the result, and the endless waves after it."""
    p = new(lang='ko').open("""s.wave=29;s.crystals=90000;s.tech={shot:10,blast:10,wave:10}
      for(let x=2;x<7;x++){put('rail',x,2,4,'harpoon');put('missile',x,3,4,'salvo');put('gun',x,0,4,'pierce')}
      put('radar',7,2,4,'watch');put('radar',1,2,4,'control');put('pulse',8,2,4,'wide');put('pulse',9,2,4,'resonance');put('cryo',10,2,4,'fog');put('gun',8,3,4,'twin');put('gun',9,3,4,'twin')""")
    p.press('#resume')
    p.fast()
    p.press('#launch')
    p.page.wait_for_timeout(3500)
    p.snap('whale')
    expect(p.at('#panel')).to_be_visible(timeout=60000)
    expect(p.at('#panelTitle')).to_have_text('갑판을 지켜 냈어요')
    expect(p.at('.stars')).to_have_attribute('aria-label', '별 3개')
    p.snap('won')
    saved = p.saved()
    assert saved['best']['dawn']['normal'] == {'wave': 30, 'stars': 3} and saved['run']['endless'] and saved['run']['wave'] == 30
    p.press('[data-go=again]')
    expect(p.at('[data-go=again]')).to_contain_text('정말')
    assert p.saved()['run']['endless'], 'One press does not throw the endless run away'
    p.press('[data-go=endless]')
    expect(p.at('#wave')).to_have_text('31')
    p.press('#launch')
    expect(p.at('#wave')).to_have_text('32', timeout=60000)
    p.page.reload()
    expect(p.at('#resume')).to_contain_text('32웨이브')
    expect(p.at('[data-map="0"]')).to_contain_text('★★★ 최고 31웨이브')
    p.context.close()


def languages(new):
    p = new().open("s.wave=8;s.crystals=500;s.gas=9;put('gun',5,2)")
    p.press('#resume')
    expect(p.at('#info')).to_contain_text('Without a radar')
    p.deck(5, 2)
    texts = [p.at('#play').inner_text()]
    p.press('#menu')
    for item in p.at('#panel summary').all():
        item.click()
    texts.append(p.at('#panel').inner_text().replace('한국어', ''))
    assert not any(HANGUL.search(text) or re.search('undefined|null|NaN', text) for text in texts), texts
    p.snap('guide')
    p.press('#panel #language')
    p.page.wait_for_url(ORIGIN+'/ko'+GAME)
    expect(p.at('#panelTitle')).to_have_text('멈춤')
    expect(p.at('#language')).to_be_focused()
    p.press('[data-go=back]')
    expect(p.at('#info')).to_contain_text('기총 포탑')
    expect(p.at('#wave')).to_have_text('9/30')
    assert not re.search('undefined|null|NaN', p.at('#play').inner_text())
    p.context.close()


def sizes(new):
    for size in [(320, 568), (360, 740), (390, 844), (768, 1024), (568, 320), (844, 390), (1024, 768), (1280, 720), (1920, 1080), (2560, 1440)]:
        for lang in ('en', 'ko'):
            p = new(size=size, lang=lang).open("s.wave=19;s.crystals=12345;s.gas=123;put('missile',5,2,3);put('gun',6,2)")
            assert p.page.evaluate('document.documentElement.scrollWidth<=innerWidth') and not p.at('#title').evaluate('e=>e.scrollWidth>e.clientWidth'), size
            p.press('#resume')
            for state, step in [('shop', lambda: None), ('tool', lambda: p.page.keyboard.press('3')), ('special', lambda: (p.page.keyboard.press('Escape'), p.deck(5, 2)))]:
                step()
                p.page.wait_for_timeout(60)
                bad = p.page.evaluate("""()=>{const out=[],side=document.querySelector('aside').getBoundingClientRect()
                  for(const b of document.querySelectorAll('#play button')){const r=b.getBoundingClientRect();if(!r.width)continue
                    if(r.left<-.5||r.right>innerWidth+.5)out.push([b.id||b.dataset.do||b.dataset.kind,'wide',r.left,r.right])
                    // Measures the words alone: the clear edges of a picture may reach past its button.
                    const words=document.createTreeWalker(b,4);while(words.nextNode()){if(!words.currentNode.data.trim())continue
                      const range=document.createRange();range.selectNode(words.currentNode);const w=range.getBoundingClientRect()
                      if(w.width&&(w.left<r.left-.5||w.right>r.right+.5||w.top<r.top-.5||w.bottom>r.bottom+.5))out.push([b.id||b.dataset.do||b.dataset.kind,words.currentNode.data,w.left-r.left,r.right-w.right,w.top-r.top,r.bottom-w.bottom])}
                    if(r.height<43.5||r.width<39.5)out.push([b.id||b.dataset.do||b.dataset.kind,'small',r.width,r.height])
                    if(innerHeight>innerWidth&&r.bottom>innerHeight+.5)out.push([b.id||b.dataset.do||b.dataset.kind,'low',r.bottom])}
                  for(const b of document.querySelectorAll('header>*')){const r=b.getBoundingClientRect();if(r.right>innerWidth-2||b.scrollWidth>b.clientWidth+1)out.push([b.id,'header',r.right])}
                  const s=document.querySelector('#stage').getBoundingClientRect();if(s.height<innerHeight*.38)out.push(['stage',s.height]);return out}""")
                assert not bad, (size, lang, state, bad)
            p.snap(f'{size[0]}x{size[1]}-{lang}')
            p.context.close()


def announced(new):
    """The creatures of every wave fit where they are announced, and the hint is there on every screen.
    On the lowest one, 568x320, the shop comes first and the hint is below it."""
    for size in [(320, 568), (360, 740), (390, 844), (844, 390), (740, 360), (667, 375), (568, 320), (1024, 592), (1366, 611), (1280, 720)]:
        for lang in ('en', 'ko'):
            p = new(size=size, lang=lang)
            for wave in (0, 2, 6, 8, 19, 24, 29):
                p.open(f"s.wave={wave};s.crystals=900;s.timer=20;" + ("put('gun',6,2)" if wave else ''))
                p.press('#resume')
                expect(p.at('#launch small')).to_contain_text('20')
                hidden = p.page.evaluate("""()=>{const box=document.querySelector('.herd').getBoundingClientRect(),info=document.querySelector('#info'),out=[]
                  for(const c of document.querySelectorAll('.herd>span')){const r=c.getBoundingClientRect();if(r.right>box.right+.5||r.bottom>box.bottom+.5||r.bottom>innerHeight)out.push(c.textContent)}
                  const h=info.querySelector('.hint').getBoundingClientRect(),i=info.getBoundingClientRect();if(innerHeight>350&&(!h.height||h.bottom>i.bottom+.5||h.top<i.top-.5||i.bottom>innerHeight+.5))out.push(['hint',h.height,i.height,i.bottom])
                  return out}""")
                assert not hidden, (size, lang, wave, hidden)
                p.snap(f'herd-{size[0]}-{lang}-{wave}') if wave in (8, 29) else None
            p.context.close()


def trouble(new):
    """No storage, no pictures, less motion and a hidden tab."""
    p = new()
    p.page.add_init_script("for(const k of ['getItem','setItem'])Storage.prototype[k]=()=>{throw Error('blocked')}")
    p.page.goto(ORIGIN+GAME)
    expect(p.at('#warn')).to_contain_text('cannot save')
    p.press('#begin')
    p.press('[data-kind=gun]')
    p.deck(5, 2)
    assert p.number('#crystals') == 170
    p.context.close()

    p = new()
    p.page.route('**/foe-whale.webp', lambda route: route.abort())
    p.page.goto(ORIGIN+GAME)
    expect(p.at('#warn')).to_contain_text('reload')
    expect(p.at('#begin')).to_be_disabled()
    p.context.close()

    # A run started before the failure is known can be resumed after a reload, not before.
    p = new().open("s.wave=3;put('gun',5,2)")
    p.page.route('**/foe-whale.webp', lambda route: route.abort())
    p.page.goto(ORIGIN+GAME)
    expect(p.at('#resume')).to_be_disabled()
    p.context.close()

    # Nothing is ordered before the pictures are there, neither with the mouse nor with the keys.
    p, late = new(), []
    p.page.route('**/foe-whale.webp', lambda route: late.append(route))
    p.page.goto(ORIGIN+GAME, wait_until='commit')
    expect(p.at('#maps [aria-checked=true]')).to_be_visible()
    p.press('#begin')
    for key in ('1', 'ArrowRight', 'Enter', 'n'):
        p.page.keyboard.press(key)
    p.deck(5, 2)
    expect(p.at('#launch')).to_be_disabled()
    expect(p.at('[data-do=mine]')).to_be_disabled()
    expect(p.at('#notice')).to_contain_text('Loading')
    assert p.number('#crystals') == 220
    late[0].continue_()
    expect(p.at('#launch')).to_be_enabled()
    p.context.close()

    # A picture that fails behind the open menu closes it, and nothing can be started.
    p, late = new(), []
    p.page.route('**/foe-whale.webp', lambda route: late.append(route))
    p.page.goto(ORIGIN+GAME, wait_until='commit')
    expect(p.at('#maps [aria-checked=true]')).to_be_visible()
    p.press('#begin')
    p.press('#menu')
    late[0].abort()
    expect(p.at('#title')).to_be_visible()
    expect(p.at('#panel')).to_be_hidden()
    expect(p.at('#begin')).to_be_disabled()
    p.context.close()

    # The deck picture can fail alone: plain plates stand in for it, without a storm of requests.
    p, asked = new().open("s.wave=3;put('gun',5,2)"), []
    p.page.route('**/deck-0-*.webp', lambda route: (asked.append(1), route.abort()))
    p.press('#resume')
    p.page.wait_for_timeout(1500)
    assert len(asked) == 1
    p.snap('plain-deck')
    p.context.close()

    # A damaged run is announced and the records stay.
    p = new().open("s.wave=3;put('gun',5,2)", best={'dawn': {'normal': {'wave': 7, 'stars': 0}}})
    p.page.evaluate("k=>{const d=JSON.parse(localStorage.getItem(k));d.run.turrets[0].level=9;localStorage.setItem(k,JSON.stringify(d))}", KEY)
    p.page.goto(ORIGIN+GAME)
    expect(p.at('#warn')).to_contain_text('damaged')
    expect(p.at('#resume')).to_be_hidden()
    expect(p.at('[data-map="0"]')).to_contain_text('wave 7')
    p.context.close()

    p = new(reduced_motion='reduce').open("s.wave=2;s.crystals=200;put('gun',5,2)")
    p.press('#resume')
    p.press('#launch')
    p.page.evaluate("Object.defineProperty(document,'hidden',{get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    expect(p.at('#halt')).to_be_visible()
    p.context.close()


JOURNEYS = {f.__name__: f for f in (first_wave, touch_build, keys_only, pause_and_resume, lost_and_retry, steady_hands, nothing_moves, last_wave, languages, sizes, announced, trouble)}
wanted = sys.argv[1:]
engines = [a for a in wanted if a in ('chromium', 'webkit')] or ['chromium', 'webkit']
names = [a for a in wanted if a in JOURNEYS] or list(JOURNEYS)
if set(wanted)-set(engines)-set(names):
    raise SystemExit(f'Unknown: {set(wanted)-set(engines)-set(names)}')
with sync_playwright() as w:
    for engine in engines:
        browser, errors = getattr(w, engine).launch(), []
        for name in names:
            try:
                JOURNEYS[name](lambda **more: Player(browser, errors, **more))
            except Exception:
                print(engine, name, 'page errors:', errors)
                raise
            assert not errors, (engine, name, errors)
            print(engine, name, 'ok', flush=True)
        browser.close()
