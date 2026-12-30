"""Debut Closet in Chromium and WebKit, one temporary profile per page. Needs the local development server.

With no arguments every engine and part runs at the same time. `closet_browser.py webkit group` runs one."""
from pathlib import Path
import json
import os
import re
import struct
import subprocess
import sys
from playwright.sync_api import sync_playwright, expect

# The published site, built with scripts/build.mjs. These readers use Korean, which lives under /ko.
BASE = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649')+'/ko'
URL = BASE+'/play/debut-closet/'
OUT = os.getenv('QA_SHOTS')
NOW = 'seori:closet:active:v2'
TEAM = 'seori:closet:team:v2:'
# The same dice every run, so a failure can be repeated.
DICE = 'let s=5;Math.random=()=>(s=s*16807%2147483647)/2147483647'
# Records what the page copies or shares instead of touching the real clipboard or share sheet.
FAKES = '''window.copied=[];window.shared=[];window.printed=0;window.print=()=>printed++
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{if(window.noCopy)throw Error('blocked');copied.push(s)}}})
Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true})
Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{if(window.cancelShare)throw new DOMException('x','AbortError');shared.push(d.files[0].name+' '+d.files[0].size)}})'''


def capture(p, name):
    if OUT:
        p.screenshot(path=Path(OUT)/(name+'.png'))


def layout(p, note=''):
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'sideways scroll '+note
    small = p.evaluate('''[...document.querySelectorAll('button,a,input,textarea')].filter(b=>{const r=b.getBoundingClientRect()
      return r.width&&(r.width<43.5||r.height<43.5)&&!b.closest('label.own')}).map(b=>(b.id||b.className||b.textContent)+' '+Math.round(b.getBoundingClientRect().width)+'x'+Math.round(b.getBoundingClientRect().height))''')
    assert not small, (note, small)
    cut = p.evaluate('''[...document.querySelectorAll('.bar button,#tabs button,.kinds button,.acts button,.part span')].filter(b=>b.offsetWidth&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)''')
    assert not cut, (note, cut)


def look(p):
    # Leaving the page saves at once, so there is no need to wait for the autosave.
    p.evaluate("dispatchEvent(new Event('pagehide'))")
    return p.evaluate('([k,t])=>JSON.parse(localStorage.getItem(t+JSON.parse(localStorage.getItem(k))))', [NOW, TEAM])['show']


def me(p):
    show = look(p)
    return show['members'][show['at']]['look']


def go(p, tab, sub=None):
    p.locator('[data-tab="%s"]' % tab).click()
    if sub:
        p.locator('[data-sub="%s"]' % sub).click()


def part(p, k):
    p.locator('#grid [data-k="%d"]' % k).click()


def drawn(p):
    # Every thumbnail in view turns into a real picture. A tablet shows 36 at once, which takes a busy computer a while.
    p.wait_for_function('''()=>{const g=document.querySelector('#grid').getBoundingClientRect()
      const list=[...document.querySelectorAll('#grid img')].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>Math.max(0,g.top)&&r.top<Math.min(innerHeight,g.bottom)})
      return list.length&&list.every(i=>i.naturalWidth>0)}''', timeout=30000)


def png(path):
    data = Path(path).read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    return struct.unpack('>II', data[16:24])+(len(data),)


class Lab:
    """Opens isolated pages and collects anything the console complains about."""
    def __init__(self, browser):
        self.browser, self.errors, self.contexts = browser, [], []

    def __call__(self, width=390, height=844, script=DICE, **more):
        c = self.browser.new_context(viewport={'width': width, 'height': height}, **{'locale': 'ko-KR', 'has_touch': width < 900, 'accept_downloads': True, **more})
        c.add_init_script(FAKES+'\n'+script)
        p = c.new_page()
        p.set_default_timeout(6000)
        p.on('pageerror', lambda e: self.errors.append(str(e)))
        p.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' else None)
        self.contexts.append(c)
        return p

    def close(self):
        for c in self.contexts:
            c.close()
        assert not self.errors, self.errors


def parts(new, name):
    # From the home card, on a phone, by touch.
    p = new()
    p.goto(BASE+'/')
    p.locator('.feature[href="play/debut-closet/"]').tap()
    p.wait_for_url(URL)
    expect(p.locator('h1')).to_have_text('데뷔 옷장')
    expect(p.locator('#view svg')).to_be_visible()
    drawn(p)
    layout(p, 'phone')
    capture(p, name+'-closet-first')
    assert p.evaluate("performance.getEntriesByType('resource').reduce((a,r)=>a+r.decodedBodySize,0)") < 420_000

    # Parts, colours and prints change the one thing they name, and undo steps back through them.
    before = p.locator('#view').inner_html()
    go(p, 'wear', 'set')
    p.locator('#grid .part').nth(2).tap()
    # The autosave runs on its own shortly after a change.
    p.wait_for_function('k=>localStorage.getItem(k)', arg=NOW)
    dressed = me(p)
    assert p.locator('#view').inner_html() != before
    expect(p.locator('#grid .part').nth(2)).to_have_attribute('aria-pressed', 'true')
    go(p, 'wear', 'top')
    part(p, 3)
    p.locator('.swatch:not(.own)').nth(4).tap()
    painted = me(p)
    assert painted['top'] == 3 and painted['topA'] != dressed['topA'] and painted['hairA'] == dressed['hairA']
    p.locator('[data-f="ttopP"]').tap()
    p.locator('.swatch.print').nth(5).tap()
    assert me(p)['topP'] == 5
    p.locator('#undo').tap(); p.locator('#undo').tap(); p.locator('#undo').tap()
    assert me(p) == dressed
    for _ in range(3):
        p.locator('#redo').tap()
    assert me(p) == {**painted, 'topP': 5}
    expect(p.locator('#redo')).to_be_disabled()
    # Dragging inside the colour picker is one undo step.
    p.locator('[data-f="ttopA"]').tap()
    p.locator('.own input').evaluate("i=>{for(const c of ['#101010','#202020','#303030']){i.value=c;i.dispatchEvent(new Event('input',{bubbles:true}))}}")
    assert me(p)['topA'] == '#303030'
    p.locator('#undo').tap()
    assert me(p)['topA'] == painted['topA']
    # The picker stays open while it is dragged: its input must not be replaced.
    p.locator('.own input').evaluate("i=>{window.own=i;i.value='#445566';i.dispatchEvent(new Event('input',{bubbles:true}))}")
    assert p.evaluate("own.isConnected&&getComputedStyle(document.querySelector('[data-f=ttopA] .drop')).backgroundColor") == 'rgb(68, 85, 102)'
    p.locator('.own input').evaluate("i=>i.dispatchEvent(new Event('change',{bubbles:true}))")
    p.locator('#undo').tap()
    assert me(p) == {**painted, 'topP': 5}
    # Choosing what is already on adds no empty undo step.
    p.locator('#grid [data-k="3"]').tap()
    expect(p.locator('#redo')).to_be_enabled()

    # A hidden slot explains itself, and a locked tab survives the shuffle.
    go(p, 'wear', 'top'); part(p, 0)
    go(p, 'wear', 'sleeve')
    expect(p.locator('#hint')).to_be_visible()
    p.locator('#hint button').tap()
    expect(p.locator('[data-sub="top"]')).to_have_attribute('aria-current', 'true')
    part(p, 2)
    go(p, 'face'); p.locator('#lock').tap()
    old = me(p)
    p.locator('#mix-all').tap()
    new_look = me(p)
    assert all(new_look[k] == old[k] for k in ('skin', 'face', 'eye', 'eyeR', 'mouth')) and new_look != old
    go(p, 'hair'); p.locator('#mix-tab').tap()
    assert me(p)['top'] == new_look['top'] and me(p)['hairA'] != new_look['hairA'] or me(p)['bangs'] != new_look['bangs']

    # Reload keeps the look, locks and language.
    kept = look(p)
    p.locator('#language').tap()
    expect(p.locator('h1')).to_have_text('Debut Closet')
    p.reload()
    expect(p.locator('h1')).to_have_text('Debut Closet')
    assert look(p) == kept
    expect(p.locator('[data-tab="face"] i')).to_have_count(1)
    for tab in ('face', 'hair', 'wear', 'feet', 'extra', 'pose', 'stage'):
        go(p, tab); drawn(p); layout(p, 'english '+tab)
    assert not re.search('[가-힣]', p.locator('#studio').inner_text())
    p.locator('#concept').tap()
    layout(p, 'english concept')
    assert not re.search('[가-힣]', p.locator('#dialog').inner_text())
    p.locator('#dialog-close').tap()


def menus(new, name):
    p = new()
    p.goto(URL)
    # Every tab and list opens, draws and fits.
    for tab in p.locator('#tabs button').evaluate_all('l=>l.map(b=>b.dataset.tab)'):
        go(p, tab)
        for sub in p.locator('#subs button').evaluate_all('l=>l.map(b=>b.dataset.sub)'):
            go(p, tab, sub)
            drawn(p)
            assert p.locator('#grid .part').count() >= (2 if sub == 'tuck' else 5), sub
            layout(p, tab+'/'+sub)

    # A bottom never covers a dress: a skirt swaps it for a tee and says so, long pants go under it.
    dress = p.evaluate("import('/src/closet/wear.mjs').then(W=>W.TOPS.findIndex(t=>t.name[1]==='A-line dress'))")
    go(p, 'wear', 'top'); part(p, dress)
    go(p, 'wear', 'bottom')
    expect(p.locator('#hint')).to_be_visible()
    part(p, 19)
    assert (me(p)['top'], me(p)['bottom']) == (dress, 19)
    part(p, 1)
    assert (me(p)['top'], me(p)['bottom']) == (1, 1)
    expect(p.locator('#toast')).to_contain_text('티셔츠')
    # Tucking in is a switch of its own.
    go(p, 'wear', 'tuck')
    for k in (0, 1):
        part(p, k)
        assert me(p)['tuck'] == k
        expect(p.locator('#grid [data-k="%d"]' % k)).to_have_attribute('aria-pressed', 'true')
    # Only colors that show are offered, and the row keeps its height when there are none.
    go(p, 'extra', 'earring'); part(p, 3)
    height = p.locator('#colors').bounding_box()['height']
    expect(p.locator('.targets button')).to_have_count(1)
    part(p, 1)
    expect(p.locator('.targets')).to_have_count(0)
    assert abs(p.locator('#colors').bounding_box()['height']-height) < 1.5

    # A part nobody can see says what covers it, whatever the pair, and the button brings it out. A part that shows stays quiet.
    p.evaluate("""async()=>{ const {LOOK,freshShow}=await import('/src/closet/look.mjs'), {TABS,hidden}=await import('/src/closet/menu.mjs'), {covered}=await import('/src/closet/cover.mjs'), {changed}=await import('/src/closet/card.mjs')
      const base=freshShow().members[0].look, items=TABS.flatMap(t=>t.items), at=(k,en)=>{ const i=LOOK[k][0].findIndex(o=>o.name[1]===en); if (i<0) throw new Error(k+' '+en); return i }
      const why=async(k,look)=>{ const it=items.find(i=>i.key===k); return hidden(it,look)??await covered(it,look,changed) }
      for (const [k,part,fix,...on] of [['wing','Tiny angel wings','back'],['wing','Half cape','back'],['tail','Puppy tail','back'],['glove','Watch','outer',['outer','Duffle coat']],['glove','Watch','sleeve',['sleeve','Long']],
        ['belt','Utility belt','outer',['outer','Uniform jacket']],['tail','Bunny tail','outer',['outer','Cape']],['hairTop','Volume','hat',['hat','Beanie']],['sock','Leg warmers','wear/bottom',['bottom','Wide leg']],['sock','Leg warmers','wear/top',['bottom','None'],['top','Maxi dress']]]) {
        const look={...base,[k]:at(k,part)}; for (const [s,en] of on) look[s]=at(s,en)
        const w=await why(k,look); if ((w?.clear??w?.go)!==fix) throw new Error([k,part,fix,JSON.stringify(w)].join(' '))
        if (w.clear&&await why(k,{...look,[w.clear]:w.value})) throw new Error('still hidden: '+part) }
      // Under two layers the button takes them off one by one.
      const deep={...base,glove:at('glove','Watch'),outer:at('outer','Duffle coat'),sleeve:at('sleeve','Long')}, one=await why('glove',deep), two=await why('glove',{...deep,[one.clear]:one.value})
      if ([one.clear,two.clear].sort().join()!=='outer,sleeve'||await why('glove',{...deep,outer:0,[two.clear]:two.value,[one.clear]:one.value})) throw new Error('two layers')
      for (const i of items) if (i.list&&i.key!=='earring') { const w=await why(i.key,base); if (w) throw new Error('false alarm '+i.key+' '+w.text[1]) } }""")
    p.evaluate('localStorage.clear()'); p.reload()
    # The line appears without pushing the parts from under the finger.
    top = "document.querySelector('#grid [data-k=\"2\"]').getBoundingClientRect().top"
    go(p, 'extra', 'wing'); was = p.evaluate(top); part(p, 2)
    expect(p.locator('#hint')).to_contain_text('뒷머리')
    assert abs(p.evaluate(top)-was) < 2
    p.locator('#hint button').tap()
    expect(p.locator('#hint')).to_be_hidden()
    assert me(p)['wing'] == 2 and me(p)['back'] == 14
    p.locator('#undo').tap()
    expect(p.locator('#hint')).to_be_visible()


def group(new, name):
    p = new()
    p.goto(URL)

    # Alone, a formation changes nothing, so the list says why and offers a member.
    go(p, 'stage', 'formation')
    expect(p.locator('#hint')).to_contain_text('두 명 이상')
    p.locator('#hint button').tap()
    expect(p.locator('#hint')).to_be_hidden()
    assert len(look(p)['members']) == 2
    p.locator('#undo').tap()

    # Members: add to five, name, reorder, dress alike, remove and undo.
    for i in range(4):
        p.locator('#add').tap()
    expect(p.locator('#add')).to_have_count(0)
    assert len(look(p)['members']) == 5
    p.locator('.avatar').first.tap()
    p.locator('.avatar[aria-current]').tap()
    p.locator('.field input').nth(0).fill('  하늘하늘하늘하늘하늘하늘하늘  ')
    expect(p.locator('.field em').nth(0)).to_have_text('12/12')
    p.locator('.field input').nth(1).fill('별빛 <b>&')
    p.locator('.field input').nth(1).blur()
    show = look(p)
    assert show['members'][0]['name'] == '하늘'*6 and show['group'] == '별빛 <b>&'
    layout(p, 'member')
    capture(p, name+'-closet-member')
    p.locator('#dialog button:has-text("오른쪽 자리로")').tap()
    assert look(p)['members'][1]['name'] == '하늘'*6
    p.locator('#dialog button:has-text("모두에게 입히기")').tap()
    show = look(p)
    assert len({m['look']['top'] for m in show['members']}) == 1 and len({m['look']['hairA'] for m in show['members']}) > 1
    p.wait_for_timeout(350)
    capture(p, name+'-closet-group')
    p.locator('.avatar[aria-current]').tap()
    p.locator('#dialog button:has-text("이 멤버 빼기")').tap()
    assert len(look(p)['members']) == 4
    p.locator('#toast button').tap()
    assert len(look(p)['members']) == 5
    go(p, 'stage', 'formation'); part(p, 3)
    assert look(p)['set']['formation'] == 3

    # Pictures are real PNG files in every format, and names stay text.
    p.locator('#finish').tap()
    expect(p.locator('.preview')).to_be_visible()
    layout(p, 'finish')
    capture(p, name+'-closet-finish')
    for k, size in (('포토카드', (1080, 1668)), ('단체 포스터', (1920, 1440)), ('종이인형', (1654, 2339)), ('배경 없이', (1280, 1840))):
        p.locator('.kinds button:has-text("%s")' % k).tap()
        assert p.locator('.preview').get_attribute('src'), k
        p.wait_for_function("()=>{const i=document.querySelector('.preview');return i.complete&&i.naturalWidth>0&&!i.classList.contains('busy')}")
        # The sheet is drawn in the background: its place shows a message first, then the sheet itself.
        if k == '종이인형':
            p.wait_for_function("document.querySelector('.preview').src.startsWith('blob:')", timeout=15000)
        with p.expect_download(timeout=15000) as d:
            p.locator('#save').tap()
        got = png(d.value.path())
        assert got[:2] == size and got[2] > 60_000, (k, got)
        assert re.fullmatch(r'debut-closet-[a-z]+-[\w-]+\.png', d.value.suggested_filename), d.value.suggested_filename
        if OUT:
            d.value.save_as(Path(OUT)/(name+'-closet-'+d.value.suggested_filename.split('-')[2]+'.png'))
    p.locator('#share').tap()
    p.wait_for_function('shared.length===1')
    p.evaluate('window.cancelShare=1'); p.locator('#share').tap()
    expect(p.locator('#share')).to_be_enabled()
    expect(p.locator('#toast')).not_to_contain_text('못했어요')
    p.locator('.kinds button:has-text("종이인형")').tap()
    p.locator('#print-paper').tap()
    p.wait_for_function('printed===1')

    # Links: one member for a card, everyone for a poster; copying can be blocked.
    p.locator('.kinds button:has-text("포토카드")').tap(); p.locator('#link').tap()
    p.locator('.kinds button:has-text("단체 포스터")').tap(); p.locator('#link').tap()
    p.wait_for_function('copied.length===2')
    one, all_ = p.evaluate('copied')
    p.evaluate('window.noCopy=1'); p.locator('#link').tap()
    assert p.locator('.manual textarea').input_value() == all_
    sender = look(p)

    # A friend opens the links in a fresh browser.
    q = new()
    q.goto(all_)
    expect(q.locator('p.big')).to_have_text('별빛 <b>&')
    layout(q, 'guest')
    capture(q, name+'-closet-guest')
    # The link waits in the address until it is answered, so a reload asks again.
    q.reload()
    expect(q.locator('p.big')).to_have_text('별빛 <b>&')
    q.locator('#bring').tap()
    q.wait_for_function("!location.hash")
    got = look(q)
    assert got['members'] == sender['members'] and got['set'] == sender['set']
    q.goto(one)
    expect(q.locator('p.big')).to_have_text('하늘'*6)
    q.locator('#bring').tap()
    assert len(look(q)['members']) == 1
    q.locator('#closet').tap()
    q.locator('.team-open').filter(has_text='별빛').filter(has_text='5명').click()
    assert look(q)['members'] == got['members']
    # A first visit starts from the friend's look, even after a reload saved the untouched starting member.
    f = new()
    f.goto(one)
    f.wait_for_timeout(500)
    f.reload()
    expect(f.locator('#dialog')).to_contain_text('이 룩에서 시작해 볼까요?')
    f.locator('#bring').tap()
    f.wait_for_function("!location.hash")
    assert [m['name'] for m in look(f)['members']] == ['하늘'*6]
    f.context.close()
    q.goto(one[:-9])
    expect(q.locator('#toast')).to_contain_text('이 게임의 링크가 아니에요')
    expect(q.locator('#dialog')).not_to_be_visible()
    assert look(q)['members'] == got['members']

    # Closet: keep, wear only the clothes, throw out and undo; survives a reload.
    q.locator('#closet').tap(); q.locator('#library-looks').tap()
    q.locator('button:has-text("지금 룩 넣기")').tap()
    expect(q.locator('.looks button')).to_have_count(1)
    # The message must not lie on the buttons of the look opened right after.
    q.locator('.looks button').first.tap()
    expect(q.locator('dialog #toast.on')).to_be_visible()
    q.wait_for_timeout(250)
    under = q.evaluate('''(()=>{const t=document.querySelector('#toast').getBoundingClientRect();return [...document.querySelectorAll('#dialog button')].filter(b=>!b.closest('#toast')).filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top}).map(b=>b.textContent)})()''')
    assert not under, under
    q.locator('#dialog-close').tap()
    kept = me(q)
    q.locator('#mix-all').tap()
    other = me(q)
    q.reload()
    q.locator('#closet').tap(); q.locator('#library-looks').tap()
    q.locator('.looks button').first.tap()
    expect(q.locator('button:has-text("그대로 입기")')).to_be_focused()
    layout(q, 'closet')
    capture(q, name+'-closet-looks')
    q.locator('button:has-text("옷만 입기")').tap()
    now = me(q)
    assert now['top'] == kept['top'] and now['hairA'] == other['hairA'] and now['skin'] == other['skin']
    q.locator('#closet').tap(); q.locator('#library-looks').tap(); q.locator('.looks button').first.tap()
    q.locator('button:has-text("버리기")').tap()
    expect(q.locator('.looks button')).to_have_count(0)
    q.locator('#toast button').tap()
    expect(q.locator('.looks button')).to_have_count(1)
    q.locator('#dialog-close').tap()


def screens(new, name):
    # The daily concept leads to each slot and gives a stamp once all four wishes are met.
    c = new(timezone_id='Asia/Seoul')
    c.clock.set_fixed_time('2026-12-29T03:00:00Z')
    c.goto(URL)
    first = c.locator('#concept span').inner_text()
    c.locator('#concept').tap()
    layout(c, 'concept')
    expect(c.locator('.wishes li')).to_have_count(4)
    fix = c.evaluate('''async()=>{const {conceptOf,dayNumber}=await import('/src/closet/sets.mjs');return conceptOf(dayNumber()).wishes.map(w=>[w.go,w.fix])}''')
    c.locator('.wishes button').first.tap()
    expect(c.locator('#dialog')).not_to_be_visible()
    c.evaluate('''async()=>{const S=await import('/src/closet/sets.mjs'),L=await import('/src/closet/look.mjs');let show=L.freshShow(),l=show.members[0].look
      for(const w of S.conceptOf(S.dayNumber()).wishes)for(const [k,v] of Object.entries(w.fix))if(k in show.set)show.set[k]=v;else l=L.choose(l,k,v)
      show.members[0].look=l;location.hash='c='+L.encode(show)}''')
    c.locator('#bring').tap()
    expect(c.locator('#concept b')).to_have_text('4/4')
    expect(c.locator('#toast')).to_contain_text('스탬프')
    c.locator('#toast button').tap()
    expect(c.locator('.album [data-got="true"]')).to_have_count(1)
    capture(c, name+'-closet-stamp')
    c.clock.set_fixed_time('2026-12-30T03:00:00Z')
    c.reload()
    assert c.locator('#concept span').inner_text() != first

    # Keyboard only: focus stays on the control that was used, and Ctrl+Z works.
    k = new(1280, 800)
    k.goto(URL)
    drawn(k); layout(k, 'desktop')
    capture(k, name+'-closet-desktop')
    k.locator('[data-tab="hair"]').focus(); k.keyboard.press('Enter')
    assert k.evaluate('document.activeElement.dataset.tab') == 'hair'
    k.locator('#grid .part').nth(3).focus(); k.keyboard.press('Enter')
    assert k.evaluate('document.activeElement.dataset.k') == '3'
    k.locator('.swatch:not(.own)').nth(2).focus(); k.keyboard.press('Space')
    assert k.evaluate("document.activeElement.classList.contains('swatch')&&document.activeElement.getAttribute('aria-pressed')") == 'true'
    changed = me(k)
    k.keyboard.press('Control+z')
    assert me(k) != changed
    k.keyboard.press('Control+Shift+z')
    assert me(k) == changed
    k.locator('#finish').focus(); k.keyboard.press('Enter')
    expect(k.locator('#dialog')).to_be_visible()
    k.keyboard.press('Escape')
    expect(k.locator('#dialog')).not_to_be_visible()
    assert k.evaluate('document.activeElement.id') == 'finish'
    # Tapping the character opens the matching list.
    box = k.locator('#view').bounding_box()
    k.locator('#zoom').click() if k.locator('#zoom').get_attribute('aria-pressed') == 'true' else None
    k.wait_for_function("document.querySelector('#view svg').getAttribute('viewBox').startsWith('0.0 0.0')")
    k.mouse.click(box['x']+box['width']/2, box['y']+box['height']*.93)
    expect(k.locator('[data-tab="feet"]')).to_have_attribute('aria-current', 'true')

    # Small, sideways, tablet and dark screens; reduced motion; large text.
    for w, h, more in ((320, 568, {}), (844, 390, {}), (820, 1180, {}), (390, 664, {'color_scheme': 'dark', 'reduced_motion': 'reduce'})):
        s = new(w, h, **more)
        s.goto(URL); drawn(s)
        for i in range(4):
            s.locator('#add').click()
        layout(s, '%dx%d' % (w, h))
        capture(s, '%s-closet-%dx%d' % (name, w, h))
        for b in ('#finish', '#closet', '#concept'):
            s.locator(b).click(); layout(s, '%dx%d %s' % (w, h, b)); s.locator('#dialog-close').click()
    # Header words stay on one line in both languages, down to the smallest phone.
    s = new(320, 568)
    s.goto(URL)
    for lang in ('ko', 'en'):
        for w in (320, 344, 360, 375, 390, 430):
            s.set_viewport_size({'width': w, 'height': 700})
            broken = s.evaluate('''[...document.querySelectorAll('.bar button')].filter(b=>{const r=document.createRange();r.selectNodeContents(b);return b.textContent&&r.getClientRects().length>1}).map(b=>b.textContent)''')
            assert not broken, (lang, w, broken)
            assert s.evaluate("document.querySelector('.bar').offsetHeight") < 60, (lang, w)
            layout(s, '%s %d' % (lang, w))
        capture(s, name+'-closet-bar-'+lang)
        s.set_viewport_size({'width': 320, 'height': 700}); capture(s, name+'-closet-bar320-'+lang)
        s.locator('#language').click()
    for w, size in ((390, 24), (320, 22), (390, 32)):
        s = new(w, 844)
        s.goto(URL); s.locator('#language').click(); s.add_style_tag(content=':root:root{font-size:%dpx}' % size); drawn(s)
        assert s.evaluate("parseFloat(getComputedStyle(document.documentElement).fontSize)") == size
        for tab in ('face', 'wear', 'stage'):
            go(s, tab); layout(s, 'large text '+tab)
        assert s.evaluate('''[...document.querySelectorAll('.bar>*')].every((a,i,l)=>l.slice(i+1).every(b=>{const r=document.createRange();r.selectNodeContents(a);const x=r.getBoundingClientRect(),y=b.getBoundingClientRect();return x.right<=y.left+1||x.bottom<=y.top+1}))'''), (w, size)
        expect(s.locator('#finish')).to_be_in_viewport()
        s.locator('#finish').click(); layout(s, 'large text finish')
        capture(s, '%s-closet-text%d-%d' % (name, size, w))

    # Blocked or damaged storage: play goes on and one notice says so.
    b = new(script=DICE+";Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}})")
    b.goto(URL)
    b.locator('#mix-all').tap()
    expect(b.locator('#toast')).to_contain_text('저장되지 않아요')
    b.locator('#closet').tap(); b.locator('#library-looks').tap(); b.locator('button:has-text("지금 룩 넣기")').tap()
    expect(b.locator('#toast')).to_contain_text('저장할 수 없어요')
    d = new(script="localStorage.setItem('%s','{broken');localStorage.setItem('seori:closet:looks:v1','[1,null]')" % NOW)
    d.goto(URL); drawn(d)
    d.locator('#closet').tap()
    expect(d.locator('#dialog')).to_be_visible()


def edges(new, name):
    # Keyboard: whatever a key press redraws, removes or switches off, focus stays on a control.
    k = new(1280, 800, has_touch=False)
    k.goto(URL)
    at = lambda: k.evaluate("(e=>e===document.body?'body':e.id||e.dataset.f||e.dataset.sub||e.textContent)(document.activeElement)")

    def press(css, key='Enter'):
        k.locator(css).focus(); k.keyboard.press(key)
        k.wait_for_timeout(60)
        return at()
    for i in range(4):
        assert press('#add') == ('add' if i < 3 else 'm4'), i
    assert press('[data-f="m1"]') == 'm1'
    k.keyboard.press('Enter')
    expect(k.locator('#dialog')).to_be_visible()
    assert press('#move-left') == 'move-left'
    k.keyboard.press('Enter')
    assert at() == 'move-left' and look(k)['at'] == 0
    k.locator('.field input').first.focus(); k.keyboard.type('Star')
    k.keyboard.press('Escape'); k.wait_for_timeout(60)
    assert at() == 'm0' and look(k)['members'][0]['name'] == 'Star', (at(), look(k)['members'][0]['name'])
    k.keyboard.press('Enter')
    assert press('#dialog .danger') == 'm0' and len(look(k)['members']) == 4
    for _ in range(12):
        if press('#undo') and k.locator('#undo').get_attribute('aria-disabled') == 'true':
            break
    k.keyboard.press('Enter')
    assert at() == 'undo' and len(look(k)['members']) == 1
    go(k, 'wear', 'outer'); k.locator('#grid [data-k="2"]').click(); go(k, 'wear', 'top')
    assert press('#hint button') == 'top' and me(k)['outer'] == 0
    # The closet: a look opens by itself with its actions in view, and going back returns to the same look.
    press('#closet'); press('#library-looks')
    for i in range(12):
        press('#dialog .pop.wide')
    expect(k.locator('.looks button')).to_have_count(12)
    third = k.locator('.looks button').nth(9).get_attribute('data-f')
    assert press('[data-f="%s"]' % third) == '그대로 입기'
    expect(k.locator('button:has-text("버리기")')).to_be_in_viewport()
    assert press('button:has-text("옷장으로")') == third
    k.keyboard.press('Enter')
    assert press('button:has-text("버리기")') not in ('body', '')
    expect(k.locator('.looks button')).to_have_count(11)
    assert press('#toast button') == third
    k.keyboard.press('Escape'); k.wait_for_timeout(60)
    assert at() == 'closet'
    press('#finish')
    with k.expect_download(timeout=15000):
        press('#save')
    expect(k.locator('#save')).to_have_attribute('aria-disabled', 'false')
    assert at() == 'save'
    code = k.evaluate("import('/src/closet/look.mjs').then(L=>L.encode(L.freshShow()))")
    k.keyboard.press('Escape'); k.goto(URL+'#c='+code)
    expect(k.locator('#bring')).to_be_visible()
    k.keyboard.press('Escape'); k.wait_for_timeout(60)
    assert at() != 'body' and '#' not in k.url
    k.goto(URL+'#c='+code[:40]+('A' if code[40] != 'A' else 'B')+code[41:])
    expect(k.locator('#toast')).to_contain_text('이 게임의 링크가 아니에요')

    # Two tabs follow each other, so an old one never writes over a newer group.
    a = new()
    a.goto(URL)
    b = a.context.new_page()
    b.goto(URL)
    for _ in range(3):
        a.locator('#add').click()
    a.wait_for_timeout(400)
    expect(b.locator('.avatar:not(.add)')).to_have_count(4)
    go(b, 'wear', 'top'); b.locator('#grid [data-k="3"]').click(); b.wait_for_timeout(400)
    assert len(look(b)['members']) == 4
    a.reload()
    expect(a.locator('.avatar:not(.add)')).to_have_count(4)
    assert me(a)['top'] == 3
    b.close()

    # A locked tab is safe from its own shuffle button too, and a pose that hides a prop says so.
    go(a, 'extra', 'itemR'); part(a, 1)
    a.locator('#lock').tap(); before = me(a)
    a.locator('#mix-tab').tap()
    assert me(a) == before
    a.locator('#toast button').tap()
    expect(a.locator('#lock')).to_have_attribute('aria-pressed', 'false')
    pose = a.evaluate("import('/src/closet/look.mjs').then(L=>L.LOOK.arm[0].findIndex((_,i)=>L.handHidden({...L.freshShow().members[0].look,arm:i},'itemR')))")
    go(a, 'pose', 'arm'); part(a, pose)
    expect(a.locator('#toast')).to_contain_text('가려져요')
    go(a, 'extra', 'itemR')
    a.locator('#hint button').tap()
    assert me(a)['arm'] == 0

    # Large text on ordinary phones: the page scrolls, and a whole part can be brought into view.
    for w, h, size in ((320, 640, 32), (360, 640, 24), (375, 667, 32), (412, 732, 32), (844, 390, 32), (320, 568, 16), (390, 664, 16)):
        s = new(w, h)
        s.goto(URL); s.add_style_tag(content=':root:root{font-size:%dpx}' % size)
        go(s, 'wear', 'outer'); part(s, 2); go(s, 'wear', 'top'); s.wait_for_timeout(80)
        cell = s.locator('#grid .part').nth(4); cell.evaluate("e=>e.scrollIntoView({block:'start'})")
        seen = cell.evaluate("e=>{const r=e.getBoundingClientRect(),y=innerWidth<680&&document.body.classList.contains('flow')?document.querySelector('#stage').getBoundingClientRect().bottom:0,g=document.querySelector('#grid').getBoundingClientRect();return (Math.min(r.bottom,innerHeight)-Math.max(r.top,y,document.body.classList.contains('flow')?0:g.top))/r.height}")
        assert seen > .97, (w, h, size, seen)
        assert s.evaluate('document.documentElement.scrollWidth<=innerWidth')
        capture(s, '%s-closet-flow%dx%d-%d' % (name, w, h, size))

    # A tablet is touched, so its colors keep the full size.
    t = new(1180, 820, has_touch=True, is_mobile=name == 'chromium')
    t.goto(URL); go(t, 'wear', 'top')
    if t.evaluate("matchMedia('(pointer:coarse)').matches"):
        layout(t, 'tablet')

    # Stamps add up even when nothing can be stored, and the concept turns over while the page is open.
    c = new(script=DICE+";Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}})")
    c.clock.install(time='2026-12-29T23:59:30Z')
    c.goto(URL)
    today = c.locator('#concept span').inner_text()
    for i in range(2):
        c.locator('#concept').tap()
        c.locator('.album button[data-got="false"]').nth(i*3+1).tap()
        c.evaluate('''async()=>{const S=await import('/src/closet/sets.mjs'),L=await import('/src/closet/look.mjs');let show=L.freshShow(),l=show.members[0].look
          const c=S.CONCEPTS.find(c=>'c'+c.id===document.querySelector('.album [aria-pressed=true]').dataset.f)
          for(const w of c.wishes)for(const [k,v] of Object.entries(w.fix))if(k in show.set)show.set[k]=v;else l=L.choose(l,k,v)
          show.members=[{name:'',look:l},{name:'',look:l}];document.querySelector('#dialog').close();location.hash='c='+L.encode(show)}''')
        c.locator('#bring').tap()
        expect(c.locator('#concept b')).to_have_text('4/4')
    c.locator('#concept').tap()
    expect(c.locator('.album [data-got="true"]')).to_have_count(2)
    c.locator('#dialog-close').tap()
    c.clock.run_for(40_000)
    assert c.locator('#concept span').inner_text() != today
    expect(c.locator('#toast')).to_contain_text('날이 바뀌어')

    # The browser's own print gives the photo card; a failed share says what else to do.
    q = new(script=DICE+";Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('x','NotAllowedError')}})")
    q.goto(URL)
    q.emulate_media(media='print')
    q.evaluate("dispatchEvent(new Event('beforeprint'))")
    assert q.evaluate("[...document.body.children].filter(e=>e.getClientRects().length).map(e=>e.id+e.querySelectorAll('svg').length).join()") == 'print1'
    q.evaluate("dispatchEvent(new Event('afterprint'))")
    q.emulate_media(media='screen')
    expect(q.locator('#print')).to_have_count(0)
    if name == 'chromium':
        assert len(re.findall(rb'/Type\s*/Page[^s]', q.pdf(format='A4', print_background=True))) == 1
    q.locator('#finish').tap(); q.locator('#share').tap()
    expect(q.locator('#toast')).to_contain_text('한 번 더')

    # High contrast: choices are told apart and colors keep their color.
    if name == 'chromium':
        f = new(forced_colors='active')
        f.goto(URL); go(f, 'wear', 'top')
        for css in ('#tabs button', '#subs button', '.targets button', '#grid .part'):
            assert f.evaluate("c=>new Set([...document.querySelectorAll(c)].map(e=>getComputedStyle(e).backgroundColor)).size", css) == 2, css
        assert f.evaluate("new Set([...document.querySelectorAll('.swatch:not(.own)')].map(e=>getComputedStyle(e).backgroundColor)).size") > 30
        capture(f, name+'-closet-contrast')


def studio(new, name):
    p = new()
    p.goto(URL)
    p.evaluate('''async()=>{const L=await import('/src/closet/look.mjs'),s=L.freshShow()
      s.group='Starlight'; s.members=Array.from({length:5},(_,i)=>({...s.members[0],name:'Star'+i}));s.at=3;s.set.formation=3
      localStorage.clear();localStorage.setItem('seori:closet:now:v1',JSON.stringify({show:s,locks:['face']}))
      localStorage.setItem('seori:closet:looks:v1',JSON.stringify(s.members.flatMap(m=>Array.from({length:8},(_,i)=>({...m,id:m.name+i})))))
      localStorage.setItem('seori:closet:stamps:v1',JSON.stringify({'picnic':20815}))}''')
    p.reload()
    expect(p.locator('#solo')).to_be_visible()
    old = look(p)
    assert len(old['members']) == 5 and old['at'] == 3
    p.locator('#solo').tap()
    assert len(look(p)['members']) == 1
    p.locator('#closet').tap()
    expect(p.locator('.team-open')).to_have_count(2)
    p.locator('#library-people').tap()
    p.locator('#find-team').fill('Star3')
    expect(p.locator('.person')).to_have_count(1)
    p.locator('.person').tap(); p.locator('#copy-here').tap()
    assert look(p)['members'][1] == old['members'][3]
    part(p, 1)
    p.reload()
    assert len(look(p)['members']) == 2 and me(p) != old['members'][3]['look']
    p.locator('#closet').tap()
    p.wait_for_function("document.querySelectorAll('.faces img').length===7 && [...document.querySelectorAll('.faces img')].every(x=>x.naturalWidth>0)")
    capture(p, name+'-studio')
    layout(p, 'studio')
    p.locator('.team-open').filter(has_text='Starlight').tap()
    assert look(p) == old
    expect(p.locator('[data-tab="face"] i')).to_have_count(1)
    p.locator('#closet').tap(); p.locator('#library-looks').tap()
    expect(p.locator('.looks button')).to_have_count(40)
    p.locator('#library-groups').tap()
    p.locator('.remove-team').last.tap()
    p.locator('#cancel-remove').tap()
    expect(p.locator('.team-open')).to_have_count(2)
    p.locator('.remove-team').last.tap()
    p.locator('#confirm-remove').tap()
    expect(p.locator('.team-open')).to_have_count(1)
    expect(p.locator('.remove-team')).to_have_count(0)
    p.locator('#toast button').tap()
    expect(p.locator('.team-open')).to_have_count(2)
    p.locator('#dialog-close').tap()
    assert p.evaluate("JSON.parse(localStorage.getItem('seori:closet:stamps:v1')).picnic===20815")
    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/moonflower.webp'))")
    for i in range(4):
        go(p, 'wear', 'set')
        p.locator('[data-theme="%d"]' % i).tap()
        expect(p.locator('#grid .part')).to_have_count(3)
        part(p, 26+3*i)
        p.locator('#theme-more').tap()
        expect(p.locator('[data-slot]')).to_have_count(20)
        layout(p, 'theme')
        if i == 0:
            capture(p, name+'-collection')
        p.locator('[data-slot="scene"]').tap()
        p.wait_for_function("document.querySelector('#view image')?.getAttribute('href')?.startsWith('data:image/')")
        assert look(p)['set']['scene'] == 28+i
        p.locator('#finish').tap()
        for k in ('포토카드', '단체 포스터'):
            p.locator('.kinds button:has-text("%s")' % k).tap()
            p.wait_for_function("document.querySelector('.preview').naturalWidth>0")
            with p.expect_download(timeout=15000) as d:
                p.locator('#save').tap()
            size = png(d.value.path())
            assert size[:2] == ((1080,1668) if k == '포토카드' else (1920,1440)) and size[2] > 300000
            if OUT:
                d.value.save_as(Path(OUT)/('%s-%s-%d.png' % (name,k,i)))
        capture(p, name+'-illustration-'+str(i))
        p.locator('#dialog-close').tap()


def library(new, name):
    # Read the first team after a long scroll, find two people of the same name
    # and make a separate copy. Bad records never replace valid ones.
    p = new(320, 568, locale='en-US')
    p.goto(URL.replace('/ko/', '/'))
    p.evaluate("""([team,active])=>{
        const original=JSON.parse(localStorage[team+'first'])
        for (let i=1;i<=50;i++) {
            const id=i===1?'first':String(i)
            original.show.group='Band '+i
            original.show.members[0].name=i===1||i===50?'Luna':'Star '+i
            original.show.members[0].look.eye=i===1?0:1
            localStorage[team+id]=JSON.stringify({...original,number:i,edited:i})
        }
        localStorage[team+'broken']='{broken'
        localStorage[active]=JSON.stringify('50')
    }""", [TEAM, NOW])
    p.reload()
    expect(p.locator('#closet')).to_have_text('Studio')
    p.locator('#closet').press('Enter')
    expect(p.locator('.team-open')).to_have_count(50)
    expect(p.locator('.faces img').first).to_be_visible()
    assert p.locator('.faces img').count() < 50
    layout(p,'50 teams')
    search = p.locator('#find-team')
    search.fill('No team')
    p.locator('.empty button').press('Enter')
    expect(search).to_be_focused()
    search.fill('band 1')
    p.locator('.team-open').filter(has_text=re.compile('^Band 1Solo')).press('Enter')
    expect(p.locator('#members [aria-current]')).to_be_focused()
    assert look(p)['group']=='Band 1'
    p.locator('#closet').tap(); p.locator('#library-people').tap()
    search.fill('luna')
    expect(p.locator('.person')).to_have_count(2)
    p.wait_for_function("document.querySelectorAll('.person img').length===2")
    capture(p, name+'-people')
    p.locator('.person').filter(has_text='Band 50').tap()
    p.locator('#copy-solo').tap()
    solo = look(p)
    assert not solo['group'] and solo['members'][0]['look']['eye']==1
    assert p.evaluate('k=>localStorage[k]', TEAM+'broken')=='{broken'
    # A change in another tab on another team must not interrupt this one.
    q = p.context.new_page()
    q.goto(p.url)
    q.locator('#closet').click(); q.locator('.team-open[data-f="first"]').click()
    q.locator('#add').click()
    assert len(look(q)['members'])==2
    expect(p.locator('.avatar:not(.add)')).to_have_count(1)
    part(p, 3)
    p.locator('#closet').tap()
    expect(p.locator('.team-open')).to_have_count(51)
    assert p.evaluate("t=>JSON.parse(localStorage[t+'first']).show.members.length",TEAM)==2
    q.close()
    p.locator('#dialog-close').tap()
    # Once quota runs out, changes still work within the tab and the saved
    # original can be reopened after a reload.
    original = p.evaluate('t=>localStorage[t+"first"]', TEAM)
    p.evaluate("()=>{Storage.prototype.setItem=()=>{ throw new DOMException('full','QuotaExceededError') }}")
    p.locator('#closet').tap(); p.locator('#new-solo').tap()
    expect(p.locator('#toast')).to_contain_text('not saving')
    p.locator('#closet').tap()
    expect(p.locator('.team-open[aria-current]')).to_contain_text('This tab only')
    expect(p.locator('.team-open')).to_have_count(52)
    p.reload()
    assert p.evaluate('t=>localStorage[t+"first"]', TEAM)==original
    p.locator('#closet').tap()
    expect(p.locator('.team-open')).to_have_count(51)

    # With a keyboard, the suggested action must be visible, including the
    # solo action below a disabled button when the group already has five people.
    k = new(844, 390, locale='en-US')
    k.goto(URL.replace('/ko/', '/'))
    for full in (False, True):
        if full:
            k.set_viewport_size({'width':844,'height':390})
            k.evaluate("document.documentElement.style.fontSize='16px'")
            for _ in range(4):
                k.locator('#add').press('Enter')
            expect(k.locator('#solo')).to_be_visible()
        for width,height,px in ((844,390,16),(320,568,24),(320,568,32)):
            k.set_viewport_size({'width':width,'height':height})
            k.evaluate("px=>document.documentElement.style.fontSize=px+'px'",px)
            k.locator('#closet').press('Enter')
            k.locator('#library-people').press('Enter')
            k.locator('.person').first.press('Enter')
            action = k.locator('#copy-solo' if full else '#copy-here')
            expect(action).to_be_focused()
            capture(k,'%s-copy-%d-%d-%s' % (name,width,px,full))
            expect(action).to_be_in_viewport(ratio=1, timeout=1500)
            assert action.evaluate('''(b)=>b.getBoundingClientRect().top >=
                document.querySelector('.dialog-head').getBoundingClientRect().bottom''')
            k.keyboard.press('Escape')
            expect(k.locator('#closet')).to_be_focused()

    # A failed image request offers a retry and never exports a blank scene.
    z = new()
    z.goto(URL)
    z.evaluate("()=>{window.originalFetch=fetch;window.fetch=async()=>{throw Error('offline')}}")
    go(z,'stage','scene'); part(z,28)
    expect(z.locator('#toast')).to_contain_text('불러오지')
    z.locator('#finish').tap()
    expect(z.locator('#toast button')).to_have_text('다시 시도')
    z.locator('#save').tap()
    expect(z.locator('#toast')).to_contain_text('만들지 못')
    z.locator('#dialog-close').tap()
    part(z,0); part(z,28)
    z.evaluate('()=>{window.fetch=window.originalFetch}')
    z.locator('#toast button').tap()
    z.wait_for_function("document.querySelector('#view image')?.getAttribute('href')?.startsWith('data:image/')")
    z.locator('#finish').tap()
    z.locator('#link').tap()
    f = new()
    f.goto(z.evaluate('copied[0]'))
    f.wait_for_function("document.querySelector('.preview')?.naturalWidth>0")
    f.locator('#bring').tap()
    assert look(f)['set']['scene']==28


PARTS = {'library': library, 'studio': studio, 'parts': parts, 'menus': menus, 'group': group, 'screens': screens, 'edges': edges}


def run(pw, engine, part):
    browser = getattr(pw, engine).launch()
    lab = Lab(browser)
    PARTS[part](lab, engine)
    lab.close()
    browser.close()
    print(engine, part, 'ok', flush=True)


if __name__ == '__main__':
    if len(sys.argv) == 3:
        with sync_playwright() as pw:
            run(pw, *sys.argv[1:])
    else:
        jobs = [subprocess.Popen([sys.executable, __file__, e, x]) for e in sys.argv[1:] or ('chromium', 'webkit') for x in PARTS]
        sys.exit(max([job.wait() for job in jobs]))
