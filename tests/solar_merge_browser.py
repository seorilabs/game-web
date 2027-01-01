"""Solar Merge, isolated desktop and phone journeys against the built site."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649').rstrip('/')
KEY = 'seori:solar-merge:v1'


def checkpoint(page, scene):
    # Build a snapshot in a new test browser. The actual drop, time and results
    # use the published input handlers. There is no in-game debug interface.
    url = page.url
    page.goto(ORIGIN+'/404.html')  # Let pagehide save the previous run before replacing it.
    page.evaluate("""async ([scene,key])=>{
      const {makeGame,advance,landing,piece}=await import('/src/solar-merge/rules.mjs')
      const g=makeGame(42)
      const scenes={
        sun:[[8,71],[7,202],[6,202],[5,202],[4,202]],
        dark:[[9,82],[8,289],[7,131],[6,301],[5,246],[4,227]],
        high:[[8,82],[7,82],[6,82],[5,82]],
        recover:[],
        middle:[[7,65],[4,171],[8,287],[5,132],[2,218],[3,40],[1,180],[4,245],[6,87],[0,182],[3,327],[2,305],[1,28],[0,137],[2,168]]
      }
      for(const [k,x] of scenes[scene])
        g.p.push({...piece(k,x,landing(g,k,x)),touched:true})
      if(scene==='recover')g.p=[{...piece(4,160,102),touched:true}]
      if(!['high','recover'].includes(scene))for(let i=0;i<280;i++)advance(g)
      Object.assign(g,{aim:({dark:206,sun:202,middle:300})[scene]??180,
        up:scene==='middle'?[2,3]:scene==='high'?[0,3]:[4,3],score:scene==='dark'?5000:scene==='sun'?2480:1420,
        danger:scene==='recover'?60:0,best:scene==='dark'?9:8,turn:80,
        last:-999,chain:0,swap:true,events:[]})
      localStorage.setItem(key,JSON.stringify({version:1,record:2840,game:g,sound:true,reduced:false}))
    }""", [scene, KEY])
    page.goto(url)
    expect(page.locator('#resume')).to_be_visible()
    expect(page.locator('#field')).to_have_attribute('data-turn', '80')
    page.locator('#resume').click()


def journey(browser, phone, capture):
    errors = []
    def fresh(**kwargs):
        page = browser.new_page(locale='en-US', has_touch=phone,
                                viewport={'width': 390, 'height': 844} if phone else {'width': 1280, 'height': 720},
                                **kwargs)
        page.set_default_timeout(6500)
        page.on('pageerror', lambda e: errors.append(str(e)))
        return page

    p = fresh()
    def get(selector):
        return p.locator('#'+selector)

    def click(selector):
        get(selector).tap() if phone else get(selector).click()

    def snap(name):
        if capture:
            p.wait_for_timeout(230)
            p.screenshot(path=capture / (browser.browser_type.name+'-'+name+'.png'))

    def saved():
        return p.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)

    prefix = '/ko/' if phone else '/'
    path = 'play/solar-merge/'
    p.goto(ORIGIN+prefix)
    p.locator(f'a[href="{path}"]').click()
    p.wait_for_url(ORIGIN+prefix+path)
    expect(get('field')).to_have_attribute('data-turn', '0')
    snap('entry')
    for width, height in [(320, 568), (390, 844), (844, 390), (1280, 720)]:
        p.set_viewport_size({'width': width, 'height': height})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for sel in ['field', 'pause', 'help', 'swap', 'send', 'stages']:
            rect = get(sel).bounding_box()
            assert rect and rect['x'] >= 0 and rect['x']+rect['width'] <= width+1, (sel, rect)
            assert rect['y'] >= 0 and rect['y']+rect['height'] <= height+1, (width, sel, rect)
        if width == 844:
            click('help')
            expect(get('dialogTitle')).to_be_in_viewport(ratio=1)
            expect(p.locator('.entries div').first).to_be_in_viewport(ratio=1)
            expect(p.locator('.entries div').last).to_be_in_viewport(ratio=1)
            expect(get('back')).to_be_in_viewport(ratio=1)
            snap('short-guide')
            click('back')
    p.set_viewport_size({'width': 390, 'height': 844} if phone else {'width': 1280, 'height': 720})
    click('help')
    assert p.locator('.entries div').count() == 11
    snap('guide')
    click('back')
    r = get('field').bounding_box()
    x, y = r['x']+r['width']/2, r['y']+r['height']/2
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x, r['y']-9)
    p.mouse.up()
    expect(get('field')).to_have_attribute('data-turn', '0')
    if phone:
        p.touchscreen.tap(x, y)
    else:
        p.mouse.move(x-60, y)
        p.mouse.down()
        p.mouse.move(x, y, steps=5)
        p.mouse.up()
    expect(get('field')).to_have_attribute('data-turn', '1')
    for turn in range(2, 6):
        expect(get('send')).to_be_enabled()
        if phone:
            click('send')
        else:
            get('field').focus()
            p.keyboard.press('Space')
        expect(get('field')).to_have_attribute('data-turn', str(turn))
        expect(get('field')).to_have_attribute('data-level', str(turn))
        p.wait_for_function('turn=>document.getElementById("charge").textContent===(turn===5?"1":"0")', arg=turn)
    before = saved()
    assert before['game']['swap'] and before['game']['p'][0]['k'] == 4
    snap('earth')
    if phone:
        click('swap')
    else:
        p.keyboard.press('x')
    expect(get('swap')).to_be_disabled()
    after = saved()
    assert after['game']['up'][:2] == before['game']['up'][:2][::-1]
    assert not after['game']['swap']
    click('language')
    p.wait_for_url(ORIGIN+('/' if phone else '/ko/')+path)
    expect(get('field')).to_have_attribute('data-turn', '5')
    click('pause')
    click('sound')
    click('reduced')
    snap('pause')
    prefs = saved()
    assert not prefs['sound'] and prefs['reduced'] != after['reduced']
    click('restart')
    click('cancel')
    click('resume')
    p.reload()
    expect(get('resume')).to_be_visible()
    assert saved()['game']['up'] == after['game']['up']
    assert saved()['game']['p'][0]['k'] == 4 and not saved()['sound']
    click('restart')
    click('new')
    expect(get('field')).to_have_attribute('data-turn', '0')
    assert saved()['game'] is None and saved()['record'] == before['record']
    get('field').focus()
    p.keyboard.press("ArrowLeft")
    p.keyboard.press("Space")
    assert saved()['game']['aim'] < 180
    checkpoint(p, 'middle')
    snap('middle')
    checkpoint(p, 'sun')
    click('send')
    expect(get('field')).to_have_attribute('data-level', '10')
    expect(get('field')).to_have_attribute('data-phase', 'play')
    assert saved()['game']['score'] == 3925
    snap('sun')
    checkpoint(p, 'dark')
    click('send')
    expect(get('field')).to_have_attribute('data-phase', 'won')
    expect(get('new')).to_be_visible()
    assert saved()['game'] is None and saved()['record'] == 7625
    snap('won')
    click('new')
    checkpoint(p, 'recover')
    expect(get('msg')).not_to_have_class("alert")
    expect(get('field')).to_have_attribute('data-phase', 'play')
    checkpoint(p, 'high')
    expect(get('msg')).to_have_class("alert")
    expect(get('send')).to_be_enabled()
    warning = get('msg').bounding_box()
    frame = get('field').bounding_box()
    assert warning['y'] >= frame['y'] + frame['height'] or warning['x'] >= frame['x'] + frame['width']
    click('pause')
    danger = saved()['game']['danger']
    p.wait_for_timeout(2150)
    assert saved()['game']['danger'] == danger
    click('resume')
    expect(get('field')).to_have_attribute('data-phase', 'lost')
    expect(get('new')).to_be_visible()
    snap('lost')
    click('new')
    expect(get('field')).to_have_attribute('data-turn', '0')
    p.close()
    q = fresh()
    q.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})""")
    q.goto(ORIGIN+prefix+path)
    q.locator('#send').click()
    expect(q.locator('#notice')).to_be_visible()
    for width, height in [(320, 568), (844, 390), (1280, 720), (390, 844)]:
        q.set_viewport_size({'width':width,'height':height})
        expect(q.locator('#notice')).to_be_in_viewport(ratio=1)
        expect(q.locator('#send')).to_be_in_viewport(ratio=1)
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
    expect(q.locator('#field')).to_have_attribute('data-turn','1')
    q.close()
    assert not errors, errors


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--engine', choices=['chromium', 'webkit'])
    ap.add_argument('--shots', type=Path)
    args = ap.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as w:
        for engine in (w.chromium, w.webkit):
            if args.engine and engine.name != args.engine:
                continue
            with engine.launch() as browser:
                journey(browser, engine.name == 'chromium', args.shots)
                print(engine.name, 'Solar Merge ok', flush=True)
