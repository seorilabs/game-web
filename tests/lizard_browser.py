"""Lizard Closet in Chromium and WebKit, one temporary profile per page. Needs the local development server.

closet_browser.py exercises the shared studio in depth. This one checks what the lizard brings: its own parts,
menus, words, colors, pictures and storage. `lizard_browser.py webkit family` runs one part."""
import re
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import closet_browser as shared
from closet_browser import BASE, OUT, Lab, capture, drawn, go, layout, look, me, part, png

shared.NOW, shared.TEAM = 'seori:lizard:active:v2', 'seori:lizard:team:v2:'
URL = BASE+'/play/lizard-closet/'
# The lowest contrast between words and what lies behind them, by the WCAG formula.
CONTRAST = '''()=>{ const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
  const rgb=s=>s.match(/[\\d.]+/g).map(Number), behind=e=>{for(;e;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c.length<4||c[3]>.9)return c.slice(0,3)}return [255,255,255]}
  return [...document.querySelectorAll('button,p,h1,h2,h3,small,b,label,span')].filter(e=>e.offsetWidth&&!e.disabled&&!e.closest('[disabled],#view,#toast:not(.on)')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&getComputedStyle(e).visibility==='visible')
    .map(e=>{const a=lum(rgb(getComputedStyle(e).color).slice(0,3)),b=lum(behind(e));return [(Math.max(a,b)+.05)/(Math.min(a,b)+.05),e.textContent.trim().slice(0,20)]}).filter(x=>x[0]<4.5) }'''


def first(new, name):
    # From the home card, on a phone, by touch.
    p = new()
    p.goto(BASE+'/')
    p.locator('.feature[href="play/lizard-closet/"]').tap()
    p.wait_for_url(URL)
    expect(p.locator('h1')).to_have_text('도마뱀 옷장')
    drawn(p); layout(p, 'phone')
    capture(p, name+'-lizard-first')
    # More parts than Debut Closet, so its own ceiling. Nothing of the idols is loaded.
    assert p.evaluate("performance.getEntriesByType('resource').reduce((a,r)=>a+r.decodedBodySize,0)") < 480_000
    assert not p.evaluate("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/closet\\/(hair|face|body|wear|extras|doll|look|sets|menu|card)\\.mjs/.test(n))")
    # Everything stays on this site.
    assert p.evaluate("performance.getEntriesByType('resource').every(r=>r.name.startsWith(location.origin))")

    # Body colours change the body alone; an outfit changes the clothes alone.
    was = me(p)
    go(p, 'body', 'coat'); p.locator('#grid .part').nth(5).tap()
    now = me(p)
    assert now['skinA'] != was['skinA'] and now['belly'] != was['belly'] and now['topA'] == was['topA'] and now['morph'] == was['morph']
    go(p, 'wear', 'set'); p.locator('#grid .part').nth(3).tap()
    worn = me(p)
    assert worn['top'] != now['top'] and worn['skinA'] == now['skinA']
    # Themes narrow the outfits and gather twenty parts, prints included.
    p.locator('[data-theme="2"]').tap()
    assert p.locator('#grid .part').count() == 4
    p.locator('#theme-more').tap()
    expect(p.locator('#dialog .part')).to_have_count(20)
    layout(p, 'theme')
    p.locator('#dialog .part:has-text("조가비")').tap()
    assert p.evaluate("async k=>(await import('/src/lizard/scene.mjs')).PATTERNS[k].name[1]", me(p)['topP']) == 'Seashells'
    # A species, its pattern and crest each stay on their own.
    p.locator('#dialog-close').tap() if p.locator('#dialog').is_visible() else None
    for sub, key in (('head', 'head'), ('morph', 'morph'), ('scale', 'scale'), ('muzzle', 'muzzle'), ('crest', 'crest'), ('tail', 'tail')):
        go(p, 'body', sub)
        old = me(p); k = 2 if old[key] != 2 else 3
        part(p, k)
        assert me(p) == {**old, key: k, **{c: me(p)[c] for c in ('crestA', 'crestB')}}, sub
    p.locator('#undo').tap()
    # Shuffling leaves the locked body alone, and a reload keeps everything.
    go(p, 'body', 'head'); p.locator('#lock').tap()
    body = {k: v for k, v in me(p).items() if k in p.evaluate("import('/src/lizard/look.mjs').then(L=>L.GROUPS.body)")}
    before = me(p)
    for _ in range(6):
        p.locator('#mix-all').tap()
    after = me(p)
    assert {k: after[k] for k in body} == body and after != before
    p.reload(); drawn(p)
    assert me(p) == after
    assert p.evaluate("Object.keys(localStorage).every(k=>k.startsWith('seori:lizard:')||k.startsWith('seori:lang')||!k.startsWith('seori:closet'))")
    # A visit here never touches the idols' groups, and the other way round.
    p.goto(BASE+'/play/debut-closet/')
    expect(p.locator('#view svg')).to_be_visible()
    p.evaluate("dispatchEvent(new Event('pagehide'))")
    p.goto(URL)
    assert me(p) == after


def menus(new, name):
    p = new()
    p.goto(URL)
    for tab in p.locator('#tabs button').evaluate_all('l=>l.map(b=>b.dataset.tab)'):
        go(p, tab)
        for sub in p.locator('#subs button').evaluate_all('l=>l.map(b=>b.dataset.sub)'):
            go(p, tab, sub)
            drawn(p)
            assert p.locator('#grid .part').count() >= (2 if sub == 'tuck' else 4), sub
            layout(p, tab+'/'+sub)
            # Every list answers a tap.
            last = p.locator('#grid .part').last
            last.click()
            expect(last).to_have_attribute('aria-pressed', 'true')


def hints(new, name):
    p = new()
    p.goto(URL)
    # What nobody can see is explained and the button brings it out. A part that shows stays quiet.
    p.evaluate('''async()=>{ const {LOOK,freshShow}=await import('/src/lizard/look.mjs'), {TABS,hidden,COVERS}=await import('/src/lizard/menu.mjs'), {covered}=await import('/src/closet/cover.mjs'), {changed}=await import('/src/lizard/card.mjs')
      const base=freshShow().members[0].look, items=TABS.flatMap(t=>t.items), at=(k,en)=>{ const i=LOOK[k][0].findIndex(o=>o.name[1]===en); if (i<0) throw new Error(k+' '+en); return i }
      const why=async(k,look)=>{ const it=items.find(i=>i.key===k); return hidden(it,look)??await covered(it,look,changed,COVERS) }
      for (const [k,en,fix,...on] of [['glove','Watch','outer',['outer','Long puffer']],['glove','Bangles','sleeve',['sleeve','Loose long']],['crest','Mohawk','hat',['hat','Beanie']],['sock','Ankle socks','shoe',['shoe','Long boots']],
        ['sock','Leg warmers','wear/bottom',['bottom','Wide leg']],['iris','Star','eye',['eye','Smiling']],['belt','Belt','outer',['outer','Poncho']],['mark','Beauty spot','glasses',['glasses','Sunglasses']],['toe','Painted nails','shoe']]) {
        const look={...base,[k]:at(k,en)}; for (const [s,n] of on) look[s]=at(s,n)
        const w=await why(k,look); if ((w?.clear??w?.go)!==fix) throw new Error([k,en,fix,JSON.stringify(w)].join(' '))
        if (w.clear&&await why(k,{...look,[w.clear]:w.value??0})) throw new Error('still hidden: '+en) }
      // A short top shows the tummy and an open shoe the toes, so nothing is said.
      for (const [k,en,s,n] of [['tummy','Round belly','top','Crop tee'],['tummy','Round belly','top','Tube top'],['toe','Claws','shoe','Sandals'],['toe','Claws','shoe','Flip-flops']]) { const w=await why(k,{...base,[k]:at(k,en),[s]:at(s,n)}); if (w) throw new Error('false alarm '+en+' '+n+' '+w.text[1]) }
      for (const i of items) if (i.key in LOOK&&i.list&&!['toe','tummy'].includes(i.key)) { const w=await why(i.key,base); if (w) throw new Error('false alarm '+i.key+' '+w.text[1]) } }''')
    p.evaluate('localStorage.clear()'); p.reload(); drawn(p)
    go(p, 'body', 'tummy'); part(p, 2)
    expect(p.locator('#hint')).to_be_visible()
    p.locator('#hint button').tap()
    assert me(p)['top'] == 0
    p.locator('#undo').tap()
    go(p, 'feet', 'sock'); part(p, 14)
    expect(p.locator('#hint')).to_contain_text('발가락')
    p.locator('#hint button').tap()
    assert me(p)['shoe'] == 0


def family(new, name):
    # Five in a row, a name with markup in it, and pictures in every format.
    p = new()
    p.goto(URL)
    for n in range(2, 6):
        p.locator('#add').tap()
        expect(p.locator('.avatar:not(.add)')).to_have_count(n)
    assert len({m['look']['skinA']+str(m['look']['head']) for m in look(p)['members']}) >= 4
    layout(p, 'family')
    p.locator('.avatar').nth(1).tap()
    assert look(p)['at'] == 1
    capture(p, name+'-lizard-family')
    p.locator('#finish').tap()
    p.locator('.preview').wait_for()
    layout(p, 'finish')
    p.locator('#dialog input').first.fill('초록 <b>&')
    p.locator('#dialog input').nth(1).fill('연못 가족')
    for k, size in (('포토카드', (1080, 1668)), ('가족 포스터', (1920, 1440)), ('종이인형', (1654, 2339)), ('배경 없이', (1280, 1840))):
        p.locator('.kinds button:has-text("%s")' % k).tap()
        p.wait_for_function("()=>{const i=document.querySelector('.preview');return i.complete&&i.naturalWidth>0&&!i.classList.contains('busy')}")
        if k == '종이인형':
            p.wait_for_function("document.querySelector('.preview').src.startsWith('blob:')", timeout=15000)
        with p.expect_download(timeout=15000) as d:
            p.locator('#save').tap()
        got = png(d.value.path())
        assert got[:2] == size and got[2] > 60_000, (k, got)
        assert re.fullmatch(r'lizard-closet-[a-z]+-[\w-]+\.png', d.value.suggested_filename), d.value.suggested_filename
        if OUT:
            d.value.save_as(Path(OUT)/(name+'-lizard-'+d.value.suggested_filename.split('-')[2]+'.png'))
    p.locator('.kinds button:has-text("가족 포스터")').tap(); p.locator('#link').tap()
    p.wait_for_function('copied.length===1')
    link, sender = p.evaluate('copied[0]'), look(p)
    assert '/play/lizard-closet/' in link
    # A friend opens it, sees the family and keeps it.
    q = new()
    q.goto(link)
    expect(q.locator('p.big')).to_have_text('연못 가족')
    layout(q, 'guest')
    q.locator('#bring').tap()
    q.wait_for_function('!location.hash')
    assert look(q)['members'] == sender['members'] and look(q)['set'] == sender['set']


def screens(new, name):
    # The daily concept is one of this game's own, and all four wishes earn a stamp.
    c = new(timezone_id='Asia/Seoul')
    c.clock.set_fixed_time('2026-12-29T03:00:00Z')
    c.goto(URL)
    today = c.evaluate("import('/src/lizard/sets.mjs').then(S=>S.conceptOf(S.dayNumber()).name[0])")
    expect(c.locator('#concept')).to_contain_text(today)
    c.locator('#concept').tap(); layout(c, 'concept')
    expect(c.locator('.wishes li')).to_have_count(4)
    c.locator('.wishes button').first.tap()
    expect(c.locator('#dialog')).not_to_be_visible()
    c.evaluate('''async()=>{const S=await import('/src/lizard/sets.mjs'),L=await import('/src/lizard/look.mjs');let show=L.freshShow(),l=show.members[0].look
      for(const w of S.conceptOf(S.dayNumber()).wishes)for(const [k,v] of Object.entries(w.fix))if(k in show.set)show.set[k]=v;else l=L.choose(l,k,v)
      show.members[0].look=l;location.hash='c='+L.encode(show)}''')
    c.locator('#bring').tap()
    expect(c.locator('#concept b')).to_have_text('4/4')
    expect(c.locator('#toast')).to_contain_text('스탬프')
    c.locator('#toast button').tap()
    expect(c.locator('.album [data-got="true"]')).to_have_count(1)

    # Tapping the lizard opens the matching list.
    k = new(1280, 800)
    k.goto(URL); drawn(k); layout(k, 'desktop')
    capture(k, name+'-lizard-desktop')
    if k.locator('#zoom').get_attribute('aria-pressed') == 'true':
        k.locator('#zoom').click()
    k.wait_for_function("document.querySelector('#view svg').getAttribute('viewBox').startsWith('0.0 0.0')")
    b = k.locator('#view').bounding_box()
    for tab, down in (('feet', .93), ('face', .38), ('extra', .16)):
        k.mouse.click(b['x']+b['width']*.5, b['y']+b['height']*down)
        expect(k.locator('[data-tab="%s"]' % tab)).to_have_attribute('aria-current', 'true')
    k.locator('[data-tab="body"]').focus(); k.keyboard.press('Enter')
    assert k.evaluate('document.activeElement.dataset.tab') == 'body'

    # Every size, light and dark, in both languages: nothing is cut, and every word is readable.
    for w, h, more in ((320, 568, {}), (844, 390, {}), (820, 1180, {}), (390, 664, {'color_scheme': 'dark', 'reduced_motion': 'reduce'})):
        s = new(w, h, **more)
        s.goto(URL); drawn(s)
        for _ in range(4):
            s.locator('#add').click()
        layout(s, '%dx%d' % (w, h))
        capture(s, '%s-lizard-%dx%d' % (name, w, h))
        assert not s.evaluate(CONTRAST), s.evaluate(CONTRAST)
        for b in ('#finish', '#closet', '#concept'):
            s.locator(b).click(); layout(s, '%dx%d %s' % (w, h, b))
            assert not s.evaluate(CONTRAST), (b, s.evaluate(CONTRAST))
            capture(s, '%s-lizard-%dx%d-%s' % (name, w, h, b[1:]))
            s.locator('#dialog-close').click()
    e = new(320, 568, locale='en-US')
    e.goto(BASE[:-3]+'/play/lizard-closet/')
    expect(e.locator('h1')).to_have_text('Lizard Closet')
    for tab in e.locator('#tabs button').evaluate_all('l=>l.map(b=>b.dataset.tab)'):
        go(e, tab)
        for sub in e.locator('#subs button').evaluate_all('l=>l.map(b=>b.dataset.sub)'):
            go(e, tab, sub); layout(e, 'en '+tab+'/'+sub)
            assert not re.search('[가-힣]', e.locator('main').inner_text()), sub
    for b in ('#finish', '#closet', '#concept'):
        e.locator(b).click(); layout(e, 'en '+b)
        assert not re.search('[가-힣]', e.locator('#dialog').inner_text()), b
        e.locator('#dialog-close').click()


PARTS = {'first': first, 'menus': menus, 'hints': hints, 'family': family, 'screens': screens}


def run(pw, engine, part_):
    browser = getattr(pw, engine).launch()
    lab = Lab(browser)
    PARTS[part_](lab, engine)
    lab.close()
    browser.close()
    print(engine, part_, 'ok', flush=True)


if __name__ == '__main__':
    if len(sys.argv) == 3:
        with sync_playwright() as pw:
            run(pw, *sys.argv[1:])
    else:
        jobs = [subprocess.Popen([sys.executable, __file__, e, x]) for e in sys.argv[1:] or ('chromium', 'webkit') for x in PARTS]
        sys.exit(max([job.wait() for job in jobs]))
