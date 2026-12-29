"""AC-001..008. Two isolated browser profiles, no production state."""
import os
import re
from playwright.sync_api import sync_playwright, expect
origin=os.getenv('GAME_ORIGIN','http://127.0.0.1:17649')
route='/play/three-kingdoms/'
key='seori:three-kingdoms:v1'
def journey(engine):
 b=engine.launch()
 errors=[]
 for w,h in [(320,568),(390,844),(430,932),(844,390),(1024,768),(768,1024),(1280,800),(1920,1080),(2560,1080)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=w<1000,locale='en-US')
  p.set_default_timeout(3500)
  p.on('pageerror',lambda exc: errors.append(str(exc)))
  p.goto(origin+('/ko' if w<1000 else '')+route)
  def press(selector):
   loc=p.locator(selector)
   if w<1000: loc.tap()
   else: loc.click()
  def state():return p.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).game',key)
  expect(p.locator('.tile')).to_have_count(100)
  press('[data-lord=liu]')
  press('#start')
  press('#begin')
  assert state()['gold']==2
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if w in (390,1280):
   press('[data-buy=guan]');press('#cancel')
   assert state()['gold']==2
   press('[data-buy=guan]');press('[data-pos="63"]')
   assert state()['gold']==0
   press('#language')
   p.reload()
   expect(p.locator('[data-pos="63"] .figure')).to_have_count(1)
   press('#march')
   press('#speed');press('#pause')
   assert state()['phase']=='combat'
   p.reload()
   expect(p.locator('#next')).to_be_visible(timeout=24000)
   assert state()['gold']==3
   p.reload()
   press('#next')
   assert state()['stage']==2 and state()['gold']==3
   press('#troops')
   press('[data-troop=horse]');press('[data-pos="69"]')
   assert any(u['id']=='horse' for u in state()['army'])
   press('#settings');press('#restart');press('#confirm')
   expect(p.locator('#start')).to_be_visible()
  p.close()
  print(engine.name,w,h,'OK',flush=True)
 for broken in [True,False]:
  p=b.new_page(viewport={"width":320,"height":568},has_touch=True)
  p.on('pageerror',lambda exc: errors.append(str(exc)))
  if broken:p.add_init_script(f'localStorage.setItem("{key}","broken")')
  else:p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
  p.goto(origin+route)
  p.locator('#start').click();p.locator('#begin').click()
  expect(p.locator('#notice')).to_be_visible()
  for mode in ('false','true'):
   if p.locator('#zoom').get_attribute('aria-pressed')!=mode:p.locator('#zoom').tap()
   bow=p.locator('[data-pos="93"]')
   bow.scroll_into_view_if_needed()
   assert bow.evaluate('''e=>{
    const r=e.getBoundingClientRect(), warning=document.querySelector('#notice').getBoundingClientRect()
    return r.top>=warning.bottom&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('button')===e
   }''')
   bow.tap()
   expect(bow).to_have_class(re.compile(r'\bactive\b'))
   p.locator('#cancel').tap()
  if broken:assert p.evaluate('(k)=>localStorage.getItem(k)',key)=='broken'
  p.close()
 assert not errors,errors
 b.close()
with sync_playwright() as pw:
 for engine in (pw.chromium,pw.webkit):journey(engine)
