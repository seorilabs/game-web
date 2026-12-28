"""Run against an isolated local development server with the shared Playwright Python."""
import json
import os
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

# The published site, built with scripts/build.mjs. These readers use Korean, which lives under /ko.
ORIGIN = os.getenv("GAME_ORIGIN", "http://127.0.0.1:17649")
BASE = ORIGIN + "/ko"
DAY = "2026-12-17"
GAME = BASE + "/play/duckling-crossing/"
LINK = GAME + "?day=" + DAY
MOVES = json.loads(subprocess.check_output(["node", "tests/puzzle.test.mjs", DAY]))
COUNTS = [sum(steps.values()) for steps in MOVES]
OUT = os.getenv("QA_SHOTS")


def shot(page, name):
    if OUT:
        page.screenshot(path=Path(OUT) / (name + ".png"), full_page=True)


def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.evaluate("""[...document.querySelectorAll('button,a')].every(b=>{
        const box=b.getBoundingClientRect()
        return !box.width || box.width >= 44 && box.height >= 44
    })""")


def click(page, selector, mode):
    target = page.locator(selector)
    if mode == "touch":
        target.tap()
    elif mode == "keyboard":
        target.press("Enter")
    else:
        target.click()


def solve(page, level, mode="click", extra=0):
    for k, count in MOVES[level].items():
        for _ in range(count + extra):
            click(page, 'button[data-index="'+k+'"]', mode)
        extra = 0
    page.wait_for_selector("#next" if level < 2 else "#results")


def run(browser, name):
    errors = []
    def new_page():
        p = browser.new_page(locale="ko-KR", timezone_id="America/Los_Angeles", has_touch=True,
                             viewport={"width":320, "height":610}, reduced_motion="reduce")
        p.set_default_timeout(5000)
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.clock.set_fixed_time("2026-12-17T02:00:00Z")
        return p

    p = new_page()
    p.goto(BASE + "/")
    layout(p)
    shot(p, name+"-home")
    p.locator(".primary").tap()
    p.wait_for_selector("button.tile")
    assert p.url == GAME
    assert p.locator("time").inner_text() == DAY
    assert p.evaluate("performance.getEntriesByType('resource').reduce((a,r)=>a+r.decodedBodySize,0)") < 490_000
    layout(p)
    shot(p, name+"-first")
    p.emulate_media(reduced_motion="no-preference")
    p.locator("#board").tap(position={"x":9,"y":100})
    p.locator("div.tile").first.tap()
    assert "0회" in p.locator("#counter").inner_text()
    p.locator("button.tile").first.dblclick()
    p.locator("button.tile").first.evaluate("node => node.click()")
    p.locator("#next").wait_for()
    assert "1회" in p.locator("#counter").inner_text()
    p.emulate_media(reduced_motion="reduce")
    p.reload()
    click(p,"#next","keyboard")
    p.locator("button.tile").last.tap()
    initial = p.locator("button.tile").last.get_attribute("style")
    p.locator("#language").tap()
    assert p.locator("#counter").inner_text() == "1 turn"
    p.reload()
    assert p.locator("button.tile").last.get_attribute("style") == initial
    assert p.locator("#counter").inner_text() == "1 turn"
    p.locator("#language").click()
    for _ in range(3):
        p.locator("button.tile").last.tap()
    solve(p,1,"touch")
    p.locator("#next").tap()
    layout(p)
    shot(p,name+"-third")
    solve(p,2,"keyboard")
    first = sum(COUNTS)+4
    assert str(first)+"회" == p.locator("#first").inner_text()
    p.reload()
    p.locator("#restart").click()
    for j in range(3):
        solve(p,j,["touch","keyboard","click"][j])
        if j<2:
            p.locator("#next").click()
    p.locator("#image").wait_for()
    assert p.locator("#sum").inner_text() == " + ".join(map(str,COUNTS))+" = "+str(sum(COUNTS))+"회"
    assert p.locator("#first").inner_text() == str(first)+"회"
    assert p.locator("#best").inner_text() == str(sum(COUNTS))+"회"
    shot(p,name+"-results")
    with p.expect_download() as saved:
        p.locator("#image").click()
    png = saved.value.path().read_bytes()
    assert png[:4] == b"\x89PNG" and len(png) > 10000
    if OUT:
        (Path(OUT)/(name+"-card.png")).write_bytes(png)
    p.evaluate("""() => {
      window.calls = []
      Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{
        calls.push(data)
        throw new DOMException('cancel','AbortError')
      }})
    }""")
    p.locator("#share").click()
    payload = p.evaluate("calls[0]")
    assert DAY in payload["text"] and str(sum(COUNTS))+"회" in payload["text"]
    if ORIGIN.startswith("https://"):
        assert payload["url"] == LINK
    else:
        assert "url" not in payload
    assert not p.locator("#manual").is_visible()
    p.evaluate("""() => {
        Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw Error('blocked')}})
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined})
    }""")
    p.locator("#share").click()
    p.locator("#copy").click()
    assert p.locator("#text").evaluate("t=>t.selectionEnd-t.selectionStart===t.value.length")
    p.evaluate("""() => {
        Object.defineProperty(navigator,'share',{configurable:true,value:undefined})
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copiedResult=text}})
    }""")
    p.locator("#share").click()
    p.locator("#copy").click()
    assert p.evaluate("window.copiedResult") == p.locator("#text").input_value()
    p.locator("#language").click()
    assert p.locator("#manual").is_visible()
    assert 'Duckling Crossing' in p.locator("#text").input_value()
    p.evaluate("""() => Object.defineProperty(navigator,'share',{
        value:async data=>{window.calls.push(data)}
    }) && true""")
    p.locator("#share").click()
    translated = p.evaluate("calls[1]")
    assert "Duckling Crossing" in translated["text"] and "엄마한테 가자" not in translated["text"]
    # The link opens in the language of the person who sends it.
    assert translated.get("url") == (LINK.replace("/ko/","/") if payload.get("url") else None)
    p.evaluate("document.documentElement.style.fontSize='24px'")
    layout(p)
    p.locator(".brand").click()
    assert p.url == ORIGIN+"/"
    p.close()

    p = new_page()
    p.goto(payload.get("url",LINK))
    p.wait_for_selector("button.tile")
    assert p.locator("time").inner_text()==DAY
    assert p.locator("button.tile").get_attribute("data-index")==next(iter(MOVES[0]))
    p.clock.set_fixed_time("2026-12-18T00:00:01Z")
    p.locator("#today").wait_for()
    assert p.locator("time").inner_text()==DAY
    solve(p,0)
    p.locator("#today").click()
    # #today is a link, so wait for the new page to draw its date.
    expect(p.locator("time")).to_have_text("2026-12-18")
    p.goto(LINK)
    assert p.locator("#next").is_visible()
    for invalid in ["2028-01-01","2026-02-30","bad"]:
        p.goto(GAME+"?day="+invalid)
        assert p.locator("#notice").is_visible()
        assert p.locator("time").inner_text()=="2026-12-18"
    p.goto(ORIGIN+"/404.html")
    p.locator("a").click()
    p.wait_for_url(BASE+"/")
    p.close()

    for broken in [False,True]:
        p = new_page()
        if broken:
            p.add_init_script("localStorage.setItem('duckling:v1:"+DAY+"','{')")
        else:
            p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})")
        p.goto(LINK)
        p.locator("#temporary").wait_for()
        p.evaluate("document.documentElement.style.fontSize='24px'")
        layout(p)
        solve(p,0)
        if broken:
            assert p.evaluate("localStorage.getItem('duckling:v1:"+DAY+"')")=="{"
        p.close()
    assert not errors, errors
    print(name, "PASS AC-1..5", COUNTS, "first", first, "best", sum(COUNTS), "PNG bytes", len(png), flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        for engine in [playwright.chromium,playwright.webkit]:
            browser = engine.launch()
            try:
                run(browser,engine.name)
            finally:
                browser.close()
