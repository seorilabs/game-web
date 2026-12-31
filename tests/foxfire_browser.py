"""Foxfire Maze in Chromium and WebKit: every screen size, both languages, all three ways to steer, and whole floors played
through the real page. Needs the local server.

With no arguments every engine and part runs, four at a time. `foxfire_browser.py webkit steer` runs one."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import os
import re
import subprocess
import sys
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('GAME_ORIGIN', 'http://127.0.0.1:17649')
OUT = os.environ.get('QA_SHOTS')
KEY = 'seori:foxfire:v1'
URL = BASE+'/ko/play/foxfire-maze/'
HERE = Path(__file__).resolve().parent
# The same explorer the Node tests use, holding the real keys of the real page.
DRIVE = """async ({careful,greedy,hearts})=>{
  const {plan,goals}=await import('/foxfire_bot.mjs'),{beside,cell,dirs,exits,open,route}=await import('/src/foxfire/maze.mjs'),{here}=await import('/src/foxfire/rules.mjs')
  const s=board.look().s,floor=s.floor,most={calls:0,triangles:0},frame=()=>new Promise(r=>requestAnimationFrame(t=>{ const o=board.look(); for(const k in most) most[k]=Math.max(most[k],o[k]); r(t) })),end=performance.now()+75000
  const key=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code,bubbles:true})),on=()=>['ready','running'].includes(s.phase)&&s.floor===floor&&s.hearts>=hearts
  const face=async d=>{ await frame(); while(s.dir!==d&&on()&&performance.now()<end){ const by=(d-s.dir+4)%4; key('keydown',by===1?'ArrowRight':by===3?'ArrowLeft':'KeyX'); await frame() } }
  const walk=async(d,until)=>{ await face(d); key('keydown','ArrowUp'); while(on()&&!until()&&performance.now()<end) await frame(); key('keyup','ArrowUp'); await frame() }
  key('keydown','ArrowUp'); await frame(); await frame(); key('keyup','ArrowUp') // the traps start with the first step
  let aim=-1,moves=[]
  while(on()&&performance.now()<end){
    if(s.away){ await frame(); continue }
    const i=here(s),goal=goals(s,greedy),k=s.maze.chests.findIndex((c,k)=>c.cell===i&&!s.opened[k])
    if(k>=0&&greedy){ await walk(s.maze.chests[k].dir,()=>s.opened[k]); continue }
    if(i===goal&&i===s.maze.door){ await walk(s.maze.gate,()=>s.away); continue }
    if(i===goal){ await walk(s.dir,()=>goals(s,greedy)!==goal); continue }
    const path=route(s.maze,i,goal),firm=c=>!s.traps.some(t=>t.cells.includes(c))
    if(aim<0||aim===i) aim=path.slice(1,13).findLast(firm)??goal
    if(firm(i)||!moves.length) moves=careful?plan(s,aim):[exits(s.maze,i).find(e=>beside(s.maze,i,e)===path[1])]
    const d=moves.shift()
    if(d<0){ const t=s.time; while(on()&&s.time<t+.15&&performance.now()<end) await frame(); continue }
    // Measured along the hall, so a slow screen that steps past the middle still arrives.
    const next=beside(s.maze,i,d),p=cell(s.maze,next),[dx,dz]=dirs[d],was=s.hearts,far=()=>(p.x-s.x)*dx+(p.z-s.z)*dz,near=s.maze.chests.some(c=>c.cell===next)?.3:open(s.maze,next,d)?.04:.12
    await walk(d,()=>s.hearts!==was||far()<near)
  }
  return {...most,phase:s.phase,floor:s.floor,hearts:s.hearts,score:s.score,late:performance.now()>=end}
}"""


# One finger, all in one go: how fast this computer happens to be must not change the gesture.
SWIPE = """([id,...moves])=>{ const v=document.getElementById('view'); for(const [type,x,y] of moves)
  v.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,clientX:195+x,clientY:400+y,bubbles:true})) }"""
# The same while walking, and what the game heard: a turn at once at an opening, one kept for the next opening, or a glance at the wall.
# The maze is a new one each time, so a bend the fox has just taken by itself is put out of mind first.
ASK = "a=>{ const s=board.look().s; s.bent=s.wait=null; s.events.length=0; ("+SWIPE+")(a); return s.wait?.by??s.events.at(-1)?.by }"


def save(**more):
    return {'best': 0, 'deepest': 1, 'run': None, 'calm': False, 'taught': [], **more}


def run_at(seed, floor, hearts=3, score=0, **more):
    return save(run={'seed': seed, 'floor': floor, 'hearts': hearts, 'score': score}, **more)


class Lab:
    def __init__(self, browser, name):
        self.browser, self.name, self.problems = browser, name, []

    def page(self, w=390, h=844, stored=None, before='', touch=True, locale='ko-KR', **more):
        ctx = self.browser.new_context(viewport={'width': w, 'height': h}, has_touch=touch, locale=locale, **more)
        p = ctx.new_page()
        p.on('pageerror', lambda e: self.problems.append(str(e)))
        p.on('console', lambda m: self.problems.append(m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
        p.route('**/foxfire_bot.mjs', lambda r: r.fulfill(content_type='text/javascript', body=(HERE/'foxfire_bot.mjs').read_text().replace('../src/', '/src/')))
        if stored is not None:
            p.add_init_script(f"if(!sessionStorage.old){{sessionStorage.old=1;localStorage.setItem('{KEY}',{json.dumps(stored if isinstance(stored, str) else json.dumps(stored))})}}")
        if before:
            p.add_init_script(before)
        return p

    def shot(self, p, name):
        if OUT:
            Path(OUT).mkdir(parents=True, exist_ok=True)
            p.screenshot(path=f'{OUT}/{self.name}-{name}.png')


def ready(p, url=URL):
    p.goto(url)
    p.locator('#board[data-ready]').wait_for(timeout=20000)


def begin(p, which='new'):
    p.locator(f'[data-do={which}]').click()
    expect(p.locator('#hud')).to_be_visible()


def spot(p):
    return p.evaluate('(()=>{ const {s}=board.look(); return {x:s.x,z:s.z,dir:s.dir,phase:s.phase,time:s.time,hearts:s.hearts} })()')


def kept(p):
    return p.evaluate(f"JSON.parse(localStorage.getItem('{KEY}'))")


def fits(p, *names):
    """Everything named is whole on the screen, big enough to press, and covers nothing else named."""
    w, h = p.viewport_size['width'], p.viewport_size['height']
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'sideways scroll'
    boxes = []
    for name in names:
        for o in p.locator(name).all():
            b = o.bounding_box()
            assert b and b['x'] >= 0 and b['y'] >= 0 and b['x']+b['width'] <= w+.5 and b['y']+b['height'] <= h+.5, (name, b, w, h)
            if o.evaluate('o=>o.tagName') == 'BUTTON':
                assert b['width'] >= 43.5 and b['height'] >= 43.5, (name, b)
            assert o.evaluate('o=>o.scrollWidth<=o.clientWidth+1'), (name, 'text is cut')
            boxes.append((name, b))
    for i, (a, p1) in enumerate(boxes):
        for b, p2 in boxes[i+1:]:
            apart = p1['x']+p1['width'] <= p2['x']+.5 or p2['x']+p2['width'] <= p1['x']+.5 or p1['y']+p1['height'] <= p2['y']+.5 or p2['y']+p2['height'] <= p1['y']+.5
            assert apart, (a, b, p1, p2)


SIZES = {'small': (320, 568), 'phone': (390, 844), 'tablet': (820, 1180), 'side': (844, 390), 'desk': (1280, 720)}


def screens(lab):
    for tongue, url in (('ko', URL), ('en', BASE+'/play/foxfire-maze/')):
        for size, (w, h) in SIZES.items():
            p = lab.page(w, h, run_at(5, 3, 2, 1240, best=12340), touch=size != 'desk', locale='ko-KR' if tongue == 'ko' else 'en-US')
            ready(p, url)
            expect(p.locator('h1')).to_have_text('여우불 미궁' if tongue == 'ko' else 'Foxfire Maze')
            fits(p, '.brand', '#language', 'h1', '.lead', '#start button', '.best', '#how')
            p.wait_for_timeout(150)
            lab.shot(p, f'title-{size}-{tongue}')
            assert p.evaluate('board.look().fox')
            begin(p, 'resume')
            p.wait_for_timeout(100)
            assert p.evaluate('board.look().fox') is False, 'the fox we play is not also standing in the hall'
            # The longest line the game ever says still fits.
            p.evaluate("t=>{ el=document.getElementById('tell'); el.textContent=t; el.className='on' }", '금 간 바닥이에요. 멈추지 말고 건너세요.' if tongue == 'ko' else 'Darts fly when the statue’s eyes glow. Cross while it rests.')
            fits(p, '.bar .chip', '#floor', '#map', '#tell', '#pad button')
            # Nothing but the pad stands before the next cell of floor.
            tell, pad = p.locator('#tell').bounding_box(), p.locator('#pad').bounding_box()
            assert tell['y']+tell['height'] < h*.45 and (pad['y'] > h*.8 or w > h), (tell, pad)
            p.wait_for_timeout(250)
            lab.shot(p, f'play-{size}-{tongue}')
            for name, button in (('pause', '#pause'), ('map', '#map')):
                p.locator(button).click()
                expect(p.locator('dialog')).to_be_visible()
                box = p.locator('dialog').bounding_box()
                assert box['x'] >= 0 and box['y'] >= 0 and box['x']+box['width'] <= w and box['y']+box['height'] <= h, box
                assert p.evaluate("(()=>{ const d=document.querySelector('dialog'); return d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1 })()"), (name, size, tongue)
                lab.shot(p, f'{name}-{size}-{tongue}')
                p.locator('dialog [data-do=close]').click()
                expect(p.locator('dialog')).to_be_hidden()
            words = p.locator('body').inner_text().replace('한국어', '')
            assert 'undefined' not in words and (tongue == 'ko' or not re.search('[가-힣]', words)), words
            p.context.close()


def steer(lab):
    p = lab.page(stored=save())
    ready(p)
    begin(p)
    assert p.locator('#floor').inner_text() == '지하 1층'
    # Nothing moves until the first move, however long the player looks around.
    p.wait_for_timeout(700)
    assert spot(p)['phase'] == 'ready' and spot(p)['time'] == 0
    # Held: walk. Lifted: stand.
    p.mouse.move(195, 400)
    p.mouse.down()
    p.wait_for_timeout(700)
    a = spot(p)
    p.mouse.up()
    p.wait_for_timeout(80)
    b = spot(p)
    p.wait_for_timeout(300)
    c = spot(p)
    assert a['phase'] == 'running' and (b['x'], b['z']) == (c['x'], c['z']), (a, b, c)
    # A quick swipe turns and does not walk.
    for dx, dy, by in ((70, 4, 1), (-70, -4, 3), (3, 90, 2)):
        a = spot(p)
        p.evaluate(SWIPE, [7, ['down', 0, 0], ['move', dx*.4, dy*.4], ['move', dx, dy], ['up', dx, dy]])
        p.wait_for_timeout(60)
        b = spot(p)
        assert b['dir'] == (a['dir']+by) % 4 and (a['x'], a['z']) == (b['x'], b['z']), (dx, dy, a, b)
    # A swipe in the middle of a hold turns without breaking the walk.
    p.mouse.move(195, 400)
    p.mouse.down()
    p.wait_for_timeout(250)
    assert p.evaluate(ASK, [1, *(['move', -15*k, k] for k in range(1, 10))]) == -1
    assert p.evaluate('board.look().s.walking') == 1
    p.wait_for_timeout(200)
    assert p.evaluate(ASK, [1, *(['move', -135+14*k, 9] for k in range(1, 6))]) == 1, 'a second swipe in the same hold turns back'
    p.mouse.up()
    # Two fingers: a swipe beside the held button turns, and lifting it leaves the button's walk alone.
    box = p.locator('#go').bounding_box()
    p.mouse.move(box['x']+30, box['y']+30)
    p.mouse.down()
    p.wait_for_timeout(100)
    p.evaluate(SWIPE, [9, ['down', 0, 0], ['move', 60, 2], ['up', 60, 2]])
    p.wait_for_function('board.look().s.walking===1', timeout=4000)
    p.mouse.up()
    p.wait_for_timeout(80)
    # Two thumbs on the picture itself: one holds, the other swipes.
    p.evaluate(SWIPE, [11, ['down', -100, 200]])
    p.wait_for_timeout(220)
    assert p.evaluate(ASK, [12, ['down', 60, 100], ['move', 130, 102], ['up', 130, 102]]) == 1
    p.wait_for_function('board.look().s.walking===1', timeout=4000)
    p.evaluate(SWIPE, [11, ['up', -100, 200]])
    p.wait_for_function('board.look().s.walking===0', timeout=4000)
    # The buttons do the same, and a hold on the middle one walks. A bend just taken by itself does not count twice, so let that pass.
    p.wait_for_function('!board.look().s.bent||board.look().s.time-board.look().s.bent.at>.9')
    for by in (1, -1, 2):
        a = spot(p)
        p.locator(f'[data-turn="{by}"]').click()
        p.wait_for_timeout(60)
        assert spot(p)['dir'] == (a['dir']+by) % 4
    box = p.locator('#go').bounding_box()
    t = spot(p)['time']
    p.mouse.move(box['x']+30, box['y']+30)
    p.mouse.down()
    p.wait_for_function('board.look().s.walking===1', timeout=4000)
    p.mouse.up()
    p.wait_for_function('board.look().s.walking===0', timeout=4000)
    assert spot(p)['time'] > t
    p.context.close()

    # The hall bends left soon after the start. A left button pressed late, just after the fox took the bend itself, must not send it back.
    p = lab.page(390, 844, run_at(19, 1))
    ready(p)
    begin(p, 'resume')
    box = p.locator('#go').bounding_box()
    p.mouse.move(box['x']+30, box['y']+30)
    p.mouse.down()
    # All in the page, so that the press comes within a few frames of the bend.
    late = p.evaluate('''async()=>{ const s=board.look().s,left=document.querySelector('[data-turn="-1"]'),frame=()=>new Promise(requestAnimationFrame)
      let lit=false; while(!s.bent&&s.time<20){ await frame(); lit||=left.classList.contains('open') }
      for(let k=0;k<3;k++) await frame()
      const {dir,bent}=s; left.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true})); return {lit,bent,same:s.dir===dir,wait:s.wait} }''')
    assert late['same'] and not late['lit'] and not late['wait'] and late['bent']['by'] == -1, late
    expect(p.locator('#tell')).to_contain_text('외길은 저절로 따라가요')
    p.mouse.up()
    p.context.close()

    # Keys, on a computer.
    p = lab.page(1280, 720, save(), touch=False)
    ready(p)
    expect(p.locator('#start .main')).to_have_text('탐험 시작')
    p.keyboard.press('Tab')
    p.locator('#start .main').focus()
    p.keyboard.press('Enter')
    expect(p.locator('#tell')).to_contain_text('↑')
    for key, by in (('ArrowRight', 1), ('ArrowLeft', 3), ('d', 1), ('a', 3), ('x', 2), ('x', 2)):
        a = spot(p)
        p.keyboard.press(key)
        p.wait_for_function('d=>board.look().s.dir===d', arg=(a['dir']+by) % 4, timeout=4000)
    p.keyboard.down('ArrowUp')
    p.wait_for_function('board.look().s.walking===1', timeout=4000)
    # The pause stops everything, and a key still held does not walk on afterwards.
    p.keyboard.press('p')
    expect(p.locator('dialog')).to_be_visible()
    a = spot(p)
    p.wait_for_timeout(500)
    assert spot(p) == a
    p.keyboard.up('ArrowUp')
    p.keyboard.press('Escape')
    expect(p.locator('dialog')).to_be_hidden()
    p.wait_for_function('t=>board.look().s.time>t+.1', arg=a['time'])
    b = spot(p)
    assert (a['x'], a['z']) == (b['x'], b['z']), (a, b)
    p.keyboard.press('m')
    expect(p.locator('#large')).to_be_visible()
    p.keyboard.press('m')
    expect(p.locator('dialog')).to_be_hidden()
    # Escape pauses too, and does not close what it has just opened.
    p.keyboard.press('Escape')
    p.wait_for_timeout(300)
    expect(p.locator('#head')).to_have_text('잠시 멈췄어요')
    p.keyboard.press('Escape')
    expect(p.locator('dialog')).to_be_hidden()
    # Either of two keys holds the walk.
    p.keyboard.down('ArrowUp')
    p.keyboard.down('w')
    p.keyboard.up('w')
    p.wait_for_function('board.look().s.walking===1', timeout=4000)
    p.keyboard.up('ArrowUp')
    # A change of language says the words on the screen again.
    p.keyboard.press('p')
    old = p.locator('#tell').text_content()
    p.locator('[data-do=language]').click()
    assert p.locator('#tell').text_content() != old
    p.locator('[data-do=language]').click()
    assert p.locator('#tell').text_content() == old
    p.keyboard.press('Escape')
    # Leaving the window lets go of every key.
    p.keyboard.down('ArrowUp')
    p.wait_for_timeout(100)
    p.evaluate("dispatchEvent(new Event('blur'))")
    p.wait_for_function('board.look().s.walking===0', timeout=4000)
    p.keyboard.up('ArrowUp')
    # Hiding the tab pauses.
    p.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange'))")
    expect(p.locator('dialog.pause')).to_be_visible()

    # Settings keep, and the language changes without losing the run.
    p.locator('[data-do=sound]').click()
    expect(p.locator('[data-do=sound]')).to_have_text('소리 끔')
    assert p.evaluate("localStorage.getItem('seori:mini:sound')") == 'off'
    p.locator('[data-do=calm]').click()
    assert kept(p)['calm'] is True
    p.locator('dialog [data-do=language]').click()
    expect(p.locator('#head')).to_have_text('Paused')
    expect(p.locator('#floor')).to_have_text('Floor 1')
    expect(p.locator('[data-do=sound]')).to_have_text('Sound off')
    p.locator('[data-do=leave]').click()
    expect(p.locator('#start .main')).to_have_text('Continue from floor 1')
    run = kept(p)['run']
    p.reload()
    p.locator('#board[data-ready]').wait_for()
    # Starting over asks once before it throws the run away.
    p.locator('[data-do=new]').click()
    expect(p.locator('[data-do=new]')).to_have_text('Your saved run will be lost. Start over?')
    assert kept(p)['run'] == run
    # A change of language forgets the first press along with its words.
    p.locator('#language').click()
    p.locator('#language').click()
    p.locator('[data-do=new]').click()
    expect(p.locator('[data-do=new]')).to_have_text('Your saved run will be lost. Start over?')
    assert kept(p)['run'] == run
    begin(p, 'resume')
    assert p.evaluate('board.look().s.seed') == run['seed'] and kept(p)['calm'] is True
    p.context.close()

    # A device that asks for less motion starts that way.
    p = lab.page(stored=None, reduced_motion='reduce')
    ready(p)
    begin(p)
    p.locator('#pause').click()
    expect(p.locator('[data-do=calm]')).to_have_text('화면 흔들림 끔')
    p.context.close()


def floors(lab):
    # A whole floor with every treasure, then the next one opens and is kept.
    p = lab.page(stored=run_at(11, 1), touch=False)
    ready(p)
    begin(p, 'resume')
    end = p.evaluate(DRIVE, {'careful': True, 'greedy': True, 'hearts': 1})
    assert end['calls'] <= 200 and end['triangles'] <= 400_000, end
    assert end['floor'] == 2 and end['score'] >= 400, end
    expect(p.locator('#floor')).to_have_text('지하 2층')
    expect(p.locator('#gems')).to_contain_text('0/3')
    now = kept(p)
    assert now['run'] == {'seed': 11, 'floor': 2, 'hearts': end['hearts'], 'score': end['score']} and now['deepest'] == 2 and now['best'] == 0, now
    p.wait_for_timeout(1300)
    lab.shot(p, 'second-floor')
    p.context.close()


def crown(lab):
    p = lab.page(1280, 720, run_at(37, 5, 3, 2000, best=100), touch=False)
    ready(p)
    begin(p, 'resume')
    end = p.evaluate(DRIVE, {'careful': True, 'greedy': False, 'hearts': 1})
    assert end['phase'] == 'won' and end['calls'] <= 200 and end['triangles'] <= 400_000, end
    expect(p.locator('#head')).to_have_text('여우불 왕관을 찾았어요!')
    expect(p.locator('dialog')).to_contain_text('새 최고 기록!')
    expect(p.locator('.total')).to_have_text(f"{end['score']:,}")
    # A busy computer can cost the explorer a heart here. foxfire_play.test.mjs checks that nothing has to.
    assert end['score'] >= 2000+1000+200*end['hearts'], end
    now = kept(p)
    assert now['run'] is None and now['best'] == end['score'], now
    p.wait_for_timeout(500)
    lab.shot(p, 'won')
    # Escape has nowhere to go back to.
    p.keyboard.press('Escape')
    expect(p.locator('dialog')).to_be_visible()
    p.wait_for_timeout(300)
    p.locator('[data-do=again]').click()
    expect(p.locator('#floor')).to_have_text('지하 1층')
    assert spot(p)['hearts'] == 3 and p.evaluate('board.look().s.score') == 0
    p.context.close()


def lost(lab):
    p = lab.page(stored=run_at(3, 4, 1, 700, best=900), touch=False)
    ready(p)
    begin(p, 'resume')
    end = p.evaluate(DRIVE, {'careful': False, 'greedy': True, 'hearts': 1})
    assert end['phase'] == 'lost', end
    expect(p.locator('#head')).to_have_text('지하 4층에서 끝났어요')
    now = kept(p)
    assert now['run'] is None and now['best'] == max(900, end['score']), now
    fits(p, '#sheet .main', '#sheet a')
    p.wait_for_timeout(700)
    lab.shot(p, 'lost')
    # The map key right after the last hit opens nothing, and the result still shows the fox.
    p.locator('[data-do=again]').click()
    p.evaluate("Object.assign(board.look().s,{hearts:1,safe:0}); board.look().s.phase='ready'")
    p.evaluate('''async()=>{ const s=board.look().s; s.traps.length=0; s.traps.push({kind:'spikes',cells:[Math.round(s.z)*s.maze.size+Math.round(s.x)],dir:1,side:1,clock:2.4,state:'warn'})
      s.phase='running'; dispatchEvent(new KeyboardEvent('keydown',{code:'KeyX'})); while(s.phase!=='lost') await new Promise(requestAnimationFrame)
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'})) }''')
    assert p.locator('#large').count() == 0
    expect(p.locator('dialog.end')).to_be_visible()
    p.wait_for_function('board.look().fox')
    p.locator('#sheet a').click()
    p.wait_for_url(BASE+'/ko/#games')
    p.context.close()


def trouble(lab):
    # A browser that keeps nothing still plays.
    p = lab.page(before="Object.defineProperty(window,'localStorage',{get(){ throw new Error('blocked') }})")
    ready(p)
    expect(p.locator('#notice')).to_contain_text('저장할 수 없어서')
    begin(p)
    p.context.close()
    for bad in ('{', '[]', json.dumps(run_at(-4, 99, 12, -1))):
        p = lab.page(stored=bad)
        ready(p)
        expect(p.locator('#notice')).to_contain_text('읽을 수 없어')
        expect(p.locator('#start .main')).to_have_text('탐험 시작')
        begin(p)
        assert spot(p)['hearts'] == 3
        p.context.close()
    assert not lab.problems, lab.problems
    # No 3D at all: say so, and keep the way out.
    p = lab.page(before="HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply:(f,o,a)=>/webgl/.test(a[0])?null:Reflect.apply(f,o,a)})")
    p.goto(URL)
    expect(p.locator('#notice')).to_contain_text('3D 화면을 열 수 없어요')
    expect(p.locator('#start button')).to_have_count(0)
    lab.shot(p, 'no-3d')
    p.locator('.brand').click()
    p.wait_for_url(BASE+'/ko/')
    p.context.close()
    lab.problems.clear()
    # The graphics driver drops the page in the middle of a run.
    p = lab.page(stored=run_at(5, 2))
    ready(p)
    begin(p, 'resume')
    p.evaluate("document.getElementById('view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    expect(p.locator('#notice')).to_contain_text('그래픽 연결이 끊겼어요')
    p.locator('#notice button').click()
    p.locator('#board[data-ready]').wait_for()
    expect(p.locator('#start .main')).to_have_text('지하 2층부터 이어 하기')
    p.context.close()
    lab.problems.clear()


PARTS = {f.__name__: f for f in (screens, steer, floors, crown, lost, trouble)}
if len(sys.argv) == 3:
    engine, name = sys.argv[1:]
    with sync_playwright() as w:
        args = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] if engine == 'chromium' and sys.platform == 'darwin' else []
        b = getattr(w, engine).launch(args=args)
        lab = Lab(b, engine)
        PARTS[name](lab)
        assert not lab.problems, lab.problems
        b.close()
    print(engine, name, 'passed')
else:
    def one(job):
        done = subprocess.run([sys.executable, __file__, *job], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        print(done.stdout.strip() if not done.returncode else f'{" ".join(job)} FAILED\n{done.stdout[-1800:]}', flush=True)
        return done.returncode != 0
    with ThreadPoolExecutor(4) as pool:
        sys.exit(sum(pool.map(one, [(e, n) for e in ('chromium', 'webkit') for n in PARTS])))
