"""Cat Atelier in Chromium and WebKit. The screen itself is the shared studio, whose edge cases closet_browser.py covers;
here every list, the cat-only rules and what the two games must keep apart are checked. Needs the local server.

With no arguments every engine and part runs at the same time. `cats_browser.py webkit rooms` runs one."""
from pathlib import Path
import re
import subprocess
import sys
from playwright.sync_api import sync_playwright, expect
import closet_browser as kit
from closet_browser import BASE, DICE, OUT, Lab, capture, drawn, go, layout, part, png

URL = BASE+'/play/cat-atelier/'
kit.NOW, kit.TEAM = 'seori:cats:active:v2', 'seori:cats:team:v2:'
look, me = kit.look, kit.me


def index(p, key, english):
    """Where a part sits in its list, by name, so the test reads like the menu."""
    k = p.evaluate("([k,n])=>import('/src/cats/look.mjs').then(L=>(L.LOOK[k]??L.SET[k])[0].findIndex(o=>o.name[1]===n))", [key, english])
    assert k >= 0, (key, english)
    return k


def first(new, name):
    # From the home card, on a phone, by touch.
    p = new()
    p.goto(BASE+'/')
    p.locator('.feature[href="play/cat-atelier/"]').tap()
    p.wait_for_url(URL)
    expect(p.locator('h1')).to_have_text('고양이 의상실')
    expect(p.locator('#view svg')).to_be_visible()
    drawn(p); layout(p, 'phone')
    capture(p, name+'-cats-first')
    # No name, word or icon the shared screen asks for is missing.
    assert 'undefined' not in p.locator('body').inner_text()
    assert p.locator('#tabs button svg.icon').count() == p.locator('#tabs button').count() == 7
    size = p.evaluate("performance.getEntriesByType('resource').reduce((a,r)=>a+r.decodedBodySize,0)")
    assert size < 470_000, size
    # Nothing outside this site is asked for, and no picture or drawing of the other games is loaded.
    assert p.evaluate("performance.getEntriesByType('resource').every(r=>new URL(r.name).origin===location.origin&&!/\\/src\\/lizard\\/|\\/src\\/closet\\/(hair|face|wear)|\\/assets\\/closet\\//.test(r.name))")

    # An outfit dresses the cat and leaves the cat itself alone. A breed does the opposite.
    old = me(p)
    go(p, 'wear', 'set')
    p.locator('#grid .part').nth(3).tap()
    dressed = me(p)
    fur = ('furA', 'furB', 'coat', 'white', 'ear', 'tail', 'eyeR')
    assert dressed['top'] != old['top'] and all(dressed[k] == old[k] for k in fur)
    expect(p.locator('#grid .part').nth(3)).to_have_attribute('aria-pressed', 'true')
    go(p, 'cat', 'breed')
    expect(p.locator('#grid .part')).to_have_count(40)
    part(p, 9)
    siamese = me(p)
    assert siamese['furA'] != old['furA'] and siamese['ear'] != old['ear'] and all(siamese[k] == dressed[k] for k in ('top', 'topA', 'hat', 'neck', 'shoe'))
    expect(p.locator('#grid [data-k="9"]')).to_have_attribute('aria-pressed', 'true')
    # One step of undo takes the whole breed back.
    p.locator('#undo').tap()
    assert me(p) == dressed
    p.locator('#redo').tap()
    assert me(p) == siamese
    # Recoloring a breed makes it a cat of its own.
    p.locator('.swatch:not(.own)').nth(8).tap()
    assert me(p)['furA'] != siamese['furA']
    expect(p.locator('#grid [aria-pressed="true"]')).to_have_count(0)

    # Outfits can be narrowed down by kind.
    go(p, 'wear', 'set')
    whole = p.locator('#grid .part').count()
    shown = []
    for i in range(5):
        p.locator('[data-theme="%d"]' % i).tap()
        shown.append(p.locator('#grid .part').count())
        drawn(p)
    layout(p, 'kinds'); capture(p, name+'-cats-kinds')
    assert whole == sum(shown) and min(shown) >= 6, (whole, shown)
    expect(p.locator('#theme-more')).to_have_count(0)
    p.locator('[data-theme="-1"]').tap()
    expect(p.locator('#grid .part')).to_have_count(whole)

    # A dress swaps for a tee when a bottom is picked, and says so. A locked tab survives the shuffle.
    go(p, 'wear', 'top'); part(p, index(p, 'top', 'Princess gown'))
    go(p, 'wear', 'bottom')
    expect(p.locator('#hint')).to_be_visible()
    part(p, 1)
    assert (me(p)['top'], me(p)['bottom']) == (1, 1)
    expect(p.locator('#toast')).to_contain_text('티셔츠')
    go(p, 'cat'); p.locator('#lock').tap()
    kept = me(p)
    p.locator('#mix-all').tap()
    mixed = me(p)
    assert mixed != kept and all(mixed[k] == kept[k] for k in fur[:-1])

    # Reload keeps the room; the whole screen speaks English.
    kept = look(p)
    p.locator('#language').tap()
    p.reload()
    expect(p.locator('h1')).to_have_text('Cat Atelier')
    assert look(p) == kept
    for tab in ('cat', 'face', 'wear', 'feet', 'extra', 'pose', 'stage'):
        go(p, tab); drawn(p); layout(p, 'english '+tab)
    assert not re.search('[가-힣]', p.locator('#studio').inner_text())
    for button in ('#concept', '#closet', '#finish'):
        p.locator(button).tap(); layout(p, 'english '+button)
        assert not re.search('[가-힣]', p.locator('#dialog').inner_text()), button
        # Orders may be about a debut or a stage; the screen around them may not.
        assert button == '#concept' or not re.search(r'\b(idol|band|member|stage|solo|debut|concept)', p.locator('#dialog').inner_text(), re.I), button
        p.locator('#dialog-close').tap()


def lists(new, name):
    p = new()
    p.goto(URL)
    # Every tab and list opens, draws and fits.
    for tab in p.locator('#tabs button').evaluate_all('l=>l.map(b=>b.dataset.tab)'):
        go(p, tab)
        for sub in p.locator('#subs button').evaluate_all('l=>l.map(b=>b.dataset.sub)'):
            go(p, tab, sub); drawn(p); layout(p, tab+'/'+sub)
            assert p.locator('#grid .part').count() >= 5, sub
    # English names wrap between words, never inside one, in the narrowest tiles.
    for w, h in ((375, 667), (390, 844), (820, 1180)):
        en = new(w, h, locale='en-US'); en.goto(URL.replace('/ko/play/', '/play/')); drawn(en)
        assert en.evaluate('document.documentElement.lang') == 'en'
        split = en.evaluate('''async()=>{ const [{TABS},{BREEDS},{OUTFITS}]=await Promise.all(['menu','breeds','sets'].map(m=>import('/src/cats/'+m+'.mjs')))
          const s=document.querySelector('#grid .part span'), out=[]
          for (const x of [...TABS.flatMap(t=>t.items).flatMap(i=>i.list??[]),...BREEDS,...OUTFITS]) { if (!x?.name) continue
            s.textContent=x.name[1]; let at=0
            for (const word of x.name[1].split(/[ -]/)) { const r=document.createRange(); r.setStart(s.firstChild,at); r.setEnd(s.firstChild,at+=word.length); at++; if (new Set([...r.getClientRects()].filter(q=>q.width).map(q=>Math.round(q.top))).size>1) out.push(x.name[1]) } }
          return out }''')
        assert not split, (w, split)
    # Words of the other game never show up here.
    assert not re.search('아이돌|멤버|그룹|컨셉|데뷔|인조', p.locator('body').inner_text())

    # A prop that the pose hides brings the paw down; a charm needs a tail; a hood says that it covers the ears.
    go(p, 'pose', 'arm'); part(p, index(p, 'arm', 'Behind the back'))
    go(p, 'extra', 'itemR'); part(p, index(p, 'itemR', 'Fish'))
    assert me(p)['arm'] == 0
    expect(p.locator('#toast')).to_contain_text('앞발을 내렸어요')
    go(p, 'cat', 'tail'); part(p, index(p, 'tail', 'No tail'))
    go(p, 'extra', 'charm')
    expect(p.locator('#hint')).to_contain_text('꼬리가 있어야')
    part(p, 2)
    assert me(p)['tail'] == 0
    expect(p.locator('#toast')).to_contain_text('꼬리가 생겼어요')
    go(p, 'extra', 'hat'); part(p, index(p, 'hat', 'Dinosaur hood'))
    go(p, 'cat', 'ear')
    expect(p.locator('#hint')).to_contain_text('귀를 덮고')
    p.locator('#hint button').tap()
    assert me(p)['hat'] == 0
    expect(p.locator('#hint')).to_be_hidden()

    # On a plain cat no list claims that something is covered, and a covered part names what lies on it.
    p.evaluate("""async()=>{ const {LOOK,freshShow}=await import('/src/cats/look.mjs'), {TABS,hidden}=await import('/src/cats/menu.mjs'), {COVERS}=await import('/src/cats/cover.mjs'), {covered}=await import('/src/closet/cover.mjs'), {changed}=await import('/src/cats/card.mjs')
      const base=freshShow().members[0].look, items=TABS.flatMap(t=>t.items), at=(k,en)=>{ const i=LOOK[k][0].findIndex(o=>o.name[1]===en); if (i<0) throw new Error(k+' '+en); return i }
      const why=async(k,look)=>{ const it=items.find(i=>i.key===k); return hidden(it,look)??await covered(it,look,changed,COVERS) }
      for (const i of items) if (LOOK[i.key]&&!i.needs) { const w=await why(i.key,base); if (w) throw new Error('false alarm '+i.key+' '+w.text[1]) }
      for (const [k,part,fix,...on] of [['tuft','Mohawk','hat',['hat','Beanie']],['sock','Ankle socks','shoe',['shoe','Rain boots']],['shoe','Rain boots','seat',['seat','Cardboard box'],['leg','Sitting']],['mitt','Long socks','seat',['seat','Bubble bath']]]) {
        const look={...base,[k]:at(k,part)}; for (const [s,en] of on) look[s]=at(s,en)
        const w=await why(k,look); if ((w?.clear??w?.go)!==fix) throw new Error([k,part,fix,JSON.stringify(w)].join(' '))
        if (await why(k,{...look,[w.clear]:w.value??0})) throw new Error('still hidden: '+part) } }""")

    # Tapping the cat opens the list of what was tapped.
    k = new(1280, 800)
    k.goto(URL); drawn(k); layout(k, 'desktop'); capture(k, name+'-cats-desktop')
    if k.locator('#zoom').get_attribute('aria-pressed') == 'true':
        k.locator('#zoom').click()
    k.wait_for_function("document.querySelector('#view svg').getAttribute('viewBox').startsWith('0.0 0.0')")
    k.wait_for_timeout(300)
    spots = k.evaluate("""()=>{ const g=document.querySelector('#view svg').getBoundingClientRect(), vb=document.querySelector('#view svg').viewBox.baseVal, m=[...document.querySelectorAll('#view svg g[transform^=translate]')].find(e=>/scale/.test(e.getAttribute('transform'))).getScreenCTM()
      return Object.fromEntries(Object.entries({'cat/ear':[215,80],'face/eye':[245,235],'wear/top':[300,460],'feet/shoe':[270,680],'cat/tail':[470,520]}).map(([k,[x,y]])=>[k,[m.a*x+m.e,m.d*y+m.f]])) }""")
    for where, (x, y) in spots.items():
        k.mouse.click(x, y)
        tab, sub = where.split('/')
        expect(k.locator('[data-tab="%s"]' % tab)).to_have_attribute('aria-current', 'true')
        expect(k.locator('[data-sub="%s"]' % sub)).to_have_attribute('aria-current', 'true')
        if k.locator('#zoom').get_attribute('aria-pressed') == 'true':
            k.locator('#zoom').click()
        k.wait_for_timeout(300)


def sight(new, name):
    p = new()
    p.goto(URL)
    # Every part can be seen: it differs from having none, in pixels and not only in code.
    faint = p.evaluate("""async()=>{ const {LOOK,freshShow}=await import('/src/cats/look.mjs'), {TABS}=await import('/src/cats/menu.mjs'), {changed}=await import('/src/cats/card.mjs'), {ITEMS}=await import('/src/cats/extras.mjs')
      const base={...freshShow().members[0].look,neck:0,white:0}, items=TABS.flatMap(t=>t.items), dressed={collar:1,sleeve:1,deco:1,topP:1}, out=[]
      for (const [k,[list]] of Object.entries(LOOK)) if (list) {
        // Worn as the list needs it, in a color that stands out from the fur.
        const on={...base,...(k in dressed?{top:1}:k==='bottomP'?{bottom:1}:k==='outerP'?{outer:2}:k==='beans'?{arm:1}:{}),...(k==='itemL'?{arm:12}:k==='itemR'?{arm:7}:{})}
        for (const c of [k+'A',k+'B']) if (c in on&&!(k+'A' in {furA:1})) on[c]=c.endsWith('A')?'#2358c8':'#ffffff'
        if (k==='deco') on.decoColor='#2358c8'
        if (k==='mark') on.markA='#2358c8'
        const it=items.find(i=>i.key===k)??items.find(i=>i.pattern===k), tests=list.map((_,i)=>i).filter(Boolean)
        for (let n=0;n<tests.length;n+=8) out.push(...(await Promise.all(tests.slice(n,n+8).map(async i=>[k,list[i].name[1],await changed({...on,[k]:i},{...on,[k]:0},it)]))).filter(x=>x[2]<2)) }
      return out }""")
    assert not faint, faint
    # Neckwear goes over a mane, and the panel explains a collar that a mane hides.
    mane = p.evaluate("""async()=>{ const {LOOK,freshShow}=await import('/src/cats/look.mjs'), {TABS}=await import('/src/cats/menu.mjs'), {changed}=await import('/src/cats/card.mjs'), {hidden}=await import('/src/cats/menu.mjs')
      const l={...freshShow().members[0].look,fur:7,furB:'#5a3626',neckA:'#00c853',neckB:'#aa00ff'}, item=k=>TABS.flatMap(t=>t.items).find(i=>i.key===k), low=[]
      for (let i=1;i<LOOK.neck[0].length;i++) { const n=await changed({...l,neck:i},{...l,neck:0},item('neck')); if (n<40) low.push([LOOK.neck[0][i].name[1],n]) }
      return [low,hidden(item('collar'),{...l,neck:0,top:1,collar:1})?.clear] }""")
    assert mane == [[], 'fur'], mane


def rooms(new, name):
    # A room of five, dressed alike, in every kind of picture.
    p = new()
    p.goto(URL)
    go(p, 'cat', 'breed')
    for k in (4, 9, 12, 16):
        p.locator('#add').tap(); part(p, k)
    show = look(p)
    assert len({m['look']['furA'] for m in show['members']}) == 5
    p.locator('.avatar').nth(1).tap()
    go(p, 'wear', 'set'); part(p, 19)
    p.locator('.avatar[aria-current]').tap()
    p.locator('.field input').nth(0).fill('나비'); p.locator('.field input').nth(1).fill('골목 <b>&'); p.locator('.field input').nth(1).blur()
    layout(p, 'cat'); capture(p, name+'-cats-one')
    p.locator('#dialog button:has-text("모두에게 입히기")').tap()
    show = look(p)
    assert len({(m['look']['top'], m['look']['hat']) for m in show['members']}) == 1 and len({m['look']['furA'] for m in show['members']}) == 5
    go(p, 'stage', 'formation')
    for k in range(5):
        part(p, k)
    p.wait_for_timeout(300); capture(p, name+'-cats-room')

    p.locator('#finish').tap()
    layout(p, 'finish'); capture(p, name+'-cats-finish')
    for k, size in (('포토카드', (1080, 1668)), ('가족사진', (1920, 1440)), ('종이인형', (1654, 2339)), ('배경 없이', (1280, 1840))):
        p.locator('.kinds button:has-text("%s")' % k).tap()
        p.wait_for_function("()=>{const i=document.querySelector('.preview');return i.complete&&i.naturalWidth>0&&!i.classList.contains('busy')}")
        if k == '종이인형':
            p.wait_for_function("document.querySelector('.preview').src.startsWith('blob:')", timeout=15000)
        with p.expect_download(timeout=15000) as d:
            p.locator('#save').tap()
        got = png(d.value.path())
        assert got[:2] == size and got[2] > 60_000, (k, got)
        assert re.fullmatch(r'cat-atelier-[a-z]+-[\w-]+\.png', d.value.suggested_filename), d.value.suggested_filename
        if OUT:
            d.value.save_as(Path(OUT)/('%s-cats-%s.png' % (name, d.value.suggested_filename.split('-')[2])))
    p.locator('.kinds button:has-text("가족사진")').tap(); p.locator('#link').tap()
    p.wait_for_function('copied.length===1')
    link = p.evaluate('copied[0]')
    assert '/play/cat-atelier/#c=' in link, link
    p.locator('#dialog-close').tap()

    # A friend opens the link in a fresh browser and brings the cats home.
    q = new()
    q.goto(link)
    expect(q.locator('p.big')).to_have_text('골목 <b>&')
    layout(q, 'guest'); capture(q, name+'-cats-guest')
    q.locator('#bring').tap()
    q.wait_for_function('!location.hash')
    assert look(q)['members'] == show['members']

    # The two dress-up games share a screen, never a link or a room.
    closet = BASE+'/play/debut-closet/'
    q.goto(closet+'#'+link.split('#')[1])
    expect(q.locator('#toast')).to_contain_text('이 게임의 링크가 아니에요')
    expect(q.locator('h1')).to_have_text('데뷔 옷장')
    q.locator('#mix-all').tap(); q.wait_for_timeout(400)
    cats = q.evaluate("Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('seori:cats:')))")
    assert cats
    q.goto(URL)
    assert look(q)['members'] == show['members']
    assert q.evaluate("Object.keys(localStorage).some(k=>k.startsWith('seori:closet:'))")

    # Kept looks and rooms: only the clothes, a copy in a room of its own, delete and undo.
    q.locator('#closet').tap()
    expect(q.locator('#dialog')).to_contain_text('내 고양이들')
    layout(q, 'rooms'); capture(q, name+'-cats-rooms')
    before = q.locator('.team-open').count()
    q.locator('#library-people').tap(); q.locator('.person').nth(1).tap(); q.locator('#copy-solo').tap()
    assert len(look(q)['members']) == 1
    q.locator('#closet').tap()
    expect(q.locator('.team-open')).to_have_count(before+1)
    q.locator('.remove-team').last.tap(); q.locator('#confirm-remove').tap()
    expect(q.locator('.team-open')).to_have_count(before)
    q.locator('#toast button').tap()
    expect(q.locator('.team-open')).to_have_count(before+1)


def orders(new, name):
    # The order of the day leads to each list and gives a stamp once all four wishes are met.
    c = new(timezone_id='Asia/Seoul')
    c.clock.set_fixed_time('2026-12-30T03:00:00Z')
    c.goto(URL)
    today = c.locator('#concept span').inner_text()
    c.locator('#concept').tap()
    layout(c, 'order')
    expect(c.locator('.wishes li')).to_have_count(4)
    c.locator('.wishes button').first.tap()
    expect(c.locator('#dialog')).not_to_be_visible()
    c.evaluate('''async()=>{const S=await import('/src/cats/sets.mjs'),L=await import('/src/cats/look.mjs');let show=L.freshShow(),l=show.members[0].look
      for(const w of S.conceptOf(S.dayNumber()).wishes)for(const [k,v] of Object.entries(w.fix))if(k in show.set)show.set[k]=v;else l=L.choose(l,k,v)
      show.members[0].look=l;location.hash='c='+L.encode(show)}''')
    c.locator('#bring').tap()
    expect(c.locator('#concept b')).to_have_text('4/4')
    expect(c.locator('#toast')).to_contain_text('스탬프')
    c.locator('#toast button').tap()
    expect(c.locator('.album [data-got="true"]')).to_have_count(1)
    layout(c, 'stamps'); capture(c, name+'-cats-stamp')
    c.clock.set_fixed_time('2026-12-31T03:00:00Z')
    c.reload()
    assert c.locator('#concept span').inner_text() != today

    # Small, sideways, tablet, dark and large text, with a full room.
    for w, h, more, px in ((320, 568, {}, 16), (844, 390, {}, 16), (820, 1180, {}, 16), (390, 664, {'color_scheme': 'dark', 'reduced_motion': 'reduce'}, 16), (390, 844, {}, 32)):
        s = new(w, h, **more)
        s.goto(URL); s.add_style_tag(content=':root:root{font-size:%dpx}' % px); drawn(s)
        for _ in range(4):
            s.locator('#add').click()
        for lang in ('ko', 'en'):
            layout(s, '%dx%d %s' % (w, h, lang))
            broken = s.evaluate('''[...document.querySelectorAll('.bar button')].filter(b=>{const r=document.createRange();r.selectNodeContents(b);return b.textContent&&r.getClientRects().length>1}).map(b=>b.textContent)''')
            assert not broken, (w, lang, broken)
            capture(s, '%s-cats-%dx%d-%d-%s' % (name, w, h, px, lang))
            for b in ('#finish', '#closet', '#concept'):
                s.locator(b).click(); layout(s, '%dx%d %s %s' % (w, h, lang, b)); s.locator('#dialog-close').click()
            s.locator('#language').click()

    # Blocked storage: play goes on and one notice says so.
    b = new(script=DICE+";Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}})")
    b.goto(URL)
    b.locator('#mix-all').tap()
    expect(b.locator('#toast')).to_contain_text('저장되지 않아요')


PARTS = {'first': first, 'lists': lists, 'sight': sight, 'rooms': rooms, 'orders': orders}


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
