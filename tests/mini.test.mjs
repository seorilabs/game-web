import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const ids = ['snake','sky-ray','solitaire','mines','pairs','bricks','acorn-peek','chirp-echo','forest-peddler','grove-slide','meadow-bloom','treetop-planks','berry-lock','pinecone-drop']
const load = async id => (await import('../src/mini/'+id+'.mjs')).default
const step = (game,s,n=1) => { for(let i=0;i<n && s.phase==='running';i++) game.tick(s,1/120) }
const files = name => readFileSync(new URL('../'+name,import.meta.url),'utf8')

test('AC-1 fourteen direct entry points and daily challenge',()=>{
  for (const id of ids) {
    assert.ok(files('index.html').includes('href="play/'+id+'/"'))
    assert.match(files('play/'+id+'/index.html'),/common.mjs/)
  }
  assert.match(files('index.html'),/duckling-crossing/)
})

test('AC-2 snake grows, avoids reversal, hits walls and can fill the last tile',async()=>{
  const game=await load('snake'),s=game.create()
  const n=s.body.length
  game.move(s,'start')
  game.move(s,'left')
  step(game,s,123)
  assert.equal(s.body.length,n+1)
  assert.equal(s.score,1)
  assert.ok(!s.body.includes(s.food))
  step(game,s,20)
  assert.equal(s.phase,'running')
  step(game,s,600)
  assert.equal(s.phase,'lost')
  const full=game.create()
  Object.assign(full,{body:[...Array(119).keys()].reverse(),food:119,phase:'running'})
  step(game,full,100)
  assert.equal(full.phase,'won')
  const hit=game.create()
  Object.assign(hit,{body:[13,1,2,14,26],phase:'running'})
  step(game,hit,60)
  assert.equal(hit.phase,'lost')
})

test('AC-2 sky ray lifts, collects and passes once, then collides',async()=>{
  const game=await load('sky-ray'),s=game.create()
  const y=s.y
  game.move(s,'start')
  step(game,s,10)
  assert.ok(s.y<y)
  s.clouds=[{x:95,y:s.y}]
  s.v=0
  step(game,s,50)
  assert.equal(s.score,2)
  step(game,s,15)
  assert.equal(s.score,2)
  step(game,s,300)
  assert.equal(s.phase,'lost')
  const hit=game.create()
  Object.assign(hit,{phase:'running',y:50,clouds:[{x:91,y:178}]})
  step(game,hit)
  assert.equal(hit.phase,'lost')
})

test('AC-2 bricks rebound, final block and three serves',async()=>{
  const g=await load('bricks'),s=g.create()
  assert.equal(s.blocks.length,32)
  g.move(s,'start')
  Object.assign(s,{x:180,y:245,vx:0,vy:160})
  step(g,s,8)
  assert.ok(s.vy<0)
  s.blocks=s.blocks.slice(0,1)
  Object.assign(s,{score:31,x:32,y:56,vx:0,vy:-170})
  step(g,s,12)
  assert.equal(s.phase,'won')
  assert.equal(s.score,32)
  const t=g.create()
  for(let i=2;i>=0;i--){
    g.move(t,'start')
    Object.assign(t,{x:30,y:290,vy:190})
    step(g,t,30)
    assert.equal(t.lives,i)
    assert.equal(t.phase,i?'ready':'lost')
    assert.equal(t.blocks.length,32)
  }
})

test('AC-3 no mines on first tile or neighbors, flags and full reveal',async()=>{
  const g=await load('mines')
  for(let i=0;i<49;i++){
    const s=g.create()
    g.move(s,'flag',i)
    g.move(s,'pick',i)
    assert.equal(s.open.size,0)
    g.move(s,'flag',i)
    g.move(s,'pick',i)
    assert.equal(s.mines.size,8)
    for(let j=0;j<49;j++){
      const near=[...s.mines].filter(k=>Math.max(Math.abs(j%7-k%7),Math.abs(Math.floor(j/7)-Math.floor(k/7)))<=1)
      if(!s.mines.has(j)) assert.equal(s.counts[j],near.length)
    }
    assert.equal(s.counts[i],0)
    if(i===0){
      g.move(s,'pick',[...s.mines][0])
      assert.equal(s.phase,'lost')
    } else {
      for(let j=0;j<49;j++) if(!s.mines.has(j)) g.move(s,'pick',j)
      assert.equal(s.phase,'won')
      assert.equal(s.open.size,41)
    }
  }
})

test('AC-3 matching lock, mismatch delay and optimal win',async()=>{
  const g=await load('pairs'),s=g.create()
  g.move(s,'pick',0)
  g.move(s,'pick',0)
  assert.equal(s.score,0)
  g.move(s,'pick',s.deck.findIndex(x=>x!==s.deck[0]))
  g.move(s,'pick',0)
  assert.equal(s.score,1)
  step(g,s,150)
  for(const id of new Set(s.deck)){
    g.move(s,'pick',s.deck.indexOf(id))
    g.move(s,'pick',s.deck.lastIndexOf(id))
  }
  assert.equal(s.phase,'won')
  assert.equal(s.score,9)
})

test('AC-3 Klondike preserves cards, recycling, legal stacks, undo and win',async()=>{
  const {default:g,legal,hint} = await import('../src/mini/solitaire.mjs')
  const s=g.create()
  const all=()=>[...s.stock,...s.waste,...s.columns.flat(),...s.homes.flat()]
  assert.equal(new Set(all()).size,52)
  const before=all()
  for(let i=0;i<24;i++)g.move(s,'draw')
  assert.equal(s.waste.length,24)
  g.move(s,'draw')
  assert.deepEqual(all(),before)
  g.move(s,'undo')
  assert.equal(s.waste.length,24)
  assert.ok(hint(s))
  assert.ok(legal(4,18))
  assert.ok(!legal(4,5))
  assert.ok(legal(12,undefined))
  assert.ok(!legal(2,undefined))
  Object.assign(s,{columns:[[11,4,16],[18],[],[],[],[],[]],hidden:[1,0,0,0,0,0,0],waste:[],stock:[],score:0})
  g.move(s,'pick','c0:1')
  g.move(s,'pick','c1:0')
  assert.deepEqual(s.columns[1],[18,4,16])
  assert.equal(s.hidden[0],0)
  g.move(s,'undo')
  assert.deepEqual(s.columns[0],[11,4,16])
  assert.equal(s.hidden[0],1)
  s.homes=[0,1,2,3].map(i=>Array.from({length:i===3?12:13},(_,k)=>13*i+k))
  s.columns=[[51],[],[],[],[],[],[]]
  s.hidden.fill(0)
  g.move(s,'pick','c0:0')
  g.move(s,'pick','h3')
  assert.equal(s.phase,'won')
  assert.equal(new Set(all()).size,52)
})

test('AC-4 lower and higher best scores persist separately, blocked and corrupt stores survive',async()=>{
  const {records}=await import('../src/mini/record.mjs')
  const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
  for(const id of ids){
    const r=records(id,id==='pairs',store)
    r.update(9)
    r.update(10)
    assert.equal(records(id,id==='pairs',store).best,id==='pairs'?9:10)
  }
  assert.equal(data.size,ids.length)
  const bad={getItem:()=>'{',setItem:()=>assert.fail()}
  assert.ok(records('snake',false,bad).temporary)
  const blocked=records('snake',false,{getItem(){throw Error('denied')}})
  blocked.update(12)
  assert.equal(blocked.best,12)
  assert.ok(blocked.temporary)
})

test('AC-5 shared entry leaves duckling route and scripts intact',()=>{
  assert.ok(files('index.html').includes('play/duckling-crossing/'))
  assert.ok(files('play/duckling-crossing/index.html').includes('src/game.mjs'))
})

test('AC-2 brick edge never breaks adjacent bricks on the same bounce at different refresh rates',async()=>{
  const g=await load('bricks')
  for (const hz of [30,55,60,90,120,144,165]){
    const s=g.create()
    g.move(s,'start')
    for(let frame=0;frame<hz;frame++){
      let d=1/hz
      while(d>0){
        const dt=Math.min(1/120,d)
        g.tick(s,dt)
        d-=dt
      }
    }
    assert.equal(s.score,1,hz+' Hz')
    assert.ok(s.vy>0)
  }
})

test('AC-3 hints skip a reversible move when neither pile would open a new card',async()=>{
  const {default:g,hint}=await import('../src/mini/solitaire.mjs')
  const s=g.create()
  const faceUp=[2,16,42,6,32,22,48]
  const rest=Array.from({length:52},(_,i)=>i).filter(i=>!faceUp.includes(i))
  s.columns=faceUp.map((card,i)=>[...rest.splice(0,i),card])
  s.stock=rest
  const advice=hint(s)
  assert.deepEqual(advice,['c0:0','c1:1'])
  for(const id of advice) g.move(s,'pick',id)
  assert.deepEqual(hint(s),['draw'])
  // A player can still rearrange the visible cards.
  g.move(s,'pick','c1:2')
  g.move(s,'pick','c2:2')
  assert.equal(s.columns[2].at(-1),2)
})

test('AC-3 no useful hint does not mean there are no legal moves',async()=>{
  const {default:g}=await import('../src/mini/solitaire.mjs')
  const s=g.create()
  // 6♠ can move from 7♥ to 7♦ and back. Neither move reveals another card.
  s.homes=[4,5,9,5].map((count,i)=>Array.from({length:count},(_,j)=>13*i+j))
  const open=[[19,5],[45],[11],[37],[8],[21],[47]]
  const dealt=new Set([...open.flat(),...s.homes.flat()])
  const rest=Array.from({length:52},(_,i)=>i).filter(card=>!dealt.has(card))
  s.columns=open.map((cards,i)=>[...rest.splice(0,i),...cards])
  s.stock=rest
  assert.equal(rest.length,0)
  g.move(s,'hint')
  assert.deepEqual(s.tip,[])
  assert.match(g.message(s,ko=>ko),/추천/)
  assert.match(g.message(s,(_,en)=>en),/hint/i)
  g.move(s,'pick','c0:1')
  g.move(s,'pick','c1:1')
  assert.equal(s.columns[1].at(-1),5)
})

const fixed = (values, run) => {
  const original=Math.random
  Math.random=()=>values.length?values.shift():.5
  try { return run() } finally { Math.random=original }
}
const peek = async () => (await load('acorn-peek'))
const secs = (game,s,n) => step(game,s,Math.round(n*120))

test('acorn peek AC-1 waits for the first input with one squirrel in the middle',async()=>{
  const g=await peek(),s=g.create()
  assert.equal(s.phase,'ready')
  assert.equal(s.time,60)
  assert.deepEqual(s.holes.map(h=>h?.kind??null),[null,null,null,null,'squirrel',null,null,null,null])
  assert.equal(g.lower,undefined)
  assert.match(g.message(s,ko=>ko),/가운데/)
  assert.match(g.message(s,(_,en)=>en),/middle/i)
  assert.equal(g.label((ko,en)=>en),'Start')
})

test('acorn peek AC-2 feeding counts once and starts the clock',async()=>{
  const g=await peek(),s=g.create()
  g.move(s,'pick',0)
  assert.equal(s.phase,'ready','an empty bush does not start the round')
  secs(g,s,1)
  assert.equal(s.time,60)
  g.move(s,'pick',4)
  assert.equal(s.phase,'running')
  assert.equal(s.score,1)
  g.move(s,'pick',4)
  assert.equal(s.score,1,'a fed squirrel cannot be counted twice')
  g.move(s,'pick',0)
  assert.equal(s.score,1,'an empty bush does nothing')
  g.move(s,'pick',9)
  g.move(s,'pick',-1)
  g.move(s,'pick','4')
  assert.equal(s.score,1)
  secs(g,s,1)
  assert.ok(Math.abs(s.time-59)<1e-6)
  const t=g.create()
  g.move(t,'start')
  assert.equal(t.phase,'running')
  g.move(t,'pick',4)
  assert.equal(t.score,1)
})

test('acorn peek AC-2 squirrels hide again, hedgehogs cost three seconds',async()=>{
  const g=await peek(),s=g.create()
  g.move(s,'start')
  fixed([.0,.9],()=>secs(g,s,.65))
  const first=s.holes.findIndex((h,i)=>i!==4&&h)
  assert.equal(first,0)
  assert.equal(s.holes[0].kind,'squirrel')
  fixed([],()=>secs(g,s,1.6))
  assert.equal(s.holes[4],null,'an unfed squirrel hides')
  const h=g.create()
  g.move(h,'start')
  h.time=50
  h.holes[2]={kind:'hedgehog',life:1}
  g.move(h,'pick',2)
  assert.equal(h.time,47)
  assert.equal(h.score,0)
  assert.equal(h.holes[2].kind,'ouch')
  g.move(h,'pick',2)
  assert.equal(h.time,47,'one hedgehog costs time once')
  h.time=2
  h.holes[5]={kind:'hedgehog',life:1}
  g.move(h,'pick',5)
  assert.equal(h.time,0)
  assert.equal(h.phase,'lost')
})

test('acorn peek AC-2 the round ends at sixty seconds and ignores later input',async()=>{
  const g=await peek(),s=g.create()
  g.move(s,'pick',4)
  let hedgehogs=0,squirrels=0,before=new Set()
  fixed([],()=>{
    while(s.phase==='running'){
      step(g,s,6)
      for(const [i,h] of s.holes.entries()){
        const key=i+':'+h?.kind
        if(h&&!before.has(key)) h.kind==='hedgehog'?hedgehogs++:h.kind==='squirrel'&&squirrels++
      }
      before=new Set(s.holes.map((h,i)=>i+':'+h?.kind))
    }
  })
  assert.equal(s.phase,'lost')
  assert.equal(s.time,0)
  assert.ok(squirrels>40,'squirrels '+squirrels)
  assert.equal(hedgehogs,0,'a random value of .5 never makes a hedgehog')
  const score=s.score
  s.holes[1]={kind:'squirrel',life:1}
  g.move(s,'pick',1)
  assert.equal(s.score,score)
  assert.equal(g.tick(s,1),false)
})

test('acorn peek AC-2 spawns speed up and hedgehogs only come after a warm-up',async()=>{
  const g=await peek(),s=g.create()
  g.move(s,'start')
  s.holes[4]=null
  fixed(Array(40).fill(.1),()=>secs(g,s,4))
  assert.ok(s.holes.every(h=>h?.kind!=='hedgehog'),'no hedgehog in the first seconds')
  fixed(Array(40).fill(.1),()=>secs(g,s,4))
  assert.ok(s.holes.some(h=>h?.kind==='hedgehog'))
  assert.ok(s.holes.filter(Boolean).length<=9)
  const early=g.create(),late=g.create()
  late.time=5
  for(const x of [early,late]){ g.move(x,'start'); x.holes[4]=null; x.wait=0 }
  fixed([.5,.9,.5,.9],()=>{ g.tick(early,1/120); g.tick(late,1/120) })
  assert.ok(late.wait<early.wait)
  assert.ok(late.holes.find(Boolean).life<early.holes.find(Boolean).life)
})

test('acorn peek AC-2 number keys follow the board layout',async()=>{
  const g=await peek()
  const key=code=>g.key({code})
  assert.deepEqual(['Digit1','Digit5','Digit9'].map(key),[0,4,8])
  assert.deepEqual(['Numpad7','Numpad8','Numpad9','Numpad4','Numpad1','Numpad3'].map(key),[0,1,2,3,6,8])
  assert.equal(key('Digit0'),undefined)
  assert.equal(key('KeyA'),undefined)
})

test('acorn peek AC-1 labels, display and units in both languages',async()=>{
  const g=await peek(),s=g.create()
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'다람쥐 0마리')
  s.score=1
  assert.equal(g.display(s,en),'1 squirrel fed')
  assert.equal(g.units(3,en),'3 squirrels')
  assert.equal(g.units(3,ko),'3마리')
  const html=g.paint(s,en)
  assert.equal((html.match(/data-pick=/g)||[]).length,9)
  assert.match(html,/aria-label="5 · squirrel"/)
  assert.match(html,/1:00/)
  assert.doesNotMatch(html,/https?:/)
})

const chirp = async () => (await load('chirp-echo'))
// Run until the birds stop singing, recording every bird that lights up.
const listen = (g,s,limit=60) => {
  const heard=[]
  let lit=s.lit
  for(let i=0;i<limit*120&&s.phase==='running'&&s.mode!=='echo';i++){
    g.tick(s,1/120)
    if(s.lit!==lit&&s.lit!==null) heard.push(s.lit)
    lit=s.lit
  }
  return heard
}

test('chirp echo AC-1 waits for the first input with every bird quiet',async()=>{
  const g=await chirp(),s=g.create()
  assert.equal(s.phase,'ready')
  assert.equal(g.lower,undefined)
  assert.equal(g.action,true)
  assert.equal(g.press,true)
  assert.equal(g.tick(s,5),false)
  assert.equal(s.lit,null)
  assert.deepEqual(s.song,[])
  assert.match(g.message(s,ko=>ko),/같은 순서/)
  assert.match(g.message(s,(_,en)=>en),/same order/i)
  assert.equal(g.label((ko,en)=>en),'Start')
})

test('chirp echo AC-2 the song plays in order and input waits until it ends',async()=>{
  const g=await chirp(),s=g.create()
  fixed([.6],()=>g.move(s,'pick',3))
  assert.equal(s.phase,'running','a bird press also starts the round')
  assert.deepEqual(s.song,[2])
  assert.equal(s.score,0,'the starting press is not an answer')
  g.move(s,'pick',2)
  assert.equal(s.score,0,'presses while the birds sing are ignored')
  assert.deepEqual(listen(g,s),[2])
  assert.equal(s.mode,'echo')
  assert.equal(s.lit,null)
  assert.equal(g.tick(s,30),false,'waiting for an answer has no time limit')
  assert.equal(s.mode,'echo')
  const t=g.create()
  fixed([.1],()=>g.move(t,'start'))
  assert.deepEqual(t.song,[0])
  g.move(t,'start')
  assert.deepEqual(t.song,[0],'start only works once')
})

test('chirp echo AC-2 a right answer adds one note, a wrong one ends the round',async()=>{
  const g=await chirp(),s=g.create()
  fixed([.1],()=>g.move(s,'start'))
  listen(g,s)
  fixed([.9],()=>g.move(s,'pick',0))
  assert.equal(s.score,1)
  assert.deepEqual(s.song,[0,3])
  assert.equal(s.lit,0,'the pressed bird lights up')
  g.move(s,'pick',3)
  assert.equal(s.score,1,'no answers during the rest before the next song')
  assert.deepEqual(listen(g,s),[0,3])
  g.move(s,'pick',0)
  assert.equal(s.step,1)
  assert.equal(s.score,1,'a half song does not count')
  g.move(s,'pick',1)
  assert.equal(s.miss,1)
  assert.equal(s.phase,'running','the mistake shows before the result opens under the finger')
  g.move(s,'pick',0)
  assert.equal(s.step,1,'no answers after a mistake')
  secs(g,s,.4)
  assert.equal(s.phase,'running')
  secs(g,s,.3)
  assert.equal(s.phase,'lost')
  assert.equal(s.miss,1)
  assert.equal(s.score,1)
  g.move(s,'pick',3)
  g.move(s,'start')
  assert.equal(s.phase,'lost','input after the end is ignored')
  assert.equal(g.tick(s,1),false)
  for(const bad of [4,-1,'1',1.5]){
    const x=g.create()
    fixed([.1],()=>g.move(x,'start'))
    listen(g,x)
    g.move(x,'pick',bad)
    assert.equal(x.phase,'running',String(bad))
  }
})

test('chirp echo AC-2 repeated birds light up twice and the last note wins',async()=>{
  const g=await chirp(),s=g.create()
  fixed([.3],()=>g.move(s,'start'))
  listen(g,s)
  fixed([.3],()=>g.move(s,'pick',1))
  assert.deepEqual(listen(g,s),[1,1],'a repeated bird goes dark between notes')
  const w=g.create()
  fixed([.1],()=>g.move(w,'start'))
  w.song=Array(g.goal).fill(2)
  w.mode='echo'
  w.step=0
  for(let i=0;i<g.goal;i++) g.move(w,'pick',2)
  assert.equal(w.score,g.goal)
  assert.equal(w.song.length,g.goal,'no extra note after the last song')
  secs(g,w,.7)
  assert.equal(w.phase,'won')
  assert.equal(w.score,g.goal)
  assert.equal(g.goal,15)
})

test('chirp echo AC-2 longer songs play faster',async()=>{
  const g=await chirp()
  const time=n=>{
    const s=g.create()
    fixed([.1],()=>g.move(s,'start'))
    s.song=Array(n).fill(0).map((_,i)=>i%4)
    let k=0
    while(s.mode!=='echo'){ g.tick(s,1/120); k++ }
    return k/120/n
  }
  assert.ok(time(10)<time(2)*0.85,[time(10),time(2)])
  assert.ok(time(14)>0.3)
})

test('chirp echo AC-2 number keys pick the birds',async()=>{
  const g=await chirp()
  const key=code=>g.key({code})
  assert.deepEqual(['Digit1','Digit2','Digit3','Digit4','Numpad1','Numpad4'].map(key),[0,1,2,3,0,3])
  for(const code of ['Digit5','Digit0','Numpad5','KeyA']) assert.equal(key(code),undefined)
})

test('chirp echo AC-1 labels, display and units in both languages',async()=>{
  const g=await chirp(),s=g.create()
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'노래 0음')
  s.score=1
  assert.equal(g.display(s,en),'1 note')
  assert.equal(g.units(3,en),'3 notes')
  assert.equal(g.units(3,ko),'3음')
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,4)
  assert.match(html,/aria-label="1 · 빨간 새"/)
  assert.match(g.paint(s,en),/aria-label="4 · purple bird"/)
  assert.doesNotMatch(html,/https?:/)
  fixed([.1],()=>g.move(s,'start'))
  s.mode='listen'; s.lit=0
  assert.match(g.paint(s,en),/aria-label="1 · red bird · singing"/)
  assert.match(g.message(s,ko=>ko),/잘 보/)
  s.mode='echo'; s.lit=null; s.song=[0,1]; s.step=1
  assert.match(g.message(s,(_,en)=>en),/2 \/ 2/)
})

const peddler = async () => (await import('../src/mini/forest-peddler.mjs'))
// Market rolls: one per good that is not the village's own, one per price, then the news roll.
const calm = (n=8) => [...Array(n).fill(.9),...Array(8).fill(.5),.9]
const trip = (g,s,to,values=[]) => {
  g.move(s,'go')
  fixed(values,()=>g.move(s,'pick',to))
}

test('forest peddler AC-1 starts on day 1 in Oak Hill with the stake, debt and every price shown',async()=>{
  const {default:g,goods,DAYS}=await peddler()
  const s=fixed([],()=>g.create())
  assert.equal(DAYS,30)
  assert.deepEqual([s.phase,s.day,s.at,s.cash,s.debt,s.bank,s.room],['running',1,0,2000,5500,0,100])
  assert.deepEqual(s.cargo,Array(8).fill(0))
  assert.deepEqual(s.prices,goods.map(([,,lo,hi])=>lo+Math.floor(.5*(hi-lo+1))))
  assert.deepEqual(s.news,[])
  assert.equal(g.lower,undefined)
  assert.equal(g.action,undefined)
  assert.equal(g.display(s,ko=>ko),'1 / 30일')
  assert.equal(g.display(s,(_,en)=>en),'Day 1 / 30')
  assert.match(g.message(s,ko=>ko),/싸게 사서/)
  assert.match(g.message(s,(_,en)=>en),/buy low/)
  const html=g.paint(s,ko=>ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,8)
  assert.match(html,/aria-label="송로버섯 · 값 22,000 · 가진 것 0"/)
  assert.match(html,/data-act="bank"/)
  assert.match(html,/data-act="go"/)
  assert.match(html,/29일 남음/)
  assert.match(g.paint(s,(_,en)=>en),/Ginseng/)
  assert.doesNotMatch(html,/https?:/)
  // At least four goods are always on sale.
  const shut=fixed(Array(20).fill(.1),()=>g.create())
  assert.equal(shut.prices.filter(p=>p!==null).length,4)
})

test('forest peddler AC-2 buying fits the purse and cart, selling keeps the average price paid',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  s.prices=[null,null,1000,null,300,100,50,10]
  g.move(s,'pick',0)
  assert.equal(s.view,'market')
  g.move(s,'pick',7)
  assert.deepEqual([s.view,s.side,s.qty],['trade','buy',100])
  assert.equal(g.aim(s),'[data-act="ok"]')
  for(const [a,n] of [['minus-big',90],['minus',89],['plus-big',99],['plus-big',100],['minus-big',90],['max',100]]){
    g.move(s,a)
    assert.equal(s.qty,n,a)
  }
  g.move(s,'ok')
  assert.deepEqual([s.view,s.cash,s.cargo[7],s.paid[7]],['market',1000,100,1000])
  assert.equal(g.aim(s),'[data-pick="7"]')
  assert.match(g.message(s,ko=>ko),/솔방울 100개를 샀어요/)
  // A full cart cannot take more.
  g.move(s,'pick',6)
  assert.deepEqual([s.side,s.qty],['buy',0])
  assert.match(g.paint(s,ko=>ko),/data-act="ok" class="primary" disabled/)
  g.move(s,'ok')
  assert.equal(s.cargo[6],0)
  g.move(s,'back')
  g.move(s,'pick',7)
  assert.deepEqual([s.side,s.qty],['sell',100])
  for(let i=0;i<5;i++) g.move(s,'minus-big')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.cargo[7],s.paid[7]],[1500,50,500])
  // The purse limits a buy.
  g.move(s,'pick',5)
  assert.equal(s.qty,15)
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.cargo[5]],[0,15])
  s.prices[7]=40
  g.move(s,'pick',7)
  assert.match(g.paint(s,ko=>ko),/평균 산 값 10/)
  assert.match(g.paint(s,ko=>ko),/<small class="high">비싸요<\/small>/)
  g.move(s,'sell')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.cargo[7],s.paid[7]],[2000,0,0])
})

test('forest peddler AC-2 the owl bank repays, lends back up to the first loan, saves and withdraws',async()=>{
  const {default:g,LOAN}=await peddler()
  const s=fixed([],()=>g.create())
  s.cash=3000
  g.move(s,'bank')
  assert.deepEqual([s.view,s.side,s.qty],['bank','repay',3000])
  g.move(s,'minus-big')
  g.move(s,'ok')
  assert.deepEqual([s.view,s.cash,s.debt,s.qty],['bank',1000,3500,0])
  g.move(s,'borrow')
  assert.equal(s.qty,LOAN-3500)
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.debt],[3000,LOAN])
  g.move(s,'borrow')
  assert.equal(s.qty,0)
  g.move(s,'deposit')
  g.move(s,'minus')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.bank],[100,2900])
  g.move(s,'withdraw')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.bank],[3000,0])
  g.move(s,'repay')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.debt],[0,2500])
  // An empty purse is told where to borrow again.
  g.move(s,'back')
  assert.match(g.message(s,ko=>ko),/부엉이 은행에서 빌리/)
  s.cash=9000
  g.move(s,'bank')
  g.move(s,'ok')
  assert.equal(s.debt,0)
  assert.match(g.message(s,(_,en)=>en),/fully paid/)
  g.move(s,'back')
  s.at=1
  g.move(s,'bank')
  assert.equal(s.view,'market')
})

test('forest peddler AC-2 each trip takes a day, adds interest and opens the local specialty cheaply',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  s.bank=1000
  g.move(s,'go')
  assert.equal(s.view,'travel')
  assert.equal(g.aim(s),'.town:enabled')
  g.move(s,'pick',0)
  assert.equal(s.day,1)
  fixed([.9,...calm(7)],()=>g.move(s,'pick',3))
  assert.deepEqual([s.view,s.day,s.at,s.debt,s.bank],['market',2,3,6050,1050])
  // Hive Meadow always sells honey at three quarters of the price.
  assert.equal(s.prices[2],Math.round((1200+Math.floor(.5*3001))*.75))
  assert.equal(g.aim(s),'.good:enabled')
  assert.match(g.paint(s,ko=>ko),/벌집 들판/)
  for(let day=3;day<=30;day++) trip(g,s,day%2?1:2,[.9,...calm(7)])
  assert.equal(s.day,30)
  g.move(s,'go')
  assert.equal(s.view,'market')
  assert.match(g.paint(s,ko=>ko),/data-act="finish"/)
  assert.match(g.message(s,ko=>ko),/마지막 장날/)
})

test('forest peddler AC-2 news can push a price far above or below its usual range',async()=>{
  const {default:g}=await peddler()
  const up=fixed([],()=>g.create())
  trip(g,up,1,[.9,...Array(7).fill(.9),...Array(8).fill(.5),.1,0,.1,.5])
  assert.equal(up.prices[0],Math.round(16500*3))
  assert.match(g.message(up,ko=>ko),/오소리/)
  assert.match(g.paint(up,ko=>ko),/아주 비싸요/)
  const down=fixed([],()=>g.create())
  trip(g,down,1,[.9,...Array(7).fill(.9),...Array(8).fill(.5),.1,0,.9,.5])
  assert.equal(down.prices[0],Math.round(16500/3))
  assert.match(g.message(down,(_,en)=>en),/Boars/)
  assert.match(g.paint(down,(_,en)=>en),/bargain/)
})

test('forest peddler AC-2 the fox gang takes a toll or chases a runner',async()=>{
  const {default:g}=await peddler()
  const loaded=()=>{ const s=fixed([],()=>g.create()); s.cargo[7]=99; s.paid[7]=990; return s }
  const pay=loaded()
  trip(g,pay,2,[.1,...calm(7)])
  assert.deepEqual([pay.view,pay.event.kind,pay.event.toll],['event','fox',400])
  assert.equal(g.aim(pay),'.choices button:enabled')
  assert.match(g.message(pay,ko=>ko),/여우/)
  g.move(pay,'go')
  g.move(pay,'pick',1)
  assert.equal(pay.view,'event')
  g.move(pay,'pay')
  assert.deepEqual([pay.view,pay.cash,pay.cargo[7]],['market',1600,99])
  assert.match(g.message(pay,ko=>ko),/통행료/)
  const escape=loaded()
  trip(g,escape,2,[.1,...calm(7)])
  fixed([.3],()=>g.move(escape,'run'))
  assert.deepEqual([escape.cash,escape.cargo[7]],[2000,99])
  const caught=loaded()
  caught.cargo[5]=1
  trip(g,caught,2,[.1,...calm(7)])
  fixed([.9],()=>g.move(caught,'run'))
  assert.deepEqual([caught.cargo[7],caught.cargo[5],caught.paid[7]],[66,0,660])
  assert.match(g.message(caught,(_,en)=>en),/dropped 34/)
  // No toll can be paid from an empty purse.
  const broke=loaded()
  broke.cash=50
  trip(g,broke,2,[.1,...calm(7)])
  g.move(broke,'pay')
  assert.equal(broke.view,'event')
  assert.match(g.paint(broke,ko=>ko),/data-act="pay" class="primary" disabled/)
})

test('forest peddler AC-2 magpies, dropped goods and a bigger cart',async()=>{
  const {default:g}=await peddler()
  const magpie=fixed([],()=>g.create())
  trip(g,magpie,2,[.05,.5,...calm(7)])
  assert.equal(magpie.cash,2000-350)
  assert.match(g.message(magpie,ko=>ko),/까치가 지갑에서 도토리 350개/)
  const found=fixed([],()=>g.create())
  trip(g,found,2,[.1,.5,.5,...calm(7)])
  assert.equal(found.cargo[5],5)
  assert.match(g.message(found,(_,en)=>en),/chestnuts ×5/)
  const cart=fixed([],()=>g.create())
  trip(g,cart,2,[.2,.5,...calm(7)])
  assert.deepEqual([cart.view,cart.event.kind,cart.event.price],['event','cart',1200])
  g.move(cart,'take')
  assert.deepEqual([cart.view,cart.cash,cart.room],['market',800,120])
  const skip=fixed([],()=>g.create())
  trip(g,skip,2,[.2,.5,...calm(7)])
  g.move(skip,'skip')
  assert.deepEqual([skip.view,skip.cash,skip.room],['market',2000,100])
})

test('forest peddler AC-2 day 30 closes the books, pays the debt and records only a profit',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  g.move(s,'finish')
  assert.equal(s.phase,'running')
  Object.assign(s,{day:30,cash:9000,bank:1500,debt:5500})
  s.cargo[7]=3
  g.move(s,'finish')
  assert.deepEqual([s.phase,s.score,s.view],['won',5000,'ledger'])
  assert.equal(g.display(s,ko=>ko),'도토리 5,000개')
  assert.equal(g.display(s,(_,en)=>en),'5,000 acorns')
  assert.equal(g.units(1,(_,en)=>en),'1 acorn')
  assert.match(g.paint(s,ko=>ko),/남은 도토리/)
  assert.match(g.paint(s,ko=>ko),/팔지 못한 짐 3개/)
  g.move(s,'go')
  assert.equal(s.view,'ledger')
  const lost=fixed([],()=>g.create())
  Object.assign(lost,{day:30,cash:100,debt:80000})
  g.move(lost,'finish')
  assert.deepEqual([lost.phase,lost.score],['lost',-79900])
  assert.equal(g.display(lost,ko=>ko),'빚 79,900 남음')
  assert.match(g.paint(lost,(_,en)=>en),/Unpaid debt/)
})

test('forest peddler AC-2 review fixes: repaid principal can be borrowed back after interest',async()=>{
  const {default:g,LOAN}=await peddler()
  const s=fixed([],()=>g.create())
  for(const to of [1,2,1,0]) trip(g,s,to,[.9,...calm(to?7:8)])
  assert.equal(s.debt,Math.round(Math.round(Math.round(Math.round(LOAN*1.1)*1.1)*1.1)*1.1))
  g.move(s,'bank')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.debt],[0,s.debt])
  // The default repay emptied the purse; the same amount can be borrowed back.
  g.move(s,'borrow')
  assert.equal(s.qty,2000)
  assert.match(g.paint(s,ko=>ko),/갚은 만큼 다시 빌릴 수 있어요/)
  g.move(s,'back')
  assert.match(g.message(s,ko=>ko),/빌리/)
  assert.doesNotMatch(g.message(s,ko=>ko),/일찍 갚을수록/)
})

test('forest peddler AC-2 review fixes: a bank form starts empty after each deposit',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  g.move(s,'bank')
  g.move(s,'deposit')
  g.move(s,'minus-big')
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.bank,s.qty],[1000,1000,0])
  assert.equal(g.aim(s),'.tabs .on')
  // A second press on the same spot does nothing until an amount is chosen.
  g.move(s,'ok')
  assert.deepEqual([s.cash,s.bank],[1000,1000])
})

test('forest peddler AC-3 review fixes: focus never falls on a button that just turned off',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  g.move(s,'pick',7)
  g.move(s,'minus-big')
  assert.equal(g.aim(s),null)
  g.move(s,'max')
  assert.equal(g.aim(s),'[data-act="ok"]')
  g.move(s,'plus')
  g.move(s,'minus-big')
  for(let i=0;i<10;i++) g.move(s,'minus-big')
  assert.equal(g.aim(s),'.tabs .on')
  g.move(s,'back')
  assert.equal(g.aim(s),'[data-pick="7"]')
  g.move(s,'bank')
  g.move(s,'back')
  assert.equal(g.aim(s),'[data-act="bank"]')
  g.move(s,'go')
  g.move(s,'back')
  assert.equal(g.aim(s),'[data-act="go"]')
  // Step buttons name their visible sign and the current amount.
  g.move(s,'pick',7)
  assert.match(g.paint(s,ko=>ko),/aria-label="−10 · 지금 74개"/)
  assert.equal(g.views,true)
})

test('forest peddler AC-2 review fixes: the last days warn about unsold goods',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  Object.assign(s,{day:29})
  g.move(s,'go')
  assert.match(g.paint(s,ko=>ko),/내일이 마지막 장날/)
  g.move(s,'back')
  s.cargo[7]=12
  trip(g,s,1,[.9,...Array(7).fill(.9),...Array(8).fill(.5),.1,0,.1,.5])
  assert.equal(s.day,30)
  assert.match(g.message(s,ko=>ko),/오소리.*마지막 장날/)
  assert.match(g.paint(s,ko=>ko),/짐 12개 두고 마치기/)
  assert.match(g.paint(s,(_,en)=>en),/Finish, leaving 12 goods/)
  // Goods not traded today say so on the row.
  s.prices[6]=null
  assert.match(g.paint(s,ko=>ko),/<span class="price"><small>안 팔아요<\/small>/)
  assert.equal(g.keep(s),true)
  assert.equal(g.keep(fixed([],()=>g.create())),false)
})

test('forest peddler AC-2 review fixes: exactly even still counts as paying off the debt',async()=>{
  const {default:g}=await peddler()
  const s=fixed([],()=>g.create())
  Object.assign(s,{day:30,cash:5500,debt:5500})
  g.move(s,'finish')
  assert.deepEqual([s.phase,s.score],['won',0])
  assert.equal(g.display(s,(_,en)=>en),'0 acorns')
  assert.doesNotMatch(g.paint(s,(_,en)=>en),/-0/)
  const one=fixed([],()=>g.create())
  one.prices[0]=1000
  one.cash=1000
  g.move(one,'pick',0)
  g.move(one,'ok')
  assert.match(g.message(one,(_,en)=>en),/^Truffles: bought 1 for 1,000 acorns\.$/)
})

const grove = async () => (await import('../src/mini/grove-slide.mjs'))
const solved = [1,2,3,4,5,6,7,8,0]
const at = (s,tiles) => Object.assign(s,{tiles:[...tiles],score:0,stuck:null,phase:'running'})
const key = (code,key=code) => ({code,key})
// A 3×3 layout can be solved when the tiles have an even number of inversions.
const even = tiles => {
  const n=tiles.filter(Boolean)
  let k=0
  for(let i=0;i<n.length;i++) for(let j=i+1;j<n.length;j++) if(n[i]>n[j]) k++
  return k%2===0
}

test('grove slide AC-1 starts mixed, still and solvable',async()=>{
  const {default:g}=await grove()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  for(let k=0;k<200;k++){
    const s=g.create()
    assert.deepEqual([...s.tiles].sort(),[0,1,2,3,4,5,6,7,8])
    assert.ok(even(s.tiles),s.tiles.join())
    assert.ok(s.tiles.filter((n,i)=>n&&n!==i+1).length>=5,s.tiles.join())
    assert.equal(s.score,0)
    assert.equal(s.phase,'running')
  }
  for(const v of [0,.5,.99999]){
    const s=fixed(Array(400).fill(v),()=>g.create())
    assert.ok(even(s.tiles))
    assert.notDeepEqual(s.tiles,solved)
  }
  const s=g.create()
  assert.match(g.message(s,ko=>ko),/같은 줄/)
  assert.match(g.message(s,(_,en)=>en),/in line with the gap/i)
})

test('grove slide AC-2 a tile next to the gap slides in and counts one move',async()=>{
  const {default:g}=await grove(),s=at(g.create(),[1,2,3,4,5,6,7,0,8])
  g.move(s,'pick',7)
  assert.deepEqual(s.tiles,[1,2,3,4,5,6,0,7,8])
  assert.equal(s.score,1)
  g.move(s,'pick',4)
  assert.deepEqual(s.tiles,[1,2,3,0,5,6,4,7,8])
  assert.equal(s.score,2)
  assert.equal(s.phase,'running')
})

test('grove slide AC-2 a tile further along the line pushes every tile between',async()=>{
  const {default:g}=await grove(),s=at(g.create(),[1,2,3,4,5,6,7,8,0])
  s.tiles=[0,1,2,3,4,5,6,7,8]
  g.move(s,'pick',2)
  assert.deepEqual(s.tiles,[1,2,0,3,4,5,6,7,8])
  assert.equal(s.score,2)
  g.move(s,'pick',8)
  assert.deepEqual(s.tiles,[1,2,5,3,4,8,6,7,0])
  assert.equal(s.score,4)
})

test('grove slide AC-2 tiles off the gap line, the gap and bad input change nothing',async()=>{
  const {default:g}=await grove(),s=at(g.create(),[1,2,3,4,0,5,6,7,8])
  const before=[...s.tiles]
  g.move(s,'pick',1)
  assert.deepEqual(s.tiles,before)
  assert.equal(s.score,0)
  assert.equal(s.stuck,1)
  assert.match(g.message(s,ko=>ko),/1번 조각/)
  assert.match(g.message(s,(_,en)=>en),/Tile 1/)
  assert.equal(s.nudge,1)
  assert.match(g.paint(s,ko=>ko),/data-pick="1"[^>]*class="piece[^"]*stuck"/)
  g.move(s,'pick',1)
  assert.equal(s.nudge,2)
  // A second press on the same tile changes the live hint so screen readers read it again.
  const again=g.message(s,ko=>ko)
  g.move(s,'pick',1)
  assert.notEqual(g.message(s,ko=>ko),again)
  for(const bad of [0,9,-1,'2',1.5,undefined,null]) g.move(s,'pick',bad)
  g.move(s,'start')
  assert.deepEqual(s.tiles,before)
  assert.equal(s.score,0)
  g.move(s,'pick',2)
  assert.equal(s.stuck,null)
  assert.equal(s.score,1)
  assert.doesNotMatch(g.paint(s,ko=>ko),/stuck/)
})

test('grove slide AC-2 the last tile wins once and later input is ignored',async()=>{
  const {default:g}=await grove(),s=at(g.create(),[1,2,3,4,5,6,7,0,8])
  g.move(s,'pick',8)
  assert.deepEqual(s.tiles,solved)
  assert.equal(s.phase,'won')
  assert.equal(s.score,1)
  g.move(s,'pick',6)
  g.move(s,'pick',8)
  assert.deepEqual(s.tiles,solved)
  assert.equal(s.score,1)
  assert.match(g.paint(s,ko=>ko),/class="piece done"/)
})

test('grove slide AC-2 arrows move the tile beside the gap, digits name the tile',async()=>{
  const {default:g}=await grove(),s=at(g.create(),[1,2,3,4,0,5,6,7,8])
  assert.equal(g.slide,true)
  assert.equal(g.key(key('ArrowLeft'),s),5)
  assert.equal(g.key(key('ArrowRight'),s),4)
  assert.equal(g.key(key('ArrowUp'),s),7)
  assert.equal(g.key(key('ArrowDown'),s),2)
  assert.equal(g.key(key('Digit3'),s),3)
  assert.equal(g.key(key('Numpad8'),s),8)
  assert.equal(g.key(key('Digit9'),s),undefined)
  assert.equal(g.key(key('Enter'),s),undefined)
  assert.equal(g.key(key('Space',' '),s),undefined)
  at(s,[0,1,2,3,4,5,6,7,8])
  // At an edge an arrow is still ours so the page does not scroll, but nothing moves.
  assert.equal(g.key(key('ArrowRight'),s),0)
  assert.equal(g.key(key('ArrowDown'),s),0)
  g.move(s,'pick',g.key(key('ArrowDown'),s))
  assert.equal(s.score,0)
  assert.equal(s.stuck,null)
})

test('grove slide AC-1 labels, display and units in both languages',async()=>{
  const {default:g}=await grove(),s=at(g.create(),[1,2,3,4,0,5,6,7,8])
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'0번 이동')
  s.score=1
  assert.equal(g.display(s,en),'1 move')
  assert.equal(g.units(3,en),'3 moves')
  assert.equal(g.units(3,ko),'3번')
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,8)
  assert.match(html,/aria-label="2 · 1줄 2칸 · 밀 수 있음"/)
  assert.match(html,/aria-label="1 · 1줄 1칸"/)
  assert.match(g.paint(s,en),/aria-label="7 · row 3, column 2 · can slide"/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  assert.match(g.message(s,ko),/제자리 4 \/ 8/)
  assert.match(g.message(s,en),/4 of 8 tiles in place/)
})

test('grove slide AC-3 common screen only reads keys for games that opt in',()=>{
  const common=files('src/mini/common.mjs')
  assert.match(common,/if\(game\.slide\)/)
  assert.match(common,/game\.slide&&e\.repeat&&e\.key==='Enter'/)
})

const meadow = async () => (await import('../src/mini/meadow-bloom.mjs')).default
const grid = text => [...text.replace(/\s/g,'')].map(Number)
const patch = cells => {
  // The patch is every cell joined to the top-left corner through its own color.
  const seen=new Set([0])
  for(const i of seen) for(const n of [i-10,i+10,i%10?i-1:-1,i%10<9?i+1:-1])
    if(n>=0&&n<100&&!seen.has(n)&&cells[n]===cells[0]) seen.add(n)
  return seen
}
const sow = (s,cells,limit=20) => Object.assign(s,{cells:[...cells],score:0,limit,phase:'running',same:null,gain:null})
// Always take the color that grows the patch most, lowest color on ties.
const greedyPlay = cells => {
  cells=[...cells]
  const picks=[]
  while(patch(cells).size<100){
    let best=-1,pick=0
    for(let c=1;c<=5;c++){
      if(c===cells[0]) continue
      const x=[...cells]
      for(const i of patch(x)) x[i]=c
      if(patch(x).size>best){ best=patch(x).size; pick=c }
    }
    for(const i of patch(cells)) cells[i]=pick
    picks.push(pick)
  }
  return picks
}
const stripes = grid(`
  1122334455 1122334455 1122334455 1122334455 1122334455
  1122334455 1122334455 1122334455 1122334455 1122334455`)

test('meadow bloom AC-1 starts still with five colors and a fair move limit',async()=>{
  const g=await meadow()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  assert.equal(g.slide,true)
  for(let k=0;k<150;k++){
    const s=g.create()
    assert.equal(s.cells.length,100)
    assert.ok(s.cells.every(c=>Number.isInteger(c)&&c>=1&&c<=5))
    assert.equal(new Set(s.cells).size,5)
    assert.equal(s.score,0)
    assert.equal(s.phase,'running')
    const picks=greedyPlay(s.cells)
    assert.ok(picks.length>=8,s.cells.join(''))
    // The limit leaves two spare moves over a simple greedy run, so every board can be won.
    assert.equal(s.limit,picks.length+2)
  }
  for(const v of [0,.5,.99999]){
    const s=fixed(Array(200).fill(v),()=>g.create())
    assert.equal(new Set(s.cells).size,5)
    assert.ok(patch(s.cells).size<100)
    assert.equal(s.limit,greedyPlay(s.cells).length+2)
  }
  const s=g.create()
  assert.match(g.message(s,ko=>ko),/왼쪽 위/)
  assert.match(g.message(s,ko=>ko),new RegExp(s.limit+'번 안에'))
  assert.match(g.message(s,(_,en)=>en),/top-left/)
})

test('meadow bloom AC-2 a color floods the patch, joins touching flowers and counts one move',async()=>{
  const g=await meadow(),s=sow(await g.create(),stripes)
  g.move(s,'pick',2)
  assert.equal(s.score,1)
  assert.equal(s.gain,20)
  assert.equal(patch(s.cells).size,40)
  assert.ok([...patch(s.cells)].every(i=>s.cells[i]===2))
  assert.equal(s.cells[2],2)
  assert.equal(s.cells[4],3,'cells beyond the touching color stay')
  g.move(s,'pick',3)
  assert.equal(s.score,2)
  assert.equal(patch(s.cells).size,60)
  assert.match(g.message(s,ko=>ko),/꽃밭 60 \/ 100칸 \(\+20\) · 남은 이동 18/)
  assert.match(g.message(s,(_,en)=>en),/Patch 60 of 100 \(\+20\) · 18 moves left/)
  // A color that touches nothing still costs a move and grows nothing.
  g.move(s,'pick',1)
  assert.equal(s.score,3)
  assert.equal(s.gain,0)
  assert.equal(patch(s.cells).size,60)
  assert.equal(s.phase,'running')
})

test('meadow bloom AC-2 the current color and bad input change nothing',async()=>{
  const g=await meadow(),s=sow(await g.create(),stripes)
  const before=[...s.cells]
  g.move(s,'pick',1)
  assert.deepEqual(s.cells,before)
  assert.equal(s.score,0)
  assert.equal(s.same,1)
  assert.match(g.message(s,ko=>ko),/이미 빨강이에요/)
  assert.match(g.message(s,(_,en)=>en),/already red/)
  assert.match(g.paint(s,ko=>ko),/data-pick="1"[^>]*class="swatch[^"]*stuck/)
  // A second press on the same color changes the live hint so screen readers read it again.
  const again=g.message(s,ko=>ko)
  g.move(s,'pick',1)
  assert.notEqual(g.message(s,ko=>ko),again)
  for(const bad of [0,6,-1,'2',1.5,undefined,null,NaN]) g.move(s,'pick',bad)
  g.move(s,'start')
  g.move(s,'left')
  assert.deepEqual(s.cells,before)
  assert.equal(s.score,0)
  g.move(s,'pick',2)
  assert.equal(s.same,null)
  assert.equal(s.score,1)
  assert.doesNotMatch(g.paint(s,ko=>ko),/stuck/)
  sow(s,stripes)
  s.cells[0]=4
  g.move(s,'pick',4)
  assert.match(g.message(s,ko=>ko),/이미 보라예요/)
})

test('meadow bloom AC-2 filling the board wins once, even on the last allowed move',async()=>{
  const g=await meadow(),s=sow(await g.create(),stripes,4)
  for(const c of [2,3,4]) g.move(s,'pick',c)
  assert.equal(s.phase,'running')
  g.move(s,'pick',5)
  assert.equal(s.phase,'won')
  assert.equal(s.score,4)
  assert.ok(s.cells.every(c=>c===5))
  g.move(s,'pick',1)
  assert.equal(s.score,4)
  assert.ok(s.cells.every(c=>c===5))
  assert.equal(g.display(s,ko=>ko),'이동 4 / 4')
})

test('meadow bloom AC-2 running out of moves ends the round and ignores later input',async()=>{
  const g=await meadow(),s=sow(await g.create(),stripes,3)
  g.move(s,'pick',2)
  g.move(s,'pick',1)
  assert.equal(s.phase,'running')
  g.move(s,'pick',2)
  assert.equal(s.phase,'lost')
  assert.equal(s.score,3)
  const cells=[...s.cells]
  g.move(s,'pick',3)
  assert.deepEqual(s.cells,cells)
  assert.equal(s.score,3)
  assert.equal(g.display(s,ko=>ko),'이동 3 / 3 · 꽃밭 40 / 100칸')
  // A finished board stays readable but its flower buttons are off.
  assert.equal((g.paint(s,ko=>ko).match(/<button[^>]* disabled/g)||[]).length,5)
  // Only a quick second tap right after the result opens is held back, through an opt-in hook.
  assert.equal(g.views,undefined)
  assert.ok(g.settle>=400&&g.settle<=800)
  assert.equal(g.display(s,(_,en)=>en),'Moves 3 / 3 · patch 40 of 100')
})

test('meadow bloom AC-2 greedy play always fits the limit',async()=>{
  const g=await meadow()
  for(let k=0;k<100;k++){
    const s=g.create()
    for(const c of greedyPlay(s.cells)) g.move(s,'pick',c)
    assert.equal(s.phase,'won')
    assert.equal(s.score,s.limit-2)
  }
})

test('meadow bloom AC-2 number keys 1 to 5 pick the colors',async()=>{
  const g=await meadow(),s=sow(await g.create(),stripes)
  assert.equal(g.key(key('Digit1'),s),1)
  assert.equal(g.key(key('Digit5'),s),5)
  assert.equal(g.key(key('Numpad3'),s),3)
  for(const code of ['Digit0','Digit6','Numpad6','ArrowLeft','Enter','KeyP']) assert.equal(g.key(key(code),s),undefined)
  assert.equal(g.key(key('Space',' '),s),undefined)
})

test('meadow bloom AC-1 labels, display and units in both languages',async()=>{
  const g=await meadow(),s=sow(await g.create(),stripes,18)
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'이동 0 / 18')
  assert.equal(g.display(s,en),'Moves 0 / 18')
  assert.equal(g.units(3,ko),'3번')
  assert.equal(g.units(1,en),'1 move')
  assert.equal(g.units(3,en),'3 moves')
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,5)
  assert.match(html,/aria-label="1 · 빨강 · 지금 꽃밭 색"/)
  assert.match(html,/aria-label="2 · 노랑"/)
  assert.match(g.paint(s,en),/aria-label="3 · blue"/)
  assert.match(html,/role="img" aria-label="꽃밭 20 \/ 100칸 · 빨강"/)
  assert.match(html,/data-cells="1122334455/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  assert.doesNotMatch(files('play/meadow-bloom/index.html'),/https?:/)
  assert.match(files('play/meadow-bloom/index.html'),/data-game="meadow-bloom"/)
})

test('meadow bloom AC-3 common screen holds back result taps only for games that opt in',()=>{
  const common=files('src/mini/common.mjs')
  assert.match(common,/if\(!game\.settle\|\|e\.detail<1\) return/)
  assert.match(common,/stopImmediatePropagation/)
})

const planks = async () => (await import('../src/mini/treetop-planks.mjs')).default
const drop = (g,s,dx) => { s.cur.x=s.planks.at(-1).x+dx; s.since=1; g.move(s,'pick',0) }

test('treetop planks AC-1 waits for the first input on a still base plank',async()=>{
  const g=await planks(),s=g.create()
  assert.equal(s.phase,'ready')
  assert.equal(s.planks.length,1)
  assert.equal(s.score,0)
  const x=s.cur.x
  assert.equal(g.tick(s,.5),false)
  assert.equal(s.cur.x,x)
  g.move(s,'pick',0)
  assert.equal(s.phase,'running')
  assert.equal(s.planks.length,1,'the first press only starts the plank')
  const t=g.create()
  g.move(t,'start')
  assert.equal(t.phase,'running')
})

test('treetop planks AC-2 the plank slides, bounces at both edges and speeds up with height',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  const x=s.cur.x
  step(g,s,60)
  assert.ok(s.cur.x>x)
  assert.equal(s.cur.dir,1)
  s.cur.x=300-s.cur.w/2-1
  step(g,s,12)
  assert.equal(s.cur.dir,-1)
  assert.ok(s.cur.x+s.cur.w/2<=300)
  s.cur.x=-s.cur.w/2+1
  step(g,s,12)
  assert.equal(s.cur.dir,1)
  assert.ok(s.cur.x+s.cur.w/2>=0)
  assert.ok(g.speed(s)<g.speed({planks:Array(21)}))
  assert.equal(g.speed({planks:Array(200)}),g.speed({planks:Array(31)}))
})

test('treetop planks AC-2 a close drop snaps for two points, an offset drop trims the overhang',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  const base=s.planks[0]
  drop(g,s,4)
  assert.deepEqual(s.planks[1],{x:base.x,w:base.w})
  assert.equal(s.score,2)
  assert.equal(s.combo,1)
  assert.equal(s.note,'perfect')
  drop(g,s,-40)
  assert.deepEqual(s.planks[2],{x:base.x,w:base.w-40})
  assert.deepEqual({x:s.chip.x,w:s.chip.w},{x:base.x-40,w:40})
  assert.equal(s.score,3)
  assert.equal(s.combo,0)
  assert.equal(s.note,'cut')
  assert.equal(s.cur.w,base.w-40,'the next plank keeps the trimmed width')
  assert.equal(s.phase,'running')
})

test('treetop planks AC-2 three perfect drops in a row widen the plank, never past the start width',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  drop(g,s,30)
  const w=s.cur.w
  drop(g,s,0); drop(g,s,1)
  assert.equal(s.cur.w,w)
  drop(g,s,-2)
  assert.equal(s.note,'grow')
  assert.equal(s.planks.at(-1).w,w+12)
  assert.equal(s.cur.w,w+12)
  const full=g.create()
  g.move(full,'start')
  for(let i=0;i<3;i++) drop(g,full,0)
  assert.equal(full.planks.at(-1).w,160)
})

test('treetop planks AC-2 a full miss ends the round once and later input is ignored',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  drop(g,s,0)
  drop(g,s,170)
  assert.equal(s.phase,'lost')
  assert.equal(s.score,2)
  assert.equal(s.planks.length,2)
  assert.equal(s.note,'miss')
  g.move(s,'pick',0)
  g.move(s,'start')
  assert.equal(s.score,2)
  assert.equal(g.tick(s,.1),false)
  const edge=g.create()
  g.move(edge,'start')
  drop(g,edge,-160)
  assert.equal(edge.phase,'lost','touching only the corner is a miss')
})

test('treetop planks AC-2 the thirtieth floor finishes the treehouse',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  for(let i=0;i<29;i++) drop(g,s,i%2?0:5)
  assert.equal(s.phase,'running')
  drop(g,s,0)
  assert.equal(s.planks.length,31)
  assert.equal(s.phase,'won')
  const score=s.score
  g.move(s,'pick',0)
  assert.equal(s.score,score)
  assert.equal(s.planks.length,31)
})

test('treetop planks AC-2 bad input changes nothing',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  for(const [a,i] of [['pick',1],['pick','0'],['left',0],['flap',0]]) g.move(s,a,i)
  assert.equal(s.planks.length,1)
  assert.equal(s.score,0)
})

test('treetop planks AC-3 space and down arrow drop, but not from other buttons',async()=>{
  const g=await planks()
  const key=(code,target={closest:()=>null,dataset:{}})=>g.key({code,target})
  assert.equal(key('Space'),0)
  assert.equal(key('ArrowDown'),0)
  assert.equal(key('KeyA'),undefined)
  assert.equal(key('Enter'),undefined)
  assert.equal(key('Space',{closest:()=>({}),dataset:{}}),undefined)
  assert.equal(key('Space',{closest:()=>({}),dataset:{pick:'0'}}),0)
  // Review fix: the down arrow drops even after a mouse press left focus on another button.
  assert.equal(key('ArrowDown',{closest:()=>({}),dataset:{}}),0)
})

test('treetop planks AC-1 labels, display and units in both languages',async()=>{
  const g=await planks(),s=g.create()
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'0층 · 0점')
  assert.equal(g.display(s,en),'Floor 0 · 0 pts')
  assert.equal(g.units(3,ko),'3점')
  assert.equal(g.units(1,en),'1 point')
  assert.equal(g.units(3,en),'3 points')
  assert.match(g.message(s,ko),/누르/)
  assert.match(g.message(s,en),/30/)
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,1)
  assert.match(html,/aria-label="판자 내려놓기 · 0층 \/ 30층"/)
  assert.match(g.paint(s,en),/aria-label="Drop the plank · floor 0 of 30"/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  g.move(s,'start'); drop(g,s,0)
  assert.match(g.message(s,ko),/딱/)
  drop(g,s,30)
  assert.match(g.message(s,en),/trim/i)
  assert.doesNotMatch(files('play/treetop-planks/index.html'),/https?:/)
  assert.match(files('play/treetop-planks/index.html'),/data-game="treetop-planks"/)
})

test('treetop planks AC-3 common screen holds the result dialog only for games that opt in',async()=>{
  const common=files('src/mini/common.mjs')
  assert.match(common,/game\.hold&&dialog\.open&&performance\.now\(\)-opened<game\.hold/)
  assert.equal((await planks()).hold>=500,true)
  for(const id of ids.filter(id=>id!=='treetop-planks')) assert.equal((await load(id)).hold,undefined)
})

test('treetop planks AC-2 review fix: a second press in the same instant does not drop the next plank',async()=>{
  const g=await planks(),s=g.create()
  g.move(s,'start')
  drop(g,s,0)
  g.move(s,'pick',0)
  assert.equal(s.planks.length,2,'two fingers at once drop one plank')
  step(g,s,6)
  g.move(s,'pick',0)
  assert.equal(s.planks.length,2)
  step(g,s,10)
  s.cur.x=s.planks.at(-1).x
  g.move(s,'pick',0)
  assert.equal(s.planks.length,3)
})

test('treetop planks AC-3 review fix: a held Space or Enter never presses the result dialog',()=>{
  const common=files('src/mini/common.mjs')
  assert.match(common,/game\.hold&&e\.repeat&&\[' ','Enter'\]\.includes\(e\.key\)&&dialog\.open/)
})

test('treetop planks AC-1 review fix: a finished board shows no sparkles or falling pieces',async()=>{
  const g=await planks(),s=g.create()
  const motion=globalThis.matchMedia
  globalThis.matchMedia=()=>({matches:false})
  try {
    g.move(s,'start')
    drop(g,s,30)
    s.since=0
    assert.match(g.paint(s,k=>k),/opacity="[^"]*" transform="translate\(0/,'a running board draws the falling piece')
    drop(g,s,-200)
    assert.equal(s.phase,'lost')
    assert.doesNotMatch(g.paint(s,k=>k),/transform="translate\(0 /)
    const w=g.create()
    g.move(w,'start')
    for(let i=0;i<30;i++) drop(g,w,0)
    assert.equal(w.phase,'won')
    w.since=0
    assert.doesNotMatch(g.paint(w,k=>k),/scale\(\.45\)/)
  } finally { globalThis.matchMedia=motion }
})

const berries = async () => (await import('../src/mini/berry-lock.mjs')).default
const lock = (s,secret) => Object.assign(s,{secret:[...secret],rows:[],cur:[],score:0,phase:'running',note:null})
const guess = (g,s,row) => { for(const c of row) g.move(s,'pick',c); g.move(s,'check') }
const press = (code,target=null) => ({code,key:code,target:{closest:()=>target}})

test('berry lock AC-1 starts still with a hidden lock of four different fruits',async()=>{
  const g=await berries()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  assert.equal(g.slide,true)
  for(let k=0;k<200;k++){
    const s=g.create()
    assert.equal(s.secret.length,4)
    assert.equal(new Set(s.secret).size,4)
    assert.ok(s.secret.every(c=>Number.isInteger(c)&&c>=1&&c<=6))
    assert.deepEqual([s.phase,s.score,s.limit,s.rows.length,s.cur.length],['running',0,8,0,0])
  }
  // The shuffle takes Math.random in order, so the browser tests can fix the lock.
  for(const v of [0,.5,.99999]) assert.equal(new Set(fixed(Array(10).fill(v),()=>g.create()).secret).size,4)
  assert.deepEqual(fixed([.99,.99,.99,.99,.99],()=>g.create()).secret,[1,2,3,4])
  const s=g.create()
  assert.doesNotMatch(g.paint(s,k=>k),/data-secret/,'the lock stays hidden while the round runs')
})

test('berry lock AC-2 a guess counts fruits in place and fruits elsewhere',async()=>{
  const g=await berries(),s=lock(g.create(),[1,2,3,4])
  guess(g,s,[1,3,5,6])
  assert.deepEqual(s.rows[0],{guess:[1,3,5,6],exact:1,near:1})
  assert.equal(s.score,1)
  assert.deepEqual(s.cur,[])
  guess(g,s,[4,3,2,1])
  assert.deepEqual([s.rows[1].exact,s.rows[1].near],[0,4])
  guess(g,s,[5,6,1,2])
  assert.deepEqual([s.rows[2].exact,s.rows[2].near],[0,2])
  guess(g,s,[1,2,6,5])
  assert.deepEqual([s.rows[3].exact,s.rows[3].near],[2,0])
  assert.equal(s.phase,'running')
  assert.equal(s.score,4)
})

test('berry lock AC-2 picking fills slots in order, erase removes the last, a fruit is used once per guess',async()=>{
  const g=await berries(),s=lock(g.create(),[1,2,3,4])
  g.move(s,'erase')
  assert.equal(s.note,'empty')
  g.move(s,'pick',2); g.move(s,'pick',5)
  assert.deepEqual(s.cur,[2,5])
  assert.equal(s.note,null)
  g.move(s,'pick',5)
  assert.deepEqual(s.cur,[2,5])
  assert.equal(s.note,'used')
  g.move(s,'check')
  assert.equal(s.note,'short')
  assert.equal(s.score,0)
  assert.equal(s.rows.length,0)
  g.move(s,'erase')
  assert.deepEqual(s.cur,[2])
  g.move(s,'pick',5); g.move(s,'pick',1); g.move(s,'pick',6)
  g.move(s,'pick',3)
  assert.deepEqual(s.cur,[2,5,1,6])
  assert.equal(s.note,'full')
  // The key hook sends erase and check through pick, like the number keys.
  g.move(s,'pick','erase')
  assert.deepEqual(s.cur,[2,5,1])
  g.move(s,'pick',3)
  g.move(s,'pick','check')
  assert.equal(s.score,1)
  for(const [a,c] of [['pick',0],['pick',7],['pick',2.5],['pick','2'],['pick',null],['start'],['left'],['flap'],['pad',3]]){
    const before=JSON.stringify(s)
    g.move(s,a,c)
    assert.deepEqual({...JSON.parse(JSON.stringify(s)),note:null},{...JSON.parse(before),note:null},a+' '+c)
  }
})

test('berry lock AC-2 four in place opens the lock once, even on the last try',async()=>{
  const g=await berries(),s=lock(g.create(),[6,1,4,2])
  for(let i=0;i<7;i++) guess(g,s,[1,2,3,5])
  assert.equal(s.phase,'running')
  guess(g,s,[6,1,4,2])
  assert.equal(s.phase,'won')
  assert.equal(s.score,8)
  const rows=s.rows.length
  guess(g,s,[1,2,3,4])
  g.move(s,'erase')
  assert.equal(s.rows.length,rows)
  assert.deepEqual(s.cur,[])
  const quick=lock(g.create(),[3,5,2,6])
  guess(g,quick,[3,5,2,6])
  assert.deepEqual([quick.phase,quick.score],['won',1])
  assert.match(g.paint(quick,k=>k),/data-secret="3526"/)
})

test('berry lock AC-2 eight misses end the round, reveal the lock and ignore later input',async()=>{
  const g=await berries(),s=lock(g.create(),[1,2,3,4])
  for(let i=0;i<8;i++) guess(g,s,[2,1,4,3])
  assert.equal(s.phase,'lost')
  assert.equal(s.score,8)
  guess(g,s,[1,2,3,4])
  assert.equal(s.phase,'lost')
  assert.equal(s.rows.length,8)
  assert.match(g.paint(s,k=>k),/data-secret="1234"/)
  assert.match(g.display(s,k=>k),/정답 딸기 · 귤 · 레몬 · 청사과/)
  assert.match(g.display(s,(_,e)=>e),/Answer strawberry · tangerine · lemon · green apple/)
})

test('berry lock AC-3 number keys pick fruits, Backspace erases, Enter checks only off buttons',async()=>{
  const g=await berries(),s=lock(g.create(),[1,2,3,4])
  assert.equal(g.key(press('Digit1'),s),1)
  assert.equal(g.key(press('Digit6'),s),6)
  assert.equal(g.key(press('Numpad4'),s),4)
  assert.equal(g.key(press('Backspace'),s),'erase')
  assert.equal(g.key(press('Delete'),s),'erase')
  assert.equal(g.key(press('Enter'),s),'check')
  assert.equal(g.key(press('NumpadEnter'),s),'check')
  // Enter on a focused button presses that button instead.
  assert.equal(g.key(press('Enter',{}),s),undefined)
  for(const code of ['Digit0','Digit7','Numpad7','ArrowLeft','Space','KeyP']) assert.equal(g.key(press(code),s),undefined)
})

test('berry lock AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await berries(),s=lock(g.create(),[1,2,3,4])
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'시도 0 / 8')
  assert.equal(g.display(s,en),'Try 0 / 8')
  assert.equal(g.units(3,ko),'3번')
  assert.equal(g.units(1,en),'1 try')
  assert.equal(g.units(3,en),'3 tries')
  assert.match(g.message(s,ko),/4개/)
  assert.match(g.message(s,en),/8 tries/)
  let html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,6)
  assert.match(html,/data-act="erase"/)
  assert.match(html,/data-act="check"/)
  assert.match(html,/aria-label="1 · 딸기"/)
  assert.match(g.paint(s,en),/aria-label="6 · grape"/)
  g.move(s,'pick',1)
  assert.match(g.paint(s,ko),/aria-label="1 · 딸기 · 골랐어요"/)
  assert.match(g.message(s,ko),/1 \/ 4.*딸기/)
  g.move(s,'pick',1)
  assert.match(g.message(s,ko),/이미/)
  for(const c of [3,5,6]) g.move(s,'pick',c)
  g.move(s,'check')
  assert.match(g.message(s,ko),/자리까지 맞음 1.*열매만 맞음 1.*남은 시도 7/)
  assert.match(g.message(s,en),/1 in place.*1 elsewhere.*7 tries left/)
  html=g.paint(s,ko)
  assert.match(html,/1번째: 딸기, 레몬, 블루베리, 포도 · 자리까지 맞음 1, 열매만 맞음 1/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  assert.doesNotMatch(files('play/berry-lock/index.html'),/https?:/)
  assert.match(files('play/berry-lock/index.html'),/data-game="berry-lock"/)
})

const pines = async () => (await import('../src/mini/pinecone-drop.mjs')).default
// Every drop comes a second after the last, so the quick double-tap guard never applies unless a test asks.
const clocked = g => { let now=0; g.now=()=>(now+=1000); return ms=>{ g.now=()=>now+=ms } }
const board = (s,text) => { s.cols=text.split(',').map(c=>[...c].map(Number)); return s }
const drops = (g,s,list) => { for(const c of list) g.move(s,'pick',c) }

test('pinecone drop AC-1 starts still on an empty 7 by 6 board',async()=>{
  const g=await pines()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  assert.equal(g.slide,true)
  assert.ok(g.settle>0)
  const s=g.create()
  assert.deepEqual([s.phase,s.score,s.cols.length,s.cols.flat().length],['running',0,7,0])
  const html=g.paint(s,k=>k)
  assert.equal((html.match(/data-pick=/g)||[]).length,7)
  assert.match(html,/data-cols=",,,,,,"/)
})

test('pinecone drop AC-2 a pinecone falls to the lowest hole and the squirrel answers once',async()=>{
  const g=await pines()
  clocked(g)
  const s=g.create()
  fixed([0],()=>g.move(s,'pick',4))
  assert.equal(s.score,1)
  assert.deepEqual(s.cols[3][0],1)
  assert.equal(s.cols.flat().filter(v=>v===2).length,1,'the squirrel drops one acorn')
  assert.equal(s.cols.flat().length,2)
  assert.ok(s.last&&s.last.c>=0&&s.last.c<7)
  assert.equal(s.cols[s.last.c][s.last.r],2)
  fixed([0],()=>g.move(s,'pick',4))
  assert.equal(s.cols.flat().length,4)
  assert.equal(s.cols[3].filter(v=>v===1).length,2)
})

test('pinecone drop AC-2 four in a row wins across, up, and on both diagonals',async()=>{
  const g=await pines()
  clocked(g)
  for(const [text,col,line] of [
    // Across the bottom.
    ['1,1,1,,,22,2',4,'0:0 1:0 2:0 3:0'],
    // Up one column.
    ['111,2,2,,,,2',1,'0:0 0:1 0:2 0:3'],
    // Rising to the right.
    ['1,21,221,222,,,',4,'0:0 1:1 2:2 3:3'],
    // Falling to the right.
    [',,,222,221,21,1',4,'3:3 4:2 5:1 6:0']]){
    const s=board(g.create(),text)
    s.score=3
    g.move(s,'pick',col)
    assert.equal(s.phase,'won',text)
    assert.equal(s.score,4)
    assert.equal(s.line.map(([c,r])=>c+':'+r).sort().join(' '),line.split(' ').sort().join(' '),text)
    assert.equal(s.cols.flat().filter(v=>v===2).length,text.split('').filter(v=>v==='2').length,'the squirrel does not answer a winning drop')
    assert.match(g.paint(s,k=>k),/data-line="/)
  }
})

test('pinecone drop AC-2 the squirrel takes its own win first, then blocks yours',async()=>{
  const g=await pines()
  clocked(g)
  // The squirrel has three acorns up column 7, and you have three across the bottom.
  let s=board(g.create(),'1,1,1,,,,222')
  fixed([0],()=>g.move(s,'pick',6))
  assert.equal(s.phase,'lost')
  assert.equal(s.end,'beaten')
  assert.deepEqual(s.last,{c:6,r:3})
  assert.equal(s.line.length,4)
  // With no win of its own, it blocks your three across the bottom.
  s=board(g.create(),'1,1,,,,2,2')
  fixed([0],()=>g.move(s,'pick',3))
  assert.equal(s.phase,'running')
  assert.equal(s.cols[3][0],2,'the squirrel blocks column 4')
  // It does not drop under a cell that would hand you the win.
  // You need the fourth cell of a diagonal at column 4, row 4; the squirrel must not fill row 3 under it.
  s=board(g.create(),'1,21,221,12,,,')
  for(const r of [0,.5,.99]) assert.notEqual(fixed([r],()=>g.choose(s)),3,'column 4 would let you finish the diagonal')
})

test('pinecone drop AC-2 ties between equal columns follow Math.random',async()=>{
  const g=await pines()
  // An empty board scores the middle highest; one column alone means no tie.
  assert.equal(fixed([.99],()=>g.choose(g.create())),3)
  const s=board(g.create(),'2,,,1,,,2')
  const a=fixed([0],()=>g.choose(s)),b=fixed([.99],()=>g.choose(s))
  assert.ok(a>=0&&b<7)
})

test('pinecone drop AC-2 a full column, bad input, a quick double tap and a finished round change nothing',async()=>{
  const g=await pines()
  const later=clocked(g)
  const s=board(g.create(),'121212,,,,,,')
  const same=()=>JSON.stringify({...s,note:null,nudge:0})
  let before=same()
  g.move(s,'pick',1)
  assert.equal(s.note,'full')
  assert.equal(same(),before)
  for(const [a,c] of [['pick',0],['pick',8],['pick',2.5],['pick','3'],['pick',null],['start'],['left'],['erase'],['check']]){
    before=same()
    g.move(s,a,c)
    assert.equal(same(),before,a+' '+c)
  }
  fixed([0],()=>g.move(s,'pick',3))
  assert.equal(s.score,1)
  // A second tap on the same column within a moment is the same tap.
  later(120)
  before=same()
  fixed([0],()=>g.move(s,'pick',3))
  assert.equal(same(),before)
  // A different column right away, or the same one later, is a new move.
  later(120)
  fixed([0],()=>g.move(s,'pick',5))
  assert.equal(s.score,2)
  later(1000)
  fixed([0],()=>g.move(s,'pick',5))
  assert.equal(s.score,3)
  const done=board(g.create(),'1,1,1,,,22,2')
  g.move(done,'pick',4)
  later(1000)
  before=JSON.stringify(done)
  g.move(done,'pick',5)
  assert.equal(JSON.stringify(done),before)
})

test('pinecone drop AC-2 a full board without four in a row is a draw',async()=>{
  const g=await pines()
  clocked(g)
  // Columns built so nobody has four; the last hole is in column 7.
  const s=board(g.create(),'112211,221122,112211,221122,112211,221122,11221')
  s.score=20
  g.move(s,'pick',7)
  assert.equal(s.phase,'lost')
  assert.equal(s.end,'draw')
  assert.match(g.display(s,k=>k),/무승부/)
  assert.match(g.display(s,(_,e)=>e),/Draw/)
})

test('pinecone drop AC-3 number keys 1 to 7 pick a column, other keys do nothing',async()=>{
  const g=await pines(),s=g.create()
  assert.equal(g.key(press('Digit1'),s),1)
  assert.equal(g.key(press('Digit7'),s),7)
  assert.equal(g.key(press('Numpad4'),s),4)
  for(const code of ['Digit0','Digit8','Numpad8','Enter','Space','ArrowLeft','KeyP','Backspace']) assert.equal(g.key(press(code),s),undefined)
})

test('pinecone drop AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await pines()
  clocked(g)
  const s=g.create(),ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'내 수 0')
  assert.equal(g.display(s,en),'Your moves 0')
  assert.equal(g.units(7,ko),'7수')
  assert.equal(g.units(1,en),'1 move')
  assert.equal(g.units(7,en),'7 moves')
  assert.match(g.message(s,ko),/4개/)
  assert.match(g.message(s,en),/four/)
  assert.match(g.paint(s,ko),/aria-label="1번 줄 · 비어 있음"/)
  assert.match(g.paint(s,en),/aria-label="Column 7 · empty"/)
  fixed([0],()=>g.move(s,'pick',4))
  const c=s.last.c+1
  assert.match(g.message(s,ko),new RegExp('다람쥐가 '+c+'번 줄에 도토리를'))
  assert.match(g.message(s,en),new RegExp('acorn in column '+c))
  assert.match(g.paint(s,ko),/aria-label="4번 줄 · 아래부터 솔방울/)
  const full=board(g.create(),'121212,,,,,,')
  assert.match(g.paint(full,ko),/aria-label="1번 줄 · 꽉 참 · 아래부터 솔방울, 도토리/)
  g.move(full,'pick',1)
  assert.match(g.message(full,ko),/꽉 찼어요/)
  assert.match(g.message(full,en),/full/)
  // A squirrel three that can finish next turn is called out.
  const warn=board(g.create(),'1,1,,,222,,')
  warn.last={c:4,r:2}
  assert.match(g.message(warn,ko),/조심/)
  assert.match(g.message(warn,en),/Watch out/)
  const won=board(g.create(),'1,1,1,,,22,2')
  g.move(won,'pick',4)
  assert.equal(g.display(won,ko),'내 수 1')
  assert.doesNotMatch(g.paint(won,ko),/https?:(?!\/\/www\.w3\.org)/)
  assert.doesNotMatch(files('play/pinecone-drop/index.html'),/https?:/)
  assert.match(files('play/pinecone-drop/index.html'),/data-game="pinecone-drop"/)
})

test('pinecone drop AC-2 review fix: the second tap of a double tap that filled a column keeps the squirrel announcement',async()=>{
  const g=await pines()
  const later=clocked(g)
  // Your pinecone was the fifth in column 4 and the squirrel answered on top, filling it.
  const s=board(g.create(),',,2221,112112,,,')
  later(120)
  Object.assign(s,{score:4,mine:{c:3,r:4},last:{c:3,r:5},at:g.now()})
  const before=JSON.stringify(s)
  g.move(s,'pick',4)
  assert.equal(JSON.stringify(s),before,'the second tap is ignored even though the column is now full')
  assert.equal(s.note,null)
  assert.match(g.message(s,k=>k),/다람쥐가 4번 줄/)
  // A later tap on the full column still explains itself.
  later(1000)
  g.move(s,'pick',4)
  assert.equal(s.note,'full')
})

test('pinecone drop AC-1 review fix: the squirrel ring stands out from the wood',async()=>{
  const g=await pines()
  clocked(g)
  const s=g.create()
  fixed([0],()=>g.move(s,'pick',4))
  assert.match(g.paint(s,k=>k),/stroke="#7a1f10"[^>]*stroke-dasharray/)
})
