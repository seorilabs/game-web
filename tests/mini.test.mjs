import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const ids = ['snake','sky-ray','solitaire','mines','pairs','bricks','acorn-peek','chirp-echo']
const load = async id => (await import('../src/mini/'+id+'.mjs')).default
const step = (game,s,n=1) => { for(let i=0;i<n && s.phase==='running';i++) game.tick(s,1/120) }
const files = name => readFileSync(new URL('../'+name,import.meta.url),'utf8')

test('AC-1 eight direct entry points and daily challenge',()=>{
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
  assert.equal(data.size,8)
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
