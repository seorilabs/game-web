"""Build with scripts/build.mjs, serve it, and point GAME_ORIGIN to that origin."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649').rstrip('/')
KEY = 'seori:bunker-shift:v1'
SHOTS = os.getenv('BUNKER_SHOTS')
ROUTE = '/play/bunker-shift/'
SITES = [(274,425),(640,353),(1006,425)]


def play(browser, mobile):
    size = (390, 844) if mobile else (1280, 800)
    engine = browser.browser_type.name
    context = browser.new_context(locale='en-US', viewport=dict(zip(('width', 'height'), size)), has_touch=mobile)
    page = context.new_page()
    page.set_default_timeout(9000)
    errors, samples = [], set()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: samples.add(r.url.split('/')[-1]) if r.ok and r.url.endswith('.wav') else None)

    def shot(name):
        if SHOTS:
            page.screenshot(path=Path(SHOTS)/f'{engine}-{name}.png')

    def press(selector):
        button = page.locator(selector)
        if mobile:
            button.tap()
        else:
            button.click()

    def position(x, y):
        r = page.locator('#scene').bounding_box()
        return (r['x'] + r['width']*x/1280, r['y'] + r['height']*y/720)

    def point(x, y, order=False):
        if mobile:
            page.touchscreen.tap(*position(x,y))
        else:
            page.mouse.click(*position(x,y), button='right' if order else 'left')

    def saved():
        return json.loads(page.evaluate('(k)=>localStorage.getItem(k)', KEY))

    def wait_for_wave(n):
        expect(page.locator('#wave')).to_have_text(f'{n:02} / 08', timeout=40000)

    def fits():
        overflow = page.evaluate("""() => [...document.querySelectorAll('header,footer,button,#data,#board')]
          .filter(b=>{const r=b.getBoundingClientRect();return b.offsetWidth && (
              r.left < -1 || r.right > innerWidth+1 || r.bottom > innerHeight+1 ||
              b.scrollWidth>b.clientWidth+2 || b.scrollHeight>b.clientHeight+2)})
          .map(b=>b.id||b.tagName)""")
        assert not overflow, (page.viewport_size, overflow)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

    try:
        page.goto(ORIGIN+('/ko/' if mobile else '/'))
        press('a[href="play/bunker-shift/"]')
        expect(page.locator('#story')).to_be_visible()
        shot('intro')
        press('#resume')
        wait_for_wave(1)
        expect(page.locator('#size')).to_have_text('8/20')
        expect(page.locator('#cash')).to_have_text('4')
        for w,h in [(320,620),(390,844),(844,390),(1280,720),(1280,800),(1440,900)]:
            page.set_viewport_size({'width':w,'height':h})
            page.wait_for_timeout(140)
            fits()
            assert page.evaluate('''()=> ['#main','#roster button','#orders button'].every(
               selector=>document.querySelector(selector).getBoundingClientRect().height>=44)''')
            assert page.locator('#orders button').first.bounding_box()['width']>=44
            if w in (320,844):
                press('#help')
                page.wait_for_timeout(160)
                assert page.locator('#shade').evaluate('e=>e.scrollTop')==0
                press('#resume')
            shot('prep-'+str(w)+'-'+str(h))
        page.set_viewport_size(dict(zip(('width','height'),size)))
        press('#roster button:nth-child(2)')
        point(*SITES[1],order=True)
        expect(page.locator('#role')).to_contain_text('3/4')
        expect(page.locator('#notice')).to_contain_text('207')
        page.set_viewport_size({'width':320,'height':620})
        fits()
        seats=page.locator('#roster button')
        assert seats.count()==4 and seats.evaluate_all('bs=>bs.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)')
        press('#roster button:nth-child(2)')
        expect(page.locator('#status')).to_contain_text('112')
        page.set_viewport_size(dict(zip(('width','height'),size)))
        press('#attack')
        point(450,280)
        press('#stop')
        press('#all')
        if not mobile:
            page.mouse.move(*position(330,175))
            page.mouse.down()
            page.mouse.move(*position(980,344),steps=6)
            page.mouse.up()
            assert page.inner_text('#selected') != 'Stand by'
            page.keyboard.press('Control+1')
            page.keyboard.press('Escape')
            page.keyboard.press('1')
            assert page.inner_text('#selected') != 'Stand by'
            page.locator('#scene').focus()
            page.keyboard.press('Tab')
            page.keyboard.press('Enter')
            expect(page.locator('#status')).to_contain_text('HP')
        press('#hire2')
        expect(page.locator('#cash')).to_have_text('0')
        expect(page.locator('#hire0')).to_be_disabled()
        press('#menu')
        press('#audioOn')
        page.locator('#volume').press('ArrowLeft')
        press('#motion')
        press('#resume')
        assert not saved()['settings']['sound'] and saved()['settings']['volume']==54
        press('#sound')
        press('#speed')
        press('#main')
        press('#pause')
        expect(page.locator('#shade')).to_be_visible()
        shot('paused')
        press('#resume')
        # A headless browser can keep all of its tabs focused at once.
        page.evaluate("window.dispatchEvent(new Event('blur'))")
        expect(page.locator('#shade')).to_be_visible()
        press('#resume')
        press('#language')
        expect(page).to_have_url(ORIGIN+('' if mobile else '/ko')+ROUTE)
        expect(page.locator('#main')).to_have_text('Rapid fire' if mobile else '집중 사격')
        press('#main')
        expect(page.locator('#main')).to_be_disabled()
        page.wait_for_timeout(800)
        shot('wave1')
        page.reload()
        expect(page.locator('#resume')).to_have_text('Continue' if mobile else '이어하기')
        press('#resume')
        expect(page.locator('#cash')).to_have_text('0')
        expect(page.locator('#main')).to_be_enabled()
        assert saved()['run']['wave']==0 and len(saved()['run']['units'])==9
        press('#again'); press('#cancel')
        press('#help'); press('#resume')
        press('#drill'); press('#resume')
        wait_for_wave(8)
        assert page.text_content('#tally').endswith('000')
        press('#roster button:nth-child(3)')
        press('#main')
        expect(page.locator('#lane0')).to_contain_text('Queen' if mobile else '여왕')
        press('#strike0')
        page.wait_for_timeout(650)
        expect(page.locator('#status')).to_have_text('Targeting' if mobile else '지정 공격')
        press('#drill')
        press('#drill'); press('#resume')
        press('#main')
        page.wait_for_timeout(2100)
        fits()
        shot('practice')
        press('#main')
        expect(page.locator("#shade")).to_be_visible(timeout=38000)
        expect(page.locator('#ending')).to_contain_text('Practice' if mobile else '연습',timeout=38000)
        expect(page.locator('#details')).to_contain_text('143')
        assert page.text_content('#tally').endswith('143')
        assert saved()['best'] is None
        press('#cancel')
        wait_for_wave(1)
        expect(page.locator('#cash')).to_have_text('0')
        press('#again'); press('#resume')
        press('#speed')
        if not mobile:
            # AC-006 · Send available snipers to A, C, C, A, B and C.
            for wave,lane in enumerate([0,1,2,2,0,0,1,2],start=1):
                wait_for_wave(wave)
                assert saved()['run']['settled']==wave-1
                if page.locator('#hire2').is_enabled():
                    press('#hire2')
                    point(*SITES[lane],order=True)
                press('#main')
                if wave==8:
                    page.wait_for_timeout(1500)
                    shot('wave8')
            expect(page.locator('#story')).to_be_visible(timeout=40000)
            shot('lift')
            press('#resume')
            expect(page.locator('#details')).to_contain_text('687')
            expect(page.locator('#details')).to_contain_text('최고 기록 경신!')
            shot('result')
            best=saved()['best']
            assert best['cleared']==8 and saved()['run'] is None
            press('#replay')
            expect(page.locator('#story')).to_be_visible()
            press('#resume')
            assert saved()['best']==best
        else:
            for x,y in SITES:
                press('#clear')
                point(x,y)
                press('#exit')
            press('#all')
            point(154,545,order=True)
            page.wait_for_timeout(3650)
            press('#main')
            expect(page.locator('#ending')).to_contain_text('Lift destroyed',timeout=35000)
            expect(page.locator('#details')).to_contain_text('New personal best!')
            shot('defeat')
            assert saved()['best']['lift']==0
        press('#resume')
        wait_for_wave(1)
        expect(page.locator('#cash')).to_have_text('4')
        assert len(samples)==9,samples
        print(engine,'AC-001 through AC-008',saved()['best'],'audio',len(samples),flush=True)
        other=context.new_page()
        other.goto(page.url)
        other.locator('#resume').click()
        other.locator('#hire0').click()
        expect(page.locator('#saveNotice')).to_be_visible()
        assert saved()['run']['cash']==2
        other.close()
        assert not errors, errors
    except Exception:
        shot('failure')
        print(engine,errors,page.locator('body').inner_text()[:550],flush=True)
        raise
    finally:
        context.close()


def invalid_storage(browser, denied):
    page=browser.new_page(locale='en-US')
    if denied:
        page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})")
    else:
        page.add_init_script("localStorage.setItem('seori:bunker-shift:v1','{broken')")
    page.goto(ORIGIN+ROUTE)
    page.locator('#resume').click()
    page.locator('#hire0').click()
    expect(page.locator('#saveNotice')).to_be_visible()
    expect(page.locator('#cash')).to_have_text('2')
    if not denied:
        assert page.evaluate('(k)=>localStorage.getItem(k)',KEY)=='{broken'
    page.close()


with sync_playwright() as pw:
    for engine in [pw.chromium,pw.webkit]:
        browser=engine.launch()
        try:
            play(browser,engine==pw.webkit)
            for denied in (False, True):
                invalid_storage(browser,denied)
            print(engine.name,'recovery passed',flush=True)
        finally:
            browser.close()
