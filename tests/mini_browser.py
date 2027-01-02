"""Twenty-two games, one temporary profile per engine. Only the test browser controls the shuffle."""
from pathlib import Path
import json
import re
import os
from playwright.sync_api import sync_playwright, expect

# The published site, built with scripts/build.mjs. These readers use Korean, which lives under /ko.
ORIGIN = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:17649')
BASE = ORIGIN+'/ko'
OUT = os.getenv('QA_SHOTS')
GAMES = ('snake','sky-ray','solitaire','mines','pairs','bricks','acorn-peek','chirp-echo','forest-peddler','grove-slide','meadow-bloom','treetop-planks','berry-lock','firefly-wake','burrow-line','brook-cairns','life-ladder','tally-pads','leaf-heap','acorn-nudge','glade-sixes','picnic-trio')


FIREFLIES=[6,8,12,16,18]
MEADOW=('1521134355351215231132521322243352451143324332253345'
        '543322525233452515215324151414424454225522135111')


def capture(page, name):
    if OUT:
        page.screenshot(path=Path(OUT)/(name+'.png'),full_page=True)


def layout(p):
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url


def steady(p,texts=((),())):
    """The board keeps its place when the language changes or the score badge gets longer.

    Only redrawn text counts: right after a resize WebKit can keep the old height of the forest peddler's news.
    """
    board=p.locator('#mini-board')
    top=lambda:board.evaluate('b=>b.getBoundingClientRect().top+scrollY')
    tops=[]
    for long in texts:
        p.locator('#language').click()
        tops.append(top())
        for text in long:
            p.locator('#score').evaluate('(badge,text)=>{badge.textContent=text}',text)
            tops.append(top())
    assert max(tops)-min(tops)<1,(p.url,p.viewport_size,tops)


# The longest score badge a live round reaches, in English and in Korean.
LONG={'mines':('Flags 8 / 8 · 12:34','깃발 8 / 8 · 12:34'),'pairs':('7 / 8 pairs · 28 tries','7 / 8쌍 · 28회'),
  'solitaire':('48 / 52 · 288 moves','48 / 52 · 288수'),'bricks':('3 lives · 31 / 32','기회 3번 · 31 / 32'),
  'acorn-peek':('38 squirrels fed','다람쥐 38마리'),'grove-slide':('288 moves','288번 이동'),
  'meadow-bloom':('Moves 22 / 25','이동 22 / 25'),'treetop-planks':('Floor 30 · 60 pts','30층 · 60점'),
  'firefly-wake':('28 presses · least 6','28번 누름 · 최소 6번'),'burrow-line':('88 steps · 44 back','88걸음 · 되돌림 44'),
  'brook-cairns':('188 moves','188번 옮김'),'life-ladder':('38,888 pts','38,888점'),
  'tally-pads':('Pond 5/5 · +88 jumps','연못 5/5 · 88번 더'),
  'leaf-heap':('2,962 pts · 54 left','2,962점 · 남은 잎 54'),
  'acorn-nudge':('Yard 5/5 · 888 total','마당 5/5 · 모두 888번'),
  'glade-sixes':('20 empty','빈칸 20'),
  'picnic-trio':('14/15 trios','14/15 묶음')}


def still(browser,name):
    # Every game built on the shared page, including ones added later.
    games=[f.parent.name for f in sorted((Path(__file__).parents[1]/'play').glob('*/index.html')) if 'mini/common.mjs' in f.read_text()]
    assert set(GAMES)<=set(games),games
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},reduced_motion='reduce')
    p.set_default_timeout(5500)
    for game in games:
        p.goto(BASE+'/play/'+game+'/')
        p.locator('#mini-board').wait_for()
        for width in (*range(320,431,10),480,600,768,1280):
            p.set_viewport_size({'width':width,'height':844})
            layout(p)
            steady(p,[(text,) for text in LONG.get(game,())] or ((),()))
    p.close()
    print(name,'PASS the board stays put in both languages at every width in '+str(len(games))+' games',flush=True)


def shuffled(values, target):
    result=[]
    for i in range(len(values)-1,0,-1):
        j=values.index(target[i])
        assert j<=i
        result.append((j+0.5)/(i+1))
        values[i],values[j]=values[j],values[i]
    return result


def fixtures():
    # Arrange legal ace-to-king runs. The test still plays every draw and move.
    columns=[]
    for n in range(1,8):
        columns.extend(reversed(range(len(columns),len(columns)+n)))
    cards=columns+list(reversed(range(28,52)))
    safe=[k for k in range(49) if abs(k%7-3)>1 or abs(k//7-3)>1]
    bombs=[8,12,22,6,34,37,45,48]
    sequences={'solitaire':shuffled(list(range(52)),cards),
               # Keep the second berry away from the straight run used to check Best 1.
               'snake':[0.0],
               'mines':shuffled(safe,bombs+[k for k in safe if k not in bombs]),
               'pairs':[.99999]*15,
               # Eight squirrels, then a hedgehog once the warm-up is over.
               'acorn-peek':[.5,.9]*8+[.5,.05]+[.5,.9]*200,
               # Red, yellow, blue, then purple birds.
               'chirp-echo':[.1,.6,.35,.9]+[.1]*20,
               # A fixed walk away from the finished picture.
               'grove-slide':[.3,.7,.1,.9,.5]*20,
               # One fixed meadow, row by row, that a greedy run clears in 15 moves.
               'meadow-bloom':[(int(c)-.5)/5 for c in MEADOW],
               # The lock reads tangerine, grape, strawberry, green apple.
               'berry-lock':shuffled([1,2,3,4,5,6],[2,6,1,4,3,5]),
               # Five presses, around leaves 6, 8, 12, 16 and 18.
               'firefly-wake':[.5]+shuffled(list(range(25)),FIREFLIES+[k for k in range(25) if k not in FIREFLIES]),
               # One fixed meadow of soil and rocks; the test reads it from the board and digs it.
               'burrow-line':[.5]+[.3,.7,.1,.9,.5,.2,.8]*120,
               # One fixed riverbank; the test reads the cairns from the board and sorts them.
               'brook-cairns':[.3,.7,.1,.9,.5,.2,.8,.6,.4]*60,
               # The first two tiles are cells in one row; the rest land in fixed spots.
               'life-ladder':[.05,.5,.1,.5]+[.3,.5,.7,.2,.95,.6,.5,.4]*40,
               # Fixed pad numbers for the first tries; the test reads each pond from the board and crosses it.
               'tally-pads':[.3,.7,.1,.9,.5,.2,.8,.6,.4,.15,.85]*80,
               # One fixed heap; the test reads the leaves from the board and sweeps the biggest group each time.
               'leaf-heap':[.3,.7,.1,.9,.5,.2,.8,.6,.4,.15,.85,.05,.55]*20,
               # One fixed cloth; the test reads the tiles from the board and clears them.
               'picnic-trio':[.3,.7,.1,.9,.5,.2,.8,.6,.4,.15,.85,.05,.55]*20}
    return """(() => {
        const seq="""+json.dumps(sequences)+"""[location.pathname.split('/').at(-2)]
        if(!seq)return
        const original=Math.random
        Math.random=()=>seq.length?seq.shift():original()
    })()"""


def run(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.add_init_script(fixtures())
    tab=p.locator
    def action(a):
        return tab('[data-act="'+a+'"]:visible').first

    def pick(k):
        return tab('[data-pick="'+str(k)+'"]')

    def enter(game):
        p.goto(BASE+'/play/'+game+'/')
        tab('#mini-board').wait_for()
        layout(p)
        capture(p,name+'-'+game)

    p.goto(BASE+'/')
    assert tab('#games .mini-card').count()==len(GAMES)
    assert p.title()==tab('meta[property="og:title"]').get_attribute('content')
    assert '미니게임' in p.title()
    tab('#language').click()
    assert 'Mini Games' in p.title()
    tab('#language').click()
    # Covers far below the screen wait for a scroll, so each one is brought into view first.
    p.evaluate('''async()=>{ for (const img of document.images) { img.scrollIntoView(); await new Promise(requestAnimationFrame) } }''')
    p.wait_for_function('Array.from(document.images).every(img=>img.complete&&img.naturalWidth>0)')
    p.evaluate('scrollTo(0,0)')
    capture(p,name+'-home')
    for slug in GAMES:
        tab('a[href="play/'+slug+'/"]').tap()
        tab('#mini-board').wait_for()
        assert p.url==BASE+'/play/'+slug+'/'
        tab('#language').click()
        assert tab('html').get_attribute('lang')=='en'
        tab('.tools a').click()
        assert p.url==ORIGIN+'/#games'
        # The button works once the page's script has run.
        p.wait_for_load_state()
        tab('#language').click()
        p.wait_for_url(BASE+'/#games')

    enter('snake')
    tab('#sound').click()
    action('start').tap()
    expect(tab('#score')).to_contain_text('1개')
    p.keyboard.press('p')
    tab('#pause').wait_for()
    tab('#language').click()
    assert '1' in tab('#score').inner_text()
    action('resume').click()
    tab('dialog').wait_for()
    capture(p,name+'-result')
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    assert not tab('#pause').is_visible()
    assert not tab('#controls').is_visible()
    action('new').click()
    expect(tab('#score')).to_contain_text('0')
    action('up').tap()
    expect(action('pause')).to_be_visible()
    p.reload()
    expect(tab('#best')).to_contain_text('1')
    tab('#language').click()

    enter('sky-ray')
    pos=action('start').bounding_box()
    for _ in range(2):
        p.touchscreen.tap(pos['x']+pos['width']/2,pos['y']+pos['height']/2)
        p.wait_for_timeout(200)
    assert not tab('#pause').is_visible()
    tab('#mini-board').tap()
    action('pause').click()
    action('resume').click()
    p.keyboard.press('Space')
    tab('dialog').wait_for()
    tab('dialog .primary').tap()
    expect(action('start')).to_be_visible()

    enter('bricks')
    p.keyboard.press('Space')
    expect(tab('#score')).to_contain_text('1 / 32')
    p.keyboard.press('p')
    tab('#pause').wait_for()
    action('resume').click()
    p.keyboard.press('ArrowLeft')
    action('new').click()
    expect(tab('#score')).to_contain_text('0 / 32')

    enter('pairs')
    pick(0).tap()
    pick(1).tap()
    pick(2).tap()
    expect(tab('#score')).to_contain_text('1회')
    expect(tab('.up')).to_have_count(0)
    for i in range(8):
        pick(i).click()
        pick(i+8).click()
    expect(tab('#outcome')).to_contain_text('성공')
    capture(p,name+'-won')
    tab('dialog .primary').click()
    expect(tab('#best')).to_contain_text('9회')
    p.reload()
    expect(tab('#best')).to_contain_text('9회')

    enter('mines')
    action('flag-mode').tap()
    pick(8).tap()
    action('open').tap()
    pick(24).tap()
    assert pick(8).inner_text()=='⚑'
    assert pick(24).inner_text()==''
    capture(p,name+'-opened')
    pick(8).press('f')
    pick(8).click()
    expect(tab('#outcome')).to_contain_text('지뢰')
    p.reload()
    pick(24).press('Enter')
    for i in range(49):
        if i not in (8,12,22,6,34,37,45,48) and not tab('dialog').is_visible():
            pick(i).click()
    expect(tab('#outcome')).to_contain_text('성공')

    enter('solitaire')
    action('hint').tap()
    assert tab('.suggest').count()==2
    pick('c0:0').tap()
    pick('h0').tap()
    action('undo').tap()
    expect(tab('#score')).to_contain_text('0 / 52')
    # Keyboard, then ordinary button actions for the entire remaining deck.
    for i in range(52):
        if i<28:
            col=next(j for j in range(7) if i<(j+1)*(j+2)//2)
            index=(col+1)*(col+2)//2-i-1
            pick('c'+str(col)+':'+str(index)).press('Enter')
        else:
            action('draw').press('Enter')
            pick('w').press('Enter')
        pick('h'+str(i//13)).press('Enter')
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('52 / 52')
    tab('dialog .primary').tap()
    assert tab('.cover').count()==21

    p.set_viewport_size({'width':320,'height':568})
    for slug in GAMES:
        enter(slug)
        tab('#language').click()
        p.evaluate("document.documentElement.style.fontSize='21px'")
        layout(p)
        tab('#language').click()
    p.set_viewport_size({'width':844,'height':390})
    for slug in GAMES:
        enter(slug)
        for element in ['#mini-board','#controls']:
            box=tab(element).bounding_box()
            assert not box or box['y']+box['height']<=390, (slug,box)
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.goto(BASE+'/play/pairs/')
    tab('#warning').wait_for()
    pick(0).tap()
    pick(8).tap()
    expect(tab('#score')).to_contain_text('1 / 8')
    assert not errors,errors
    p.close()
    print(name, 'PASS all twenty-two games, UI, results, new rounds, records and blocked storage',flush=True)


def acorn(browser,name):
    # A paused page clock replaces the sixty-second wait with exact steps.
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.add_init_script(fixtures())
    p.clock.install(time=1_000_000)
    p.clock.pause_at(1_000_500)
    tab=p.locator
    clock=lambda: tab('.grove .clock b').inner_text()
    p.goto(BASE+'/play/acorn-peek/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('.hole.squirrel')).to_have_count(1)
    expect(tab('#help')).to_contain_text('가운데')
    tab('[data-pick="0"]').tap()
    p.keyboard.press('Digit9')
    p.clock.run_for(3000)
    assert clock()=='1:00', 'nothing moves before the first input'
    expect(tab('[data-act="start"]:visible')).to_have_count(1)
    expect(tab('.hole.squirrel')).to_have_count(1)
    capture(p,name+'-acorn-ready')
    tab('[data-pick="4"]').tap()
    expect(tab('#score')).to_contain_text('1마리')
    tab('[data-pick="4"]').tap()
    expect(tab('#score')).to_contain_text('1마리')
    # The fake animation clock may start up to half a second behind performance.now().
    p.clock.run_for(1600)
    running=clock()
    assert running in ('0:59','0:58'), running
    p.keyboard.press('p')
    tab('#pause').wait_for()
    p.clock.run_for(5000)
    assert clock()==running, 'paused time stays'
    tab('#language').click()
    expect(tab('#score')).to_contain_text('1 squirrel')
    expect(tab('#help')).to_contain_text('hedgehog')
    tab('[data-act="resume"]:visible').first.click()
    for _ in range(40):
        if tab('.hole.squirrel').count(): break
        p.clock.run_for(100)
    slot=int(tab('.hole.squirrel').first.get_attribute('data-pick'))
    p.keyboard.press('Digit'+str(slot+1))
    expect(tab('#score')).to_contain_text('2 squirrels')
    for _ in range(120):
        if tab('.hole.hedgehog').count(): break
        p.clock.run_for(100)
    before=clock()
    tab('.hole.hedgehog').first.tap()
    after=clock()
    to=lambda v:int(v.split(':')[0])*60+int(v.split(':')[1])
    assert to(before)-to(after)==3,(before,after)
    expect(tab('.hole.ouch')).to_have_count(1)
    capture(p,name+'-acorn-running')
    p.clock.run_for(61000)
    tab('dialog').wait_for()
    expect(tab('#outcome')).to_contain_text('Game over')
    expect(tab('#result')).to_contain_text('2 squirrels')
    capture(p,name+'-acorn-result')
    tab('#inspect').click()
    assert not tab('#controls').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0 squirrels')
    expect(tab('#best')).to_contain_text('2 squirrels')
    assert clock()=='1:00'
    p.reload()
    expect(tab('#best')).to_contain_text('2 squirrels')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('2마리')
    tab('#mini-board').focus()
    p.keyboard.press('Space')
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    # Keyboard focus stays on the bush when starting and after a pause.
    tab('.bottom [data-act="new"]').click()
    tab('[data-pick="4"]').focus()
    p.keyboard.press('Enter')
    expect(tab('#score')).to_contain_text('1')
    assert p.evaluate('document.activeElement.dataset.pick')=='4'
    p.keyboard.press('p')
    tab('#pause').wait_for()
    p.keyboard.press('p')
    assert p.evaluate('document.activeElement.dataset.pick')=='4'
    assert not errors,errors
    p.close()
    print(name,'PASS acorn peek first tap, keys, pause, hedgehog, result, new round and record',flush=True)


def chirp(browser,name):
    # A paused page clock plays each song in exact steps.
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.add_init_script(fixtures())
    p.clock.install(time=1_000_000)
    p.clock.pause_at(1_000_500)
    tab=p.locator
    bird=lambda k:tab('[data-pick="'+str(k)+'"]')
    def wait_turn():
        for _ in range(200):
            if tab('.chorus').get_attribute('data-mode')=='echo': return
            p.clock.run_for(100)
        raise AssertionError('the song never ended')
    p.goto(BASE+'/play/chirp-echo/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('.bird')).to_have_count(4)
    expect(tab('#help')).to_contain_text('같은 순서')
    p.clock.run_for(3000)
    expect(tab('.bird.lit')).to_have_count(0)
    expect(tab('#score')).to_contain_text('0음')
    capture(p,name+'-chirp-ready')
    tab('[data-act="start"]:visible').tap()
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    bird(0).tap()
    seen=set()
    for _ in range(40):
        p.clock.run_for(50)
        seen.update(tab('.bird.lit').evaluate_all('l=>l.map(b=>b.dataset.pick)'))
    assert seen=={'0'},seen
    wait_turn()
    expect(tab('#score')).to_contain_text('0음')
    expect(tab('#help')).to_contain_text('1 / 1')
    bird(0).tap()
    expect(tab('#score')).to_contain_text('1음')
    expect(bird(0)).to_have_class(re.compile('lit'))
    capture(p,name+'-chirp-running')
    p.clock.run_for(400)
    p.keyboard.press('p')
    tab('#pause').wait_for()
    mode=tab('.chorus').get_attribute('data-mode')
    p.clock.run_for(5000)
    assert tab('.chorus').get_attribute('data-mode')==mode,'paused song stays'
    tab('#language').click()
    expect(tab('#score')).to_contain_text('1 note')
    tab('[data-act="resume"]:visible').first.click()
    wait_turn()
    expect(tab('#help')).to_contain_text('1 / 2')
    p.keyboard.press('Digit1')
    p.keyboard.press('Digit3')
    expect(tab('#score')).to_contain_text('2 notes')
    wait_turn()
    bird(3).tap()
    # The mistake shows first, then the result opens away from the finger.
    expect(tab('.bird.miss')).to_have_count(1)
    assert not tab('dialog').is_visible()
    assert p.url==ORIGIN+'/play/chirp-echo/'
    p.clock.run_for(800)
    tab('dialog').wait_for()
    expect(tab('#outcome')).to_contain_text('Game over')
    expect(tab('#result')).to_contain_text('2 notes')
    expect(tab('.bird.miss')).to_have_count(1)
    expect(tab('.bird.want')).to_have_count(1)
    capture(p,name+'-chirp-result')
    tab('#inspect').click()
    assert not tab('#controls').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0 notes')
    expect(tab('#best')).to_contain_text('2 notes')
    expect(tab('.bird.miss')).to_have_count(0)
    p.reload()
    expect(tab('#best')).to_contain_text('2 notes')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('2음')
    # Keyboard: Space starts, focus stays on a bird through a pause.
    tab('#mini-board').focus()
    p.keyboard.press('Space')
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    wait_turn()
    bird(0).focus()
    p.keyboard.press('Enter')
    expect(tab('#score')).to_contain_text('1음')
    assert p.evaluate('document.activeElement.dataset.pick')=='0'
    p.keyboard.press('p')
    tab('#pause').wait_for()
    p.keyboard.press('p')
    assert p.evaluate('document.activeElement.dataset.pick')=='0'
    # Switching tabs fires blur and visibilitychange; focus still returns to the bird.
    p.evaluate("dispatchEvent(new Event('blur'))")
    p.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    tab('#pause').wait_for()
    p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
    p.keyboard.press('p')
    assert p.evaluate('document.activeElement.dataset.pick')=='0'
    # Holding Enter on a wrong bird must not press the result buttons.
    wait_turn()
    bird(3).focus()
    p.keyboard.down('Enter')
    p.clock.run_for(800)
    tab('dialog').wait_for()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('dialog')).to_be_visible()
    expect(tab('#result')).to_contain_text('1음')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    tab('[data-act="start"]:visible').click()
    wait_turn()
    bird(0).tap()
    expect(tab('#score')).to_contain_text('1음')
    assert not errors,errors
    p.close()
    print(name,'PASS chirp echo first press, song, keys, pause, mistake, result, new round and record',flush=True)



def peddler(browser,name):
    # Every roll is 0.5 unless the test queues others: all goods on sale, middle prices, no news.
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.add_init_script("(() => { window.__rand=[]; Math.random=()=>window.__rand.length?window.__rand.shift():.5 })()")
    tab=p.locator
    rolls=lambda values:p.evaluate('q=>{window.__rand=q}',values)
    act=lambda a:tab('#mini-board [data-act="'+a+'"]')
    good=lambda k:tab('.good[data-pick="'+str(k)+'"]')
    town=lambda k:tab('.town[data-pick="'+str(k)+'"]')
    view=lambda:tab('.peddler').get_attribute('data-view')
    def go(k,values=()):
        act('go').tap()
        rolls(list(values))
        town(k).tap()
    p.goto(BASE+'/play/forest-peddler/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('.good')).to_have_count(8)
    expect(tab('#score')).to_have_text('1 / 30일')
    expect(tab('.purse')).to_contain_text('5,500')
    expect(tab('#help')).to_contain_text('싸게 사서')
    # Today's news sits above the market and the travel button is on the first screen.
    assert tab('#help').bounding_box()['y']<tab('#mini-board').bounding_box()['y']
    box=act('go').bounding_box()
    assert box['y']+box['height']<=844,box
    capture(p,name+'-peddler-ready')
    good(7).tap()
    assert view()=='trade'
    expect(tab('.amount output')).to_have_text('74개')
    act('minus').tap()
    act('ok').tap()
    expect(tab('#help')).to_contain_text('솔방울 73개를 샀어요')
    expect(tab('.purse')).to_contain_text('29')
    expect(good(7).locator('.own')).to_have_text('73')
    # A crash on pinecones in Pine Grove, then a rush for them in Mushroom Hollow.
    news=lambda up:[.9]+[.9]*7+[.5]*8+[.1,.9,.1 if up else .9,.99]
    good(7).tap()
    act('ok').tap()
    go(5,news(False))
    expect(tab('#score')).to_have_text('2 / 30일')
    expect(tab('#help')).to_contain_text('솔방울')
    expect(good(7)).to_contain_text('아주 싸요')
    good(7).tap()
    act('ok').tap()
    expect(good(7).locator('.own')).to_have_text('100')
    capture(p,name+'-peddler-market')
    go(1,news(True))
    expect(good(7)).to_contain_text('아주 비싸요')
    tab('#language').click()
    expect(tab('#score')).to_have_text('Day 3 / 30')
    expect(tab('.purse')).to_contain_text('Purse')
    tab('#language').click()
    # The news above the board wraps differently per language; the board stays put.
    for width in (320,375,390):
        p.set_viewport_size({'width':width,'height':844})
        steady(p,((),()))
    good(7).tap()
    act('ok').tap()
    expect(tab('#help')).to_contain_text('10,700')
    # The fox gang: no toll from a light purse, so run and get caught.
    good(6).tap()
    expect(act('max')).to_be_disabled()
    act('ok').tap()
    act('go').tap()
    rolls([.01])
    town(3).tap()
    assert view()=='event'
    expect(tab('.scene')).to_contain_text('여우')
    capture(p,name+'-peddler-fox')
    rolls([.9])
    act('run').tap()
    expect(tab('#help')).to_contain_text('떨어뜨렸어요')
    assert view()=='market'
    good(6).tap()
    act('ok').tap()
    go(0)
    act('bank').tap()
    assert view()=='bank'
    act('ok').tap()
    expect(tab('#help')).to_contain_text('빚을 모두 갚았어요')
    expect(tab('.purse .owe')).to_have_count(0)
    # Repaid principal can be borrowed back. Take a little, enough for the cart offer below.
    act('borrow').tap()
    expect(tab('.amount output')).to_have_text('5,500')
    for _ in range(5):
        act('minus-big').tap()
    act('ok').tap()
    expect(tab('#help')).to_contain_text('도토리 500개를 빌렸어요')
    act('back').tap()
    # A quick second tap where a village was must not press the cart offer that replaced it.
    cart=[.2,.5]
    go(1,cart)
    assert view()=='event'
    box=act('take').bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    act('skip').tap()
    act('go').tap()
    under=[k for k in range(6) if k!=1 and (lambda b:b['x']<=x<=b['x']+b['width'] and b['y']<=y<=b['y']+b['height'])(town(k).bounding_box())]
    assert under,(x,y)
    rolls(cart)
    p.touchscreen.tap(x,y)
    p.touchscreen.tap(x,y)
    assert view()=='event'
    expect(tab('.purse')).to_contain_text('/100')
    p.wait_for_timeout(400)
    act('skip').tap()
    # Holding Enter opens the village list but does not pick a village.
    act('go').focus()
    day=tab('#score').inner_text()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    assert view()=='travel'
    expect(tab('#score')).to_have_text(day)
    act('back').press('Enter')
    # A game in progress asks before starting over.
    p.once('dialog',lambda d:d.dismiss())
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_have_text(day)
    # Keyboard: focus follows each view change.
    focused=lambda key:p.evaluate('k=>document.activeElement.dataset[k]',key)
    good(7).focus()
    p.keyboard.press('Enter')
    assert view()=='trade' and focused('act')=='ok'
    p.keyboard.press('Enter')
    assert view()=='market' and focused('pick')=='7'
    good(0).focus()
    p.keyboard.press('Enter')
    assert focused('act')=='buy'
    act('back').focus()
    p.keyboard.press('Enter')
    assert view()=='market' and focused('pick')=='0'
    act('go').focus()
    p.keyboard.press('Enter')
    assert p.evaluate('document.activeElement.classList.contains("town")')
    p.keyboard.press('Enter')
    assert view()=='market'
    assert p.evaluate('document.activeElement.classList.contains("good")')
    # Sell up and settle the loan taken back above so the closing books show a win.
    if not act('bank').count():
        go(0)
    for k in range(8):
        if good(k).locator('.own').inner_text():
            good(k).tap()
            act('ok').tap()
    act('bank').tap()
    act('ok').tap()
    expect(tab('.purse .owe')).to_have_count(0)
    act('back').tap()
    while act('go').count():
        act('go').tap()
        tab('.town:enabled').first.tap()
    expect(tab('#score')).to_have_text('30 / 30일')
    expect(tab('#help')).to_contain_text('마지막 장날')
    cash=int(tab('.purse dd').first.inner_text().replace(',',''))
    # A held Enter that closes the books must not press Play again.
    act('finish').focus()
    p.keyboard.down('Enter')
    tab('dialog').wait_for()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_have_text('도토리 '+format(cash,',')+'개')
    capture(p,name+'-peddler-result')
    tab('#inspect').click()
    expect(tab('.ledger')).to_contain_text('남은 도토리')
    assert not p.evaluate('document.getElementById("mini-board").inert'),'the ledger stays readable'
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_have_text('1 / 30일')
    expect(tab('#best')).to_contain_text(format(cash,','))
    p.reload()
    expect(tab('#best')).to_contain_text(format(cash,','))
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    good(7).tap()
    act('ok').tap()
    expect(good(7).locator('.own')).to_have_text('74')
    go(2)
    p.once('dialog',lambda d:d.accept())
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_have_text('1 / 30일')
    assert not errors,errors
    p.close()
    print(name,'PASS forest peddler trading, travel, news, fox, bank, keyboard, 30 days, record and blocked storage',flush=True)

def solve(tiles):
    """Shortest list of tiles to press, found by breadth-first search over the 3×3 layouts."""
    goal=(1,2,3,4,5,6,7,8,0)
    start=tuple(tiles)
    back={start:None}
    queue=[start]
    for layout_ in queue:
        if layout_==goal:
            path=[]
            while back[layout_]:
                layout_,tile=back[layout_]
                path.append(tile)
            return path[::-1]
        b=layout_.index(0)
        for n in (b-3,b+3,b-1 if b%3 else -1,b+1 if b%3<2 else -1):
            if 0<=n<9:
                nxt=list(layout_)
                nxt[b],nxt[n]=nxt[n],0
                nxt=tuple(nxt)
                if nxt not in back:
                    back[nxt]=(layout_,layout_[n])
                    queue.append(nxt)
    raise AssertionError('unsolvable '+str(tiles))


def grove(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.add_init_script(fixtures())
    tab=p.locator
    tile=lambda n:tab('[data-pick="'+str(n)+'"]')
    def tiles():
        spots=tab('.piece[data-pick]').evaluate_all('l=>l.map(b=>[Number(b.dataset.at),Number(b.dataset.pick)])')
        board=[0]*9
        for spot,n in spots:
            board[spot]=n
        return board
    def arrow(board,n):
        b,k=board.index(0),board.index(n)
        return {b+1:'ArrowLeft',b-1:'ArrowRight',b+3:'ArrowUp',b-3:'ArrowDown'}[k]
    p.goto(BASE+'/play/grove-slide/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('.piece[data-pick]')).to_have_count(8)
    expect(tab('#help')).to_contain_text('같은 줄')
    expect(tab('#score')).to_contain_text('0번 이동')
    first=tiles()
    p.wait_for_timeout(600)
    assert tiles()==first,'nothing moves before the first press'
    capture(p,name+'-grove-ready')
    moves=0
    # A tile off the gap's row and column stays put and says why.
    b=first.index(0)
    off=next(n for k,n in enumerate(first) if n and k//3!=b//3 and k%3!=b%3)
    tile(off).tap()
    expect(tab('#help')).to_contain_text(str(off)+'번 조각')
    # The tile itself answers, so small screens with large text see why it stayed.
    expect(tile(off)).to_have_class(re.compile('stuck'))
    tile(off).tap()
    expect(tile(off)).to_have_class(re.compile('stuck'))
    # The red frame is drawn above the picture so it shows without motion.
    assert 'rgb(217, 83, 74)' in tile(off).locator('.art').evaluate("a=>getComputedStyle(a,'::after').boxShadow")
    expect(tab('#score')).to_contain_text('0번 이동')
    assert tiles()==first
    # Touch, then language switch keeps the board.
    board=tiles()
    n=solve(board)[0]
    tile(n).tap()
    moves+=1
    expect(tab('#score')).to_contain_text('1번 이동')
    capture(p,name+'-grove-running')
    expect(tab('.piece.stuck')).to_have_count(0)
    board=tiles()
    tab('#language').click()
    expect(tab('#score')).to_contain_text('1 move')
    assert tiles()==board
    expect(tab('#help')).to_contain_text('of 8 tiles in place')
    tab('#language').click()
    # Keyboard: Enter on a focused tile keeps focus on it, then arrows and digits.
    n=solve(board)[0]
    tile(n).focus()
    p.keyboard.press('Enter')
    moves+=1
    expect(tab('#score')).to_contain_text(str(moves)+'번 이동')
    assert p.evaluate('document.activeElement.dataset.pick')==str(n)
    board=tiles()
    n=solve(board)[0]
    p.keyboard.press(arrow(board,n))
    moves+=1
    expect(tab('#score')).to_contain_text(str(moves)+'번 이동')
    board=tiles()
    n=solve(board)[0]
    # A held Enter on a focused tile slides it once.
    tile(n).focus()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    moves+=1
    expect(tab('#score')).to_contain_text(str(moves)+'번 이동')
    board=tiles()
    n=solve(board)[0]
    # A held key slides once.
    p.keyboard.down('Digit'+str(n))
    p.keyboard.down('Digit'+str(n))
    p.keyboard.up('Digit'+str(n))
    moves+=1
    expect(tab('#score')).to_contain_text(str(moves)+'번 이동')
    path=solve(tiles())
    for n in path[:-1]:
        tile(n).click()
    moves+=len(path)
    assert not tab('dialog').is_visible()
    # Holding Enter on the last tile opens the result and keeps it open.
    tile(path[-1]).focus()
    p.keyboard.down('Enter')
    tab('dialog').wait_for()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text(str(moves)+'번 이동')
    assert tiles()==[1,2,3,4,5,6,7,8,0]
    expect(tab('.piece.done')).to_have_count(1)
    capture(p,name+'-grove-result')
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0번 이동')
    expect(tab('#best')).to_contain_text(str(moves)+'번')
    assert tiles()!=[1,2,3,4,5,6,7,8,0]
    p.reload()
    expect(tab('#best')).to_contain_text(str(moves)+'번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text(str(moves)+' moves')
    tab('#language').click()
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    board=tiles()
    tile(solve(board)[0]).tap()
    expect(tab('#score')).to_contain_text('1번 이동')
    assert not errors,errors
    p.close()
    print(name,'PASS grove slide first press, off-line tile, keys, language, win, new round, record and blocked storage',flush=True)


def flood(cells,color):
    seen={0}
    queue=[0]
    for i in queue:
        for n in (i-10,i+10,i-1 if i%10 else -1,i+1 if i%10<9 else -1):
            if 0<=n<100 and n not in seen and cells[n]==cells[0]:
                seen.add(n)
                queue.append(n)
    if color is None:
        return seen
    out=list(cells)
    for i in seen:
        out[i]=color
    return out


def greedy(cells):
    """The colors a greedy run picks: the biggest patch next, lowest color on ties."""
    picks=[]
    while len(flood(cells,None))<100:
        best=max((c for c in range(1,6) if c!=cells[0]),key=lambda c:(len(flood(flood(cells,c),None)),-c))
        cells=flood(cells,best)
        picks.append(best)
    return picks


def meadow(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    color=lambda c:tab('#mini-board [data-pick="'+str(c)+'"]')
    cells=lambda:[int(c) for c in tab('.meadow').get_attribute('data-cells')]
    p.goto(BASE+'/play/meadow-bloom/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('.swatch[data-pick]')).to_have_count(5)
    first=cells()
    assert first==[int(c) for c in MEADOW]
    plan=greedy(first)
    limit=len(plan)+2
    expect(tab('#score')).to_contain_text('이동 0 / '+str(limit))
    expect(tab('#help')).to_contain_text('왼쪽 위')
    p.wait_for_timeout(600)
    assert cells()==first,'nothing changes before the first press'
    capture(p,name+'-meadow-ready')
    # The patch color is not a move and says why, on the button itself too.
    color(first[0]).tap()
    expect(tab('#help')).to_contain_text('이미')
    expect(color(first[0])).to_have_class(re.compile('stuck'))
    expect(tab('#score')).to_contain_text('이동 0 /')
    assert cells()==first
    moves=0
    def play(how):
        nonlocal moves
        c=greedy(cells())[0]
        how(c)
        moves+=1
        expect(tab('#score')).to_contain_text('이동 '+str(moves)+' /')
        return c
    play(lambda c:color(c).tap())
    expect(tab('#help')).to_contain_text('남은 이동')
    expect(tab('.swatch.stuck')).to_have_count(0)
    capture(p,name+'-meadow-running')
    board=cells()
    tab('#language').click()
    expect(tab('#score')).to_contain_text('Moves 1 / '+str(limit))
    expect(tab('#help')).to_contain_text('moves left')
    assert cells()==board
    tab('#language').click()
    # Enter on a focused color keeps focus on it.
    def enter(c):
        color(c).focus()
        p.keyboard.press('Enter')
    c=play(enter)
    assert p.evaluate('document.activeElement.dataset.pick')==str(c)
    # A held number key and a held Enter each pick once.
    def digit(c):
        p.keyboard.down('Digit'+str(c))
        p.keyboard.down('Digit'+str(c))
        p.keyboard.up('Digit'+str(c))
    play(digit)
    def held(c):
        color(c).focus()
        for _ in range(3):
            p.keyboard.down('Enter')
        p.keyboard.up('Enter')
    play(held)
    p.keyboard.press('Numpad'+str(greedy(cells())[0]))
    moves+=1
    expect(tab('#score')).to_contain_text('이동 '+str(moves)+' /')
    rest=greedy(cells())
    for c in rest[:-1]:
        color(c).click()
    moves+=len(rest)
    assert not tab('dialog').is_visible()
    # Holding Enter on the last color opens the result and keeps it open.
    color(rest[-1]).focus()
    p.keyboard.down('Enter')
    tab('dialog').wait_for()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('dialog')).to_be_visible()
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('이동 '+str(moves)+' / '+str(limit))
    assert moves==len(plan)
    assert len(set(cells()))==1
    capture(p,name+'-meadow-result')
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('이동 0 /')
    expect(tab('#best')).to_contain_text(str(moves)+'번')
    assert len(set(cells()))==5
    p.reload()
    expect(tab('#best')).to_contain_text(str(moves)+'번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text(str(moves)+' moves')
    tab('#language').click()
    # Running out of moves ends the round without touching the best score.
    # On a small screen the result dialog opens right under the flower buttons.
    p.set_viewport_size({'width':320,'height':568})
    a,b=[c for c in range(1,6) if c!=cells()[0]][:2]
    left=int(re.search(r'/ (\d+)',tab('#score').inner_text()).group(1))
    for k in range(left-1):
        color(a if k%2==0 else b).click()
    assert not tab('dialog').is_visible()
    # A quick second tap on the last move must not press the result dialog that opens under the finger.
    last=color(a if (left-1)%2==0 else b)
    p.evaluate('scrollTo(0,1e5)')
    p.wait_for_timeout(100)
    box=last.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/meadow-bloom/'
    expect(tab('#outcome')).to_contain_text('끝')
    # Only the result dialog adds the patch size, so the badge stays on one line and the finished board stays put.
    expect(tab('#result')).to_contain_text('칸')
    expect(tab('#score')).to_have_text('이동 '+str(left)+' / '+str(left))
    expect(tab('#mini-board .swatch:disabled')).to_have_count(5)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text(str(moves)+'번')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('이동 0 /')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    color(greedy(cells())[0]).tap()
    expect(tab('#score')).to_contain_text('이동 1 /')
    assert not errors,errors
    p.close()
    print(name,'PASS meadow bloom first press, same color, keys, language, win, loss, new round, record and blocked storage',flush=True)


def planks(browser,name):
    # A paused page clock moves the plank in exact frames, so each drop lands where the test aims.
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.clock.install(time=1_000_000)
    p.clock.pause_at(1_000_500)
    tab=p.locator
    yard=tab('#mini-board .yard')
    read=lambda k:float(yard.get_attribute('data-'+k))

    def align(offset):
        # Run the clock until the moving plank sits `offset` from the plank below.
        for _ in range(400):
            gap=read('top')+offset-read('x')
            if abs(gap)<=2.5: return
            ahead=gap*read('dir')>0
            ms=abs(gap)/read('speed')*1000 if ahead else 60
            p.clock.run_for(max(4,int(ms*.8)) if ms>12 else 4)
        raise AssertionError('plank never lined up')

    p.goto(BASE+'/play/treetop-planks/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(yard).to_have_count(1)
    expect(tab('#score')).to_contain_text('0층 · 0점')
    expect(tab('#help')).to_contain_text('누르')
    still=read('x')
    p.clock.run_for(3000)
    assert read('x')==still,'nothing moves before the first input'
    expect(tab('[data-act="start"]:visible')).to_have_count(1)
    capture(p,name+'-planks-ready')
    yard.tap()
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    expect(tab('#score')).to_contain_text('0층')
    p.clock.run_for(500)
    assert read('x')!=still,'the first press starts the plank'
    align(0)
    p.keyboard.press('Space')
    expect(tab('#score')).to_contain_text('1층 · 2점')
    expect(tab('#help')).to_contain_text('딱')
    p.keyboard.press('p')
    tab('#pause').wait_for()
    paused=read('x')
    p.clock.run_for(3000)
    assert read('x')==paused,'a paused plank stays'
    tab('#language').click()
    expect(tab('#score')).to_contain_text('Floor 1 · 2 pts')
    tab('[data-act="resume"]:visible').first.click()
    align(30)
    yard.tap()
    expect(tab('#score')).to_contain_text('Floor 2 · 3 pts')
    expect(tab('#help')).to_contain_text('trim')
    capture(p,name+'-planks-running')
    # A full miss ends the round; a quick second tap where the dialog opened does not press it.
    align(-(read('w')+20))
    box=yard.bounding_box()
    yard.tap()
    tab('dialog').wait_for()
    expect(tab('#outcome')).to_contain_text('Game over')
    expect(tab('#result')).to_contain_text('3 pts')
    capture(p,name+'-planks-result')
    primary=tab('dialog .primary').bounding_box()
    p.touchscreen.tap(primary['x']+primary['width']/2,primary['y']+primary['height']/2)
    p.keyboard.press('Enter')
    assert tab('dialog').is_visible(),'the dialog ignores presses right after it opens'
    p.clock.run_for(900)
    tab('dialog .primary').tap()
    assert not tab('dialog').is_visible()
    expect(tab('#score')).to_contain_text('Floor 0 · 0 pts')
    expect(tab('#best')).to_contain_text('3 points')
    p.reload()
    expect(tab('#best')).to_contain_text('3 points')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('3점')
    # Keyboard only: Enter on the focused plank starts and drops, focus stays, a held Space drops once.
    yard.focus()
    p.keyboard.press('Enter')
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    assert p.evaluate('document.activeElement.dataset.pick')=='0'
    align(0)
    p.keyboard.down('Space')
    for _ in range(5):
        p.keyboard.down('Space')
    p.keyboard.up('Space')
    expect(tab('#score')).to_contain_text('1층 · 2점')
    p.keyboard.press('p')
    tab('#pause').wait_for()
    p.keyboard.press('p')
    assert p.evaluate('document.activeElement.dataset.pick')=='0'
    # Climb to the treehouse: thirty floors win and keep the higher best.
    for _ in range(29):
        align(0)
        p.keyboard.press('ArrowDown')
    tab('dialog').wait_for()
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('30층 · 60점')
    expect(tab('#summary')).to_contain_text('60점')
    p.clock.run_for(900)
    tab('#inspect').click()
    assert not tab('#controls').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#best')).to_contain_text('60점')
    # Review fix: a Space held through a miss never presses Play again, even after the hold.
    yard.tap()
    align(30)
    yard.tap()
    align(-(read('w')+20))
    p.keyboard.down('Space')
    tab('dialog').wait_for()
    for _ in range(4):
        p.keyboard.down('Space')
    p.clock.run_for(900)
    for _ in range(4):
        p.keyboard.down('Space')
    p.keyboard.up('Space')
    assert tab('dialog').is_visible(),'a held Space does not press the result dialog'
    tab('#inspect').click()
    tab('.bottom [data-act="new"]').click()
    # Review fix: the start button and hint stay on the first screen of a desktop and a short phone.
    for size in ({'width':1280,'height':800},{'width':375,'height':667}):
        p.set_viewport_size(size)
        bottom=p.evaluate("document.querySelector('#help').getBoundingClientRect().bottom")
        assert bottom<=size['height'],(size,bottom)
    p.set_viewport_size({'width':390,'height':844})
    # Review fix: the down arrow still drops after a mouse press on another button.
    tab('#sound').click()
    p.keyboard.press('ArrowDown')
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    tab('#sound').click()
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    yard.tap()
    align(0)
    yard.tap()
    expect(tab('#score')).to_contain_text('1층 · 2점')
    assert not errors,errors
    p.close()
    print(name,'PASS treetop planks first press, perfect and trimmed drops, pause, language, miss, held dialog, keys, win, record and blocked storage',flush=True)


def berry(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    fruit=lambda c:tab('#mini-board [data-pick="'+str(c)+'"]')
    act=lambda a:tab('#mini-board [data-act="'+a+'"]')
    rows=lambda:tab('.lock').get_attribute('data-rows')
    p.goto(BASE+'/play/berry-lock/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(fruit(1)).to_be_visible()
    expect(tab('#mini-board [data-pick]')).to_have_count(6)
    expect(tab('#score')).to_contain_text('시도 0 / 8')
    expect(tab('#help')).to_contain_text('4개')
    assert tab('.lock').get_attribute('data-secret') is None
    p.wait_for_timeout(600)
    assert rows()=='','nothing changes before the first press'
    capture(p,name+'-berry-ready')
    # A fruit is used once per guess, a short guess is not checked, erase takes the last fruit back.
    fruit(1).tap()
    expect(tab('#help')).to_contain_text('1 / 4')
    fruit(1).tap()
    expect(tab('#help')).to_contain_text('이미')
    expect(fruit(1)).to_have_attribute('aria-label','1 · 딸기 · 골랐어요')
    act('check').tap()
    expect(tab('#help')).to_contain_text('먼저')
    expect(tab('#score')).to_contain_text('시도 0 / 8')
    act('erase').tap()
    expect(tab('#help')).to_contain_text('4개')
    for c in (1,2,3,5):
        fruit(c).tap()
    act('check').tap()
    expect(tab('#score')).to_contain_text('시도 1 / 8')
    expect(tab('#help')).to_contain_text('자리까지 맞음 0, 열매만 맞음 2')
    assert rows()=='1235:02'
    capture(p,name+'-berry-running')
    tab('#language').click()
    expect(tab('#score')).to_contain_text('Try 1 / 8')
    expect(tab('#help')).to_contain_text('7 tries left')
    assert rows()=='1235:02'
    tab('#language').click()
    # Number keys pick, a held key picks once, Backspace erases and Enter checks from the board.
    tab('#mini-board').focus()
    p.keyboard.down('Digit2')
    p.keyboard.down('Digit2')
    p.keyboard.up('Digit2')
    for k in ('Digit6','Digit5','Backspace','Digit1','Numpad3'):
        p.keyboard.press(k)
    expect(tab('#help')).to_contain_text('4 / 4')
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('#score')).to_contain_text('시도 2 / 8')
    assert rows()=='1235:02 2613:30'
    # Enter on a focused fruit adds it and keeps focus there.
    for c in (2,6,4,1):
        fruit(c).focus()
        p.keyboard.press('Enter')
    assert p.evaluate('document.activeElement.dataset.pick')=='1'
    act('check').click()
    expect(tab('#score')).to_contain_text('시도 3 / 8')
    assert rows().endswith('2641:22')
    assert not tab('dialog').is_visible()
    # A quick second tap on the last check must not press the result dialog that opens under the finger.
    for c in (2,6,1,4):
        fruit(c).tap()
    p.evaluate('scrollTo(0,1e5)')
    p.wait_for_timeout(100)
    box=act('check').bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/berry-lock/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('시도 4 / 8')
    assert tab('.lock').get_attribute('data-secret')=='2614'
    capture(p,name+'-berry-result')
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('시도 0 / 8')
    expect(tab('#best')).to_contain_text('4번')
    assert rows()==''
    p.reload()
    expect(tab('#best')).to_contain_text('4번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('4 tries')
    tab('#language').click()
    # Eight misses end the round, show the answer and keep the best score.
    p.set_viewport_size({'width':320,'height':568})
    for k in range(8):
        for c in (6,2,4,1):
            fruit(c).click()
        if k<7:
            act('check').click()
            expect(tab('#score')).to_contain_text('시도 '+str(k+1)+' / 8')
    assert not tab('dialog').is_visible()
    # Holding Enter on the last check opens the result and keeps it open.
    act('check').focus()
    p.keyboard.down('Enter')
    tab('dialog').wait_for()
    p.keyboard.down('Enter')
    p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('dialog')).to_be_visible()
    expect(tab('#outcome')).to_contain_text('끝')
    expect(tab('#result')).to_contain_text('정답 귤 · 포도 · 딸기 · 청사과')
    # The dialog and the board show the answer; the badge stays on one line, so the finished board stays put.
    expect(tab('#score')).to_have_text('시도 8 / 8')
    expect(tab('.lock .answer')).to_have_text('정답: 귤, 포도, 딸기, 청사과')
    assert tab('.lock').get_attribute('data-secret')=='2614'
    layout(p)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text('4번')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('시도 0 / 8')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    for c in (1,2,3,4):
        fruit(c).tap()
    act('check').tap()
    expect(tab('#score')).to_contain_text('시도 1 / 8')
    assert not errors,errors
    p.close()
    print(name,'PASS berry lock first press, used fruit, erase, keys, language, win, loss, new round, record and blocked storage',flush=True)



def cross(at):
    return [n for n in (at,at-5,at+5,at-1 if at%5 else -1,at+1 if at%5<4 else -1) if 0<=n<25]


def flip(lit,at):
    lit=list(lit)
    for n in cross(at):
        lit[n]=not lit[n]
    return lit


def wake(lit):
    """Fewest presses that wake every firefly: try each top row, then chase the dark leaves down."""
    best=None
    for mask in range(32):
        board,presses=list(lit),[]
        for c in range(5):
            if mask>>c&1:
                board=flip(board,c)
                presses.append(c)
        for r in range(1,5):
            for c in range(5):
                if not board[(r-1)*5+c]:
                    board=flip(board,r*5+c)
                    presses.append(r*5+c)
        if all(board) and (best is None or len(presses)<len(best)):
            best=presses
    return best


def firefly(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    leaf=lambda n:tab('#mini-board [data-pick="'+str(n)+'"]')
    lit=lambda:[c=='1' for c in tab('.glade').get_attribute('data-lit')]
    focused=lambda:p.evaluate('document.activeElement.dataset.pick')
    p.goto(BASE+'/play/firefly-wake/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(25)
    expect(tab('#score')).to_contain_text('0번 누름 · 최소 5번')
    expect(tab('#help')).to_contain_text('잠든 반딧불 17마리')
    expect(tab('#goal')).to_contain_text('위·아래·양옆')
    assert '위·아래·양옆' not in tab('#help').inner_text(),'the first hint does not repeat the goal'
    start=[True]*25
    for at in FIREFLIES:
        start=flip(start,at)
    assert lit()==start
    p.wait_for_timeout(600)
    assert lit()==start,'nothing changes before the first press'
    expect(leaf(12)).to_have_attribute('aria-label','3줄 3칸 · 잠듦')
    capture(p,name+'-firefly-ready')
    # A tap flips the leaf and its neighbors, the same tap again flips them back.
    leaf(6).tap()
    expect(tab('#score')).to_contain_text('1번 누름')
    assert lit()==flip(start,6)
    expect(tab('#help')).to_contain_text('깨어난 반딧불')
    capture(p,name+'-firefly-running')
    tab('#language').click()
    expect(tab('#score')).to_contain_text('1 press · least 5')
    expect(tab('#help')).to_contain_text('of 25 awake')
    assert lit()==flip(start,6)
    tab('#language').click()
    leaf(6).tap()
    expect(tab('#score')).to_contain_text('2번 누름')
    assert lit()==start
    # Arrows walk from the board to the middle leaf, a held Enter presses once and focus stays put.
    tab('#mini-board').focus()
    p.keyboard.press('ArrowDown')
    assert focused()=='12'
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('#score')).to_contain_text('3번 누름')
    assert lit()==flip(start,12)
    assert focused()=='12'
    p.keyboard.press('ArrowUp')
    p.keyboard.press('ArrowLeft')
    assert focused()=='6'
    p.keyboard.press('ArrowRight')
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('Space')
    expect(tab('#score')).to_contain_text('4번 누름')
    assert focused()=='6'
    for at in (8,16):
        leaf(at).tap()
    expect(tab('#score')).to_contain_text('6번 누름')
    assert not tab('dialog').is_visible()
    # A quick second tap on the last leaf must not press the result dialog that opens under the finger.
    leaf(18).scroll_into_view_if_needed()
    box=leaf(18).bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/firefly-wake/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('7번 누름 · 최소 5번')
    assert all(lit())
    capture(p,name+'-firefly-result')
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0번 누름')
    expect(tab('#best')).to_contain_text('7번')
    assert not all(lit())
    p.reload()
    expect(tab('#best')).to_contain_text('7번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('7 presses')
    tab('#language').click()
    # A new round on a narrow screen, solved in the fewest presses, lowers the best score.
    p.set_viewport_size({'width':320,'height':568})
    layout(p)
    plan=wake(lit())
    assert 4<=len(plan)<=6
    expect(tab('#score')).to_contain_text('최소 '+str(len(plan))+'번')
    for at in plan:
        leaf(at).click()
    tab('dialog').wait_for()
    expect(tab('#result')).to_contain_text('최소로')
    # Only the result dialog adds the praise, so the badge stays on one line and the finished board stays put.
    expect(tab('#score')).to_have_text(str(len(plan))+'번 누름 · 최소 '+str(len(plan))+'번')
    layout(p)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text(str(len(plan))+'번')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('0번 누름')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    leaf(0).tap()
    expect(tab('#score')).to_contain_text('1번 누름')
    assert not errors,errors
    p.close()
    print(name,'PASS firefly wake first press, flip back, keys, language, win, new round, record and blocked storage',flush=True)


def sides(at):
    return [n for n in (at-6,at+6,at-1 if at%6 else -1,at+1 if at%6<5 else -1) if 0<=n<36]


def dig(rock,path):
    """One tunnel from the end of path through every soil tile left, found by trying the tightest tile first."""
    path=list(path)
    soil=rock.count(False)
    def go():
        if len(path)==soil:
            return True
        free=lambda n:sum(1 for m in sides(n) if not rock[m] and m not in path)
        for n in sorted((n for n in sides(path[-1]) if not rock[n] and n not in path),key=free):
            path.append(n)
            if go():
                return True
            path.pop()
        return False
    assert go()
    return path


def burrow(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    tile=lambda n:tab('#mini-board [data-pick="'+str(n)+'"]')
    rock=lambda:[c=='1' for c in tab('.burrow').get_attribute('data-rock')]
    path=lambda:[int(n) for n in tab('.burrow').get_attribute('data-path').split(',')]
    arrow=lambda a,b:{-6:'ArrowUp',6:'ArrowDown',-1:'ArrowLeft',1:'ArrowRight'}[b-a]
    p.goto(BASE+'/play/burrow-line/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(36)
    rocks=rock()
    assert 3<=rocks.count(True)<=6
    soil=rocks.count(False)
    start=path()
    assert len(start)==1
    expect(tab('#score')).to_contain_text('0걸음 · 되돌림 0')
    expect(tab('#help')).to_contain_text('흙 '+str(soil-1)+'칸')
    line=tab('#score').bounding_box()['height']
    top=tab('#mini-board').bounding_box()['y']
    expect(tab('#help')).to_contain_text('두더지 옆 흙')
    goal=tab('#goal').inner_text()
    assert goal.split('.')[0] not in tab('#help').inner_text(),'the first hint does not repeat the goal'
    p.wait_for_timeout(600)
    assert path()==start,'nothing moves before the first tap'
    expect(tile(start[0])).to_have_attribute('aria-label',re.compile('두더지'))
    capture(p,name+'-burrow-ready')
    plan=dig(rocks,start)
    # A far tile only explains the rule, a tile beside the mole digs, the tile just dug steps back.
    far=next(n for n in range(36) if not rocks[n] and n not in sides(start[0]) and n!=start[0])
    tile(far).tap()
    expect(tab('#help')).to_contain_text('바로 옆')
    expect(tab('#score')).to_contain_text('0걸음')
    tile(plan[1]).tap()
    expect(tab('#score')).to_contain_text('1걸음')
    assert path()==plan[:2]
    expect(tab('#help')).to_contain_text('남은 흙')
    capture(p,name+'-burrow-running')
    tab('#language').click()
    expect(tab('#score')).to_contain_text('1 step · 0 back')
    expect(tab('#help')).to_contain_text('soil tiles left')
    assert path()==plan[:2]
    tab('#language').click()
    tile(plan[0]).tap()
    expect(tab('#score')).to_contain_text('2걸음 · 되돌림 1')
    expect(tab('#help')).to_contain_text('되돌아왔어요')
    assert path()==plan[:1]
    # Arrow keys dig from the mole; a held arrow digs one tile only.
    tab('#mini-board').focus()
    p.keyboard.press(arrow(plan[0],plan[1]))
    expect(tab('#score')).to_contain_text('3걸음')
    key=arrow(plan[1],plan[2])
    for _ in range(3):
        p.keyboard.down(key)
    p.keyboard.up(key)
    expect(tab('#score')).to_contain_text('4걸음')
    assert path()==plan[:3]
    # A held Enter on a tile digs once.
    tile(plan[3]).focus()
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('#score')).to_contain_text('5걸음')
    assert path()==plan[:4]
    for n in plan[4:-1]:
        tile(n).tap()
    assert not tab('dialog').is_visible()
    # Review fix: the step badge stays on one line in both languages, so the board never moves during a round.
    for _ in range(2):
        tab('#language').click()
        assert abs(tab('#score').bounding_box()['height']-line)<1,tab('#score').inner_text()
        assert abs(tab('#mini-board').bounding_box()['y']-top)<1
    # A quick second tap on the last tile must not press the result dialog that opens under the finger.
    tile(plan[-1]).scroll_into_view_if_needed()
    box=tile(plan[-1]).bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/burrow-line/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text(str(soil+1)+'걸음 · 되돌림 1')
    assert path()==plan
    capture(p,name+'-burrow-result')
    # The result dialog ignores presses for its short hold, then answers as usual.
    p.wait_for_timeout(400)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0걸음')
    expect(tab('#best')).to_contain_text('되돌아가기 1번')
    p.reload()
    expect(tab('#best')).to_contain_text('되돌아가기 1번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('1 step back')
    tab('#language').click()
    # A new round on a narrow screen, dug without stepping back, lowers the best score.
    p.set_viewport_size({'width':320,'height':568})
    layout(p)
    rocks=rock()
    plan=dig(rocks,path())
    for n in plan[1:-1]:
        tile(n).click()
    # Review fix: a quick second Enter on the last tile does not press Play again on the result dialog.
    tile(plan[-1]).focus()
    p.keyboard.press('Enter')
    p.wait_for_timeout(120)
    p.keyboard.press('Enter')
    p.wait_for_timeout(200)
    expect(tab('dialog')).to_be_visible()
    expect(tab('#result')).to_contain_text('걸음 · 한 번에 성공')
    # A win without a step back keeps the badge on one line too, so the finished board stays where it was.
    assert abs(tab('#score').bounding_box()['height']-line)<1,tab('#score').inner_text()
    layout(p)
    p.wait_for_timeout(600)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text('되돌아가기 0번')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('0걸음')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    plan=dig(rock(),path())
    tile(plan[1]).tap()
    expect(tab('#score')).to_contain_text('1걸음')
    assert not errors,errors
    p.close()
    print(name,'PASS burrow line first dig, far tile, step back, keys, language, win, new round, record and blocked storage',flush=True)


def sort_cairns(stacks):
    """Moves (from, to), counted from 0, that sort every cairn, found by trying each legal move in turn."""
    seen=set()
    moves=[]
    def go(st):
        if all(not x or len(x)==4 and len(set(x))==1 for x in st):
            return True
        key='|'.join(sorted(''.join(map(str,x)) for x in st))
        if key in seen:
            return False
        seen.add(key)
        for a,src in enumerate(st):
            if not src or len(src)==4 and len(set(src))==1:
                continue
            for b,dst in enumerate(st):
                if a==b or len(dst)>=4 or dst and dst[-1]!=src[-1] or not dst and len(set(src))==1:
                    continue
                dst.append(src.pop())
                moves.append((a,b))
                if go(st):
                    return True
                moves.pop()
                src.append(dst.pop())
        return False
    assert go([list(x) for x in stacks])
    return moves


def cairns(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    cairn=lambda n:tab('#mini-board [data-pick="'+str(n+1)+'"]')
    stacks=lambda:[[int(c) for c in x] for x in tab('.cairns').get_attribute('data-stacks').split(',')]
    p.goto(BASE+'/play/brook-cairns/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(7)
    start=stacks()
    assert [len(x) for x in start]==[4,4,4,4,4,0,0],start
    expect(tab('#score')).to_contain_text('0번 옮김')
    expect(tab('#help')).to_contain_text('맨 위 돌')
    goal=tab('#goal').inner_text()
    assert goal.split('.')[0] not in tab('#help').inner_text(),'the first hint does not repeat the goal'
    p.wait_for_timeout(600)
    assert stacks()==start,'nothing moves before the first tap'
    capture(p,name+'-cairns-ready')
    # An empty cairn only explains, a cairn lifts its top stone, a wrong cairn keeps it in hand.
    cairn(6).tap()
    expect(tab('#help')).to_contain_text('빈 돌탑에는')
    cairn(0).tap()
    expect(cairn(0)).to_have_attribute('aria-pressed','true')
    expect(tab('#help')).to_contain_text('1번 돌탑의')
    cairn(1).tap()
    expect(tab('#help')).to_contain_text('꽉 찼어요')
    expect(tab('#score')).to_contain_text('0번 옮김')
    capture(p,name+'-cairns-held')
    # The language changes and the stone stays in hand.
    tab('#language').click()
    expect(tab('#help')).to_contain_text('full')
    expect(cairn(0)).to_have_attribute('aria-pressed','true')
    tab('#language').click()
    cairn(5).tap()
    expect(tab('#score')).to_contain_text('1번 옮김')
    assert stacks()[5]==[start[0][-1]]
    # A stone of another color stays in hand on a cairn of a different color, and its own cairn puts it back.
    wrong=next(b for b in range(1,5) if start[b][-1]!=start[0][-1])
    cairn(wrong).tap()
    cairn(5).tap()
    expect(tab('#help')).to_contain_text('돌 위나 빈 돌탑')
    expect(cairn(wrong)).to_have_attribute('aria-pressed','true')
    cairn(wrong).tap()
    expect(cairn(wrong)).to_have_attribute('aria-pressed','false')
    expect(tab('#score')).to_contain_text('1번 옮김')
    # Undo puts it back and counts as a move.
    tab('[data-act="undo"]').tap()
    expect(tab('#score')).to_contain_text('2번 옮김')
    expect(tab('#help')).to_contain_text('한 수 되돌렸어요')
    assert stacks()==start
    # Number keys pick cairns; a held key picks once, Escape puts the stone back, Backspace undoes.
    tab('#mini-board').focus()
    for _ in range(3):
        p.keyboard.down('Digit2')
    p.keyboard.up('Digit2')
    expect(cairn(1)).to_have_attribute('aria-pressed','true')
    p.keyboard.press('Escape')
    expect(cairn(1)).to_have_attribute('aria-pressed','false')
    p.keyboard.press('Digit2')
    p.keyboard.press('Digit7')
    expect(tab('#score')).to_contain_text('3번 옮김')
    p.keyboard.press('Backspace')
    expect(tab('#score')).to_contain_text('4번 옮김')
    assert stacks()==start
    # A held Enter on a focused cairn picks once.
    cairn(2).focus()
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(cairn(2)).to_have_attribute('aria-pressed','true')
    cairn(2).press('Enter')
    expect(cairn(2)).to_have_attribute('aria-pressed','false')
    plan=sort_cairns(start)
    for a,b in plan[:-1]:
        cairn(a).tap()
        cairn(b).tap()
    assert not tab('dialog').is_visible()
    # A quick second tap on the last cairn must not press the result dialog that opens under the finger.
    a,b=plan[-1]
    cairn(a).tap()
    cairn(b).scroll_into_view_if_needed()
    box=cairn(b).bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/brook-cairns/'
    expect(tab('#outcome')).to_contain_text('성공')
    total=len(plan)+4
    expect(tab('#result')).to_contain_text(str(total)+'번 옮김')
    capture(p,name+'-cairns-result')
    p.wait_for_timeout(400)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0번 옮김')
    expect(tab('#best')).to_contain_text(str(total)+'번')
    p.reload()
    expect(tab('#best')).to_contain_text(str(total)+'번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text(str(total)+' moves')
    tab('#language').click()
    # A new round on a narrow screen, sorted straight with the keyboard, lowers the best score.
    p.set_viewport_size({'width':320,'height':568})
    layout(p)
    plan=sort_cairns(stacks())
    tab('#mini-board').focus()
    for a,b in plan[:-1]:
        p.keyboard.press('Digit'+str(a+1))
        p.keyboard.press('Digit'+str(b+1))
    a,b=plan[-1]
    p.keyboard.press('Digit'+str(a+1))
    # A quick second Enter on the last cairn does not press Play again on the result dialog.
    cairn(b).focus()
    p.keyboard.press('Enter')
    p.wait_for_timeout(120)
    p.keyboard.press('Enter')
    p.wait_for_timeout(200)
    expect(tab('dialog')).to_be_visible()
    expect(tab('#result')).to_contain_text(str(len(plan))+'번 옮김')
    layout(p)
    p.wait_for_timeout(600)
    p.set_viewport_size({'width':390,'height':844})
    if len(plan)<total:
        expect(tab('#best')).to_contain_text(str(len(plan))+'번')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('0번 옮김')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    a,b=sort_cairns(stacks())[0]
    cairn(a).tap()
    cairn(b).tap()
    expect(tab('#score')).to_contain_text('1번 옮김')
    assert not errors,errors
    p.close()
    print(name,'PASS brook cairns first lift, wrong cairn, undo, keys, language, win, new round, record and blocked storage',flush=True)

def slid(grid,way):
    """The board after one slide, before the new tile lands, and the points it earns. Ways: left, up, right, down."""
    out,points=[0]*16,0
    for k in range(4):
        spots=[(k*4+j,j*4+k,k*4+3-j,(3-j)*4+k)[way] for j in range(4)]
        row=[grid[at] for at in spots if grid[at]]
        packed=[]
        while row:
            n=row.pop(0)
            if row and row[0]==n:
                row.pop(0)
                n+=1
                points+=2**n
            packed.append(n)
        for at,n in zip(spots,packed):
            out[at]=n
    return out,points


# Serves the game with a chosen first board, for endings that take hundreds of slides to reach.
LAID="""import game from './life-ladder.mjs?plain'
const make=game.create
game.create=()=>{
  const s=make(),laid=window.LAID
  window.LAID=null
  if(!laid) return s
  const tiles=laid.grid.flatMap((n,at)=>n?[{id:-at-1,at,n}]:[])
  return Object.assign(s,{tiles,top:Math.max(...laid.grid),score:laid.score,moves:laid.moves})
}
export default game"""


def ladder(browser,name):
    context=browser.new_context(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p=context.new_page()
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.add_init_script(fixtures())
    tab=p.locator
    way=lambda i:tab('[data-pick="'+str(i)+'"]')
    KEYS=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']
    def grid():
        cells=[0]*16
        for at,n in tab('.being:not(.gone)').evaluate_all('l=>l.map(b=>[Number(b.dataset.at),Number(b.dataset.n)])'):
            assert not cells[at],'two tiles on one spot'
            cells[at]=n
        return cells
    def stroke(dx,dy,steps=6):
        box=tab('.field').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+dx,y+dy,steps=steps)
        p.mouse.up()
    score=lambda:int(re.sub(r'\D','',tab('#score').inner_text()))
    def check(before,points,i):
        """Exactly one slide happened: the tiles went where the rules say and one new tile landed."""
        after,earned=slid(before,i)
        now=grid()
        added=[at for at in range(16) if now[at]!=after[at]]
        assert len(added)==1 and not after[added[0]] and now[added[0]] in (1,2),(before,i,now)
        assert score()==points+earned,(before,i,score())
        return now
    def movable(cells,but=()):
        return next(i for i in (0,3,2,1) if i not in but and slid(cells,i)[0]!=cells)

    p.goto(BASE+'/play/life-ladder/')
    tab('#mini-board').wait_for()
    layout(p)
    first=grid()
    assert len([n for n in first if n])==2
    expect(tab('#help')).to_contain_text('같은 그림 둘')
    expect(tab('#score')).to_have_text('0점')
    p.wait_for_timeout(600)
    assert grid()==first,'nothing moves before the first press'
    capture(p,name+'-ladder-ready')
    # A stroke slides the board once, however far it goes; a slip of a few pixels does nothing.
    stroke(6,4)
    assert grid()==first
    cells,points=first,0
    for i,(dx,dy) in ((2,(150,12)),(3,(-8,140)),(0,(-150,-10)),(1,(9,-140))):
        if slid(cells,i)[0]==cells: continue
        stroke(dx,dy,20)
        cells=check(cells,points,i)
        points=score()
    # A stroke that starts outside the tiles, on an arrow button, the ladder or the frame, moves nothing.
    for part in ('[data-pick="1"]','.ladder','#mini-board'):
        box=tab(part).first.bounding_box()
        for dy in (-120,90):
            p.mouse.move(box['x']+3,box['y']+3)
            p.mouse.down()
            p.mouse.move(box['x']+3,box['y']+3+dy,steps=5)
            p.mouse.up()
            assert grid()==cells,part
    # A release that got lost leaves no stroke behind for a pointer that is no longer down.
    tab('.field').evaluate('''f=>{
      const send=(type,x,buttons)=>f.dispatchEvent(new PointerEvent(type,{bubbles:true,isPrimary:true,pointerType:'mouse',button:0,buttons,clientX:x,clientY:300}))
      send('pointerdown',100,1); for(const x of [140,180,60]) send('pointermove',x,0)
      send('pointermove',200,1)
    }''')
    assert grid()==cells
    # A finger slides the tiles once, whatever the browser reports as pressed while it moves.
    i=movable(cells)
    tab('.field').evaluate('''(f,[x,y])=>{
      const send=(type,k)=>f.dispatchEvent(new PointerEvent(type,{bubbles:true,isPrimary:true,pointerType:'touch',button:0,buttons:0,clientX:200+k*x,clientY:300+k*y}))
      send('pointerdown',0); for(let k=1;k<9;k++) send('pointermove',k); send('pointerup',8)
    }''',[(-15,0),(0,-15),(15,0),(0,15)][i])
    cells=check(cells,points,i)
    points=score()
    # The arrow buttons, keys and WASD do the same; focus stays on the button.
    i=movable(cells)
    way(i).tap()
    cells=check(cells,points,i)
    points=score()
    i=movable(cells)
    way(i).focus()
    p.keyboard.press('Enter')
    cells=check(cells,points,i)
    points=score()
    assert p.evaluate('document.activeElement.dataset.pick')==str(i)
    # A held key slides once.
    i=movable(cells)
    p.keyboard.down(KEYS[i])
    p.keyboard.down(KEYS[i])
    p.keyboard.down(KEYS[i])
    p.keyboard.up(KEYS[i])
    cells=check(cells,points,i)
    points=score()
    i=movable(cells)
    p.keyboard.press('Key'+'AWDS'[i])
    cells=check(cells,points,i)
    points=score()
    # The tiles are as large as in the original game (about 106px in a wide window, 58px on a phone) or close to it,
    # and a wide window still shows the whole board with its ladder and buttons at once.
    for (width,height),least in {(1280,650):90,(1280,720):104,(1280,800):106,(1024,768):106,(1536,730):106,(1920,1080):106,
                                 (768,767):95,(768,768):95,(768,1024):100,(640,720):88,(390,844):75,(375,553):66,(320,568):58}.items():
        p.set_viewport_size({'width':width,'height':height})
        layout(p)
        tile=tab('.being span').first.evaluate('b=>b.offsetWidth')
        assert tile>=least,(width,height,tile)
        rows=tab('.field').bounding_box()
        assert rows['y']+rows['height']<=height,(width,height,rows)
        if width>=600:
            for part in ('#mini-board','#score','#help','.bottom') if width>height else ('#mini-board','#score'):
                box=tab(part).bounding_box()
                assert box['y']+box['height']<=height,(width,height,part)
        assert grid()==cells
    # Large text wraps the title between words, never inside one.
    p.evaluate("document.documentElement.style.fontSize='32px'")
    for width,height in ((1280,720),(760,700)):
        p.set_viewport_size({'width':width,'height':height})
        for _ in range(2):
            tab('#score').evaluate('(badge,text)=>{badge.textContent=text}','38,888 pts')
            layout(p)
            assert tab('h1').evaluate('h=>h.offsetHeight/parseFloat(getComputedStyle(h).lineHeight)')<2.1,(width,height)
            tab('#language').click()
    p.evaluate("document.documentElement.style.fontSize=''")
    p.set_viewport_size({'width':390,'height':844})
    # The language changes the words, not the round.
    tab('#language').click()
    assert grid()==cells
    expect(tab('#score')).to_have_text(re.compile('pts?$'))
    expect(tab('.rows li').first).to_have_text(re.compile('^Row 1: '))
    assert way(0).get_attribute('aria-label')=='Slide left'
    tab('#language').click()
    expect(tab('.rows li').first).to_have_text(re.compile('^1줄: '))
    # Play on: every slide follows the rules, and a blocked direction says so without a new tile.
    blocked=False
    for turn in range(60):
        stop=[i for i in range(4) if slid(cells,i)[0]==cells]
        if stop and not blocked:
            blocked=True
            p.keyboard.press(KEYS[stop[0]])
            assert grid()==cells
            assert score()==points
            expect(tab('#help')).to_contain_text(('왼쪽으로는','위로는','오른쪽으로는','아래로는')[stop[0]])
            expect(tab('.field')).to_have_class(re.compile('stuck'))
        i=movable(cells)
        p.keyboard.press(KEYS[i])
        if tab('dialog').is_visible(): break
        cells=check(cells,points,i)
        points=score()
        expect(tab('.field')).not_to_have_class(re.compile('stuck'))
    assert blocked
    top=max(cells)
    expect(tab('.rung svg')).to_have_count(top+1)
    capture(p,name+'-ladder-running')
    # A round this long asks before it is thrown away.
    asked=[]
    def answer(yes):
        def reply(box):
            asked.append(box.message)
            box.accept() if yes else box.dismiss()
        return reply
    if not tab('dialog').is_visible():
        p.once('dialog',answer(False))
        tab('.bottom [data-act="new"]').click()
        assert grid()==cells
        p.once('dialog',answer(True))
        tab('.bottom [data-act="new"]').click()
        assert len(asked)==2
        assert len([n for n in grid() if n])==2
        expect(tab('.being.gone')).to_have_count(0)
        expect(tab('#score')).to_have_text('0점')
    if name=='chromium':
        # A real finger on the board slides the tiles and leaves the page where it was.
        p.set_viewport_size({'width':390,'height':600})
        tab('.field').scroll_into_view_if_needed()
        cells,at=grid(),p.evaluate('scrollY')
        i=next(i for i in (1,3) if slid(cells,i)[0]!=cells)
        box=tab('.field').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        finger=context.new_cdp_session(p)
        touch=lambda kind,dy=0:finger.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y+dy}]})
        touch('touchStart')
        for k in range(1,9): touch('touchMove',k*(-15 if i==1 else 15))
        touch('touchEnd')
        p.wait_for_timeout(200)
        check(cells,0,i)
        assert p.evaluate('scrollY')==at
        # The same quick flick on the ladder scrolls the page and moves no tile.
        cells=grid()
        box=tab('.ladder').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        touch('touchStart')
        for k in range(1,9): touch('touchMove',k*(-30 if at<100 else 30))
        touch('touchEnd')
        p.wait_for_timeout(300)
        assert p.evaluate('scrollY')!=at
        assert grid()==cells
        p.set_viewport_size({'width':390,'height':844})
    p.close()

    # Endings, from boards laid out for them. The first page's rounds were never finished, so there is no record yet.
    p=context.new_page()
    p.set_default_timeout(5500)
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.route('**/src/mini/life-ladder.mjs',lambda r:r.fulfill(body=LAID,content_type='text/javascript'))
    tab=p.locator
    def lay(cells,points):
        p.add_init_script('window.LAID='+json.dumps({'grid':cells,'score':points,'moves':200}))
        p.goto(BASE+'/play/life-ladder/')
        tab('#mini-board').wait_for()
    def whole():
        """The result fits its dialog, in the middle of the window, in both languages and also on phones held sideways."""
        for width,height in ((844,390),(844,340),(667,375),(320,568),(1280,720),(1920,1080),(1024,768),(390,844)):
            p.set_viewport_size({'width':width,'height':height})
            for _ in range(2):
                assert p.evaluate('(d=>d.scrollHeight<=d.clientHeight&&d.getBoundingClientRect().bottom<=innerHeight&&Math.abs(d.getBoundingClientRect().left+d.getBoundingClientRect().right-innerWidth)<2)(document.querySelector("dialog"))'),(width,height)
                # The page behind the dialog is out of reach, so its language button is pressed from a script.
                tab('#language').evaluate('b=>b.click()')
    # Losing keeps the points, and a quick second press where the result opens is ignored. The mammoth has the longest line.
    lay([3,4,3,4, 4,3,4,3, 3,4,3,4, 6,7,9,0],4820)
    expect(tab('#best')).to_contain_text('—')
    tab('[data-pick="2"]').focus()
    p.keyboard.press('Enter')
    p.wait_for_timeout(120)
    p.keyboard.press('Enter')
    p.wait_for_timeout(200)
    expect(tab('dialog')).to_be_visible()
    expect(tab('#outcome')).to_contain_text('이번 판 끝')
    assert tab('#result').inner_text()=='매머드까지\n4,820점'
    assert tab('#summary').inner_text()=='빈칸도, 합칠 짝도 없어요.\n최고 기록 4,820점'
    capture(p,name+'-ladder-lost')
    whole()
    p.wait_for_timeout(600)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    assert len([n for n in grid() if n])==16
    expect(tab('#help')).to_contain_text('합칠 짝도 없어요')
    # A finished board ignores strokes and keys.
    ended=grid()
    stroke(150,0)
    p.keyboard.press('ArrowUp')
    assert grid()==ended
    tab('.bottom [data-act="new"]').click()
    expect(tab('#best')).to_contain_text('4,820점')
    assert len([n for n in grid() if n])==2
    # The astronaut wins and raises the record.
    lay([10,9,8,7, 10,1,0,0, 0,0,0,0, 0,0,0,0],18000)
    expect(tab('#help')).to_contain_text('사람 둘을 합치면 우주인')
    expect(tab('.rung svg')).to_have_count(11)
    capture(p,name+'-ladder-nearly')
    p.keyboard.press('ArrowUp')
    expect(tab('#outcome')).to_contain_text('성공')
    assert tab('#result').inner_text()=='우주인까지\n20,048점'
    capture(p,name+'-ladder-won')
    whole()
    p.wait_for_timeout(700)
    tab('dialog .primary').click()
    expect(tab('#best')).to_contain_text('20,048점')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('20,048 pts')
    p.wait_for_url(ORIGIN+'/play/life-ladder/')
    tab('#language').click()
    # A lower score later leaves the record alone.
    lay([3,4,3,4, 4,3,4,3, 3,4,3,4, 6,7,8,0],100)
    p.keyboard.press('ArrowRight')
    expect(tab('#result')).to_contain_text('100점')
    expect(tab('#summary')).to_contain_text('20,048점')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    lay([1,1,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],0)
    tab('#warning').wait_for()
    p.keyboard.press('ArrowLeft')
    expect(tab('#score')).to_have_text('4점')
    assert not errors,errors
    context.close()
    print(name,'PASS life ladder strokes, buttons, keys, blocked way, language, loss, win, new round, record and blocked storage',flush=True)


def hops(pads,at):
    """Pads the frog can reach from at: left, up, right, down, None off the pond."""
    n=pads[at]
    x,y=at%5,at//5
    return [y*5+x-n if x-n>=0 else None,(y-n)*5+x if y-n>=0 else None,
            y*5+x+n if x+n<5 else None,(y+n)*5+x if y+n<5 else None]


def crossing(pads,at):
    """The fewest pads from at to the flower, found breadth first."""
    back={at:None}
    queue=[at]
    for here in queue:
        if here==4:
            break
        for nxt in hops(pads,here):
            if nxt is not None and nxt not in back:
                back[nxt]=here
                queue.append(nxt)
    assert 4 in back,(pads,at)
    path=[4]
    while back[path[-1]] is not None:
        path.append(back[path[-1]])
    return path[::-1][1:]


WAYS=('ArrowLeft','ArrowUp','ArrowRight','ArrowDown')


def tally(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    pad=lambda n:tab('#mini-board [data-pick="'+str(n)+'"]')
    board=lambda:tab('#mini-board .pond')
    pads=lambda:[int(c) for c in board().get_attribute('data-pads').split(',')]
    at=lambda:int(board().get_attribute('data-at'))
    pond=lambda:int(board().get_attribute('data-pond'))
    way=lambda a,b:WAYS[hops(pads(),a).index(b)]
    p.goto(BASE+'/play/tally-pads/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(25)
    start=pads()
    assert at()==20 and start[4]==0 and pond()==0
    expect(tab('#score')).to_contain_text('연못 1/5 · 0번 더')
    expect(tab('#help')).to_contain_text('수만큼')
    expect(tab('.tally-head')).to_contain_text('최소 4번')
    p.wait_for_timeout(600)
    assert pads()==start and at()==20,'nothing moves before the first tap'
    assert tab('.reach').count()>=1
    # The flower pad is as square as every other pad (review 3: a shared class name squeezed it).
    sizes=[pad(n).bounding_box() for n in (3,4,9)]
    assert all(abs(b['width']-sizes[0]['width'])<1 and abs(b['height']-sizes[0]['height'])<1 for b in sizes),sizes
    capture(p,name+'-tally-ready')
    # A pad out of reach only explains; a lit pad takes the frog there.
    pad(4).tap()
    expect(tab('#help')).to_contain_text('못 가요')
    assert at()==20
    path=crossing(start,20)
    pad(path[0]).tap()
    expect(board()).to_have_attribute('data-at',str(path[0]))
    expect(tab('.tally-head')).to_contain_text('1번 뜀')
    # The language changes and the frog stays.
    tab('#language').click()
    expect(tab('.tally-head')).to_contain_text('1 jump')
    assert at()==path[0]
    tab('#language').click()
    # Undo goes back and counts.
    tab('[data-act="undo"]').tap()
    expect(board()).to_have_attribute('data-at','20')
    expect(tab('.tally-head')).to_contain_text('2번 뜀')
    expect(tab('#help')).to_contain_text('되돌렸어요')
    # A held arrow key jumps once, Backspace undoes.
    tab('#mini-board').focus()
    key=way(20,path[0])
    for _ in range(3):
        p.keyboard.down(key)
    p.keyboard.up(key)
    expect(board()).to_have_attribute('data-at',str(path[0]))
    expect(tab('.tally-head')).to_contain_text('3번 뜀')
    p.keyboard.press('Backspace')
    expect(board()).to_have_attribute('data-at','20')
    # A held Enter on a focused lit pad jumps once.
    pad(path[0]).focus()
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(board()).to_have_attribute('data-at',str(path[0]))
    expect(tab('.tally-head')).to_contain_text('5번 뜀')
    for n in path[1:]:
        pad(n).tap()
    expect(board()).to_have_attribute('data-pond','1')
    expect(tab('#help')).to_contain_text('연못 1 건넜어요')
    expect(tab('#score')).to_contain_text('연못 2/5 · 4번 더')
    capture(p,name+'-tally-next')
    for k in range(1,4):
        for n in crossing(pads(),20):
            pad(n).tap()
        expect(board()).to_have_attribute('data-pond',str(k+1))
    assert not tab('dialog').is_visible()
    # A quick second tap on the flower must not press the result dialog that opens under the finger.
    path=crossing(pads(),20)
    for n in path[:-1]:
        pad(n).tap()
    pad(4).scroll_into_view_if_needed()
    box=pad(4).bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/tally-pads/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('최소보다 4번 더')
    capture(p,name+'-tally-result')
    p.wait_for_timeout(400)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('연못 1/5 · 0번 더')
    expect(tab('#best')).to_contain_text('4번 더')
    p.reload()
    expect(tab('#best')).to_contain_text('4번 더')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('4 extra jumps')
    tab('#language').click()
    # A new round on a narrow screen, crossed at par with the keyboard, lowers the best score to 0.
    p.set_viewport_size({'width':320,'height':568})
    layout(p)
    tab('#mini-board').focus()
    for k in range(5):
        path=crossing(pads(),20)
        last=20
        for n in (path if k<4 else path[:-1]):
            p.keyboard.press(way(last,n))
            last=n
        if k<4:
            expect(board()).to_have_attribute('data-pond',str(k+1))
    # A quick second Enter on the flower does not press Play again on the result dialog.
    pad(4).focus()
    p.keyboard.press('Enter')
    p.wait_for_timeout(120)
    p.keyboard.press('Enter')
    p.wait_for_timeout(200)
    expect(tab('dialog')).to_be_visible()
    expect(tab('#result')).to_contain_text('모든 연못을 최소로')
    layout(p)
    p.wait_for_timeout(600)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text('0번 더')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('연못 1/5 · 0번 더')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    pad(crossing(pads(),20)[0]).tap()
    expect(tab('.tally-head')).to_contain_text('1번 뜀')
    assert not errors,errors
    p.close()
    print(name,'PASS tally pads first jump, far pad, undo, keys, language, five ponds, win, new round, record and blocked storage',flush=True)


def clump(leaves,at):
    """Every leaf joined to at through touching leaves of its kind, as in src/mini/leaf-heap.mjs."""
    if leaves[at]<0:
        return []
    seen={at}
    queue=[at]
    for here in queue:
        x,y=here%6,here//6
        for nx,ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
            n=ny*6+nx
            if 0<=nx<6 and 0<=ny<9 and n not in seen and leaves[n]==leaves[at]:
                seen.add(n)
                queue.append(n)
    return sorted(seen)


def swept(leaves,group):
    """The heap after a sweep: leaves fall down, empty columns close to the left."""
    cols=[[leaves[y*6+x] for y in range(9) if leaves[y*6+x]>=0 and y*6+x not in group] for x in range(6)]
    cols=[c for c in cols if c]+[[] for c in cols if not c]
    out=[-1]*54
    for x,col in enumerate(cols):
        for k,v in enumerate(reversed(col)):
            out[(8-k)*6+x]=v
    return out


def biggest(leaves):
    groups=[clump(leaves,i) for i in range(54)]
    return max(groups,key=len)


def leaf(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    spot=lambda n:tab('#mini-board [data-pick="'+str(n)+'"]')
    board=lambda:tab('#mini-board .heap')
    leaves=lambda:[int(c) for c in board().get_attribute('data-leaves').split(',')]
    cursor=lambda:int(board().get_attribute('data-cursor'))
    p.goto(BASE+'/play/leaf-heap/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(54)
    start=leaves()
    assert all(0<=k<=3 for k in start),start
    expect(tab('#score')).to_contain_text('0점 · 남은 잎 54')
    expect(tab('#help')).to_contain_text('2장 이상')
    p.wait_for_timeout(600)
    assert leaves()==start,'nothing moves before the first tap'
    # Leaves are square and at least 44px on a phone.
    box=spot(0).bounding_box()
    assert box['width']>=44 and abs(box['width']-box['height'])<1,box
    # The help that answers every tap starts on screen under the heap (review 1).
    help_box=tab('#help').bounding_box()
    assert help_box['y']+help_box['height']<=844,help_box
    capture(p,name+'-leaf-ready')
    # A lone leaf only explains.
    lone=next(i for i in range(54) if len(clump(start,i))==1)
    spot(lone).tap()
    expect(tab('#help')).to_contain_text('붙은 같은 잎이 없어요')
    assert leaves()==start
    # A group sweeps and scores n×(n−1).
    group=biggest(start)
    spot(group[0]).tap()
    total=len(group)*(len(group)-1)
    expect(tab('#score')).to_contain_text(str(total)+'점 · 남은 잎 '+str(54-len(group)))
    expect(tab('#help')).to_contain_text(str(len(group))+'장을 쓸어')
    # The language changes and the heap stays.
    now=leaves()
    tab('#language').click()
    expect(tab('#score')).to_contain_text(str(total)+' pts')
    assert leaves()==now
    tab('#language').click()
    # Arrow keys move the picker one leaf, even when held; Enter on the picked leaf sweeps its group.
    tab('#mini-board').focus()
    start_at=cursor()
    up,back=('ArrowUp','ArrowDown') if start_at>=6 else ('ArrowDown','ArrowUp')
    for _ in range(3):
        p.keyboard.down(up)
    p.keyboard.up(up)
    expect(board()).to_have_attribute('data-cursor',str(start_at-6 if start_at>=6 else start_at+6))
    p.keyboard.press(back)
    expect(board()).to_have_attribute('data-cursor',str(start_at))
    assert p.evaluate('document.activeElement.dataset.pick')==str(start_at)
    # Walk to a leaf of the biggest group and press Enter, held.
    group=biggest(leaves())
    target=group[0]
    while cursor()!=target:
        here=cursor()
        key='ArrowLeft' if target%6<here%6 else 'ArrowRight' if target%6>here%6 else 'ArrowUp' if target<here else 'ArrowDown'
        p.keyboard.press(key)
        expect(board()).not_to_have_attribute('data-cursor',str(here))
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    total+=len(group)*(len(group)-1)
    expect(tab('#score')).to_contain_text(str(total)+'점')
    # Sweep the biggest group until nothing is left to sweep; a quick second tap on the last one does not press the result.
    while True:
        group=biggest(leaves())
        last=len(biggest(swept(leaves(),group)))<2
        total+=len(group)*(len(group)-1)
        if last:
            spot(group[0]).scroll_into_view_if_needed()
            box=spot(group[0]).bounding_box()
            x,y=box['x']+box['width']/2,box['y']+box['height']/2
            p.touchscreen.tap(x,y)
            p.wait_for_timeout(250)
            p.touchscreen.tap(x,y)
            p.wait_for_timeout(300)
            break
        spot(group[0]).tap()
        expect(tab('#score')).to_contain_text(str(total)+'점')
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/leaf-heap/'
    left=sum(1 for k in leaves() if k>=0)
    if left:
        expect(tab('#outcome')).to_contain_text('이번 판 끝')
        expect(tab('#result')).to_contain_text('남은 잎 '+str(left)+'장')
    expect(tab('#result')).to_contain_text(f'{total:,}점')
    capture(p,name+'-leaf-result')
    p.wait_for_timeout(400)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0점 · 남은 잎 54')
    expect(tab('#best')).to_contain_text(f'{total:,}점')
    p.reload()
    expect(tab('#best')).to_contain_text(f'{total:,}점')
    tab('#language').click()
    expect(tab('#best')).to_contain_text(f'{total:,} pts')
    tab('#language').click()
    # A heap of one kind on a narrow screen is swept at once: a win, 100 bonus and a higher best.
    p.set_viewport_size({'width':320,'height':568})
    p.add_init_script("Math.random=()=>.1")
    p.reload()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(54)
    spot(48).focus()
    p.keyboard.press('Enter')
    p.wait_for_timeout(120)
    p.keyboard.press('Enter')
    p.wait_for_timeout(200)
    expect(tab('dialog')).to_be_visible()
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('보너스 100점')
    expect(tab('#result')).to_contain_text('2,962점')
    layout(p)
    p.wait_for_timeout(600)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text('2,962점')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('0점 · 남은 잎 54')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    spot(48).tap()
    expect(tab('#score')).to_contain_text('2,962점')
    # On a short landscape screen the whole result dialog fits, buttons included (review 2).
    p.set_viewport_size({'width':844,'height':390})
    p.reload()
    # The heap itself as a Tab stop shows the picked leaf (review 2).
    tab('#mini-board').focus()
    p.keyboard.press('Tab')
    p.keyboard.press('Shift+Tab')
    assert p.evaluate('document.activeElement.id')=='mini-board'
    assert tab('.leaf.pick').evaluate('e=>getComputedStyle(e).outlineStyle')=='solid'
    spot(48).tap()
    expect(tab('dialog')).to_be_visible()
    assert tab('dialog').evaluate('d=>d.scrollHeight<=d.clientHeight'),tab('dialog').evaluate('d=>[d.scrollHeight,d.clientHeight]')
    assert not errors,errors
    p.close()
    print(name,'PASS leaf heap first tap, lone leaf, sweep, keys, language, round end, win, new round, record and blocked storage',flush=True)


STEP={'left':-1,'up':-7,'right':1,'down':7}
KEYS={'left':'ArrowLeft','up':'ArrowUp','right':'ArrowRight','down':'ArrowDown'}


def nudges(walls,holes,acorns,me):
    """The fewest ways to go that fill every hole, as the yards in src/mini/acorn-nudge.mjs are pushed."""
    start=(me,tuple(sorted(acorns)))
    back={start:None}
    queue=[start]
    for here in queue:
        at,a=here
        if all(i in holes for i in a):
            path=[]
            while back[here]:
                here,way=back[here]
                path.append(way)
            return path[::-1]
        for way,d in STEP.items():
            n=at+d
            if walls[n]:
                continue
            nxt=list(a)
            if n in a:
                b=n+d
                if walls[b] or b in a:
                    continue
                nxt=[b if i==n else i for i in a]
            key=(n,tuple(sorted(nxt)))
            if key not in back:
                back[key]=(here,way)
                queue.append(key)
    raise AssertionError((walls,holes,acorns,me))


def nudge(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    tab=p.locator
    cell=lambda n:tab('#mini-board [data-pick="'+str(n)+'"]')
    yard=lambda:tab('#mini-board .yard')
    me=lambda:int(yard().get_attribute('data-me'))
    def plan():
        y=yard()
        walls=[c=='1' for c in y.get_attribute('data-walls')]
        holes=[int(i) for i in y.get_attribute('data-holes').split(',')]
        acorns=[int(i) for i in y.get_attribute('data-acorns').split(',')]
        return nudges(walls,holes,acorns,me())
    def tap_way(way):
        cell(me()+STEP[way]).tap()
    p.goto(BASE+'/play/acorn-nudge/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-pick]')).to_have_count(49)
    expect(tab('#score')).to_contain_text('마당 1/5 · 모두 0번')
    expect(tab('#help')).to_contain_text('도토리를 밀어')
    expect(tab('.nudge-head')).to_contain_text('최소 6번')
    start=yard().get_attribute('data-acorns')
    p.wait_for_timeout(600)
    assert me()==23 and yard().get_attribute('data-acorns')==start,'nothing moves before the first tap'
    # Cells are at least 40px on a 390px phone, and the arrows under the yard are 44px tall.
    box=cell(24).bounding_box()
    assert box['width']>=40 and box['height']>=40,box
    assert tab('[data-act="up"]').bounding_box()['height']>=44
    # The help under the yard is on screen, so every tap's answer can be seen.
    help_box=tab('#help').bounding_box()
    assert help_box['y']+help_box['height']<=844,help_box
    capture(p,name+'-nudge-ready')
    # Up, right, then down twice lays the acorn on the bottom row, away from the hole: the help says so (review 1).
    for way in ('up','right','down','down'):
        tap_way(way)
    expect(tab('#help')).to_contain_text('되돌리기')
    tab('[data-act="reset"]').tap()
    expect(yard()).to_have_attribute('data-me','23')
    # A spot out of line only explains; the spot next door takes the squirrel there and pushes the acorn.
    cell(8).tap()
    expect(tab('#help')).to_contain_text('같은 줄')
    assert me()==23
    cell(24).tap()
    expect(yard()).to_have_attribute('data-me','24')
    expect(yard()).to_have_attribute('data-acorns','25')
    expect(tab('.nudge-head')).to_contain_text('1번')
    expect(tab('#help')).to_contain_text('도토리를 밀었어요')
    # The language changes and the yard stays.
    tab('#language').click()
    expect(tab('.nudge-head')).to_contain_text('1 move')
    assert me()==24
    tab('#language').click()
    # New game asks first once the squirrel has moved; saying no keeps the yard (review 2).
    p.once('dialog',lambda d:d.dismiss())
    tab('.bottom [data-act="new"]').click()
    expect(tab('.nudge-head')).to_contain_text('1번')
    assert me()==24
    # Undo pulls the acorn back; the arrow buttons move; start over returns to the beginning.
    tab('[data-act="undo"]').tap()
    expect(yard()).to_have_attribute('data-me','23')
    expect(yard()).to_have_attribute('data-acorns','24')
    expect(tab('#help')).to_contain_text('되돌렸어요')
    tab('[data-act="up"]').tap()
    tab('[data-act="left"]').tap()
    expect(yard()).to_have_attribute('data-me','15')
    tab('[data-act="reset"]').tap()
    expect(yard()).to_have_attribute('data-me','23')
    expect(tab('.nudge-head')).to_contain_text('0번')
    expect(tab('#help')).to_contain_text('처음부터')
    # A held arrow key moves once, Backspace undoes.
    tab('#mini-board').focus()
    for _ in range(3):
        p.keyboard.down('ArrowLeft')
    p.keyboard.up('ArrowLeft')
    expect(yard()).to_have_attribute('data-me','22')
    p.keyboard.press('Backspace')
    expect(yard()).to_have_attribute('data-me','23')
    # Yard 1 by taps.
    for way in plan():
        tap_way(way)
    expect(yard()).to_have_attribute('data-yard','1')
    expect(tab('#help')).to_contain_text('마당 1 끝')
    expect(tab('#score')).to_contain_text('마당 2/5 · 모두 6번')
    capture(p,name+'-nudge-next')
    # Yards 2 to 4 by keys, one wasted step in yard 2.
    p.keyboard.press('Backspace')
    expect(tab('#help')).to_contain_text('되돌릴')
    for k in range(1,4):
        ways=plan()
        if k==1:
            p.keyboard.press(KEYS[ways[0]])
            p.keyboard.press('Backspace')
        for way in ways:
            p.keyboard.press(KEYS[way])
        expect(yard()).to_have_attribute('data-yard',str(k+1))
    assert not tab('dialog').is_visible()
    # A quick second tap on the last spot must not press the result dialog that opens under the finger.
    ways=plan()
    tab('#mini-board').focus()
    for way in ways[:-1]:
        p.keyboard.press(KEYS[way])
    target=cell(me()+STEP[ways[-1]])
    target.scroll_into_view_if_needed()
    box=target.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/acorn-nudge/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('모두 109번')
    capture(p,name+'-nudge-result')
    p.wait_for_timeout(400)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('마당 1/5 · 모두 0번')
    expect(tab('#best')).to_contain_text('109번')
    p.reload()
    expect(tab('#best')).to_contain_text('109번')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('109 moves')
    tab('#language').click()
    # A worse round on a narrow screen keeps the best; a quick second Enter does not press Play again.
    p.set_viewport_size({'width':320,'height':568})
    layout(p)
    tab('#mini-board').focus()
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('ArrowRight')
    for k in range(5):
        ways=plan()
        for way in ways:
            p.keyboard.press(KEYS[way])
        if k<4:
            expect(yard()).to_have_attribute('data-yard',str(k+1))
        else:
            p.keyboard.press('Enter')
    p.wait_for_timeout(200)
    expect(tab('dialog')).to_be_visible()
    expect(tab('#result')).to_contain_text('모두 111번')
    layout(p)
    p.wait_for_timeout(600)
    p.set_viewport_size({'width':390,'height':844})
    expect(tab('#best')).to_contain_text('109번')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('마당 1/5 · 모두 0번')
    # A blocked store still lets the round run.
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    cell(24).tap()
    expect(tab('.nudge-head')).to_contain_text('1번')
    # On a short landscape screen the yard and its arrows fit, and so does the result dialog.
    p.set_viewport_size({'width':844,'height':390})
    p.reload()
    box=tab('#mini-board').bounding_box()
    assert box['y']+box['height']<=390,box
    assert not errors,errors
    p.close()
    print(name,'PASS acorn nudge first tap, far spot, push, undo, arrows, start over, keys, language, five yards, win, new round, record and blocked storage',flush=True)


def sow(given):
    """The one way to finish a glade board, by plain search."""
    cells=list(given)
    def fits(at,v):
        r,c=divmod(at,6)
        b0,c0=r//2*2,c//3*3
        return all(cells[r*6+k]!=v and cells[k*6+c]!=v and cells[(b0+k//3)*6+c0+k%3]!=v for k in range(6))
    def go():
        if 0 not in cells:
            return True
        at=cells.index(0)
        for v in range(1,7):
            if fits(at,v):
                cells[at]=v
                if go():
                    return True
                cells[at]=0
        return False
    assert go()
    return cells


def glade(browser,name):
    # A paused page clock makes the timer exact.
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.clock.install(time=1_000_000)
    p.clock.pause_at(1_000_500)
    tab=p.locator
    spot=lambda n:tab('#mini-board [data-pick="'+str(n)+'"]')
    field=lambda:tab('#mini-board .glade')
    cells=lambda:[int(c) for c in field().get_attribute('data-cells')]
    clock=lambda:tab('.glade-clock b').inner_text()
    p.goto(BASE+'/play/glade-sixes/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board .spot')).to_have_count(36)
    given=[int(c) for c in field().get_attribute('data-given')]
    answer=sow(given)
    expect(tab('#score')).to_contain_text('빈칸 20')
    expect(tab('#help')).to_contain_text('시작')
    expect(tab('#mini-board .seed')).to_have_count(0)
    p.clock.run_for(3000)
    assert clock()=='0:00','nothing moves before the first input'
    # Spots are at least 44px on a phone, and the help under the board starts on screen.
    box=spot(0).bounding_box()
    assert box['width']>=44 and abs(box['width']-box['height'])<2,box
    box=tab('[data-pick="101"]').bounding_box()
    assert box['height']>=44,box
    help_box=tab('#help').bounding_box()
    assert help_box['y']+help_box['height']<=844,help_box
    capture(p,name+'-glade-ready')
    # The first tap only uncovers the seeds and starts the clock.
    # An empty spot in a row that has a given seed.
    blank=next(i for i in range(36) if not given[i] and any(given[i//6*6:i//6*6+6]))
    spot(blank).tap()
    expect(tab('#mini-board .seed.fixed')).to_have_count(16)
    assert cells()==given
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    p.clock.run_for(2100)
    running=clock()
    assert running in ('0:01','0:02','0:03'),running
    # A seed that repeats in its row is marked in both spots and explained.
    row=blank//6
    twin=next(i for i in range(row*6,row*6+6) if given[i])
    # The same seed may also sit in the column or the bed: every spot that holds it there is marked too.
    rivals={i for i in range(36) if given[i]==given[twin] and (i//6==row or i%6==blank%6 or (i//12,i%6//3)==(blank//12,blank%6//3))}
    tab('[data-pick="'+str(100+given[twin])+'"]').tap()
    expect(tab('#mini-board .clash')).to_have_count(1+len(rivals))
    expect(tab('#help')).to_contain_text('가로줄')
    # Erase, then a given spot cannot change.
    tab('[data-pick="100"]').tap()
    expect(tab('#mini-board .clash')).to_have_count(0)
    spot(twin).tap()
    tab('[data-pick="101"]').tap()
    expect(tab('#help')).to_contain_text('바꿀 수 없어요')
    assert cells()==given
    # Pause with P: the clock stays and the board is covered.
    p.keyboard.press('p')
    tab('#pause').wait_for()
    paused=clock()
    p.clock.run_for(5000)
    assert clock()==paused,'paused time stays'
    tab('#language').click()
    expect(tab('#score')).to_contain_text('20 empty')
    tab('[data-act="resume"]:visible').first.click()
    tab('#language').click()
    # Keyboard: arrows walk the spots, held arrows move once, digits plant.
    spot(0).focus()
    plan=[i for i in range(36) if not given[i]]
    for at in plan[:10]:
        here=int(field().get_attribute('data-cursor'))
        while here!=at:
            key='ArrowUp' if at//6<here//6 else 'ArrowDown' if at//6>here//6 else 'ArrowLeft' if at%6<here%6 else 'ArrowRight'
            p.keyboard.press(key)
            expect(field()).not_to_have_attribute('data-cursor',str(here))
            here=int(field().get_attribute('data-cursor'))
        assert p.evaluate('document.activeElement.dataset.pick')==str(at)
        p.keyboard.press('Digit'+str(answer[at]))
    expect(tab('#score')).to_contain_text('빈칸 10')
    start=int(field().get_attribute('data-cursor'))
    side='ArrowLeft' if start%6 else 'ArrowRight'
    for _ in range(3):
        p.keyboard.down(side)
    p.keyboard.up(side)
    expect(field()).to_have_attribute('data-cursor',str(start-1 if start%6 else start+1))
    # Touch for the rest; a quick second tap on the last seed does not press the result dialog.
    for at in plan[10:-1]:
        spot(at).tap()
        tab('[data-pick="'+str(100+answer[at])+'"]').tap()
    expect(tab('#score')).to_contain_text('빈칸 1')
    p.clock.run_for(60000)
    spot(plan[-1]).tap()
    seed=tab('[data-pick="'+str(100+answer[plan[-1]])+'"]')
    box=seed.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    taken=clock()
    p.touchscreen.tap(x,y)
    p.clock.run_for(250)
    p.touchscreen.tap(x,y)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/glade-sixes/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text(taken)
    assert cells()==answer
    capture(p,name+'-glade-result')
    p.clock.run_for(700)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    assert not tab('#controls').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('빈칸 20')
    expect(tab('#best')).to_contain_text(taken)
    assert clock()=='0:00'
    p.reload()
    expect(tab('#best')).to_contain_text(taken)
    tab('#language').click()
    expect(tab('#best')).to_contain_text('Best '+taken)
    tab('#language').click()
    # Space starts too, and keyboard focus stays on the chosen spot after a pause.
    tab('#mini-board').focus()
    p.keyboard.press('Space')
    expect(tab('[data-act="pause"]:visible')).to_have_count(1)
    spot(3).focus()
    p.keyboard.press('p')
    tab('#pause').wait_for()
    p.keyboard.press('p')
    assert p.evaluate('document.activeElement.dataset.pick')=='3'
    # A quick double tap on a top tile takes only that tile, not the one it uncovers (review 2).
    top=tab('#mini-board button[data-z="2"]').first
    box=top.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(120)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('#mini-board .tray .full')).to_have_count(1)
    # On a short landscape screen the whole result dialog fits, buttons included (review 2).
    p.set_viewport_size({'width':844,'height':390})
    while not tab('dialog').is_visible():
        ks,tr=kinds(),tray()
        free=[int(e.get_attribute('data-pick')) for e in tab('#mini-board button[data-pick]').all()]
        safe=[i for i in free if tr.count(ks[i])<2] or free
        p.wait_for_timeout(360)
        tile(safe[0]).click()
    box=tab('dialog').bounding_box()
    assert box['y']>=0 and box['y']+box['height']<=390,box
    assert tab('dialog').evaluate('d=>d.scrollHeight<=d.clientHeight')
    tab('dialog .primary').click()
    p.set_viewport_size({'width':390,'height':844})
    # A narrow screen with large text still fits.
    p.set_viewport_size({'width':320,'height':568})
    p.evaluate("document.documentElement.style.fontSize='21px'")
    layout(p)
    p.evaluate("document.documentElement.style.fontSize=''")
    # A blocked store still lets the round run.
    p.set_viewport_size({'width':390,'height':844})
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    spot(0).tap()
    expect(tab('#mini-board .seed.fixed')).to_have_count(16)
    # High contrast keeps every spot outlined, given spots apart, and the picked spot visible on a repeat (review 2).
    p.emulate_media(forced_colors='active')
    style=lambda n,prop:spot(n).evaluate('(e,prop)=>getComputedStyle(e)[prop]',prop)
    fixed=next(i for i in range(36) if int(field().get_attribute('data-given')[i]))
    empty_at=next(i for i in range(36) if not int(field().get_attribute('data-cells')[i]))
    assert style(empty_at,'borderTopStyle')=='solid' and style(empty_at,'borderTopWidth')!='0px'
    assert style(fixed,'borderTopStyle')!=style(empty_at,'borderTopStyle') or style(fixed,'borderTopWidth')!=style(empty_at,'borderTopWidth')
    row_of=empty_at//6
    twin_at=next((i for i in range(row_of*6,row_of*6+6) if int(field().get_attribute('data-cells')[i])),None)
    if twin_at is not None:
        spot(empty_at).tap()
        tab('[data-pick="'+str(100+int(field().get_attribute('data-cells')[twin_at]))+'"]').tap()
        expect(spot(empty_at)).to_have_class(re.compile('clash'))
        assert style(empty_at,'outlineStyle')=='solid' and style(empty_at,'borderTopStyle')=='dashed'
        tab('[data-pick="100"]').tap()
    p.emulate_media(forced_colors='none')
    # On desktops the start button and the help under the board are on the first screen (review 1).
    for size in ({'width':1280,'height':720},{'width':1366,'height':768},{'width':1440,'height':900}):
        p.set_viewport_size(size)
        p.reload()
        for element in ['#controls','#help']:
            box=tab(element).bounding_box()
            assert box['y']+box['height']<=size['height'],(size,element,box)
    # On a short landscape screen the board, its seeds and the controls fit.
    p.set_viewport_size({'width':844,'height':390})
    p.reload()
    for element in ['#mini-board','#controls']:
        box=tab(element).bounding_box()
        assert box['y']+box['height']<=390,(element,box)
    assert not errors,errors
    p.close()
    print(name,'PASS glade sixes first tap, clash, erase, fixed spots, pause, language, keys, touch, win, new round, record and blocked storage',flush=True)

def basket_plan(spots,kinds,gone,tray):
    """An order of taps that clears the cloth without filling the basket, found by a depth-first search."""
    n=len(kinds)
    covers=lambda a,b:spots[a][2]>spots[b][2] and abs(spots[a][0]-spots[b][0])<2 and abs(spots[a][1]-spots[b][1])<2
    seen=set()
    def go(gone,tray):
        if all(gone):
            return []
        key=(tuple(gone),tuple(sorted(tray)))
        if key in seen:
            return None
        seen.add(key)
        free=[i for i in range(n) if not gone[i] and not any(not gone[j] and covers(j,i) for j in range(n))]
        free.sort(key=lambda i:-tray.count(kinds[i]))
        for i in free:
            k=kinds[i]
            nt=[x for x in tray if x!=k] if tray.count(k)==2 else tray+[k]
            if len(nt)>=7:
                continue
            ng=list(gone)
            ng[i]=True
            rest=go(ng,nt)
            if rest is not None:
                return [i]+rest
        return None
    return go(list(gone),list(tray))


def picnic(browser,name):
    p=browser.new_page(locale='ko-KR',viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda msg:msg.type=='error' and errors.append(msg.text))
    p.add_init_script(fixtures())
    tab=p.locator
    tile=lambda i:tab('#mini-board button[data-pick="'+str(i)+'"]')
    cloth=lambda:tab('#mini-board .picnic')
    kinds=lambda:[int(c) for c in cloth().get_attribute('data-kinds').split(',')]
    gone=lambda:[c=='1' for c in cloth().get_attribute('data-gone')]
    tray=lambda:[int(c) for c in (cloth().get_attribute('data-tray') or '').split(',') if c]
    p.goto(BASE+'/play/picnic-trio/')
    tab('#mini-board').wait_for()
    layout(p)
    expect(tab('#mini-board [data-at]')).to_have_count(45)
    spots=[tuple(int(e.get_attribute(a)) for a in ('data-x','data-y','data-z')) for e in tab('#mini-board [data-at]').all()]
    order=[int(e.get_attribute('data-at')) for e in tab('#mini-board [data-at]').all()]
    spots=[spots[order.index(i)] for i in range(45)]
    start=kinds()
    expect(tab('#score')).to_contain_text('0/15 묶음')
    expect(tab('#help')).to_contain_text('셋')
    p.wait_for_timeout(600)
    assert gone()==[False]*45,'nothing moves before the first tap'
    # Free tiles are buttons of at least 44px on a phone; covered tiles are only pictures.
    free=[int(e.get_attribute('data-pick')) for e in tab('#mini-board button[data-pick]').all()]
    assert 6<=len(free)<45,free
    box=tile(free[0]).bounding_box()
    assert box['width']>=44 and box['height']>=44,box
    help_box=tab('#help').bounding_box()
    assert help_box['y']+help_box['height']<=844,help_box
    capture(p,name+'-picnic-ready')
    # A tap puts a tile into the basket.
    first=free[0]
    tile(first).tap()
    expect(tab('#mini-board .tray .full')).to_have_count(1)
    expect(tab('#help')).to_contain_text('담았어요')
    assert gone()[first] and tray()==[start[first]]
    # The language changes and the cloth stays.
    now=gone()
    tab('#language').click()
    expect(tab('#score')).to_contain_text('0/15 trios')
    expect(tab('#help')).to_contain_text('basket')
    assert gone()==now
    tab('#language').click()
    # Arrow keys walk to a free tile; a held Enter takes only that tile.
    tab('#mini-board').focus()
    p.keyboard.press('ArrowRight')
    picked=p.evaluate('document.activeElement.dataset.pick')
    assert picked is not None
    before=sum(gone())
    for _ in range(3):
        p.keyboard.down('Enter')
    p.keyboard.up('Enter')
    expect(tab('#mini-board .picnic')).to_have_attribute('data-gone',re.compile('1'))
    p.wait_for_timeout(200)
    assert sum(gone())==before+1,(sum(gone()),before)
    assert p.evaluate('document.activeElement.closest("#mini-board")!==null')
    # Clear the rest; a quick second tap on the last tile does not press the result.
    plan=basket_plan(spots,start,gone(),tray())
    assert plan,'the dealt cloth can be cleared'
    for i in plan[:-1]:
        was=cloth().get_attribute('data-gone')
        # A tile the last tap uncovered waits a moment, so a quick second tap takes nothing (review 2).
        p.wait_for_timeout(360)
        tile(i).tap()
        expect(cloth()).not_to_have_attribute('data-gone',was)
        assert sum(gone())==was.count('1')+1
    last=plan[-1]
    p.wait_for_timeout(360)
    tile(last).scroll_into_view_if_needed()
    box=tile(last).bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(250)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('dialog')).to_be_visible()
    assert p.url==BASE+'/play/picnic-trio/'
    expect(tab('#outcome')).to_contain_text('성공')
    expect(tab('#result')).to_contain_text('15묶음')
    capture(p,name+'-picnic-result')
    p.wait_for_timeout(400)
    tab('#inspect').click()
    assert not tab('dialog').is_visible()
    tab('.bottom [data-act="new"]').click()
    expect(tab('#score')).to_contain_text('0/15 묶음')
    expect(tab('#best')).to_contain_text('15묶음')
    p.reload()
    expect(tab('#best')).to_contain_text('15묶음')
    tab('#language').click()
    expect(tab('#best')).to_contain_text('15 trios')
    tab('#language').click()
    # Filling the basket with no trio ends the round, keeps a lower score and explains why.
    while not tab('dialog').is_visible():
        ks,tr=kinds(),tray()
        free=[int(e.get_attribute('data-pick')) for e in tab('#mini-board button[data-pick]').all()]
        safe=[i for i in free if tr.count(ks[i])<2] or free
        n=len(tr)
        p.wait_for_timeout(360)
        tile(safe[0]).tap()
        expect(tab('#mini-board .tray .full')).not_to_have_count(n)
    expect(tab('#outcome')).to_contain_text('이번 판 끝')
    expect(tab('#summary')).to_contain_text('일곱 칸')
    expect(tab('#best')).to_contain_text('15묶음')
    tab('dialog .primary').click()
    expect(tab('#score')).to_contain_text('0/15 묶음')
    # A quick double tap on a top tile takes only that tile, not the one it uncovers (review 2).
    top=tab('#mini-board button[data-z="2"]').first
    box=top.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(120)
    p.touchscreen.tap(x,y)
    p.wait_for_timeout(300)
    expect(tab('#mini-board .tray .full')).to_have_count(1)
    # On a short landscape screen the whole result dialog fits, buttons included (review 2).
    p.set_viewport_size({'width':844,'height':390})
    while not tab('dialog').is_visible():
        ks,tr=kinds(),tray()
        free=[int(e.get_attribute('data-pick')) for e in tab('#mini-board button[data-pick]').all()]
        safe=[i for i in free if tr.count(ks[i])<2] or free
        p.wait_for_timeout(360)
        tile(safe[0]).click()
    box=tab('dialog').bounding_box()
    assert box['y']>=0 and box['y']+box['height']<=390,box
    assert tab('dialog').evaluate('d=>d.scrollHeight<=d.clientHeight')
    tab('dialog .primary').click()
    p.set_viewport_size({'width':390,'height':844})
    # A narrow screen with large text still fits.
    p.set_viewport_size({'width':320,'height':568})
    p.evaluate("document.documentElement.style.fontSize='21px'")
    layout(p)
    p.evaluate("document.documentElement.style.fontSize=''")
    # A blocked store still lets the round run.
    p.set_viewport_size({'width':390,'height':844})
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""")
    p.reload()
    tab('#warning').wait_for()
    free=int(tab('#mini-board button[data-pick]').first.get_attribute('data-pick'))
    tile(free).tap()
    expect(tab('#mini-board .tray .full')).to_have_count(1)
    assert not errors,errors
    p.close()
    print(name,'PASS picnic trio first tap, basket, keys, language, clear, full basket, new round, record and blocked storage',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        for engine in (pw.chromium,pw.webkit):
            browser=engine.launch()
            try:
                run(browser,engine.name)
                still(browser,engine.name)
                acorn(browser,engine.name)
                chirp(browser,engine.name)
                peddler(browser,engine.name)
                grove(browser,engine.name)
                meadow(browser,engine.name)
                planks(browser,engine.name)
                berry(browser,engine.name)
                firefly(browser,engine.name)
                burrow(browser,engine.name)
                cairns(browser,engine.name)
                ladder(browser,engine.name)
                tally(browser,engine.name)
                leaf(browser,engine.name)
                nudge(browser,engine.name)
                glade(browser,engine.name)
                picnic(browser,engine.name)
            finally:
                browser.close()
