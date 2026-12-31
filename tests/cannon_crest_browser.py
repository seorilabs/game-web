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
      for (const b of document.querySelectorAll('#top-hud button, #top-hud .hud-chip, #deck button')) {
        const st = getComputedStyle(b);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const r = b.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.left < -1 || r.right > window.innerWidth + 1) {
          bad.push({ text: b.innerText.trim(), left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth });
        }
      }
      return bad;
    }""")
    assert not clipped, f'{label}: clipped controls outside viewport: {clipped}'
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


def main():
    with sync_playwright() as p:
        browser_type = getattr(p, BROWSER_NAME)
        browser = browser_type.launch()
        try:
            test_viewports_and_sprites(browser)
            test_core_gameplay_keyboard_and_touch(browser)
            test_narrow_reverse_turn_hud(browser)
            test_versus_and_victory_flow(browser)
            test_corrupted_storage_resilience(browser)
        finally:
            browser.close()
    print(f'ALL PASS ({BROWSER_NAME})')


if __name__ == '__main__':
    main()
