# Addresses, languages and visit counting across the published site.
import os
import re
import sys
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649')
SITE = 'https://game.seorilabs.com'
GAMES = sorted(d.name for d in (Path(__file__).parent.parent/'play').iterdir() if d.is_dir())
HANGUL = re.compile('[가-힣]')


def addresses(browser, new):
    # Where someone lands depends on the address, a saved choice and then the browser's language.
    for locale, saved, path, lands in [
        ('en-US', None, '/play/mines/', '/play/mines/'),
        ('fr-FR', None, '/', '/'),
        ('ko-KR', None, '/', '/ko/'),
        ('ko-KR', None, '/play/duckling-crossing/?day=2026-12-17', '/ko/play/duckling-crossing/?day=2026-12-17'),
        ('ko-KR', None, '/#games', '/ko/#games'),
        ('ko-KR', 'en', '/play/mines/', '/play/mines/'),
        ('en-US', 'ko', '/play/mines/', '/ko/play/mines/'),
        ('en-US', None, '/ko/play/mines/', '/ko/play/mines/'),
        ('en-US', 'en', '/ko/', '/ko/'),
    ]:
        p = new(locale=locale)
        if saved:
            p.goto(ORIGIN+'/404.html')
            p.evaluate('lang=>localStorage.setItem("arcade:lang",lang)', saved)
        p.goto(ORIGIN+path)
        p.wait_for_url(ORIGIN+lands)
        expect(p.locator('html')).to_have_attribute('lang', 'ko' if lands.startswith('/ko/') else 'en')
        p.close()


def pages(browser, new):
    for lang, base in [('en', '/'), ('ko', '/ko/')]:
        p = new(locale='en-US', viewport={'width': 320, 'height': 640})
        p.goto(ORIGIN+base)
        for game in GAMES:
            p.goto(ORIGIN+base)
            p.locator(f'a[href="play/{game}/"]').first.click()
            p.wait_for_url(ORIGIN+base+'play/'+game+'/')
            p.locator('#mini-board, #setup, #board, #view svg').first.wait_for()
            words = p.locator('body').inner_text().replace('한국어', '')
            assert '' == ''.join(HANGUL.findall(words)) if lang == 'en' else HANGUL.search(words), (lang, game, words)
            assert not re.search('undefined|null', words), (lang, game)
            empty = p.evaluate("[...document.querySelectorAll('[data-en]')].filter(e=>e.dataset.en&&!e.matches('meta')&&!e.textContent).map(e=>e.outerHTML)")
            assert not empty, (lang, game, empty)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), (lang, game)
            p.wait_for_function('performance.now()>600')  # A board game does not take the second half of a double press on the way in.
            p.locator('.brand').click()
            p.wait_for_url(re.compile('^'+re.escape(ORIGIN+base)+'(#games|#boards)?$'))
        p.close()


def switching(browser, new):
    # The button changes the words and the address, and keeps the round.
    p = new(locale='en-US')
    p.goto(ORIGIN+'/play/mines/')
    p.locator('#mini-board button').first.click()
    board = 'document.querySelector("#mini-board").textContent'
    before = p.evaluate(board)
    assert p.title().startswith('Minesweeper - ')
    p.locator('#language').click()
    p.wait_for_url(ORIGIN+'/ko/play/mines/')
    assert p.title().startswith('지뢰찾기 - ')
    assert HANGUL.search(p.locator('meta[name=description]').get_attribute('content'))
    assert p.evaluate(board) == before
    p.reload()
    assert p.title().startswith('지뢰찾기 - ')
    p.goto(ORIGIN+'/play/mines/')
    p.wait_for_url(ORIGIN+'/ko/play/mines/')
    p.locator('#language').click()
    p.wait_for_url(ORIGIN+'/play/mines/')
    p.goto(ORIGIN+'/play/duckling-crossing/?day=2026-12-17')
    p.locator('#language').click()
    p.wait_for_url(ORIGIN+'/ko/play/duckling-crossing/?day=2026-12-17')
    p.close()


def counting(browser, new):
    # Under the real address, without reaching it or Google.
    asked = []

    def public(route):
        url = route.request.url
        if not url.startswith(SITE):
            asked.append(url)
            return route.fulfill(content_type='text/javascript', body='')
        with urllib.request.urlopen(ORIGIN+url[len(SITE):].split('#')[0]) as r:
            route.fulfill(body=r.read(), content_type=r.headers['Content-Type'])

    p = new(locale='en-US')
    p.route('**/*', public)
    p.goto(SITE+'/')
    expect(p.locator('#stats p')).to_contain_text('Google Analytics')
    p.locator('#stats').click(position={'x': 4, 'y': 4})
    p.locator('#stats p').click()
    expect(p.locator('#stats-no')).to_be_visible()
    p.locator('#stats-no').click()
    expect(p.locator('#stats-open')).to_be_focused()
    p.goto(SITE+'/ko/play/mines/')
    expect(p.locator('#stats')).to_have_text('개인정보 설정개인정보 처리방침')
    assert asked == [] and not p.evaluate('window.dataLayer')

    p.locator('#stats-open').click()
    p.locator('#stats-yes').scroll_into_view_if_needed()
    board = p.locator('#mini-board').bounding_box()
    p.locator('#stats-yes').click()
    assert p.locator('#mini-board').bounding_box() == board
    p.wait_for_function('document.querySelector("script[src*=googletagmanager]")')
    p.goto(SITE+'/play/snake/')
    p.wait_for_function('window.dataLayer?.length===3')
    assert set(asked) == {'https://www.googletagmanager.com/gtag/js?id=G-0C0XYFQ5Y9'}
    assert p.evaluate('[dataLayer[0][2].ad_storage,dataLayer[2][1],window["ga-disable-G-0C0XYFQ5Y9"]]') == ['denied', 'G-0C0XYFQ5Y9', False]

    # The real tag keeps its cookies on the whole seorilabs.com, whatever cookie_domain says.
    cookies = 'for (const n of ["_ga","_ga_0C0XYFQ5Y9"]) document.cookie=n+"=1; Path=/; Domain=.seorilabs.com"'
    p.evaluate(cookies)
    p.locator('#stats-open').click()
    p.locator('#stats-no').click()
    assert p.evaluate('[document.cookie,window["ga-disable-G-0C0XYFQ5Y9"]]') == ['', True]
    asked.clear()
    # www.seorilabs.com asks for itself and shares _ga, so a later visit here leaves its cookies alone.
    p.evaluate(cookies)
    p.goto(SITE+'/')
    p.locator('#stats-open').wait_for()
    assert asked == [] and '_ga=1' in p.evaluate('document.cookie')

    # Debut Closet has no bottom of the page, so its dialogs hold the same choice.
    p.goto(SITE+'/play/debut-closet/')
    p.locator('#view svg').wait_for()
    assert not p.locator('#stats').is_visible()
    p.locator('#finish').click()
    expect(p.locator('#dialog #stats')).to_be_visible()
    p.locator('#dialog-close').click()
    p.locator('#closet').click()
    p.locator('#dialog #stats-open').click()
    p.locator('#dialog #stats-yes').click()
    expect(p.locator('#dialog #stats-open')).to_be_focused()
    p.wait_for_function('document.querySelector("script[src*=googletagmanager]")')
    p.close()

    # Nothing is counted anywhere else, even when allowed.
    p = new(locale='en-US')
    p.goto(ORIGIN+'/')
    p.locator('#stats-yes').click()
    assert ORIGIN == SITE or not p.locator('script[src*=googletagmanager]').count()
    p.close()


# The home-card check can be scoped to the game being added. The default run stays unchanged.
checks = (addresses, pages, switching, counting)
if sys.argv[1:2] == ['--game']:
    if len(sys.argv) != 3 or sys.argv[2] not in GAMES:
        raise SystemExit('Expected --game followed by a game directory name')
    GAMES = [sys.argv[2]]
    checks = (pages,)

with sync_playwright() as w:
    for engine in (w.chromium, w.webkit):
        # A 3D game needs the graphics chip that a headless Chromium on a Mac leaves off by default.
        chip = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] if engine == w.chromium and sys.platform == 'darwin' else []
        browser, errors = engine.launch(args=chip), []

        def new(**more):
            p = browser.new_page(**{'viewport': {'width': 390, 'height': 844}, 'reduced_motion': 'reduce', **more})
            p.set_default_timeout(6000)
            p.on('pageerror', lambda e: errors.append(str(e)))
            return p

        for check in checks:
            check(browser, new)
            assert not errors, (engine.name, check.__name__, errors)
            print(engine.name, check.__name__, 'ok')
        browser.close()
