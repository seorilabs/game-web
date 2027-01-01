"""Run against the output of scripts/build.mjs in isolated browser contexts."""
import os
import sys
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649').rstrip('/')
PATH = '/play/clear-skies/'
KEY = 'seori:clear-skies:v1'


def open_game(browser, size, ko=False, motion=False, home=False):
    w, h = size
    p = browser.new_page(viewport=dict(width=w, height=h), locale='en-US',
                         has_touch=True, reduced_motion='no-preference' if motion else 'reduce')
    p.set_default_timeout(8000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    base = ORIGIN + ('/ko' if ko else '')
    if home:
        p.goto(base+'/')
        card = p.locator('a[href="play/clear-skies/"]')
        expect(card.locator('h2')).to_have_text('창문 너머' if ko else 'Clear Skies')
        card.click()
        p.wait_for_url(base+PATH)
    else:
        p.goto(base+PATH)
    p.wait_for_function("document.getElementById('hint').innerText.match(/갈매기|새똥|soap|seagull/)")
    p.evaluate('document.fonts.ready')
    assert p.evaluate('document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight+1')
    return p


def percent(p):
    result = p.locator('#percent').text_content()
    assert p.locator('.meter').get_attribute('aria-valuenow')+'%' == result
    return int(result[:-1])


def pos(p, x, y):
    r = p.locator('#glass').bounding_box()
    return r['x']+r['width']*x/480, r['y']+r['height']*y/600


def select(p, tool, touch=False):
    button = p.locator(f'[data-tool="{tool}"]')
    (button.tap if touch else button.click)()
    expect(button).to_have_attribute('aria-pressed', 'true')


def drag(p, x, y, end_x, end_y):
    p.mouse.move(*pos(p, x, y))
    p.mouse.down()
    p.mouse.move(*pos(p, end_x, end_y))
    p.mouse.up()


def round_trip(browser):
    p = open_game(browser, (1280, 720), ko=True, motion=True, home=True)
    p.wait_for_selector('#skip', state='hidden', timeout=18000)
    expect(p.locator('#hint')).to_have_text('새똥에 비누를 뿌려요')
    select(p, 2)
    p.mouse.click(*pos(p, 139, 212))
    assert percent(p) == 0
    select(p, 0)
    p.mouse.click(*pos(p, 139, 212))
    select(p, 1)
    p.mouse.click(*pos(p, 139, 212))
    p.mouse.click(*pos(p, 377, 129))
    select(p, 2)
    p.mouse.click(*pos(p, 139, 212))
    old = percent(p)
    assert old > 17
    p.locator('#language').click()
    p.wait_for_url(ORIGIN+PATH)
    assert percent(p) == old and p.title().startswith('Clear Skies - ')
    p.locator('#help').click()
    p.keyboard.press('1')
    expect(p.locator('[data-tool="2"]')).to_have_attribute('aria-pressed', 'true')
    p.locator('summary').click()
    p.locator('#license').click()
    expect(p.locator('#terms')).to_contain_text('SIL OPEN FONT LICENSE')
    p.locator('#close').click()
    p.locator('#reset').click()
    p.keyboard.press('Tab')
    expect(p.locator('#yes')).to_be_focused()
    p.keyboard.press('Escape')
    assert percent(p) == old
    p.locator('#reset').click()
    p.locator('#cancel').click()
    assert percent(p) == old
    p.locator('#reset').click()
    p.locator('#yes').click()
    assert percent(p) == 0
    for layout in range(3):
        if p.locator('#skip').is_visible():
            p.locator('#skip').click()
        for tool in ([0, 1, 2] if layout != 1 else [1, 0, 2]):
            select(p, tool)
            for x in ([60, 180, 300, 420] if tool != 2 else [42, 130, 218, 306, 394, 461]):
                drag(p, x, 3, x, 597)
                if percent(p) == 100:
                    break
        assert percent(p) == 100
        for _ in range(2):
            p.locator('#compare').click()
            assert percent(p) == 0
            expect(p.locator('#compare')).to_have_text('Show after')
            p.locator('#compare').click()
            assert percent(p) == 100
        p.locator('#next').click()
        expect(p.locator('#tools')).to_be_visible()
        assert percent(p) == 0
    p.locator('#mute').click()
    p.reload()
    expect(p.locator('#mute')).to_have_attribute('aria-pressed', 'true')
    p.evaluate('key=>localStorage.setItem(key,"invalid")', KEY)
    p.reload()
    expect(p.locator('#mute')).to_have_attribute('aria-pressed', 'false')
    p.locator('.brand').click()
    p.wait_for_url(ORIGIN+'/')
    p.close()


def touch_game(browser):
    p = open_game(browser, (320, 568), home=True)
    expect(p.locator('#skip')).to_be_hidden()
    for tool in [0, 1, 2]:
        select(p, tool, True)
        if tool == 0:
            for x, y in [(139, 212), (345, 324)]:
                p.touchscreen.tap(*pos(p, x, y))
        else:
            for x in range(30, 480, 76 if tool == 2 else 100):
                for y in range(25, 600, 75 if tool == 2 else 100):
                    p.touchscreen.tap(*pos(p, x, y))
                    if percent(p) == 100:
                        break
                if percent(p) == 100:
                    break
    assert percent(p) == 100
    p.locator('#compare').tap()
    p.locator('#language').tap()
    assert percent(p) == 0
    expect(p.locator('#compare')).to_have_text('청소 후 보기')
    p.locator('#compare').tap()
    assert percent(p) == 100
    p.locator('#next').tap()
    assert percent(p) == 0
    p.close()


def keyboard(browser):
    p = open_game(browser, (1280, 800))
    k = p.keyboard
    for tool in '123':
        k.press(tool)
        for key in ['ArrowLeft']*12+['ArrowUp']*15:
            k.press(key)
        k.down('Space')
        for x in range(7):
            for _ in range(15):
                k.press('ArrowDown' if x % 2 == 0 else 'ArrowUp')
            k.press('ArrowRight')
            k.press('ArrowRight')
            if percent(p) == 100:
                break
        k.up('Space')
    assert percent(p) == 100
    # A final arrow key repeat while releasing Space must not skip the comparison.
    k.press('ArrowRight')
    expect(p.locator('#compare')).to_be_focused()
    k.press('Enter')
    assert percent(p) == 0
    k.press('Enter')
    k.press('Tab')
    expect(p.locator('#next')).to_be_focused()
    k.press('Enter')
    assert percent(p) == 0
    expect(p.locator('#tools')).to_be_visible()
    p.close()


def interrupt(browser):
    p = open_game(browser, (390, 844), ko=True)
    select(p, 1)
    for x in [60, 180, 300, 420]:
        drag(p, x, 3, x, 597)
    assert percent(p) == 16
    select(p, 2)
    p.mouse.move(*pos(p, 50, 480))
    p.mouse.down()
    previous = percent(p)
    p.set_viewport_size(dict(width=844, height=390))
    p.wait_for_function("innerWidth>innerHeight")
    p.wait_for_timeout(150)
    p.mouse.move(*pos(p, 420, 80))
    p.mouse.up()
    assert previous == percent(p)
    p.mouse.click(*pos(p, 420, 80))
    assert previous < percent(p)
    if browser.browser_type.name == 'chromium':
        dev = p.context.new_cdp_session(p)

        def send(action, points):
            contacts = [dict(zip(('x', 'y'), pos(p, x, y)), id=i) for i, (x, y) in enumerate(points)]
            dev.send('Input.dispatchTouchEvent', dict(type='touch'+action, touchPoints=contacts))

        send('Start', [(90, 90)])
        old = percent(p)
        send('Start', [(90, 90), (310, 510)])
        send('Move', [(90, 90), (350, 460)])
        send('Cancel', [])
        assert old == percent(p)
        send('Start', [(310, 510)])
        send('Move', [(250, 300)])
        send('End', [])
        assert percent(p) > old
    p.close()


def recovery(browser):
    p = open_game(browser, (1440, 900))
    p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})")
    blocked = '**/assets/clear-skies/morning.webp*'
    p.route(blocked, lambda r: r.abort())
    p.route('**/assets/clear-skies/*.wav', lambda r: r.abort())
    p.reload()
    expect(p.locator('#retry')).to_be_visible()
    p.locator('#language').click()
    expect(p.locator('#hint')).to_contain_text('풍경')
    p.locator('#retry').click()
    expect(p.locator('#retry')).to_be_visible()
    p.unroute(blocked)
    p.locator('#retry').click()
    expect(p.locator('#hint')).to_contain_text('새똥')
    p.locator('#mute').click()
    expect(p.locator('#mute')).to_have_attribute('aria-pressed', 'true')
    select(p, 1)
    p.mouse.click(*pos(p, 377, 129))
    assert percent(p) == 5
    p.close()


with sync_playwright() as w:
    for engine in (w.chromium, w.webkit):
        if sys.argv[1:] and engine.name not in sys.argv[1:]:
            continue
        errors = []
        b = engine.launch()
        for check in [round_trip, touch_game, keyboard, interrupt, recovery]:
            check(b)
            assert not errors, errors
            print(engine.name, check.__name__, 'ok', flush=True)
        b.close()
