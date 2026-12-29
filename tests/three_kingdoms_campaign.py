"""Full UI campaign with fixed recruitment seed. No game state injection."""
from playwright.sync_api import sync_playwright, expect
from time import monotonic
import os
url=os.getenv('GAME_ORIGIN','http://127.0.0.1:17649')+'/ko/play/three-kingdoms/'
key='seori:three-kingdoms:v1'
plan=[['guan'],[],['huang'],['guan','huang'],['zhuge','huang'],['zhuge','guan'],['zhang','zhuge'],['huang']]

def campaign(engine):
 b=engine.launch()
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 p.set_default_timeout(5000)
 p.add_init_script('Math.random=()=>0')
 errors=[]
 p.on('pageerror',lambda error:errors.append(str(error)))
 start=monotonic()
 p.goto(url)
 def tap(selector):p.locator(selector).tap()
 def saved():return p.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',key)
 def game():return saved()['game']
 tap('#start');tap('#begin')
 for stage,turn in enumerate(plan,1):
  assert game()['stage']==stage
  for who in turn:
   tap('[data-buy="'+who+'"]')
   if any(u['id']==who for u in game()['army']):
    owned=next(u for u in game()['army'] if u['id']==who)
    assert p.locator('.info b').inner_text().count('★')==(owned['n']+1)//2
    if stage==4 and who=='guan':
     tap('#language')
     for w,h in [(844,390),(320,568),(1024,768),(390,844)]:
      p.set_viewport_size({'width':w,'height':h})
      assert p.locator('.prompt small').evaluate('''e=>{
       const range=document.createRange()
       range.selectNodeContents(e)
       return range.getBoundingClientRect().right<document.getElementById('upgrade').getBoundingClientRect().left
      }'''),(engine.name,w,'upgrade stats')
      for selector in ('#upgrade','#cancel'):
       assert p.locator(selector).evaluate('''b=>{
        const r=b.getBoundingClientRect(), panel=document.querySelector('#panel').getBoundingClientRect()
        const center=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
        const text=document.createRange()
        text.selectNodeContents(b)
        return b.contains(center)&&r.top>=panel.top-1&&r.bottom<=panel.bottom+1&&
          text.getBoundingClientRect().height<parseFloat(getComputedStyle(b).fontSize)*1.75
       }'''),(engine.name,w,selector)
     tap('#language')
    tap('#upgrade')
   else:tap('.goal')
  if stage>=2:
   tap('#troops')
   if p.locator('#fill').is_enabled():tap('#fill')
   if stage in (5,6):
    tap('#troops')
    expect(p.locator('.prompt')).to_contain_text('7전')
   if stage==8:
    tap('#troops')
    expect(p.locator('.prompt')).not_to_contain_text('9전')
  if stage==5:
   assert any(u['n']==3 for u in game()['army'])
   p.set_viewport_size({'width':844,'height':390})
  if stage==6:p.set_viewport_size({'width':390,'height':844})
  assert not errors,errors
  tap('#march')
  if stage==1:tap('#speed')
  expect(p.locator('#next' if stage<8 else '#begin')).to_be_visible(timeout=15000)
  assert game()['outcome']['won'],game()
  if stage<8:
   expect(p.locator('.welcome p')).to_be_visible()
   assert '+'+str(game()['income']) in p.locator('.welcome p').inner_text()
  print(engine.name,stage,'cleared',round(monotonic()-start,1),'s',flush=True)
  if stage<8:tap('#next')
 assert saved()['best']==35 and len(saved()['last'])==5
 tap('#begin');tap('#again')
 tap('[data-lord=cao]');tap('#start')
 tap('#settings');tap('#return');tap('#begin')
 assert game()['lord']=='cao' and saved()['best']==35
 p.set_viewport_size({'width':320,'height':568})
 for remaining in [2,1,0]:
  tap('#march');tap('#confirm')
  expect(p.locator('#next' if remaining else '#again')).to_be_visible(timeout=15000)
  assert game()['hearts']==remaining
  expect(p.locator('.welcome p')).to_be_visible()
  assert ('−1' if remaining else '0/8') in p.locator('.welcome p').inner_text()
  if remaining:tap('#next')
 assert saved()['best']==35 and not errors
 print(engine.name,'defeat + saved record OK',flush=True)
 b.close()

with sync_playwright() as pw:
 for engine in (pw.chromium,pw.webkit):campaign(engine)
