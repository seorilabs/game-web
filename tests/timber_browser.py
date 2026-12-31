"""Wobble Timber in Chromium and WebKit, one temporary profile per page. Needs the local development server.

With no arguments every engine and part runs, three at a time. `timber_browser.py webkit fall` runs one."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os
import re
import subprocess
import sys
from playwright.sync_api import TimeoutError as Late, sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649')
OUT = os.getenv('QA_SHOTS')
PAGE = '/play/wobble-timber/'
KEY = 'seori:mini:v1:wobble-timber'
# The same dice every run, so a failure can be repeated.
DICE = '(()=>{let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647})()'
PHONE = {'viewport': {'width': 390, 'height': 844}, 'has_touch': True, 'device_scale_factor': 2}
HANGUL = re.compile('[가-힣]')


def state(p):
    return p.evaluate('({...document.querySelector("#board").dataset})')


def until(p, *phases):
    try:
        p.wait_for_function('a=>a.includes(document.querySelector("#board").dataset.phase)', arg=list(phases), timeout=15_000)
    except Late:
        raise AssertionError((phases, state(p))) from None
    return state(p)


def turned(p, before):
    # The camera follows with the next frame.
    p.wait_for_function('a=>document.querySelector("#board").dataset.yaw!==a', arg=before)


def capture(p, name):
    if OUT:
        p.screenshot(path=Path(OUT)/(name+'.png'))


def layout(p, note):
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight'), note
    # Every control is on the screen, big enough for a finger, and shows its words whole.
    bad = p.evaluate('''[...document.querySelectorAll('button,a')].filter(b=>{const r=b.getBoundingClientRect()
      if(!r.width||b.closest('dialog')) return false
      return r.width<43.5||r.height<43.5||r.left<0||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5||!b.matches('.brand')&&b.scrollWidth>b.clientWidth+1})
      .map(b=>[b.textContent,JSON.stringify(b.getBoundingClientRect())])''')
    assert not bad, (note, bad)
    split = p.evaluate('''[...document.querySelectorAll('#hud small,#hud b')].filter(e=>e.offsetWidth&&(e.offsetHeight>parseFloat(getComputedStyle(e).fontSize)*1.7||e.scrollWidth>e.parentElement.clientWidth)).map(e=>e.textContent)''')
    assert not split, (note, split)


def floor(p, level, slot=None):
    """Walks to a block with the arrows: up or down to its floor, then along it."""
    p.keyboard.press('ArrowUp')
    for key in ['ArrowLeft']*3+['ArrowRight']*3:
        for _ in range(20):
            at, side = map(int, state(p)['picked'].split(':'))
            if at == level:
                break
            p.keyboard.press('ArrowUp' if at < level else 'ArrowDown')
        if at == level and slot in (None, side):
            return state(p)['picked']
        p.keyboard.press(key)
    raise AssertionError((level, slot, state(p)))


def gauge(p):
    return p.locator('#gauge span').inner_text()


def pull(p):
    """Takes the chosen block out with Enter and says where the round stands afterwards."""
    p.keyboard.press('Enter')
    return until(p, 'carry', 'over')


def topple(p):
    # Taking one floor down to a single side block always brings the tower down.
    p.locator('#board').focus()
    seen = []
    for slot in (0, 1):
        seen.append(floor(p, 5, slot))
        if pull(p)['phase'] == 'over':
            return
        # Checked and pressed at once: a tower that falls meanwhile opens the result, where Enter starts a new round.
        p.evaluate('''()=>{const b=document.querySelector('#board')
          if(b.dataset.phase==='carry') b.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}''')
        if until(p, 'pick', 'over')['phase'] == 'over':
            return
    raise AssertionError(('the tower still stands', seen, state(p)))


def first(new):
    # From the home card, on a phone, by touch, with the block dragged out by a finger.
    p = new(**PHONE)
    p.goto(ORIGIN+'/ko/')
    p.locator('.feature[href="play/wobble-timber/"]').tap()
    p.wait_for_url(ORIGIN+'/ko'+PAGE)
    expect(p.locator('h1')).to_have_text('흔들 나무탑')
    layout(p, 'start'); capture(p, 'start')
    p.locator('[data-do=solo]').tap()
    expect(p.locator('#hud')).to_contain_text('옮긴 블록0')
    expect(p.locator('[data-do=pull]')).to_be_disabled()
    layout(p, 'round')

    # The top stays put; a lower block tells how loose it is.
    box = p.locator('#board').bounding_box()
    p.keyboard.press('ArrowUp')
    x, y = map(int, state(p)['at'].split(','))
    p.keyboard.press('Escape')
    p.touchscreen.tap(x, y)
    expect(p.locator('#hint')).to_contain_text(re.compile('헐거워요|보통이에요|빡빡해요'))
    picked = state(p)['picked']
    assert picked

    # A short drag lets the block stay in the tower.
    p.mouse.move(x, y); p.mouse.down()
    for i in range(1, 5):
        p.mouse.move(x+i*4, y+i*1.6)
    assert state(p)['phase'] == 'pull'
    p.mouse.up()
    assert until(p, 'pick')['moved'] == '0'

    # Letting go near the edge of the screen, past half its length, takes it out, and it waits above the tower.
    p.touchscreen.tap(x, y)
    x, y = map(int, state(p)['at'].split(','))
    p.mouse.move(x, y); p.mouse.down()
    for i in range(1, (386-x)//3+1):
        p.mouse.move(x+i*3, y+i*1.2)
        p.wait_for_timeout(16)
    p.mouse.up()
    held = until(p, 'carry')
    expect(p.locator('#hint')).to_contain_text('빈자리')
    p.wait_for_timeout(700)
    layout(p, 'carry'); capture(p, 'carry')

    # Tapping one of the shown places puts it there.
    places = {k: (int(a), int(b)) for k, a, b in (s.split(':') for s in state(p)['places'].split())}
    assert len(places) == 3, held
    p.touchscreen.tap(*places['0'])
    done = until(p, 'pick')
    assert (done['moved'], done['floors']) == ('1', '13')
    expect(p.locator('#hud')).to_contain_text('13층')

    # The language changes without touching the round.
    p.locator('#language').tap()
    p.wait_for_url(ORIGIN+PAGE)
    assert state(p)['moved'] == '1'
    words = p.evaluate('document.body.innerText.replace("한국어","")+[...document.querySelectorAll("[aria-label]")].map(e=>e.ariaLabel)')
    assert not HANGUL.search(words), words
    layout(p, 'english')

    # An empty place turns the tower; the buttons turn it and look closer.
    before = state(p)['yaw']
    p.mouse.move(20, box['height']*.45); p.mouse.down(); p.mouse.move(120, box['height']*.45, steps=5); p.mouse.up()
    turned(p, before)
    before = state(p)['yaw']
    p.locator('[data-do=left]').tap()
    turned(p, before)
    p.locator('[data-do=near]').tap()
    assert state(p)['zoom'] == '1.8'
    p.locator('[data-do=near]').tap()
    assert state(p)['zoom'] == '1.0'
    p.locator('.brand').tap()
    p.wait_for_url(ORIGIN+'/')


def touch(new):
    # Real fingers: only Chromium can send several at once.
    p = new(**PHONE)
    if p.context.browser.browser_type.name != 'chromium':
        return
    p.goto(ORIGIN+PAGE)
    p.locator('[data-do=solo]').tap()
    cdp = p.context.new_cdp_session(p)

    def send(kind, *at):
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(at)]})
    send('touchStart', (150, 400)); send('touchStart', (150, 400), (240, 400))
    for i in range(1, 9):
        send('touchMove', (150-i*6, 400), (240+i*6, 400))
    assert float(state(p)['zoom']) > 1.7, state(p)
    send('touchEnd', (102, 400)); send('touchEnd')
    # Two fingers never pull a block out, and one finger works again afterwards.
    assert (state(p)['phase'], state(p)['moved']) == ('pick', '0')
    p.locator('[data-do=near]').tap()
    p.wait_for_timeout(500)
    p.keyboard.press('ArrowUp')
    p.wait_for_timeout(100)
    x, y = map(int, state(p)['at'].split(','))
    send('touchStart', (x, y))
    for i in range(1, (386-x)//3+1):
        send('touchMove', (x+i*3, y+i*1.2)); p.wait_for_timeout(16)
    send('touchEnd')
    until(p, 'carry')


def keyboard(new):
    p = new(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
    p.goto(ORIGIN+PAGE)
    layout(p, 'desktop start')
    p.locator('[data-do=solo]').focus()
    p.keyboard.press('Enter')
    expect(p.locator('#board')).to_be_focused()
    p.keyboard.press('ArrowUp')
    low = state(p)['picked']
    p.keyboard.press('ArrowUp')
    assert int(state(p)['picked'].split(':')[0]) == int(low.split(':')[0])+1
    p.keyboard.press('ArrowRight')
    assert state(p)['picked'].split(':')[1] != '' and state(p)['picked'] != low
    for _ in range(20):
        p.keyboard.press('ArrowUp')
    assert int(state(p)['picked'].split(':')[0]) == 10, 'the top floor cannot be chosen'
    for _ in range(6):
        p.keyboard.press('ArrowDown')
    # Stopping early leaves the block in the tower.
    p.keyboard.press('Enter'); p.wait_for_timeout(150); p.keyboard.press('Escape')
    assert until(p, 'pick')['moved'] == '0'
    p.keyboard.press('ArrowUp')
    yaw = state(p)['yaw']; p.keyboard.press('q')
    turned(p, yaw)
    assert pull(p)['phase'] == 'carry'
    aim = p.locator('#acts .main').inner_text()
    assert aim == 'Middle'
    p.keyboard.press('ArrowLeft')
    expect(p.locator('#acts .main')).to_have_text('Left')
    capture(p, 'keyboard')
    p.keyboard.press('Enter')
    assert until(p, 'pick')['moved'] == '1'
    layout(p, 'desktop round')
    # A chosen place can also be pressed as a button, and the keyboard goes on from there.
    p.keyboard.press('ArrowUp'); p.locator('[data-do=pull]').click()
    until(p, 'carry')
    p.locator('[data-slot]:enabled').first.click()
    assert until(p, 'pick')['moved'] == '2'
    # Safari leaves focus on the page after a click, so the keys work from there too.
    p.keyboard.press('ArrowUp')
    assert state(p)['picked']


def hands(new):
    p = new(**PHONE)
    p.goto(ORIGIN+PAGE)
    p.locator('[data-do=solo]').tap()
    p.keyboard.press('ArrowUp')
    x, y = map(int, state(p)['at'].split(','))
    p.keyboard.press('Escape')
    # Pulled out by almost half and pushed back along the same line, the block is home again and nothing fell.
    p.mouse.move(x, y); p.mouse.down()
    for i in [*range(1, 19), *range(18, -1, -1)]:
        p.mouse.move(x+i*4, y+i*1.6); p.wait_for_timeout(16)
    p.wait_for_timeout(400)
    p.mouse.up()
    back = until(p, 'pick')
    ax, ay = map(int, back['at'].split(','))
    assert abs(ax-x) < 8 and abs(ay-y) < 8 and back['moved'] == '0', (x, y, back)

    # A held block may be seen from anywhere, and its three places keep names that fit the view.
    assert pull(p)['phase'] == 'carry'
    expect(p.locator('#acts')).to_have_text('LeftMiddleRight')
    p.mouse.move(107, 300); p.mouse.down(); p.mouse.move(20, 300, steps=6); p.mouse.up()
    expect(p.locator('#acts')).to_have_text('BackMiddleFront')
    capture(p, 'face-on')
    p.locator('#acts button').first.click()
    assert until(p, 'pick')['moved'] == '1'

    # A thumb that runs out of screen pulls in short goes, which add up. The middle block of a whole floor is safe.
    q = new(**PHONE)
    q.goto(ORIGIN+PAGE)
    q.locator('[data-do=solo]').tap()
    floor(q, 5, 1)
    for go in range(6):
        x, y = map(int, state(q)['at'].split(','))
        q.mouse.move(x-6, y); q.mouse.down()
        for i in range(1, 9):
            q.mouse.move(x-6+i*4, y+i*1.6); q.wait_for_timeout(16)
        q.wait_for_timeout(250); q.mouse.up(); q.wait_for_timeout(700)
        if state(q)['phase'] != 'pick':
            break
    assert go >= 1 and until(q, 'carry')['moved'] == '0'

    # With a block in the hand, a drag that leaves the places turns the tower and puts nothing down.
    q.wait_for_timeout(700)
    x, y = map(int, state(q)['places'].split()[0].split(':')[1:])
    yaw = state(q)['yaw']
    q.mouse.move(x, y); q.mouse.down(); q.mouse.move(x-130, y+120, steps=8); q.mouse.up()
    turned(q, yaw)
    assert state(q)['phase'] == 'carry'


def warned(new):
    # The gauge speaks about a block before it is touched, and stopping in time by key leaves the tower standing.
    s = new(viewport={'width': 1280, 'height': 720})
    s.goto(ORIGIN+PAGE)
    s.locator('[data-do=solo]').click()
    assert gauge(s) == 'Steady'
    floor(s, 5, 0); assert pull(s)['phase'] == 'carry'
    s.keyboard.press('Enter'); until(s, 'pick')
    assert gauge(s) == 'Steady'
    floor(s, 2, 1)
    assert gauge(s) == 'Safe to pull'
    floor(s, 5, 1)
    assert gauge(s) == 'Risky to pull'
    # Timed inside the page, so a busy computer does not press late.
    s.evaluate('''()=>{const b=document.querySelector('#board'),press=key=>b.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))
      press('Enter');setTimeout(()=>press('Escape'),500)}''')
    s.wait_for_timeout(700)
    assert until(s, 'pick', 'over')['phase'] == 'pick'
    s.wait_for_function('document.querySelector("#board").dataset.awake==="false"')
    assert (state(s)['phase'], state(s)['moved']) == ('pick', '1')

    # The block already sticks out, and there is still time to stop it once more.
    again = s.evaluate('''()=>new Promise(done=>{const b=document.querySelector('#board'),press=key=>b.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true})),t=performance.now()
      press('Enter');setTimeout(()=>press('Escape'),500);setTimeout(()=>done(b.dataset.phase+' '+document.querySelector('[data-do=pull]').disabled),560)})''')
    assert again == 'pick false', again
    assert until(s, 'pick', 'over')['phase'] == 'pick'
    s.wait_for_function('document.querySelector("#board").dataset.awake==="false"')

    # A screen reader hears the block and its risk together.
    news = s.locator('[aria-live=polite][aria-atomic=true]')
    assert 'Floor 6' in news.inner_text() and gauge(s) in news.inner_text(), news.inner_text()

    # Past the middle the hand finishes the pull, and the button no longer offers to stop it.
    floor(s, 2, 1)
    s.evaluate('''()=>{window.words=[];new MutationObserver(()=>words.push(document.querySelector('#gauge span').innerText)).observe(document.querySelector('#gauge span'),{childList:true,characterData:true,subtree:true})}''')
    seen = s.evaluate('''()=>new Promise(done=>{const b=document.querySelector('#board'),seen=[];b.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))
      ;(function look(){const p=document.querySelector('[data-do=pull]');if(b.dataset.phase!=='pull') return done(seen)
        const now=[p.disabled,document.querySelector('#hint').innerText].join('|');if(seen.at(-1)!==now) seen.push(now);requestAnimationFrame(look)})()})''')
    assert [x.split('.')[0] for x in seen] == ['false|Pull straight and slowly', 'true|More than halfway out'], seen
    assert until(s, 'carry')['phase'] == 'carry'
    assert len(s.evaluate('words')) <= 4, s.evaluate('words')
    assert 'free place' in s.locator('#hint').inner_text()

    # Pulled from close up, the block and its places are on the screen; the closer view comes back afterwards.
    z = new(**PHONE)
    z.goto(ORIGIN+PAGE)
    z.locator('[data-do=solo]').tap()
    floor(z, 7); z.locator('[data-do=near]').tap(); z.wait_for_timeout(500)
    z.keyboard.press('ArrowRight'); z.keyboard.press('Enter'); until(z, 'carry')
    z.wait_for_timeout(900)
    tops = [int(a.split(':')[2]) for a in state(z)['places'].split()]
    assert min(tops) > 120, tops
    z.locator('[data-slot]:enabled').first.tap()
    assert until(z, 'pick')['zoom'] == '1.8'

    # After a button, the arrows bring Enter back to the block.
    d = new(viewport={'width': 1280, 'height': 720})
    d.goto(ORIGIN+PAGE)
    d.locator('[data-do=solo]').click()
    d.locator('[data-do=right]').click()
    d.keyboard.press('ArrowUp')
    d.keyboard.press('Enter')
    until(d, 'carry')


def fall(new):
    p = new(**PHONE)
    p.goto(ORIGIN+'/ko'+PAGE)
    p.locator('[data-do=solo]').tap()
    topple(p)
    expect(p.locator('dialog')).to_be_visible()
    expect(p.locator('dialog')).to_contain_text('와르르!')
    expect(p.locator('dialog')).to_contain_text('새 기록이에요!')
    expect(p.locator('dialog')).to_contain_text('1개 옮겼어요')
    assert p.evaluate('k=>localStorage.getItem(k)', KEY) == '1'
    capture(p, 'result')
    p.wait_for_timeout(600)
    p.locator('[data-do=look]').tap()
    expect(p.locator('dialog')).to_be_hidden()
    # The last blocks come to rest behind the result.
    p.wait_for_function('document.querySelector("#board").dataset.awake==="false"')
    p.wait_for_timeout(1200)
    capture(p, 'fallen')
    p.locator('[data-do=result]').tap()
    expect(p.locator('dialog')).to_be_visible()
    p.wait_for_timeout(600)
    p.locator('dialog [data-do=again]').tap()
    assert (state(p)['phase'], state(p)['moved'], state(p)['floors']) == ('pick', '0', '12')
    expect(p.locator('#hud')).to_contain_text('최고 기록1')

    # The menu keeps the sound choice, and the question about visits survives it.
    p.locator('#menu').tap()
    expect(p.locator('dialog #stats')).to_be_visible()
    p.locator('[data-do=sound]').tap()
    expect(p.locator('[data-do=sound]')).to_have_text('소리 켜기')
    expect(p.locator('dialog #stats')).to_be_visible()
    capture(p, 'menu')
    p.locator('[data-do=close]').tap()
    p.reload()
    expect(p.locator('#setup #stats')).to_be_visible()
    p.locator('#menu').tap()
    expect(p.locator('[data-do=sound]')).to_have_text('소리 켜기')


def duo(new):
    p = new(**PHONE)
    p.goto(ORIGIN+'/ko'+PAGE)
    p.locator('[data-do=duo]').tap()
    expect(p.locator('.who')).to_have_text('지금1번 차례')
    topple(p)
    # The second player took the block that brought it down, so the first one wins. No solo record.
    expect(p.locator('dialog .big')).to_have_text('1번이 이겼어요!')
    expect(p.locator('dialog')).to_contain_text('2번이 무너뜨렸어요')
    assert p.evaluate('k=>localStorage.getItem(k)', KEY) is None
    capture(p, 'duo')
    p.wait_for_timeout(600)
    p.locator('dialog [data-do=again]').tap()
    expect(p.locator('.who')).to_have_text('지금1번 차례')
    p.locator('#menu').tap()
    p.locator('dialog [data-do=home]').tap()
    expect(p.locator('#setup')).to_be_visible()


def screens(new):
    for w, h in ((320, 568), (360, 640), (390, 844), (568, 320), (844, 390), (768, 1024), (1024, 600), (1440, 900), (2560, 1080)):
        for path in (PAGE, '/ko'+PAGE):
            p = new(viewport={'width': w, 'height': h}, has_touch=True)
            p.goto(ORIGIN+path)
            layout(p, f'start {w}x{h} {path}')
            p.locator('[data-do=duo]').tap()
            p.keyboard.press('ArrowUp')
            layout(p, f'round {w}x{h} {path}')
            # The tower stays clear of the words around it.
            clear = p.evaluate('''()=>{const f=document.querySelector('#free').getBoundingClientRect(),d=document.querySelector('#board').dataset.at.split(',')
              return f.height>=100&&d[0]>=f.left&&d[0]<=f.right&&d[1]>=f.top&&d[1]<=f.bottom}''')
            assert clear, (w, h, path)
            if path != PAGE:
                capture(p, f'round-{w}x{h}')
            p.locator('#menu').tap()
            p.evaluate("Promise.all(document.querySelector('dialog').getAnimations().map(a=>a.finished))")
            box = p.locator('dialog').bounding_box()
            assert box['x'] >= 0 and box['y'] >= 0 and box['x']+box['width'] <= w and box['y']+box['height'] <= h
            p.locator('[data-do=close]').scroll_into_view_if_needed()
            p.context.close()


def edges(new):
    # Storage may be blocked; the round still counts and says so.
    p = new(**PHONE)
    p.add_init_script('Object.defineProperty(window,"localStorage",{get(){throw new DOMException("no","SecurityError")}})')
    p.goto(ORIGIN+'/ko'+PAGE)
    expect(p.locator('#notice')).to_contain_text('지금 탭에서만')
    layout(p, 'notice')
    p.locator('[data-do=solo]').tap()
    expect(p.locator('#notice')).to_be_hidden()
    topple(p)
    expect(p.locator('dialog')).to_contain_text('새 기록이에요! (지금 탭에서만 보여요)')

    # Without WebGL 2 the page says what is missing instead of staying blank.
    p = new(**PHONE)
    p.add_init_script('const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==="webgl2"?null:g.call(this,k,...a)}')
    p.goto(ORIGIN+PAGE)
    expect(p.locator('#notice')).to_contain_text('WebGL 2')
    expect(p.locator('[data-do=solo]')).to_be_disabled()

    # A phone may take the drawing away for a while.
    p = new(**PHONE)
    p.goto(ORIGIN+PAGE)
    p.locator('[data-do=solo]').tap()
    p.evaluate('''()=>{const g=document.querySelector('canvas').getContext('webgl2');window.lose=g.getExtension('WEBGL_lose_context');lose.loseContext()}''')
    p.wait_for_timeout(200)
    p.evaluate('lose.restoreContext()')
    p.wait_for_timeout(500)
    lit = p.evaluate('''()=>new Promise(done=>{const c=document.querySelector('canvas'),g=c.getContext('webgl2');dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',key:'q'}))
      requestAnimationFrame(()=>{const a=new Uint8Array(4);g.readPixels(c.width/2,c.height*.45,1,1,g.RGBA,g.UNSIGNED_BYTE,a);done([...a])})})''')
    assert sum(lit[:3]) > 90, lit

    # A screen faster than the steps of the round must not leave a block hanging over a tower that already rests.
    q = new(**PHONE)
    q.add_init_script('window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),5)')
    q.goto(ORIGIN+PAGE)
    q.locator('[data-do=solo]').tap()
    q.keyboard.press('ArrowUp')
    assert pull(q)['phase'] == 'carry'
    q.wait_for_function('document.querySelector("#board").dataset.awake==="false"')
    q.wait_for_timeout(500)
    q.keyboard.press('Enter')
    assert until(q, 'pick')['moved'] == '1'

    # Leaving the tab in the middle of a pull puts the block down instead of keeping it in a hand that is gone.
    p.keyboard.press('ArrowUp'); p.keyboard.press('Enter'); p.wait_for_timeout(100)
    p.evaluate('''()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.away});window.away=true;document.dispatchEvent(new Event('visibilitychange'))
      window.away=false;document.dispatchEvent(new Event('visibilitychange'))}''')
    assert until(p, 'pick')['moved'] == '0'

    # A resting tower costs nothing: no frames are drawn.
    p.wait_for_function('document.querySelector("#board").dataset.awake==="false"')
    p.wait_for_timeout(700)
    drawn = p.evaluate('''()=>new Promise(done=>{const g=document.querySelector('canvas').getContext('webgl2'),d=g.drawElements;let n=0;g.drawElements=function(...a){n++;d.apply(g,a)};setTimeout(()=>done(n),500)})''')
    assert drawn == 0, drawn
    # Everything stays on this site.
    assert p.evaluate("performance.getEntriesByType('resource').every(r=>r.name.startsWith(location.origin))")


PARTS = {'first': first, 'touch': touch, 'keyboard': keyboard, 'hands': hands, 'warned': warned, 'fall': fall, 'duo': duo, 'screens': screens, 'edges': edges}


def run(pw, engine, part):
    gpu = ['--use-angle=metal', '--ignore-gpu-blocklist'] if sys.platform == 'darwin' else []
    browser = getattr(pw, engine).launch(**{'args': gpu} if engine == 'chromium' else {})
    errors = []

    def new(**options):
        p = browser.new_context(**{'locale': 'en-US', **options}).new_page()
        p.add_init_script(DICE)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        return p
    PARTS[part](new)
    assert not errors, errors
    browser.close()
    print(engine, part, 'ok', flush=True)


if __name__ == '__main__':
    if len(sys.argv) == 3:
        with sync_playwright() as pw:
            run(pw, *sys.argv[1:])
    else:
        # Each part draws in 3D, so only a few run side by side.
        jobs = [(e, x) for e in sys.argv[1:] or ('chromium', 'webkit') for x in PARTS]
        with ThreadPoolExecutor(3) as pool:
            sys.exit(max(pool.map(lambda j: subprocess.run([sys.executable, __file__, *j]).returncode, jobs)))
