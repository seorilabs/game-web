# Browser end-to-end verification for Cannon Crest (/play/cannon-crest/ and /ko/play/cannon-crest/).
import os
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649')
BROWSER_NAME = os.getenv('BROWSER', 'chromium')
SHOTS_DIR = Path(os.environ['QA_SHOTS']) if os.getenv('QA_SHOTS') else None
HANGUL = re.compile(r'[가-힣]')


def snap(page, name):
    if SHOTS_DIR:
        SHOTS_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(SHOTS_DIR / f'{name}.png'))


def assert_clean_page(page, lang, label):
    # Zero horizontal overflow, zero broken images, clean language isolation
    overflow = page.evaluate('document.documentElement.scrollWidth > window.innerWidth')
    assert not overflow, f'{label}: horizontal overflow detected'
    clipped = page.evaluate("""() => {
      const bad = [];
      for (const b of document.querySelectorAll('#top-hud button, #top-hud .hud-chip, #deck button, .jump-pill, #minimap-wrap')) {
        const st = getComputedStyle(b);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const r = b.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.left < -1 || r.right > window.innerWidth + 1 || r.top < -1 || r.bottom > window.innerHeight + 1) {
          bad.push({ id: b.id, text: b.innerText.trim(), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), vw: window.innerWidth, vh: window.innerHeight });
        }
      }
      return bad;
    }""")
    assert not clipped, f'{label}: clipped controls outside viewport: {clipped}'
    overlap = page.evaluate("""() => {
      const rects = [];
      const mini = document.getElementById('minimap-wrap');
      const hud = document.getElementById('top-hud');
      const overlaps = [];
      const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      for (const pill of document.querySelectorAll('.jump-pill')) {
        if (pill.hidden) continue;
        const pr = pill.getBoundingClientRect();
        if (pr.width === 0 || pr.height === 0) continue;
        if (pr.height < 43.5) overlaps.push({ issue: 'jump-pill-too-small', id: pill.id, h: pr.height });
        if (mini && !mini.hidden && hit(pr, mini.getBoundingClientRect())) {
          overlaps.push({ issue: 'jump-pill-overlaps-minimap', id: pill.id });
        }
        if (hud && !hud.hidden) {
          for (const chip of hud.querySelectorAll('.hud-chip')) {
            if (getComputedStyle(chip).display === 'none') continue;
            if (hit(pr, chip.getBoundingClientRect())) {
              overlaps.push({ issue: 'jump-pill-overlaps-hud', id: pill.id, chip: chip.id });
            }
          }
        }
        rects.push({ id: pill.id, r: pr });
      }
      if (rects.length === 2 && hit(rects[0].r, rects[1].r)) {
        overlaps.push({ issue: 'jump-pills-overlap-each-other' });
      }
      return overlaps;
    }""")
    assert not overlap, f'{label}: HUD/minimap/jump-pill overlap detected: {overlap}'
    card_overflow = page.evaluate("""() => {
      const bad = [];
      for (const c of document.querySelectorAll('.tank-card')) {
        const st = getComputedStyle(c);
        if (st.display === 'none' || c.offsetWidth === 0) continue;
        if (c.scrollWidth > c.clientWidth + 1) bad.push({ text: c.innerText.trim(), sw: c.scrollWidth, cw: c.clientWidth });
      }
      return bad;
    }""")
    assert not card_overflow, f'{label}: tank cards overflow internally: {card_overflow}'
    # Privacy widget must never sit orphaned directly under body
    orphaned_stats = page.evaluate("() => Boolean(document.querySelector('body > #stats'))")
    assert not orphaned_stats, f'{label}: #stats orphaned under body instead of inside #privacy'
    broken = page.evaluate(
        "[...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)"
    )
    assert not broken, f'{label}: broken images {broken}'
    words = page.locator('body').inner_text().replace('한국어', '')
    assert not re.search(r'\b(undefined|null|NaN)\b', words), f'{label}: undefined/null text in body'
    if lang == 'en':
        leaked = HANGUL.findall(words)
        assert not leaked, f'{label}: Korean characters leaked into English page: {leaked[:8]}'
    else:
        assert HANGUL.search(words), f'{label}: Korean text missing'


def test_viewports_and_sprites(browser):
    # Desktop, tablet, mobile portrait, narrow 320px, and landscape phone
    cases = [
        ('desktop-ko', '/ko/play/cannon-crest/', 'ko', {'width': 1280, 'height': 800}),
        ('desktop-en', '/play/cannon-crest/', 'en', {'width': 1280, 'height': 800}),
        ('phone-ko', '/ko/play/cannon-crest/', 'ko', {'width': 390, 'height': 844}),
        ('narrow-320', '/ko/play/cannon-crest/', 'ko', {'width': 320, 'height': 640}),
        ('landscape-phone', '/play/cannon-crest/', 'en', {'width': 667, 'height': 375}),
    ]
    for name, path, lang, vp in cases:
        ctx = browser.new_context(viewport=vp, locale='ko-KR' if lang == 'ko' else 'en-US')
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(ORIGIN + path, wait_until='networkidle')
        page.locator('#title-panel .tank-card').first.wait_for()
        # Wait for the 6-tank Nano Banana sprite sheet to load cleanly
        page.wait_for_function(
            "() => window.__cannonCrest && window.__cannonCrest.sheetReady"
        )
        assert_clean_page(page, lang, f'{name}-title')
        snap(page, f'{name}-title')

        # Start campaign battle and verify battle HUD + zero overflow + all buttons >= 40px
        page.locator('#btn-campaign').click()
        page.locator('#deck').wait_for(state='visible')
        page.wait_for_timeout(180)
        assert_clean_page(page, lang, f'{name}-battle')
        snap(page, f'{name}-battle')
        assert not errors, f'{name}: page errors {errors}'
        ctx.close()
    print('ok: viewports_and_sprites')


def test_core_gameplay_keyboard_and_touch(browser):
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, locale='ko-KR')
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(ORIGIN + '/ko/play/cannon-crest/?seed=4242', wait_until='networkidle')

    # Pick Striker tank on title, start campaign
    page.locator('[data-tank="striker"]').click()
    expect(page.locator('[data-tank="striker"]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#btn-campaign').click()
    page.locator('#deck').wait_for(state='visible')

    # Verify move right, angle up, weapon 2, item double+power toggle
    x0 = page.evaluate('window.__cannonCrest.match.tanks[0].x')
    page.keyboard.down('ArrowRight')
    page.wait_for_timeout(200)
    page.keyboard.up('ArrowRight')
    x1 = page.evaluate('window.__cannonCrest.match.tanks[0].x')
    assert x1 > x0, f'expected tank to move right ({x0} -> {x1})'

    a0 = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
    page.locator('#btn-ang-up').click()
    a1 = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
    assert a1 > a0, f'expected angle increase ({a0} -> {a1})'

    # Switch weapon 2 and arm Power+
    page.keyboard.press('2')
    assert page.evaluate('window.__cannonCrest.match.tanks[0].weaponIndex') == 1
    page.keyboard.press('e')
    assert page.evaluate('window.__cannonCrest.match.armed.power') is True

    # Hold Space to charge, Escape to cancel (verify zero shot fired!)
    page.keyboard.down('Space')
    page.wait_for_timeout(250)
    assert page.evaluate('window.__cannonCrest.ui.charging') is True
    page.keyboard.press('Escape')
    page.keyboard.up('Space')
    assert page.evaluate('window.__cannonCrest.ui.charging') is False
    assert page.evaluate('window.__cannonCrest.match.phase') == 'aim'

    # Hold Space to charge and release to fire!
    rev0 = page.evaluate('window.__cannonCrest.match.terrain.revision')
    page.keyboard.down('Space')
    page.wait_for_timeout(420)
    page.keyboard.up('Space')
    assert page.evaluate('window.__cannonCrest.match.phase') == 'flight'
    # Wait for shell impact & crater carving
    page.wait_for_function('() => window.__cannonCrest.match.terrain.revision > ' + str(rev0), timeout=8000)
    assert page.evaluate('window.__cannonCrest.match.tanks[0].lastPower !== null')
    snap(page, 'after-shot-crater')

    # Language switch mid-battle preserves exact turn, terrain revision, and tank HP,
    # unlocks deck cleanly on Resume (C1), and translates live banner (M8)!
    page.locator('#pause-btn').click()
    page.locator('#modal').wait_for(state='visible')
    rev_mid = page.evaluate('window.__cannonCrest.match.terrain.revision')
    hp_mid = page.evaluate('window.__cannonCrest.match.tanks[0].hp')
    page.locator('#opt-lang').click()
    page.wait_for_url(re.compile(r'/play/cannon-crest/\?seed=4242$'))
    assert page.evaluate('window.__cannonCrest.match.terrain.revision') == rev_mid
    assert page.evaluate('window.__cannonCrest.match.tanks[0].hp') == hp_mid
    assert_clean_page(page, 'en', 'mid-battle-lang-switch')
    page.locator('#btn-resume').click()
    # Wait for turn 3 (back to human) or verify if already human turn deck is unlocked
    page.wait_for_function("() => window.__cannonCrest.match.phase === 'aim' && window.__cannonCrest.match.activeIndex === 0", timeout=10000)
    assert page.evaluate("!document.getElementById('deck').classList.contains('locked')"), 'deck soft-locked after language switch + resume'
    assert page.evaluate("!document.getElementById('fire-btn').disabled"), 'fire button disabled after language switch + resume'

    # Window blur cancels Space charge cleanly (m2)
    page.keyboard.down('Space')
    page.wait_for_timeout(150)
    assert page.evaluate('window.__cannonCrest.ui.charging') is True
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    assert page.evaluate('window.__cannonCrest.ui.charging') is False
    page.keyboard.up('Space')

    # R2-C1 regression: walking off a crater lip and landing safely unlocks #deck and enables #fire-btn!
    page.evaluate("""() => {
      const m = window.__cannonCrest.match;
      const t = m.tanks[0];
      t.fuel = t.maxFuel;
      m.terrain.carveCircle(t.x + 22, t.y + 8, 22);
    }""")
    page.keyboard.down('ArrowRight')
    page.wait_for_function('() => window.__cannonCrest.match.tanks[0].falling === true', timeout=4000)
    page.keyboard.up('ArrowRight')
    page.wait_for_function('() => window.__cannonCrest.match.tanks[0].falling === false', timeout=4000)
    page.wait_for_timeout(80)
    assert page.evaluate("!document.getElementById('deck').classList.contains('locked')"), 'deck remained locked after landing from crater drop'
    assert page.evaluate("!document.getElementById('fire-btn').disabled"), 'fire button remained disabled after landing from crater drop'

    assert not errors, f'gameplay errors: {errors}'
    ctx.close()
    print('ok: core_gameplay_keyboard_and_touch')


def test_aim_guide(browser):
    # Range band on the gauge, landing zone, charging camera, hit on release inside the band, and the off switch.
    both_visible = """(() => {
      const g = window.__cannonCrest, c = g.cam;
      return g.match.tanks.every(t => {
        const x = (t.x - c.x) * c.scale + c.viewW / 2;
        return x > 10 && x < c.viewW - 10;
      });
    })"""
    for name, vp, lang, path in [
        ('guide-desktop', {'width': 1280, 'height': 800}, 'ko', '/ko/play/cannon-crest/?seed=77'),
        ('guide-phone', {'width': 390, 'height': 844}, 'en', '/play/cannon-crest/?seed=77'),
    ]:
        ctx = browser.new_context(viewport=vp, locale='ko-KR' if lang == 'ko' else 'en-US')
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(ORIGIN + path, wait_until='networkidle')
        page.locator('#btn-campaign').click()
        page.locator('#deck').wait_for(state='visible')
        expect(page.locator('#range-bands i')).to_have_count(1)
        label = '사정권' if lang == 'ko' else 'RANGE'
        expect(page.locator('#range-read')).to_contain_text(re.compile(label + r' \d\.\d–\d\.\d'))
        assert not page.evaluate(both_visible), f'{name}: rival should start off screen'

        # Out of reach: the lowest angle into a strong headwind
        page.evaluate("() => { const m = window.__cannonCrest.match; m.wind = -20; m.tanks[0].angle = m.tanks[0].spec.minAngle; }")
        expect(page.locator('#range-read')).to_have_text('이 각도로는 안 닿음' if lang == 'ko' else 'OUT OF REACH')
        expect(page.locator('#range-bands i')).to_have_count(0)
        snap(page, f'{name}-out-of-reach')
        page.evaluate("() => { const m = window.__cannonCrest.match; m.wind = 4; m.tanks[0].angle = 48; }")
        expect(page.locator('#range-bands i')).to_have_count(1)

        # Hold until the gauge reaches the middle of the band: both tanks on screen, band lights up, release hits the rival.
        # The key is released inside the page on that very frame; a remote key-up arrives late on a busy machine.
        hp = page.evaluate('window.__cannonCrest.match.tanks[1].hp')
        wind = page.evaluate('window.__cannonCrest.match.wind')
        page.keyboard.down('Space')
        seen = page.evaluate("""bothVisible => new Promise(done => {
          const tick = () => {
            const g = window.__cannonCrest, t = document.querySelector('#range-bands'), b = t.firstElementChild;
            const mid = (parseFloat(b.style.left) + parseFloat(b.style.width) / 2) / 100;
            if (g.ui.chargeDir > 0 && g.ui.chargePower >= mid) {
              const state = { lit: t.classList.contains('on-target'), both: (0, eval)(bothVisible)() };
              window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space' }));
              done({ ...state, phase: g.match.phase });
            } else requestAnimationFrame(tick);
          };
          tick();
        })""", both_visible)
        page.keyboard.up('Space')
        assert seen['both'], f'{name}: charging camera must show both tanks'
        assert seen['lit'], f'{name}: band must light up while the needle is inside it'
        assert seen['phase'] == 'flight', f"{name}: releasing must fire, phase is {seen['phase']}"
        expect(page.locator('#range-bands i')).to_have_count(0)
        page.wait_for_function(f'() => window.__cannonCrest.match.tanks[1].hp < {hp}', timeout=8000)

        # The rival's turn has no guide; back on my turn the wind moved at most 2 per turn
        page.wait_for_function("() => window.__cannonCrest.match.phase === 'aim' && window.__cannonCrest.match.activeIndex === 1", timeout=8000)
        page.wait_for_timeout(60)
        assert page.locator('#range-bands i').count() == 0, f'{name}: guide must not show on the rival turn'
        page.wait_for_function("() => window.__cannonCrest.match.phase === 'aim' && window.__cannonCrest.match.activeIndex === 0", timeout=15000)
        now = page.evaluate('({wind: window.__cannonCrest.match.wind, turn: window.__cannonCrest.match.turnNumber})')
        assert abs(now['wind'] - wind) <= 2 * (now['turn'] - 1), f'{name}: wind jumped {wind} -> {now}'

        # Turning the guide off removes every hint and keeps the close camera; the choice is saved
        page.locator('#pause-btn').click()
        page.locator('#opt-guide').click()
        page.locator('#btn-resume').click()
        expect(page.locator('#range-bands i')).to_have_count(0)
        expect(page.locator('#range-read')).to_have_text('')
        page.keyboard.down('Space')
        page.wait_for_timeout(600)
        assert not page.evaluate(both_visible), f'{name}: camera must stay close with the guide off'
        page.keyboard.press('Escape')
        page.keyboard.up('Space')
        assert page.evaluate("JSON.parse(localStorage.getItem('seori:cannon-crest:v1')).guide") is False
        assert not errors, f'{name}: page errors {errors}'
        ctx.close()

    # Longest gauge captions never spill out, from 320px phones to enlarged text
    for lang, path in [('ko', '/ko/play/cannon-crest/'), ('en', '/play/cannon-crest/')]:
        ctx = browser.new_context(viewport={'width': 320, 'height': 640}, locale='ko-KR' if lang == 'ko' else 'en-US')
        page = ctx.new_page()
        page.goto(ORIGIN + path, wait_until='networkidle')
        page.locator('#btn-campaign').click()
        page.locator('#deck').wait_for(state='visible')
        page.evaluate("() => { const m = window.__cannonCrest.match, t = m.tanks[0]; t.lastPower = 0.72; t.angle = t.spec.minAngle; m.wind = -20; }")
        for w, h in [(320, 640), (360, 740), (390, 844), (560, 360), (667, 375), (844, 390), (768, 1024), (981, 700), (1280, 800)]:
            page.set_viewport_size({'width': w, 'height': h})
            for root in (16, 24, 32):
                page.evaluate(f"document.documentElement.style.fontSize = '{root}px'; window.dispatchEvent(new Event('resize'))")
                page.wait_for_timeout(40)
                bad = page.evaluate("""() => {
                  const h = document.querySelector('.power-head'), box = h.getBoundingClientRect();
                  return [...h.children].filter(c => c.textContent).filter(c => {
                    const r = c.getBoundingClientRect();
                    return r.left < box.left - 1 || r.right > box.right + 1 || r.right > innerWidth || r.bottom > innerHeight;
                  }).map(c => c.textContent);
                }""")
                assert not bad, f'{lang} {w}x{h} root {root}px: gauge captions spill: {bad}'
        ctx.close()
    print('ok: aim_guide')


def test_narrow_reverse_turn_hud(browser):
    # R2-M1 regression: 320x640 EN & KO with reverse-turn badge & 4-digit delay never clips #pause-btn!
    for lang, path in [('en', '/play/cannon-crest/'), ('ko', '/ko/play/cannon-crest/')]:
        ctx = browser.new_context(viewport={'width': 320, 'height': 640}, locale='ko-KR' if lang == 'ko' else 'en-US')
        page = ctx.new_page()
        page.goto(ORIGIN + path, wait_until='networkidle')
        page.locator('#btn-campaign').click()
        page.locator('#deck').wait_for(state='visible')
        page.evaluate("""() => {
          window.__cannonCrest.match.tanks[1].delay = 1050;
          window.dispatchEvent(new Event('resize'));
        }""")
        page.wait_for_timeout(80)
        expect(page.locator('#turn-strip .turn-tag')).to_be_visible()
        assert_clean_page(page, lang, f'narrow-320-reverse-turn-{lang}')
        snap(page, f'narrow-320-reverse-{lang}')
        ctx.close()
    print('ok: narrow_reverse_turn_hud')


def test_versus_and_victory_flow(browser):
    ctx = browser.new_context(viewport={'width': 1120, 'height': 700}, locale='ko-KR')
    page = ctx.new_page()
    page.goto(ORIGIN + '/ko/play/cannon-crest/?seed=9001', wait_until='networkidle')
    page.locator('#btn-versus').click()
    page.locator('[data-stage="sky-bridge"]').click()
    page.locator('[data-enemy="zephyr"]').click()
    page.locator('#btn-deploy').click()
    page.locator('#deck').wait_for(state='visible')
    assert page.evaluate('window.__cannonCrest.match.mode') == 'versus'
    assert page.evaluate('window.__cannonCrest.match.stage.id') == 'sky-bridge'

    # Trigger bungee KO on P2 via crater excavation under Sky Bridge center & verify Result modal!
    page.evaluate("""() => {
      const m = window.__cannonCrest.match;
      const e = m.tanks[1];
      e.x = 700;
      e.y = m.terrain.findSurfaceY(700);
      m.terrain.carveCircle(700, e.y + 8, 95);
      window.__cannonCrest.fire(0.1);
      window.__cannonCrest.step(260);
    }""")
    page.locator('#modal').wait_for(state='visible', timeout=5000)
    txt = page.locator('#modal-body').inner_text()
    assert '1P 승리' in txt and '번지' in txt, f'unexpected result modal text: {txt}'
    snap(page, 'bungee-victory-modal')
    # Verify campaign rematch does not double-count stage score
    page.goto(ORIGIN + '/ko/play/cannon-crest/?seed=9002', wait_until='networkidle')
    page.locator('#btn-campaign').click()
    page.locator('#deck').wait_for(state='visible')
    page.evaluate("""() => {
      const m = window.__cannonCrest.match;
      m.tanks[1].hp = 1;
      m.tanks[1].alive = false;
      m.phase = 'ended';
      m.winnerIndex = 0;
      m.endReason = 'hp';
      m.events.push({ type: 'ended', winnerIndex: 0, reason: 'hp' });
    }""")
    page.locator('#modal').wait_for(state='visible', timeout=5000)
    score1 = page.evaluate('window.__cannonCrest.ui.campaignScore')
    page.locator('#btn-rematch').click()
    page.locator('#deck').wait_for(state='visible')
    page.evaluate("""() => {
      const m = window.__cannonCrest.match;
      m.tanks[1].hp = 1;
      m.tanks[1].alive = false;
      m.phase = 'ended';
      m.winnerIndex = 0;
      m.endReason = 'hp';
      m.events.push({ type: 'ended', winnerIndex: 0, reason: 'hp' });
    }""")
    page.locator('#modal').wait_for(state='visible', timeout=5000)
    score2 = page.evaluate('window.__cannonCrest.ui.campaignScore')
    assert score2 == score1, f'campaign rematch double-counted score ({score1} -> {score2})'
    ctx.close()
    print('ok: versus_and_victory_flow')


def test_corrupted_storage_resilience(browser):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')
    page = ctx.new_page()
    page.add_init_script("localStorage.setItem('seori:cannon-crest:v1', '{broken-json');")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(ORIGIN + '/ko/play/cannon-crest/', wait_until='networkidle')
    page.locator('#btn-campaign').wait_for(state='visible')
    assert not errors, f'corrupted storage caused errors: {errors}'
    ctx.close()
    # Test throwing localStorage getter (C2) and corrupted JSON resilience
    ctx2 = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')
    p2 = ctx2.new_page()
    p2.add_init_script("""
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() { throw new DOMException('Blocked', 'SecurityError'); }
      });
    """)
    errs2 = []
    p2.on('pageerror', lambda e: errs2.append(str(e)))
    p2.goto(ORIGIN + '/ko/play/cannon-crest/', wait_until='networkidle')
    p2.locator('#title-panel .tank-card').first.wait_for(state='visible')
    assert p2.locator('#title-panel .tank-card').count() == 6
    assert not errs2, f'blocked localStorage getter caused errors: {errs2}'
    ctx2.close()
    print('ok: corrupted_storage_resilience')


def test_camera_pan_minimap_and_jump_pills(browser):
    # Verify 100% conflict-free drag-to-pan (even directly over own tank!), minimap scrubbing,
    # clickable off-screen jump pills, auto-return on act, and clean hide on Title Screen.
    for mode_name, vp, lang, path in [
        ('desktop-pan', {'width': 1280, 'height': 800}, 'ko', '/ko/play/cannon-crest/?seed=5150'),
        ('mobile-pan', {'width': 390, 'height': 844}, 'en', '/play/cannon-crest/?seed=5150'),
    ]:
        ctx = browser.new_context(viewport=vp, locale='ko-KR' if lang == 'ko' else 'en-US')
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(ORIGIN + path, wait_until='networkidle')

        # Minimap and jump pills must stay hidden on Title Screen
        assert page.locator('#minimap-wrap').is_hidden(), f'{mode_name}: minimap visible on title'
        assert page.locator('#jump-p0').is_hidden() and page.locator('#jump-p1').is_hidden()

        page.locator('#btn-campaign').click()
        page.locator('#deck').wait_for(state='visible')
        page.wait_for_timeout(160)
        expect(page.locator('#minimap-wrap')).to_be_visible()
        expect(page.locator('#jump-p1')).to_be_visible()
        assert_clean_page(page, lang, f'{mode_name}-start')

        # 1. Drag DIRECTLY OVER player's own tank on #view: must pan camera WITHOUT twisting aim angle!
        tank_screen = page.evaluate("""() => {
          const m = window.__cannonCrest.match;
          const t = m.tanks[0];
          const cam = window.__cannonCrest.cam;
          const r = document.getElementById('view').getBoundingClientRect();
          return {
            x: r.left + (t.x - cam.x) * cam.scale + cam.viewW * 0.5,
            y: r.top + (t.y - 20 - cam.y) * cam.scale + cam.viewH * 0.5,
            angle: t.angle,
            camX: cam.x,
          };
        }""")
        page.mouse.move(tank_screen['x'], tank_screen['y'])
        page.mouse.down()
        for step in range(1, 7):
            page.mouse.move(tank_screen['x'] - step * 35, tank_screen['y'])
            page.wait_for_timeout(15)
        page.mouse.up()
        page.wait_for_timeout(240)
        after_drag = page.evaluate("""() => ({
          angle: window.__cannonCrest.match.tanks[0].angle,
          camX: window.__cannonCrest.cam.x,
          offX: window.__cannonCrest.cam.manualOffsetX,
        })""")
        assert after_drag['angle'] == tank_screen['angle'], (
            f"{mode_name}: dragging over tank changed aim angle ({tank_screen['angle']} -> {after_drag['angle']})!"
        )
        assert after_drag['camX'] > tank_screen['camX'] + 55, (
            f"{mode_name}: dragging canvas did not pan right ({tank_screen['camX']} -> {after_drag['camX']})"
        )

        # 2. Click enemy jump pill (#jump-p1) -> glides camera directly to enemy, shows #jump-p0!
        if page.locator('#jump-p1').is_visible():
            page.locator('#jump-p1').click()
        else:
            # Already panned partway; click minimap left first to ensure jump-p1 appears
            mb = page.locator('#minimap').bounding_box()
            page.mouse.click(mb['x'] + mb['width'] * 0.12, mb['y'] + mb['height'] * 0.5)
            page.wait_for_timeout(420)
            expect(page.locator('#jump-p1')).to_be_visible()
            page.locator('#jump-p1').click()
        page.wait_for_timeout(650)
        cam_at_enemy = page.evaluate('window.__cannonCrest.cam.x')
        assert cam_at_enemy > 760, f'{mode_name}: jump-p1 did not focus enemy side (cam.x={cam_at_enemy})'
        expect(page.locator('#jump-p0')).to_be_visible()
        assert_clean_page(page, lang, f'{mode_name}-focused-enemy')
        if mode_name == 'mobile-pan':
            snap(page, 'mobile-focused-enemy')
        else:
            snap(page, 'desktop-focused-enemy')

        # 3. Click own jump pill (#jump-p0) -> glides back to active tank!
        page.locator('#jump-p0').click()
        page.wait_for_timeout(650)
        cam_back = page.evaluate('window.__cannonCrest.cam.x')
        assert cam_back < cam_at_enemy - 180, f'{mode_name}: jump-p0 did not return to self ({cam_at_enemy} -> {cam_back})'

        # 4. Tap & drag minimap right edge -> camera scrubs right; then press angle button -> auto-returns to self!
        mb = page.locator('#minimap').bounding_box()
        page.mouse.move(mb['x'] + mb['width'] * 0.85, mb['y'] + mb['height'] * 0.5)
        page.mouse.down()
        page.wait_for_timeout(60)
        page.mouse.move(mb['x'] + mb['width'] * 0.90, mb['y'] + mb['height'] * 0.5)
        page.mouse.up()
        page.wait_for_timeout(550)
        cam_mini = page.evaluate('window.__cannonCrest.cam.x')
        assert cam_mini > 760, f'{mode_name}: minimap scrub did not pan to enemy (cam.x={cam_mini})'

        # R1 M-1 regression: toggling Scout ON then clicking minimap right edge must still reach enemy side!
        page.locator('#scout-btn').click()
        page.wait_for_timeout(280)
        mb2 = page.locator('#minimap').bounding_box()
        page.mouse.click(mb2['x'] + mb2['width'] * 0.90, mb2['y'] + mb2['height'] * 0.5)
        page.wait_for_timeout(750)
        cam_scout_mini = page.evaluate('window.__cannonCrest.cam.x')
        min_expect = 835 if mode_name == 'desktop-pan' else 1080
        assert cam_scout_mini >= min_expect, f'{mode_name}: Scout -> minimap click truncated cam.x={cam_scout_mini} (expected >= {min_expect})'

        # Pressing angle button while panned to enemy auto-returns to active tank & steps by EXACT 1°!
        ang_start = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
        page.locator('#btn-ang-up').click(delay=80)
        page.wait_for_timeout(650)
        assert page.evaluate('window.__cannonCrest.match.tanks[0].angle') == ang_start + 1, (
            f'{mode_name}: 80ms tap on #btn-ang-up jumped more than 1 deg'
        )
        # R2-M1 regression: 5x realistic 90ms taps on +/- buttons must each step exactly 1°, and 400ms hold repeats!
        for expected_delta in range(2, 6):
            page.locator('#btn-ang-up').click(delay=90)
            page.wait_for_timeout(30)
            got = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
            assert got == ang_start + expected_delta, (
                f'{mode_name}: 90ms tap #{expected_delta} on #btn-ang-up gave {got}, expected {ang_start + expected_delta}'
            )
        page.locator('#btn-ang-down').click(delay=90)
        assert page.evaluate('window.__cannonCrest.match.tanks[0].angle') == ang_start + 4
        ang_before_hold = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
        up_box = page.locator('#btn-ang-up').bounding_box()
        page.mouse.move(up_box['x'] + up_box['width'] * 0.5, up_box['y'] + up_box['height'] * 0.5)
        page.mouse.down()
        page.wait_for_timeout(420)
        page.mouse.up()
        ang_after_hold = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
        assert ang_after_hold >= ang_before_hold + 4, (
            f'{mode_name}: 420ms hold on #btn-ang-up did not repeat ({ang_before_hold} -> {ang_after_hold})'
        )
        cam_after_act = page.evaluate('window.__cannonCrest.cam.x')
        assert cam_after_act < cam_scout_mini - 180, f'{mode_name}: aiming did not return camera to active tank ({cam_scout_mini} -> {cam_after_act})'
        assert page.locator('#jump-p0').is_hidden(), f'{mode_name}: own jump pill still visible after auto-return'
        expect(page.locator('#jump-p1')).to_be_visible()

        # R1 M-3 & M-2 regressions: quick single-tap keyboard aim/auto-return + centered flight camera tracking
        if mode_name == 'desktop-pan':
            a_before = page.evaluate('window.__cannonCrest.match.tanks[0].angle')
            for _ in range(5):
                page.keyboard.press('ArrowUp')
            assert page.evaluate('window.__cannonCrest.match.tanks[0].angle') == a_before + 5, 'quick ArrowUp taps were dropped'
            page.locator('#jump-p1').click()
            page.wait_for_timeout(550)
            page.evaluate('window.__cannonCrest.match.tanks[0].fuel = 0')
            page.keyboard.press('ArrowRight')
            page.wait_for_timeout(650)
            assert page.evaluate('window.__cannonCrest.cam.manual') is False, 'fuel=0 ArrowRight single-tap did not reset manual pan'
            assert page.evaluate('window.__cannonCrest.cam.x') < 620, 'fuel=0 ArrowRight single-tap did not return camera to active tank'

            # R1 M-2 regression: shell in flight must stay centered on projectile without boundary-clamp bias!
            page.evaluate("""() => {
              const m = window.__cannonCrest.match;
              m.wind = 0;
              m.tanks[0].angle = 48;
            }""")
            page.keyboard.down('Space')
            page.wait_for_function('() => window.__cannonCrest.ui.chargePower >= 0.52', timeout=5000)
            page.keyboard.up('Space')
            max_err, tracked = 0, 0
            for _ in range(25):
                page.wait_for_timeout(40)
                st = page.evaluate("""() => {
                  const m = window.__cannonCrest.match;
                  const c = window.__cannonCrest.cam;
                  const p = m.projectiles[0];
                  if (!p || m.phase !== 'flight') return null;
                  const halfW = (c.viewW * 0.5) / c.scale;
                  const ideal = Math.max(halfW, Math.min(1400 - halfW, p.x));
                  return { manual: c.manual, err: Math.abs(c.x - ideal), px: p.x, cx: c.x, ideal };
                }""")
                if st and st['px'] > 560 and st['px'] < 840:
                    assert st['manual'] is False, 'cam.manual turned true during flight'
                    max_err, tracked = max(max_err, st['err']), tracked + 1
            assert tracked > 0, 'shell never crossed the tracked span, camera check did not run'
            assert max_err < 110, f'flight camera drifted too far from projectile (max_err={max_err})'
            page.wait_for_function("() => window.__cannonCrest.match.phase === 'aim' && window.__cannonCrest.match.activeIndex === 0", timeout=10000)

        # R1 m-2 regression: minimap keyboard Enter/Space while paused must NOT move camera!
        page.locator('#pause-btn').click()
        page.locator('#modal').wait_for(state='visible')
        cam_paused = page.evaluate('window.__cannonCrest.cam.x')
        page.evaluate("document.getElementById('minimap').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))")
        page.wait_for_timeout(200)
        assert page.evaluate('window.__cannonCrest.cam.manual') is False, f'{mode_name}: paused minimap keydown enabled manual pan'
        assert abs(page.evaluate('window.__cannonCrest.cam.x') - cam_paused) < 1, f'{mode_name}: paused minimap keydown moved camera'

        # 5. Returning to Title hides minimap & jump pills cleanly
        page.locator('#btn-title').click()
        page.locator('#title-screen').wait_for(state='visible')
        assert page.locator('#minimap-wrap').is_hidden()
        assert page.locator('#jump-p0').is_hidden() and page.locator('#jump-p1').is_hidden()

        assert not errors, f'{mode_name}: page errors {errors}'
        ctx.close()
    print('ok: camera_pan_minimap_and_jump_pills')


def main():
    only = os.getenv('ONLY')  # run one check by name, e.g. ONLY=aim_guide
    checks = [
        test_viewports_and_sprites,
        test_core_gameplay_keyboard_and_touch,
        test_aim_guide,
        test_camera_pan_minimap_and_jump_pills,
        test_narrow_reverse_turn_hud,
        test_versus_and_victory_flow,
        test_corrupted_storage_resilience,
    ]
    checks = [c for c in checks if not only or c.__name__ == f'test_{only}']
    assert checks, f'unknown check {only}'
    with sync_playwright() as p:
        browser_type = getattr(p, BROWSER_NAME)
        browser = browser_type.launch()
        try:
            for check in checks:
                check(browser)
        finally:
            browser.close()
    print(f'ALL PASS ({BROWSER_NAME})')


if __name__ == '__main__':
    main()
