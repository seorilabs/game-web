import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const ids = ['snake','sky-ray','solitaire','mines','pairs','bricks','acorn-peek','chirp-echo','forest-peddler','grove-slide','meadow-bloom','treetop-planks','berry-lock','firefly-wake','burrow-line','brook-cairns','life-ladder','tally-pads','leaf-heap','acorn-nudge','glade-sixes','picnic-trio']
const load = async id => (await import('../src/mini/'+id+'.mjs')).default
const step = (game,s,n=1) => { for(let i=0;i<n && s.phase==='running';i++) game.tick(s,1/120) }
const files = name => readFileSync(new URL('../'+name,import.meta.url),'utf8')

test('AC-1 twenty-two direct entry points and daily challenge',()=>{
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

test('AC-3 every new deal can be finished by following the hints',async()=>{
  const {default:g,hint}=await import('../src/mini/solitaire.mjs')
  for(let n=0;n<60;n++){
    const s=g.create()
    // The check before the deal leaves no trace on the new game.
    assert.deepEqual([s.phase,s.score,s.choice,s.tip],['ready',0,null,null])
    assert.deepEqual([s.history,s.waste,s.homes],[[],[],[[],[],[],[]]])
    assert.deepEqual(s.hidden,[0,1,2,3,4,5,6])
    assert.deepEqual(s.columns.map(cards=>cards.length),[1,2,3,4,5,6,7])
    assert.equal(new Set([...s.stock,...s.columns.flat()]).size,52)
    for(let turns=0;s.phase!=='won';turns++){
      const tip=hint(s)
      assert.ok(tip.length&&turns<500,'deal '+n+' stuck after '+turns)
      for(const id of tip) g.move(s,id==='draw'?'draw':'pick',id)
    }
    assert.equal(s.homes.flat().length,52)
  }
})

// All 52 cards with nothing to play: only fives and nines are face up, and
// every ace, four and eight is face down. The deck starts with 24 cards.
const stuck=g=>{
  const s=g.create()
  const open=[4,17,30,43,8,21,34]
  const fits=card=>[0,3,7].includes(card%13)
  const rest=Array.from({length:52},(_,i)=>i).filter(card=>!open.includes(card))
    .sort((a,b)=>fits(b)-fits(a))
  s.columns=open.map((card,i)=>[...rest.splice(0,i),card])
  s.stock=rest
  return s
}

test('AC-3 a stuck deck gives no hint at any point of the turn',async()=>{
  const {default:g,hint}=await import('../src/mini/solitaire.mjs')
  const s=stuck(g)
  assert.equal(new Set([...s.stock,...s.columns.flat()]).size,52)
  // Two full turns: 24 draws and one recycle each.
  for(let i=0;i<50;i++){
    const before=structuredClone(s)
    assert.deepEqual(hint(s),[],i+' draws')
    assert.deepEqual(s,before)
    g.move(s,'draw')
  }
  g.move(s,'hint')
  assert.match(g.message(s,ko=>ko),/추천할 수를 찾지 못했어요/)
  assert.match(g.message(s,(_,en)=>en),/No hint available/)
  s.stock=[]
  s.waste=[]
  assert.deepEqual(hint(s),[])
})

test('AC-3 the deck is suggested while one of its cards fits, until that card is up',async()=>{
  const {default:g,hint}=await import('../src/mini/solitaire.mjs')
  const swap=(s,card,at)=>{
    const column=s.columns.find(cards=>cards.includes(card))
    column[column.indexOf(card)]=s.stock[at]
    s.stock[at]=card
  }
  for(const [name,card,to,deal] of [
    ['4♥ on 5♠',16,'c0:0',(s,at)=>swap(s,16,at)],
    ['A♠ on its foundation',0,'h0',(s,at)=>swap(s,0,at)],
    // 5♠ leaves its column for the deck, and the only king in the deck is K♠.
    ['K♠ in an empty column',12,'c0:0',(s,at)=>{
      for(const king of [25,38,51]) swap(s,[1,2,5][(king-25)/13],s.stock.indexOf(king))
      swap(s,12,at)
      s.stock.unshift(s.columns[0].pop())
    }]
  ]) for(const at of [0,11,23]){
    const s=stuck(g)
    deal(s,at)
    assert.equal(new Set([...s.stock,...s.columns.flat()]).size,52,name)
    // Passing the card by keeps the deck suggested through the recycle.
    let up=0
    for(let i=0;i<2*(s.stock.length+s.waste.length+1);i++){
      const fits=s.waste.at(-1)===card
      up+=fits
      assert.deepEqual(hint(s),fits?['w',to]:['draw'],name+', '+i+' draws')
      g.move(s,'draw')
    }
    assert.ok(up>=2,name)
  }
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
  assert.equal(g.result(s,ko=>ko),'이동 3 / 3 · 꽃밭 40 / 100칸')
  assert.equal(g.display(s,ko=>ko),'이동 3 / 3')
  // A finished board stays readable but its flower buttons are off.
  assert.equal((g.paint(s,ko=>ko).match(/<button[^>]* disabled/g)||[]).length,5)
  // Only a quick second tap right after the result opens is held back, through an opt-in hook.
  assert.equal(g.views,undefined)
  assert.ok(g.settle>=400&&g.settle<=800)
  assert.equal(g.result(s,(_,en)=>en),'Moves 3 / 3 · patch 40 of 100')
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
  for(const id of ids.filter(id=>!['treetop-planks','burrow-line','brook-cairns','life-ladder','tally-pads','leaf-heap','acorn-nudge','glade-sixes'].includes(id))) assert.equal((await load(id)).hold,undefined)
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
  assert.match(g.result(s,k=>k),/정답 딸기 · 귤 · 레몬 · 청사과/)
  assert.match(g.result(s,(_,e)=>e),/Answer strawberry · tangerine · lemon · green apple/)
  assert.equal(g.display(s,k=>k),'시도 8 / 8')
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

const fireflies = async () => (await import('../src/mini/firefly-wake.mjs')).default
const all = () => Array(25).fill(true)
const glow = (s,lit) => Object.assign(s,{lit:[...lit],score:0,phase:'running',par:1})
const cross = at => [at,at-5,at+5,at%5?at-1:-1,at%5<4?at+1:-1].filter(n=>n>=0&&n<25)
const dark = (...cells) => { const lit=all(); for(const at of cells) for(const n of cross(at)) lit[n]=!lit[n]; return lit }

test('firefly wake AC-1 starts still with a few sleeping fireflies and a fair least count',async()=>{
  const g=await fireflies()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  assert.equal(g.slide,true)
  assert.equal(g.settle,600)
  for(let k=0;k<200;k++){
    const s=g.create()
    assert.equal(s.lit.length,25)
    assert.ok(s.lit.some(v=>!v),'some fireflies sleep')
    assert.deepEqual([s.phase,s.score],['running',0])
    assert.ok(s.par>=4&&s.par<=6,'par '+s.par)
    assert.equal(g.least(s.lit),s.par)
  }
  assert.equal(g.least(all()),0)
  assert.equal(g.least(dark(12)),1)
  assert.equal(g.least(dark(0,24)),2)
  // A leaf pressed twice is the same as a leaf never pressed.
  assert.equal(g.least(dark(0,1,2,3,4,0,1)),3)
  // Boards need four, five or six presses so a better best score stays possible (review 3).
  const pars=new Set(Array.from({length:300},()=>g.create().par))
  assert.deepEqual([...pars].sort(),[4,5,6])
  // Math.random picks the press count, then the shuffle takes it in order, so the browser tests can fix the board.
  const s=fixed([.5,...Array(24).fill(.99999)],()=>g.create())
  assert.deepEqual([s.lit,s.par],[dark(0,1,2,3,4),5])
  assert.equal(fixed([0,...Array(24).fill(.99999)],()=>g.create()).par,4)
  assert.equal(fixed([.99999,...Array(24).fill(.99999)],()=>g.create()).par,6)
})

test('firefly wake AC-2 a press flips the leaf and the leaves beside it and counts once',async()=>{
  const g=await fireflies(),s=glow(g.create(),dark(6,18))
  const before=[...s.lit]
  g.move(s,'pick',12)
  assert.equal(s.score,1)
  for(let n=0;n<25;n++) assert.equal(s.lit[n],cross(12).includes(n)?!before[n]:before[n],'cell '+n)
  g.move(s,'pick',12)
  assert.deepEqual(s.lit,before,'the same leaf again flips it back')
  assert.equal(s.score,2)
  // Corners flip three leaves, edges four, and never wrap to the other side.
  const c=glow(g.create(),dark(6))
  g.move(c,'pick',0)
  assert.equal(c.lit.filter((v,i)=>v!==dark(6)[i]).length,3)
  g.move(c,'pick',0)
  g.move(c,'pick',9)
  assert.deepEqual(c.lit.map((v,i)=>v!==dark(6)[i]?i:-1).filter(i=>i>=0),[4,8,9,14])
  assert.equal(c.phase,'running')
})

test('firefly wake AC-2 waking every firefly wins once and ignores later input',async()=>{
  const g=await fireflies(),s=glow(g.create(),dark(3,11,23))
  s.par=3
  for(const at of [3,11]) g.move(s,'pick',at)
  assert.equal(s.phase,'running')
  g.move(s,'pick',23)
  assert.equal(s.phase,'won')
  assert.equal(s.score,3)
  assert.ok(s.lit.every(Boolean))
  g.move(s,'pick',12)
  assert.equal(s.score,3)
  assert.ok(s.lit.every(Boolean))
  assert.match(g.result(s,k=>k),/최소로/)
  assert.doesNotMatch(g.display(s,k=>k),/최소로/)
  const slow=glow(g.create(),dark(7))
  for(const at of [0,0,7]) g.move(slow,'pick',at)
  assert.deepEqual([slow.phase,slow.score],['won',3])
  assert.doesNotMatch(g.result(slow,k=>k),/최소로/)
})

test('firefly wake AC-2 bad input changes nothing',async()=>{
  const g=await fireflies(),s=glow(g.create(),dark(6,18))
  for(const [a,c] of [['pick',-1],['pick',25],['pick',2.5],['pick','2'],['pick',null],['start'],['left'],['flap'],['pad',3],['check']]){
    const before=JSON.stringify(s)
    g.move(s,a,c)
    assert.equal(JSON.stringify(s),before,a+' '+c)
  }
})

test('firefly wake AC-3 arrow keys walk the leaves, stop at the edges and never press',async()=>{
  const g=await fireflies(),s=g.create()
  assert.equal(g.walk(12,'ArrowUp'),7)
  assert.equal(g.walk(12,'ArrowDown'),17)
  assert.equal(g.walk(12,'ArrowLeft'),11)
  assert.equal(g.walk(12,'ArrowRight'),13)
  assert.equal(g.walk(0,'ArrowUp'),0)
  assert.equal(g.walk(0,'ArrowLeft'),0)
  assert.equal(g.walk(4,'ArrowRight'),4)
  assert.equal(g.walk(20,'ArrowDown'),20)
  assert.equal(g.walk(5,'ArrowLeft'),5)
  // From the board itself the first arrow lands on the middle leaf.
  assert.equal(g.walk(null,'ArrowDown'),12)
  assert.equal(g.walk(3,'KeyA'),undefined)
  let focused=null,prevented=false
  const board={querySelector:q=>({focus:()=>{ focused=q }})}
  const e={code:'ArrowRight',key:'ArrowRight',preventDefault:()=>{ prevented=true },target:{dataset:{pick:'7'},closest:()=>board}}
  assert.equal(g.key(e,s),undefined,'arrows only move focus')
  assert.equal(focused,'[data-pick="8"]')
  assert.ok(prevented)
  for(const code of ['Digit1','Enter','Space','KeyP','Backspace'])
    assert.equal(g.key({code,key:code,preventDefault(){},target:{dataset:{},closest:()=>board}},s),undefined)
})

test('firefly wake AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await fireflies(),s=glow(g.create(),dark(12))
  s.par=1
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'0번 누름 · 최소 1번')
  assert.equal(g.display(s,en),'0 presses · least 1')
  assert.equal(g.units(3,ko),'3번')
  assert.equal(g.units(1,en),'1 press')
  assert.equal(g.units(3,en),'3 presses')
  // The first hint gives the first action instead of repeating the goal above the board (review 1).
  assert.match(g.message(s,ko),/잠든 반딧불 5마리/)
  assert.match(g.message(s,en),/5 fireflies are asleep/)
  const goal=files('play/firefly-wake/index.html').match(/id="goal"[^>]*>([^<]*)/)[1]
  assert.ok(!g.message(s,ko).includes(goal.split('.')[0]),'the hint does not repeat the goal')
  let html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,25)
  assert.match(html,/aria-label="1줄 1칸 · 깨어 있음"/)
  assert.match(html,/aria-label="3줄 3칸 · 잠듦"/)
  assert.match(g.paint(s,en),/aria-label="Row 3, leaf 3 · asleep"/)
  assert.match(html,/data-lit="1111111011100011101111111"/)
  g.move(s,'pick',0)
  assert.match(g.message(s,ko),/깨어난 반딧불 17 \/ 25/)
  assert.match(g.message(s,en),/17 of 25 awake/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  assert.doesNotMatch(files('play/firefly-wake/index.html'),/https?:/)
  assert.match(files('play/firefly-wake/index.html'),/data-game="firefly-wake"/)
})

const burrow = async () => (await import('../src/mini/burrow-line.mjs')).default
const ground = (s,open,start,par) => Object.assign(s,{rock:Array.from({length:36},(_,i)=>!open.includes(i)),path:[start],score:0,steps:0,phase:'running',note:''})
const sides = at => [at-6,at+6,at%6?at-1:-1,at%6<5?at+1:-1].filter(n=>n>=0&&n<36)
// Test-side search for one tunnel through every soil tile, so each new board is known to be solvable.
function tunnel(rock,start){
  const seen=new Set([start]),path=[start],soil=rock.filter(r=>!r).length
  let budget=2000000
  const go=()=>{
    if(path.length===soil) return true
    if(--budget<0) return false
    const room=n=>sides(n).filter(m=>!rock[m]&&!seen.has(m)).length
    for(const n of sides(path.at(-1)).sort((a,b)=>room(a)-room(b))){
      if(rock[n]||seen.has(n)) continue
      seen.add(n); path.push(n)
      if(go()) return true
      seen.delete(n); path.pop()
    }
    return false
  }
  return go()?path:null
}

test('burrow line AC-1 starts still with the mole on soil, a few rocks and a tunnel that always fits',async()=>{
  const g=await burrow()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  assert.equal(g.slide,true)
  assert.equal(g.settle,600)
  const rocks=new Set()
  for(let k=0;k<120;k++){
    const s=g.create()
    assert.equal(s.rock.length,36)
    const n=s.rock.filter(Boolean).length
    rocks.add(n)
    assert.ok(n>=3&&n<=6,'rocks '+n)
    assert.deepEqual([s.phase,s.score,s.steps,s.path.length],['running',0,0,1])
    assert.equal(s.rock[s.path[0]],false)
    assert.ok(tunnel(s.rock,s.path[0]),'board '+k+' can be dug in one tunnel')
  }
  assert.deepEqual([...rocks].sort(),[3,4,5,6])
})

test('burrow line AC-2 digging goes one soil tile beside the mole and counts once',async()=>{
  const g=await burrow(),s=ground(g.create(),[0,1,2,3,4,5,11,10],0)
  g.move(s,'pick',1)
  assert.deepEqual([s.path,s.steps,s.score],[[0,1],1,0])
  // Far soil, rocks, the tunnel itself and the mole's own tile change nothing but the hint.
  for(const [at,note] of [[3,'far'],[7,'rock'],[1,'']]){
    g.move(s,'pick',at)
    assert.deepEqual([s.path,s.steps,s.note],[[0,1],1,note],'tile '+at)
  }
  g.move(s,'pick',2)
  g.move(s,'pick',0)
  assert.deepEqual([s.path,s.steps,s.note],[[0,1,2],2,'dug'])
  // Digging never wraps from the end of a row to the start of the next.
  const w=ground(g.create(),[5,6,11],5)
  g.move(w,'pick',6)
  assert.deepEqual([w.path,w.steps,w.note],[[5],0,'far'])
})

test('burrow line AC-2 the tile just dug steps back one tile and counts a step and a step back',async()=>{
  const g=await burrow(),s=ground(g.create(),[0,1,2,3,4,5],0)
  g.move(s,'pick',0)
  assert.deepEqual([s.path,s.steps,s.score],[[0],0,0],'the start has nothing to step back to')
  for(const at of [1,2]) g.move(s,'pick',at)
  g.move(s,'pick',1)
  assert.deepEqual([s.path,s.steps,s.score,s.note],[[0,1],3,1,'back'])
  g.move(s,'pick',2)
  assert.deepEqual([s.path,s.steps,s.score,s.note],[[0,1,2],4,1,''])
})

test('burrow line AC-2 the last soil tile wins once and later input is ignored',async()=>{
  const g=await burrow(),s=ground(g.create(),[0,1,2,3,4,5],0)
  for(const at of [1,2,3,4]) g.move(s,'pick',at)
  assert.equal(s.phase,'running')
  g.move(s,'pick',5)
  assert.deepEqual([s.phase,s.steps,s.score],['won',5,0])
  g.move(s,'pick',4)
  assert.deepEqual([s.phase,s.steps,s.score,s.path.length],['won',5,0,6])
  assert.match(g.display(s,k=>k),/한 번에 성공/)
  const slow=ground(g.create(),[0,1,2],0)
  for(const at of [1,0,1,2]) g.move(slow,'pick',at)
  assert.deepEqual([slow.phase,slow.steps,slow.score],['won',4,1])
  assert.doesNotMatch(g.display(slow,k=>k),/한 번에/)
})

test('burrow line AC-2 a dead end says how to get out',async()=>{
  const g=await burrow(),s=ground(g.create(),[0,1,2,6,7],1)
  g.move(s,'pick',0)
  g.move(s,'pick',6)
  g.move(s,'pick',7)
  assert.equal(s.phase,'running')
  assert.equal(g.stuck(s),true)
  assert.match(g.message(s,k=>k),/막혔어요/)
  assert.match(g.message(s,(_,e)=>e),/Dead end/)
})

test('burrow line AC-2 bad input changes nothing',async()=>{
  const g=await burrow(),s=ground(g.create(),[0,1,2,3,4,5],2)
  for(const [a,c] of [['pick',-1],['pick',36],['pick',2.5],['pick','3'],['pick',null],['start'],['left'],['flap'],['pad',3],['check']]){
    const before=JSON.stringify(s)
    g.move(s,a,c)
    assert.equal(JSON.stringify(s),before,a+' '+c)
  }
})

test('burrow line AC-3 arrow keys dig from the mole, the edges do nothing, other keys are free',async()=>{
  const g=await burrow(),s=ground(g.create(),[...Array(36).keys()],14)
  const key=code=>g.key({code,key:code,target:{dataset:{}}},s)
  assert.deepEqual(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].map(key),[8,20,13,15])
  s.path=[0]
  assert.deepEqual(['ArrowUp','ArrowLeft'].map(key),[-1,-1])
  s.path=[5]
  assert.equal(key('ArrowRight'),-1)
  s.path=[6]
  assert.equal(key('ArrowLeft'),-1,'never wraps to the row above')
  for(const code of ['Digit1','Enter','Space','KeyP','Backspace','Tab']) assert.equal(key(code),undefined)
})

test('burrow line AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await burrow(),s=ground(g.create(),[0,1,2,3,4,5,6],1)
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'0걸음 · 되돌림 0')
  assert.equal(g.display(s,en),'0 steps · 0 back')
  assert.equal(g.units(3,ko),'되돌아가기 3번')
  assert.equal(g.units(1,en),'1 step back')
  assert.equal(g.units(3,en),'3 steps back')
  assert.match(g.message(s,ko),/흙 6칸/)
  assert.match(g.message(s,en),/6 soil tiles/)
  const goal=files('play/burrow-line/index.html').match(/id="goal"[^>]*>([^<]*)/)[1]
  assert.ok(!g.message(s,ko).includes(goal.split('.')[0]),'the hint does not repeat the goal')
  let html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,36)
  assert.match(html,/aria-label="1줄 2칸 · 두더지"/)
  assert.match(html,/aria-label="1줄 1칸 · 흙 · 팔 수 있음"/)
  assert.match(html,/aria-label="2줄 1칸 · 흙"/)
  assert.match(html,/aria-label="2줄 2칸 · 돌"/)
  assert.match(g.paint(s,en),/aria-label="Row 1, tile 2 · mole"/)
  assert.match(html,/data-path="1"/)
  g.move(s,'pick',2)
  html=g.paint(s,ko)
  assert.match(html,/aria-label="1줄 2칸 · 판 굴 · 되돌아가기"/)
  assert.match(g.message(s,ko),/남은 흙 5칸/)
  assert.match(g.message(s,en),/5 soil tiles left/)
  g.move(s,'pick',5)
  assert.match(g.message(s,ko),/바로 옆/)
  g.move(s,'pick',8)
  assert.match(g.message(s,ko),/돌은/)
  g.move(s,'pick',1)
  assert.match(g.message(s,ko),/한 칸 되돌아왔어요/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  assert.doesNotMatch(files('play/burrow-line/index.html'),/https?:/)
  assert.match(files('play/burrow-line/index.html'),/data-game="burrow-line"/)
})

test('burrow line AC-2 review fix: the record counts steps back, so boards with more rocks compare fairly',async()=>{
  const g=await burrow()
  // A small board with one step back must not beat a bigger board dug straight through (review 1).
  const small=ground(g.create(),[0,1,2],0)
  for(const at of [1,0,1,2]) g.move(small,'pick',at)
  const big=ground(g.create(),[0,1,2,3,4,5,11,10,9,8,7,6],0)
  for(const at of [1,2,3,4,5,11,10,9,8,7,6]) g.move(big,'pick',at)
  assert.deepEqual([small.phase,small.steps,small.score],['won',4,1])
  assert.deepEqual([big.phase,big.steps,big.score],['won',11,0])
  assert.ok(big.score<small.score)
  assert.equal(g.display(big,k=>k),'11걸음 · 한 번에 성공')
  assert.equal(g.display(big,(_,e)=>e),'11 steps · perfect')
})

test('burrow line AC-3 review fix: a quick second Enter on the last tile does not press the result dialog',async()=>{
  const g=await burrow()
  // The common hold hook ignores every press on the result dialog for a moment, keys included (review 2).
  assert.equal(g.hold,600)
  assert.match(files('src/mini/common.mjs'),/game\.hold&&dialog\.open&&performance\.now\(\)-opened<game\.hold/)
})

test('burrow line AC-1 review fix: English hints say one soil tile, and the dig ring stands out',async()=>{
  const g=await burrow(),en=(_,e)=>e
  const s=ground(g.create(),[0,1,2],0)
  g.move(s,'pick',1)
  assert.match(g.message(s,en),/^1 soil tile left ·/)
  g.move(s,'pick',0)
  assert.match(g.message(s,en),/Stepped back one tile\. 2 soil tiles left\./)
  const d=ground(g.create(),[0,1,6,7,8],0)
  for(const at of [1,7,6]) g.move(d,'pick',at)
  assert.match(g.message(d,en),/^Dead end with 1 soil tile left\./)
  const n=ground(g.create(),[0,1,2],0)
  assert.match(g.message(n,en),/^2 soil tiles to go\./)
  n.path=[0,1]
  assert.match(g.message({...n,path:[0,1],steps:1},en),/^1 soil tile left/)
  // A dark dashed ring on the light tile, not a pale one (review 2: contrast at least 3:1).
  assert.match(g.paint(ground(g.create(),[0,1,2],0),(k)=>k),/stroke="#4a2f17"[^>]*stroke-dasharray/)
})

const cairns = async () => (await import('../src/mini/brook-cairns.mjs')).default
const lay = (s,stacks) => Object.assign(s,{stacks:stacks.map(x=>[...x]),held:null,history:[],score:0,phase:'running',note:'',nudge:0})
// Test-side search for a way to sort every cairn, so each new board is known to be solvable.
function sortable(stacks){
  const seen=new Set()
  const go=st=>{
    if(st.every(x=>!x.length||x.length===4&&x.every(c=>c===x[0]))) return true
    const key=st.map(x=>x.join('')).sort().join('|')
    if(seen.has(key)) return false
    seen.add(key)
    for(let a=0;a<st.length;a++) for(let b=0;b<st.length;b++){
      const from=st[a],to=st[b]
      if(a===b||!from.length||to.length>=4||to.length&&to.at(-1)!==from.at(-1)) continue
      to.push(from.pop())
      const ok=go(st)
      from.push(to.pop())
      if(ok) return true
    }
    return false
  }
  return go(stacks.map(x=>[...x]))
}

test('brook cairns AC-1 starts still with five colors of four stones, two empty cairns and a board that can be sorted',async()=>{
  const g=await cairns()
  assert.equal(g.lower,true)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  assert.equal(g.slide,true)
  assert.equal(g.settle,600)
  assert.equal(g.hold,600)
  for(let k=0;k<60;k++){
    const s=g.create()
    assert.deepEqual([s.phase,s.score,s.held,s.history.length],['running',0,null,0])
    assert.equal(s.stacks.length,7)
    assert.deepEqual(s.stacks.map(x=>x.length),[4,4,4,4,4,0,0])
    assert.deepEqual(s.stacks.flat().sort().join(''),'11112222333344445555')
    assert.ok(s.stacks.slice(0,5).every(x=>new Set(x).size>1),'no cairn starts sorted')
    assert.ok(sortable(s.stacks),'board '+k+' can be sorted')
  }
})

test('brook cairns AC-2 a stone goes on its own color or an empty cairn and counts once',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,2],[3,1],[2,2,2,2],[3],[],[1,3,1,3],[]])
  g.move(s,'pick',1)
  assert.deepEqual([s.held,s.score],[0,0],'the top stone is lifted, nothing moves yet')
  g.move(s,'pick',3)
  assert.deepEqual([s.held,s.note,s.score],[0,'full',0],'a full cairn keeps the stone in hand')
  g.move(s,'pick',4)
  assert.deepEqual([s.held,s.note,s.score],[0,'color',0],'a different color keeps the stone in hand')
  g.move(s,'pick',5)
  assert.deepEqual([s.stacks[0],s.stacks[4],s.held,s.score],[[1],[2],null,1])
  g.move(s,'pick',2)
  g.move(s,'pick',1)
  assert.deepEqual([s.stacks[0],s.stacks[1],s.score],[[1,1],[3],2],'onto the same color')
  g.move(s,'pick',5)
  g.move(s,'pick',5)
  assert.deepEqual([s.held,s.note,s.score,s.stacks[4]],[null,'drop',2,[2]],'the same cairn puts the stone back for free')
  g.move(s,'pick',7)
  assert.deepEqual([s.held,s.note],[null,'empty'],'an empty cairn has nothing to lift')
  g.move(s,'pick',5)
  g.move(s,'drop')
  assert.deepEqual([s.held,s.score],[null,2],'Escape puts the stone back')
  assert.deepEqual(s.history,[[0,4],[1,0]])
})

test('brook cairns AC-2 undo takes back the last move and counts as a move',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,2],[2],[],[],[],[],[]])
  g.move(s,'undo')
  assert.deepEqual([s.note,s.score],['none',0])
  g.move(s,'pick',1)
  g.move(s,'pick',2)
  assert.deepEqual([s.stacks[0],s.stacks[1],s.score],[[1],[2,2],1])
  g.move(s,'pick',1)
  g.move(s,'pick','undo')
  assert.deepEqual([s.stacks[0],s.stacks[1],s.held,s.score,s.note],[[1,2],[2],null,2,'undo'])
  assert.deepEqual(s.history,[])
})

test('brook cairns AC-2 sorting the last stone wins once and later input is ignored',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,1,1,2],[2,2,2],[3,3,3,3],[4,4,4,4],[5,5,5,5],[1],[]])
  g.move(s,'pick',1)
  g.move(s,'pick',2)
  assert.equal(s.phase,'running')
  g.move(s,'pick',6)
  g.move(s,'pick',1)
  assert.deepEqual([s.phase,s.score],['won',2])
  for(const [a,c] of [['pick',1],['undo'],['pick',7]]) g.move(s,a,c)
  assert.deepEqual([s.phase,s.score,s.held],['won',2,null])
  assert.equal(g.display(s,k=>k),'2번 옮김')
})

test('brook cairns AC-2 a board with nowhere to put a stone says to undo',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,2,3,1],[2,3,4,2],[3,4,1,3],[4,1,2,4],[1,2,3,1],[2,3,4,2],[1,1,5]])
  s.history=[[5,6]]
  assert.equal(g.stuck(s),true)
  assert.match(g.message(s,k=>k),/막혔어요/)
  assert.match(g.message(s,(_,e)=>e),/Stuck/)
  const free=lay(g.create(),[[1,2],[2],[],[],[],[],[]])
  assert.equal(g.stuck(free),false)
})

test('brook cairns AC-2 bad input changes nothing',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,2],[2],[],[],[],[],[]])
  for(const [a,c] of [['pick',0],['pick',8],['pick',2.5],['pick','3'],['pick',null],['start'],['left'],['flap'],['pad',3],['check'],['drop']]){
    const before=JSON.stringify(s)
    g.move(s,a,c)
    assert.equal(JSON.stringify(s),before,a+' '+c)
  }
})

test('brook cairns AC-3 number keys pick cairns, Backspace undoes, Escape puts back, other keys are free',async()=>{
  const g=await cairns(),s=g.create()
  const key=(code,target={})=>g.key({code,key:code,target},s)
  assert.deepEqual(['Digit1','Digit4','Digit7','Numpad1','Numpad7'].map(c=>key(c)),[1,4,7,1,7])
  assert.equal(key('Backspace'),'undo')
  assert.equal(key('Escape'),'drop')
  for(const code of ['Digit8','Digit0','Enter','Space','KeyP','Tab','ArrowLeft']) assert.equal(key(code),undefined,code)
})

test('brook cairns AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,2],[3,1],[2,2,2,2],[3],[],[1,3,1,3],[]])
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'0번 옮김')
  assert.equal(g.display(s,en),'0 moves')
  assert.equal(g.units(1,en),'1 move')
  assert.equal(g.units(12,ko),'12번')
  assert.match(g.message(s,ko),/맨 위 돌/)
  const goal=files('play/brook-cairns/index.html').match(/id="goal"[^>]*>([^<]*)/)[1]
  assert.ok(!g.message(s,ko).includes(goal.split('.')[0]),'the hint does not repeat the goal')
  let html=g.paint(s,ko)
  assert.equal((html.match(/data-pick=/g)||[]).length,7)
  assert.match(html,/aria-label="1번 돌탑 · 아래부터 빨강, 노랑 · 맨 위 노랑"/)
  assert.match(html,/aria-label="3번 돌탑 · 아래부터 노랑, 노랑, 노랑, 노랑 · 맨 위 노랑 · 완성"/)
  assert.match(html,/aria-label="5번 돌탑 · 비었음"/)
  assert.match(g.paint(s,en),/aria-label="Cairn 1 · bottom up red, yellow · top yellow"/)
  assert.match(html,/data-stacks="12,31,2222,3,,1313,"/)
  g.move(s,'pick',1)
  html=g.paint(s,ko)
  assert.match(html,/aria-label="1번 돌탑 · [^"]*· 노랑 돌을 들었음"/)
  assert.match(html,/aria-pressed="true"/)
  assert.match(g.message(s,ko),/1번 돌탑의 노랑 돌을 들었어요/)
  assert.match(g.message(s,en),/lifted the yellow stone from cairn 1/i)
  g.move(s,'pick',4)
  assert.match(g.message(s,ko),/노랑 돌은 노랑 돌 위나 빈 돌탑/)
  assert.match(g.message(s,en),/yellow stone only goes on a yellow stone or an empty cairn/i)
  g.move(s,'pick',3)
  assert.match(g.message(s,ko),/꽉 찼어요/)
  g.move(s,'pick',5)
  assert.match(g.message(s,ko),/완성한 돌탑 1 \/ 5/)
  assert.match(g.message(s,en),/1 of 5 cairns sorted/)
  g.move(s,'undo')
  assert.match(g.message(s,ko),/한 수 되돌렸어요/)
  g.move(s,'pick',7)
  assert.match(g.message(s,ko),/빈 돌탑에는/)
  assert.match(html,/data-act="undo"/)
  assert.doesNotMatch(html,/https?:(?!\/\/www\.w3\.org)/)
  assert.doesNotMatch(files('play/brook-cairns/index.html'),/https?:/)
  assert.match(files('play/brook-cairns/index.html'),/data-game="brook-cairns"/)
  assert.ok(files('index.html').includes('href="play/brook-cairns/"'))
})

test('brook cairns AC-2 review fix: lifting a stone on a stuck board says which stone is in hand',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1,2,3,1],[2,3,4,2],[3,4,1,3],[4,1,2,4],[1,2,3,1],[2,3,4,2],[1,1,5]])
  s.history=[[5,6]]
  g.move(s,'pick',7)
  assert.equal(s.held,6)
  assert.match(g.message(s,k=>k),/7번 돌탑의 보라 돌을 들었어요/)
  assert.match(g.message(s,k=>k),/막혔어요/,'still says the board is stuck')
  g.move(s,'drop')
  g.move(s,'undo')
  assert.match(g.message(s,k=>k),/되돌리기도 1번 옮김으로 세어요/)
})

test('brook cairns AC-1 review fix: stone marks and the lifted cairn ring stand out at 3:1 or more',async()=>{
  const g=await cairns(),s=lay(g.create(),[[1],[2],[3],[4],[5],[],[]])
  const lum=hex=>{ const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4); return .2126*c[0]+.7152*c[1]+.0722*c[2] }
  const ratio=(a,b)=>{ const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05) }
  const marks=[...g.paint(s,k=>k).matchAll(/fill="(#\w{6})" stroke="#\w{6}" stroke-width="1.6"[^>]*>\s*<path[^>]*\/><g stroke="none">(.*?)<\/g>/gs)]
  assert.equal(marks.length,5)
  for(const [,fill,mark] of marks){
    const color=/(?:fill|stroke)="(#\w{6})"/.exec(mark)[1]
    assert.ok(ratio(fill,color)>=3,fill+' '+color+' '+ratio(fill,color).toFixed(2))
  }
  const ring=/\.cairn\.held \{[^}]*inset 0 0 0 3px (#\w{6})/.exec(files('play/brook-cairns/index.html'))[1]
  for(const back of ['#fff4c8','#d4ecee','#e9dcb5']) assert.ok(ratio(ring,back)>=3,ring+' on '+back)
})

const ladder=()=>load('life-ladder')
// Lay tiles by step number, row by row; 0 is an empty spot.
const tray=(s,grid,over={})=>{ s.tiles=grid.flatMap((n,at)=>n?[{id:9000+at,at,n}]:[]); s.top=Math.max(...grid); return Object.assign(s,{gone:[],stuck:null,fresh:false},over) }
const spots=s=>{ const grid=Array(16).fill(0); for(const x of s.tiles) grid[x.at]=x.n; return grid }
const [LEFT,UP,RIGHT,DOWN]=[0,1,2,3]
// Every new tile lands on the first empty spot and is a cell.
const calmly=f=>fixed(Array(4000).fill(0),f)

test('life ladder AC-1 starts still with two low tiles and nothing merged',async()=>{
  const g=await ladder()
  assert.equal(g.lower,undefined)
  assert.equal(g.action,undefined)
  assert.equal(g.tick,undefined)
  for(let k=0;k<200;k++){
    const s=g.create()
    assert.equal(s.tiles.length,2)
    assert.equal(new Set(s.tiles.map(x=>x.at)).size,2)
    assert.ok(s.tiles.every(x=>x.at>=0&&x.at<16&&[1,2].includes(x.n)))
    assert.equal(s.top,Math.max(...s.tiles.map(x=>x.n)))
    assert.deepEqual([s.score,s.moves,s.phase],[0,0,'running'])
  }
  const s=g.create()
  assert.match(g.message(s,ko=>ko),/같은 그림 둘/)
  assert.match(g.message(s,(_,en)=>en),/two matching pictures/i)
})

test('life ladder AC-2 a slide packs every row to the wall and joins each pair once',async()=>{
  const g=await ladder()
  const row=(cells,dir)=>calmly(()=>{ const s=tray(g.create(),[...cells,...Array(12).fill(0)]); g.move(s,'pick',dir); return s })
  // The new tile lands on the first empty spot, so it is taken off before the row is compared.
  const packed=(cells,dir)=>{ const s=row(cells,dir),fresh=s.tiles.at(-1); return spots({tiles:s.tiles.filter(x=>x!==fresh)}).slice(0,4) }
  assert.deepEqual(packed([0,1,0,2],LEFT),[1,2,0,0])
  assert.deepEqual(packed([1,0,0,1],LEFT),[2,0,0,0])
  assert.deepEqual(packed([1,1,1,1],LEFT),[2,2,0,0])
  assert.deepEqual(packed([1,1,2,0],LEFT),[2,2,0,0])
  assert.deepEqual(packed([2,1,1,0],LEFT),[2,2,0,0])
  // Three in a row join on the side the tiles move to.
  assert.deepEqual(packed([1,1,1,0],LEFT),[2,1,0,0])
  assert.deepEqual(packed([0,1,1,1],RIGHT),[0,0,1,2])
  assert.equal(row([1,1,1,1],LEFT).score,8)
  assert.equal(row([3,3,0,0],LEFT).score,16)
  assert.equal(row([1,2,0,3],LEFT).score,0)
  const col=calmly(()=>{ const s=tray(g.create(),[1,0,0,0, 1,0,0,0, 2,0,0,0, 0,0,0,0]); g.move(s,'pick',DOWN); return s })
  assert.deepEqual([spots(col)[12],spots(col)[8]],[2,2])
  const up=calmly(()=>{ const s=tray(g.create(),[0,0,0,0, 0,0,0,3, 0,0,0,0, 0,0,0,3]); g.move(s,'pick',UP); return s })
  assert.equal(spots(up)[3],4)
})

test('life ladder AC-2 each slide that moves something adds one tile, a cell nine times in ten',async()=>{
  const g=await ladder(),count={1:0,2:0}
  for(let k=0;k<4000;k++){
    const s=tray(g.create(),[0,3,0,0, 0,0,0,0, 0,0,4,0, 0,0,0,0])
    g.move(s,'pick',LEFT)
    assert.equal(s.tiles.length,3)
    assert.equal(s.moves,1)
    count[s.tiles.at(-1).n]++
  }
  assert.ok(count[2]>280&&count[2]<530,JSON.stringify(count))
  // The two pictures that joined slide together: the one behind is remembered until the next slide.
  const s=tray(g.create(),[1,0,1,0,...Array(12).fill(0)])
  g.move(s,'pick',LEFT)
  assert.deepEqual(s.gone,[{id:9002,at:0}])
  assert.ok(s.tiles.some(x=>x.id===9000&&x.n===2))
})

test('life ladder AC-2 a direction with nothing to move changes nothing and says so',async()=>{
  const g=await ladder(),s=tray(g.create(),[1,2,0,0, 3,0,0,0, 0,0,0,0, 0,0,0,0]),before=spots(s)
  g.move(s,'pick',LEFT)
  assert.deepEqual(spots(s),before)
  assert.deepEqual([s.moves,s.score,s.stuck],[0,0,LEFT])
  const first=g.message(s,ko=>ko)
  assert.match(first,/왼쪽/)
  assert.match(g.message(s,(_,en)=>en),/left/)
  g.move(s,'pick',LEFT)
  assert.notEqual(g.message(s,ko=>ko),first,'a repeated hint is read again')
  for(const bad of [-1,4,1.5,'0',undefined,null]) g.move(s,'pick',bad)
  g.move(s,'start',0)
  assert.deepEqual(spots(s),before)
  g.move(s,'pick',RIGHT)
  assert.equal(s.stuck,null)
  assert.equal(s.moves,1)
})

test('life ladder AC-2 two humans make the astronaut, win once and end the round',async()=>{
  const g=await ladder(),s=tray(g.create(),[10,10,0,0,...Array(12).fill(0)],{score:100})
  g.move(s,'pick',LEFT)
  assert.equal(s.phase,'won')
  assert.equal(s.score,100+2048)
  assert.equal(s.top,11)
  assert.equal(s.tiles.length,1,'no new tile lands after the win')
  const after=JSON.stringify(s)
  g.move(s,'pick',RIGHT)
  assert.equal(JSON.stringify(s),after)
  assert.equal(g.result(s,ko=>ko),'우주인까지\n2,148점')
  assert.equal(g.result(s,(_,en)=>en),'Reached the astronaut\n2,148 pts')
  assert.equal(g.why(s,ko=>ko),'')
})

test('life ladder AC-2 the round ends only when the board is full and no two neighbors match',async()=>{
  const g=await ladder()
  const last=[3,4,3,4, 4,3,4,3, 3,4,3,4, 3,4,5,0]
  const lost=calmly(()=>{ const s=tray(g.create(),last); g.move(s,'pick',RIGHT); return s })
  assert.equal(spots(lost)[12],1)
  assert.equal(lost.phase,'lost')
  const after=JSON.stringify(lost)
  g.move(lost,'pick',UP)
  assert.equal(JSON.stringify(lost),after)
  assert.match(g.result(lost,ko=>ko),/도마뱀까지/)
  assert.match(g.why(lost,ko=>ko),/빈칸도, 합칠 짝도/)
  assert.match(g.why(lost,(_,en)=>en),/no pair left/)
  // The same board with a pair left in one column goes on.
  const open=calmly(()=>{ const s=tray(g.create(),[3,4,3,4, 4,3,4,3, 1,4,3,4, 3,4,5,0]); g.move(s,'pick',RIGHT); return s })
  assert.equal(open.tiles.length,16)
  assert.equal(open.phase,'running')
  assert.match(g.message(open,ko=>ko),/빈칸이 없어요!/)
  assert.match(g.message(open,(_,en)=>en),/No empty spots!/)
})

test('life ladder AC-2 whole rounds keep every rule until they end',async()=>{
  const g=await ladder()
  for(let k=0;k<40;k++){
    const s=g.create()
    let turns=0
    while(s.phase==='running'&&turns++<4000){
      const sum=s.tiles.reduce((n,x)=>n+2**x.n,0),moves=s.moves,score=s.score
      g.move(s,'pick',turns%7===0?UP:turns%3===0?RIGHT:turns%2?LEFT:DOWN)
      const now=s.tiles.reduce((n,x)=>n+2**x.n,0)
      assert.equal(new Set(s.tiles.map(x=>x.at)).size,s.tiles.length)
      assert.equal(new Set(s.tiles.map(x=>x.id)).size,s.tiles.length)
      if(s.moves===moves) assert.deepEqual([now,s.score],[sum,score])
      else assert.ok([2,4].includes(now-sum)||s.phase==='won')
      assert.ok(s.top>=Math.max(...s.tiles.map(x=>x.n)))
    }
    assert.notEqual(s.phase,'running')
  }
})

test('life ladder AC-3 arrow keys and WASD slide, other keys are free',async()=>{
  const g=await ladder(),press=code=>g.key({code})
  assert.equal(g.slide,true)
  assert.deepEqual(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].map(press),[0,1,2,3])
  assert.deepEqual(['KeyA','KeyW','KeyD','KeyS'].map(press),[0,1,2,3])
  for(const code of ['Enter','Space','Tab','Digit1','Escape','toString']) assert.equal(press(code),undefined)
})

test('life ladder AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await ladder(),ko=k=>k,en=(_,e)=>e
  const s=tray(g.create(),[1,0,0,4, ...Array(12).fill(0)],{score:1234,moves:9})
  assert.equal(g.display(s,ko),'1,234점')
  assert.equal(g.display(s,en),'1,234 pts')
  assert.equal(g.units(20480,ko),'20,480점')
  assert.equal(g.units(1,en),'1 pt')
  assert.match(g.message(s,ko),/개구리 둘/)
  assert.match(g.message(s,ko),/빈칸 14개/)
  assert.match(g.message(s,en),/two frogs/)
  assert.match(g.message(s,en),/14 empty spots/)
  s.fresh=true
  assert.match(g.message(s,ko),/새 단계: 개구리!/)
  assert.match(g.message(s,en),/New step: frog!/)
  s.top=10
  assert.match(g.message(s,ko),/우주인/)
  s.top=4
  const html=g.paint(s,ko)
  // Pictures are for the eye; the rows are read as words.
  assert.equal((html.match(/class="being/g)||[]).length,2)
  assert.match(html,/1줄: 세포, 빈칸, 빈칸, 개구리/)
  assert.match(g.paint(s,en),/Row 1: cell, empty, empty, frog/)
  assert.match(html,/aria-label="11단계 중 4단계 개구리까지 열었어요/)
  assert.deepEqual([...html.matchAll(/data-pick="(\d)"[^>]*aria-label="([^"]*)"/g)].map(m=>m.slice(1)),[['0','왼쪽으로 밀기'],['1','위로 밀기'],['3','아래로 밀기'],['2','오른쪽으로 밀기']])
  // The ladder keeps unreached steps secret except the goal.
  assert.equal((html.match(/class="rung[^"]*"/g)||[]).length,11)
  assert.equal((html.match(/>\?</g)||[]).length,6)
  assert.doesNotMatch(html,/https?:/)
  assert.doesNotMatch(html,/undefined|NaN/)
  assert.doesNotMatch(g.paint(s,en),/[가-힣]/)
})

test('life ladder AC-1 every step has its own picture, color and name',async()=>{
  const {kinds}=await import('../src/mini/life-ladder-art.mjs')
  assert.equal(kinds.length,11)
  for(const key of ['ko','en','many','color','art']) assert.equal(new Set(kinds.map(k=>k[key])).size,11,key)
})

test('life ladder AC-3 a long round asks before it is thrown away, a new one does not',async()=>{
  const g=await ladder(),s=g.create()
  assert.equal(g.keep(s),false)
  s.moves=30
  assert.equal(g.keep(s),true)
})

test('life ladder AC-3 swipes, points on a loss and merge notes are only for games that opt in',async()=>{
  const common=files('src/mini/common.mjs'),g=await ladder()
  assert.match(common,/if\(game\.swipe\)/)
  // Strokes count only where scrolling is off, and only while the pointer is down.
  assert.match(common,/e\.target\.closest\(game\.swipe\)/)
  assert.match(common,/if\(e\.pointerType==='mouse'&&!\(e\.buttons&1\)\)/)
  assert.match(files('play/life-ladder/index.html'),/\.field \{[^}]*touch-action:none/)
  assert.match(common,/win\|\|game\.action\|\|game\.points/)
  assert.match(common,/game\.note\?\.\(state\)/)
  assert.deepEqual([g.swipe,g.points],['.field',true])
  for(const id of ids.filter(id=>id!=='life-ladder')){
    const other=await load(id)
    // Leaf heap also keeps its points when the round ends with leaves left, and says why it ended.
    // Picnic trio keeps the trios of a round that ends with a full basket too.
    const kept=['leaf-heap','picnic-trio'].includes(id)
    assert.deepEqual([other.swipe,other.points,other.note,typeof other.why],[undefined,kept||undefined,undefined,kept?'function':'undefined'],id)
  }
  const s=tray(g.create(),[1,1,0,0,...Array(12).fill(0)])
  g.move(s,'pick',LEFT)
  const low=g.note(s)
  tray(s,[8,8,0,0,...Array(12).fill(0)])
  g.move(s,'pick',LEFT)
  assert.ok(g.note(s)>low,'higher steps ring higher')
  tray(s,[0,8,0,0,...Array(12).fill(0)])
  g.move(s,'pick',LEFT)
  assert.ok(!g.note(s),'a slide without a merge is quiet')
})

test('life ladder AC-1 review fix: the live hint is read again after every slide, even with the same words',async()=>{
  const g=await ladder()
  for(const top of [4,10]){
    const s=tray(g.create(),[top,0,1,0,...Array(12).fill(0)],{moves:9})
    let last=g.message(s,ko=>ko)
    for(let k=0;k<6;k++){
      const moves=s.moves
      calmly(()=>g.move(s,'pick',k%2?LEFT:RIGHT))
      if(s.moves===moves) continue
      assert.notEqual(g.message(s,ko=>ko),last)
      last=g.message(s,ko=>ko)
    }
  }
})

test('life ladder AC-1 review fix: the cover keeps its pictures inside the strip that home cards show',()=>{
  // Cards crop the 360 by 300 cover to 2:1 at the narrowest, which leaves 60 to 240 from top to bottom.
  const tiles=[...files('assets/life-ladder.svg').matchAll(/<g transform="translate\((\d+) (\d+)\)"><rect y="(\d+)" width="(\d+)"/g)].map(m=>m.slice(1).map(Number))
  assert.equal(tiles.length,8)
  for(const [x,y,drop,size] of tiles) assert.ok(y>=60&&y+drop+size<=240&&x>=0&&x+size<=360,[x,y,size].join())
})

const pads=()=>load('tally-pads')
// Lay a pond of pad numbers, row by row from the top; the frog starts bottom left, the flower is top right.
const pond=(g,s,list,over={})=>Object.assign(s,{pads:[...list],at:20,trail:[],jumps:0,par:g.least(list),note:'',cleared:null},over)
const ones=Array(25).fill(1)
ones[4]=0
// Twos at 20, 10, 12 and 2 make the four-jump way up and right to the flower.
const steps=ones.map((n,i)=>[20,10,12,2].includes(i)?2:n)

test('tally pads AC-1 starts still on pond 1 of 5 with a fair par',async()=>{
  const g=await pads()
  assert.deepEqual([g.lower,g.action,g.tick,g.slide,g.settle,g.hold],[true,undefined,undefined,true,600,600])
  assert.deepEqual(g.pars,[4,5,6,6,7])
  for(let k=0;k<40;k++){
    const s=g.create()
    assert.deepEqual([s.phase,s.pond,s.at,s.jumps,s.score,s.extra,s.trail.length],['running',0,20,0,0,0,0])
    assert.equal(s.pads.length,25)
    assert.equal(s.pads[4],0,'the flower has no number')
    assert.ok(s.pads.every((n,i)=>i===4||n>=1&&n<=3),s.pads.join())
    assert.equal(s.par,4)
    assert.equal(g.least(s.pads),4)
  }
  // Every pond has its own par, also when the search runs out and a fixed pond steps in.
  for(let k=0;k<5;k++){
    assert.equal(g.least(g.level(k)),g.pars[k],'pond '+k)
    assert.equal(g.least(fixed(Array(20000).fill(0),()=>g.level(k))),g.pars[k],'fixed pond '+k)
  }
})

test('tally pads AC-2 the frog jumps exactly its pad number in a straight line and counts once',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  assert.deepEqual(g.reach(s.pads,20),[null,10,22,null],'left and down leave the pond')
  g.move(s,'pick',4)
  assert.deepEqual([s.at,s.jumps,s.note],[20,0,'far'],'a pad out of reach only explains')
  g.move(s,'pick',15)
  assert.deepEqual([s.at,s.jumps,s.note],[20,0,'far'],'the pad next door is not two away')
  g.move(s,'pick',20)
  assert.deepEqual([s.at,s.jumps,s.note],[20,0,'here'])
  g.move(s,'pick',10)
  assert.deepEqual([s.at,s.jumps,s.trail],[10,1,[20]])
  g.move(s,'pick','left')
  assert.deepEqual([s.at,s.jumps,s.note],[10,1,'edge'],'a jump out of the pond is refused')
  g.move(s,'pick','right')
  assert.deepEqual([s.at,s.jumps,s.trail],[12,2,[20,10]])
})

test('tally pads AC-2 undo goes back one pad and counts as a jump',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  g.move(s,'undo')
  assert.deepEqual([s.at,s.jumps,s.note],[20,0,'none'])
  g.move(s,'pick',22)
  g.move(s,'pick','undo')
  assert.deepEqual([s.at,s.jumps,s.note,s.trail],[20,2,'undo',[]])
  assert.equal(s.score,0,'still within par')
})

test('tally pads AC-2 landing on the flower opens the next pond, the fifth one wins once',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  assert.equal(s.par,4)
  g.move(s,'pick',22)
  g.move(s,'undo')
  for(const at of [10,12,2,4]) g.move(s,'pick',at)
  assert.deepEqual([s.pond,s.at,s.jumps,s.extra,s.score,s.phase],[1,20,0,2,2,'running'])
  assert.deepEqual(s.cleared,{jumps:6,par:4})
  assert.equal(g.least(s.pads),5,'pond 2 has par 5')
  for(let k=1;k<4;k++){
    pond(g,s,steps)
    for(const at of [10,12,2,4]) g.move(s,'pick',at)
    assert.equal(s.pond,k+1)
  }
  pond(g,s,steps)
  for(const at of [10,12,2]) g.move(s,'pick',at)
  g.move(s,'pick',1)
  assert.equal(s.at,2)
  assert.equal(s.score,2)
  g.move(s,'pick','up')
  assert.equal(s.note,'edge')
  g.move(s,'pick','right')
  assert.deepEqual([s.phase,s.score,s.extra,s.pond],['won',2,2,4])
  for(const [a,c] of [['pick',2],['undo'],['pick','left'],['new']]) g.move(s,a,c)
  assert.deepEqual([s.phase,s.score,s.at],['won',2,4])
  assert.equal(g.display(s,k=>k),'연못 5/5 · 2번 더')
})

test('tally pads AC-2 jumps past par raise the score live',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  for(let k=0;k<2;k++){ g.move(s,'pick',22); g.move(s,'undo') }
  assert.deepEqual([s.jumps,s.score],[4,0])
  g.move(s,'pick',22)
  assert.deepEqual([s.jumps,s.score],[5,1])
})

test('tally pads AC-2 a pad with nowhere to go says to undo',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps.map((n,i)=>i===12?3:n))
  g.move(s,'pick',10)
  g.move(s,'pick',12)
  assert.deepEqual(g.reach(s.pads,12),[null,null,null,null])
  assert.equal(g.stuck(s),true)
  assert.match(g.message(s,k=>k),/막혔어요.*되돌리기/)
  assert.match(g.message(s,(_,e)=>e),/Stuck.*Undo/)
  g.move(s,'undo')
  assert.equal(g.stuck(s),false)
})

test('tally pads AC-2 bad input changes nothing',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  for(const [a,c] of [['pick',-1],['pick',25],['pick',2.5],['pick','10'],['pick',null],['pick','north'],['start'],['left'],['flap'],['pad',3],['drop']]){
    const before=JSON.stringify(s)
    g.move(s,a,c)
    assert.equal(JSON.stringify(s),before,a+' '+c)
  }
})

test('tally pads AC-3 arrows and WASD jump, Backspace undoes, other keys are free',async()=>{
  const g=await pads(),s=g.create()
  const key=code=>g.key({code,key:code,target:{}},s)
  assert.deepEqual(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','KeyA','KeyW','KeyD','KeyS'].map(key),['left','up','right','down','left','up','right','down'])
  assert.equal(key('Backspace'),'undo')
  assert.equal(key('Delete'),'undo')
  for(const code of ['Digit1','Enter','Space','KeyP','Tab','Escape']) assert.equal(key(code),undefined,code)
})

test('tally pads AC-1 labels, display, units and hints in both languages',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'연못 1/5 · 0번 더')
  assert.equal(g.display(s,en),'Pond 1/5 · +0 jumps')
  assert.deepEqual([g.units(0,ko),g.units(1,en),g.units(3,en),g.units(3,ko)],['0번 더','1 extra jump','3 extra jumps','3번 더'])
  assert.match(g.message(s,ko),/수만큼/)
  assert.match(g.message(s,en),/number/)
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick="/g)||[]).length,25)
  assert.match(html,/aria-label="5줄 1칸 · 2칸 뛰는 연잎 · 개구리가 있어요"/)
  assert.match(html,/aria-label="3줄 1칸 · 2칸 뛰는 연잎 · 뛸 수 있어요"/)
  assert.match(html,/aria-label="1줄 5칸 · 꽃 연잎, 도착"/)
  assert.match(g.paint(s,en),/aria-label="Row 5, pad 1 · jumps 2 · the frog is here"/)
  assert.match(html,/연못 1 \/ 5 · 0번 뜀 · 최소 4번/)
  assert.doesNotMatch(html,/class="pad[^"]*"[^>]*disabled/,'every pad answers a tap')
  g.move(s,'pick',4)
  assert.match(g.message(s,ko),/못 가요/)
  g.move(s,'pick','down')
  assert.match(g.message(s,ko),/연못 밖/)
  g.move(s,'undo')
  assert.match(g.message(s,ko),/되돌릴/)
  for(const at of [10,12,2,4]) g.move(s,'pick',at)
  assert.match(g.message(s,ko),/연못 1 건넜어요/)
  assert.match(g.message(s,en),/Pond 1 crossed/)
  s.phase='won'
  assert.match(g.paint(s,ko),/class="pad[^"]*"[^>]*disabled/)
  assert.equal(g.result(s,ko),'모든 연못을 최소로 건넜어요!')
  s.score=3
  assert.equal(g.result(s,en),'3 jumps over par')
  assert.equal(g.result(s,ko),'최소보다 3번 더 뛰었어요')
  s.score=0
  assert.equal(g.result(s,en),'Every pond at par!')
})

test('tally pads AC-2 a repeated note is read again',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  g.move(s,'pick',4)
  const a=g.message(s,k=>k)
  g.move(s,'pick',4)
  assert.notEqual(g.message(s,k=>k),a)
})

test('tally pads AC-1 review fix: the next pond takes the right Korean particle',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  const said=[]
  for(let k=0;k<4;k++){
    pond(g,s,steps)
    for(const at of [10,12,2,4]) g.move(s,'pick',at)
    said.push(g.message(s,x=>x).match(/연못 \d[은는]/)[0])
  }
  assert.deepEqual(said,['연못 2는','연못 3은','연못 4는','연못 5는'])
})

test('tally pads AC-1 review fix: every jump names where the frog landed, and the same words are read again',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps.map((n,i)=>i===22?1:n))
  g.move(s,'pick','right')
  assert.match(g.message(s,k=>k),/개구리는 5줄 3칸, 1칸 뛰는 연잎에 있어요/)
  assert.match(g.message(s,(_,e)=>e),/The frog is on row 5, pad 3, which jumps 1/)
  // Back and forth between two pads of the same number: every jump changes what is read.
  let last=g.message(s,k=>k)
  for(const way of ['right','left','right','left']){
    g.move(s,'pick',way)
    assert.notEqual(g.message(s,k=>k),last,way)
    last=g.message(s,k=>k)
  }
  assert.equal(s.at,22)
})

test('tally pads AC-2 review fix: a quick second tap on the flower keeps the crossed pond news',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  for(const at of [10,12,2,4]) g.move(s,'pick',at)
  const news=g.message(s,k=>k)
  g.move(s,'pick',4)
  assert.equal(g.message(s,k=>k),news)
  assert.deepEqual([s.pond,s.jumps,s.at],[1,0,20])
  g.move(s,'pick',3)
  assert.equal(s.note,'far','other pads still explain')
})

test('tally pads AC-1 review fix: lit pads show focus and survive high contrast, help fits a 720px screen',()=>{
  const page=files('play/tally-pads/index.html')
  assert.match(page,/\.pad\.reach:focus-visible \{ box-shadow:inset 0 0 0 6px #fff,inset 0 0 0 9px #8a5a00 \}/)
  assert.match(page,/@media\(forced-colors:active\) \{\s*#mini-board \.pad\.reach \{ outline:3px solid Highlight/)
  assert.match(page,/calc\(100svh - 400px\)/)
})

test('tally pads AC-1 review fix: the flower pad has no class the site styles elsewhere',async()=>{
  const g=await pads(),s=pond(g,g.create(),steps)
  const flower=g.paint(s,k=>k).match(/<button[^>]*data-pick="4"[^>]*>/)[0]
  assert.match(flower,/class="pad flower"/)
  const site=files('assets/style.css')+files('assets/mini.css')
  for(const name of flower.match(/class="([^"]*)"/)[1].split(' ').filter(x=>x!=='pad')) assert.doesNotMatch(site,new RegExp('\\.'+name+'\\b'),name)
})

const heap=()=>load('leaf-heap')
// Lay a heap row by row from the top: digits are leaf kinds, dots are empty spots.
const pile=rows=>rows.join('').split('').map(c=>c==='.'?-1:Number(c))
const low=rows=>[...Array(9-rows.length).fill('......'),...rows]
const heapOf=(s,rows,over={})=>Object.assign(s,{leaves:pile(low(rows)),score:0,bonus:0,sweeps:0,note:'',cursor:48},over)
// No two touching leaves match anywhere but the pair of 1s at the bottom left.
const plain=[...Array(9)].map((_,r)=>[...Array(6)].map((_,c)=>(r+c)%4).join(''))
const checker=[...plain.slice(0,8),'112301']

test('leaf heap AC-1 starts still with 54 leaves of four kinds and a group to sweep',async()=>{
  const g=await heap()
  assert.deepEqual([g.lower,g.action,g.tick,g.slide,g.settle,g.hold,g.points],[undefined,undefined,undefined,true,600,600,true])
  assert.deepEqual([g.cols,g.rows],[6,9])
  for(let k=0;k<40;k++){
    const s=g.create()
    assert.deepEqual([s.phase,s.score,s.sweeps,s.cursor],['running',0,0,48])
    assert.equal(s.leaves.length,54)
    assert.ok(s.leaves.every(n=>n>=0&&n<=3),s.leaves.join())
    assert.ok(g.live(s.leaves),'there is always a first move')
  }
  // A heap without a pair is drawn again.
  assert.ok(!g.live(pile(plain)))
  const values=pile(plain).map(k=>(k+.5)/4)
  const s=fixed([...values,...Array(54).fill(.1)],()=>g.create())
  assert.ok(s.leaves.every(n=>n===0))
})

test('leaf heap AC-2 a group is every touching leaf of one kind, never across corners',async()=>{
  const g=await heap()
  const grid=pile(['0011..','0.11..','2200..','1102..','......','......','......','......','......'])
  const sorted=list=>[...list].sort((a,b)=>a-b)
  assert.deepEqual(sorted(g.group(grid,0)),[0,1,6])
  assert.deepEqual(sorted(g.group(grid,2)),[2,3,8,9])
  assert.deepEqual(sorted(g.group(grid,14)),[14,15,20])
  assert.deepEqual(sorted(g.group(grid,12)),[12,13])
  assert.deepEqual(g.group(grid,21),[21])
  assert.deepEqual(g.group(grid,7),[])
})

test('leaf heap AC-2 sweeping a group scores n×(n−1), drops leaves above and closes empty columns to the left',async()=>{
  const g=await heap(),s=heapOf(g.create(),['2.....','11....','023...'])
  g.move(s,'pick',43)
  assert.equal(s.score,2,'two leaves give 2 points')
  // Only the 1s at 42 and 43 touch; the 2 above falls one row.
  assert.deepEqual(s.leaves.slice(36),pile(['......','2.....','023...']))
  assert.equal(s.sweeps,1)
  const t=heapOf(g.create(),['3.....','3332..'])
  g.move(t,'pick',42)
  assert.equal(t.score,12)
  // Columns 0 to 2 are empty, so the 2 slides to the left edge.
  assert.deepEqual(t.leaves.slice(42),pile(['......','2.....']))
})

test('leaf heap AC-2 a lone leaf, an empty spot and bad input change nothing but explain',async()=>{
  const g=await heap(),s=heapOf(g.create(),checker)
  const before=[...s.leaves]
  g.move(s,'pick',0)
  assert.equal(s.note,'alone')
  for(const bad of [-1,54,1.5,'x',null,undefined]) g.move(s,'pick',bad)
  g.move(s,'jump')
  assert.deepEqual(s.leaves,before)
  assert.deepEqual([s.score,s.sweeps,s.phase],[0,0,'running'])
  const t=heapOf(g.create(),['00....'])
  g.move(t,'pick',3)
  assert.equal(t.note,'empty')
  assert.equal(t.score,0)
})

test('leaf heap AC-2 the round ends once no group is left: a full sweep wins with 100 bonus, leftovers end it',async()=>{
  const g=await heap(),s=heapOf(g.create(),['00....'])
  g.move(s,'pick',48)
  assert.deepEqual([s.phase,s.score,s.bonus],['won',102,100])
  g.move(s,'pick',48)
  assert.equal(s.score,102,'input after the end is ignored')
  const t=heapOf(g.create(),['0012..'])
  g.move(t,'pick',48)
  assert.deepEqual([t.phase,t.score,t.bonus],['lost',2,0])
  assert.equal(g.left(t.leaves),2)
  const u=heapOf(g.create(),checker)
  g.move(u,'pick',48)
  assert.equal(u.phase,'lost')
  assert.equal(g.left(u.leaves),52)
})

test('leaf heap AC-3 arrows and WASD move the leaf picker, Enter or Space on the board sweeps, other keys are free',async()=>{
  const g=await heap(),s=g.create()
  const key=(code,target={})=>g.key({code,key:code==='Space'?' ':code,target},s)
  assert.deepEqual(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','KeyA','KeyW','KeyD','KeyS'].map(c=>key(c)),['left','up','right','down','left','up','right','down'])
  const board={id:'mini-board',dataset:{}}
  assert.equal(key('Enter',board),'here')
  assert.equal(key('Space',board),'here')
  // A focused leaf button already presses itself on Enter and Space.
  for(const code of ['Enter','Space']) assert.equal(key(code,{id:'',dataset:{pick:'3'}}),undefined)
  for(const code of ['Digit1','KeyP','Tab','Escape','Backspace']) assert.equal(key(code),undefined,code)
})

test('leaf heap AC-3 the picker moves inside the heap, and here sweeps where it stands',async()=>{
  const g=await heap(),s=heapOf(g.create(),['1.....','00....'])
  g.move(s,'pick','left')
  g.move(s,'pick','down')
  assert.equal(s.cursor,48,'the picker stays inside at the edge')
  g.move(s,'pick','up')
  assert.equal(s.cursor,42)
  g.move(s,'pick','right')
  assert.equal(s.cursor,43)
  assert.deepEqual(s.leaves,pile(low(['1.....','00....'])),'moving the picker sweeps nothing')
  g.move(s,'pick','down')
  g.move(s,'pick','here')
  assert.equal(s.score,2)
  // The picker lands on a leaf after the sweep.
  assert.ok(s.leaves[s.cursor]>=0)
  assert.equal(g.aim(s),'[data-pick="'+s.cursor+'"]')
})

test('leaf heap AC-1 labels, display, units, result and hints in both languages',async()=>{
  const g=await heap(),s=heapOf(g.create(),checker)
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'0점 · 남은 잎 54')
  assert.equal(g.display(s,en),'0 pts · 54 left')
  assert.deepEqual([g.units(0,ko),g.units(1,en),g.units(1234,en),g.units(1234,ko)],['0점','1 pt','1,234 pts','1,234점'])
  assert.match(g.message(s,ko),/2장 이상/)
  assert.match(g.message(s,en),/two or more/)
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick="/g)||[]).length,54)
  assert.equal((html.match(/tabindex="0"/g)||[]).length,1,'one leaf takes Tab, arrows do the rest')
  assert.match(html,/aria-label="9줄 1칸 · 은행잎 · 2장 무리, 2점"/)
  assert.match(html,/aria-label="1줄 1칸 · 단풍잎 · 혼자예요"/)
  assert.match(g.paint(s,en),/aria-label="Row 9, spot 1 · ginkgo · group of 2, 2 pts"/)
  assert.match(g.paint(s,en),/aria-label="Row 1, spot 1 · maple · on its own"/)
  g.move(s,'pick',0)
  assert.match(g.message(s,ko),/붙은 같은 잎이 없어요/)
  g.move(s,'pick',48)
  assert.equal(s.phase,'lost')
  assert.match(g.paint(s,ko),/disabled/)
  assert.equal(g.result(s,ko),'남은 잎 52장\n2점')
  assert.equal(g.result(s,en),'52 leaves left\n2 pts')
  assert.equal(g.why(s,ko),'붙은 같은 잎이 더 없어요.')
  const w=heapOf(g.create(),['00....'])
  g.move(w,'pick',48)
  assert.equal(g.result(w,ko),'낙엽을 모두 쓸었어요! 보너스 100점\n102점')
  assert.equal(g.result(w,en),'Every leaf swept! 100 bonus\n102 pts')
  assert.equal(g.why(w,ko),'')
})

test('leaf heap AC-2 a sweep is announced, and a repeated note is read again',async()=>{
  const g=await heap(),s=heapOf(g.create(),['11....','0022..'])
  g.move(s,'pick',42)
  assert.match(g.message(s,k=>k),/2장을 쓸어 2점/)
  g.move(s,'pick',44)
  const a=g.message(s,k=>k)
  g.move(s,'pick',44)
  assert.notEqual(g.message(s,k=>k),a)
})

test('leaf heap AC-1 review fix: one leaf left is singular in English, and the heap leaves room for the help on a phone',async()=>{
  const g=await heap(),s=heapOf(g.create(),['2.....','00....'])
  g.move(s,'pick',48)
  assert.equal(s.phase,'lost')
  assert.equal(g.result(s,(_,e)=>e),'1 leaf left\n2 pts')
  assert.match(g.message(s,(_,e)=>e),/Swept 2 for 2 pts! /)
  assert.equal(g.result(s,k=>k),'남은 잎 1장\n2점')
  assert.match(files('play/leaf-heap/index.html'),/@media\(max-width:599px\) \{\s*\[data-game="leaf-heap"\] \.mini \.stage \{ width:min\(100%,max\(264px,calc\(\(100svh - 390px\) \* 2 \/ 3\)\)\)/)
})

test('leaf heap AC-1 review fix: the picked leaf and its group show from the heap itself, in high contrast too, and the result fits a landscape phone',async()=>{
  const g=await heap(),s=heapOf(g.create(),checker)
  const html=g.paint(s,k=>k)
  assert.match(html.match(/<button[^>]*data-pick="48"[^>]*>/)[0],/class="leaf k1 pick grp"/)
  assert.equal((html.match(/ pick/g)||[]).length,1)
  const page=files('play/leaf-heap/index.html')
  assert.match(page,/#mini-board \.heap:has\(\.leaf:focus-visible\) \.leaf\.grp,#mini-board:focus-visible \.leaf\.grp \{ background:#fff3b8/)
  assert.match(page,/#mini-board:focus-visible \.leaf\.pick \{ outline:3px solid/)
  assert.match(page,/outline:3px dashed Highlight/)
  assert.match(page,/#mini-board \.leaf:focus-visible,#mini-board:focus-visible \.leaf\.pick \{ outline:5px solid CanvasText/)
  assert.match(page,/@media\(max-height:540px\) \{[^}]*dialog \{ padding:10px 26px \}/)
  const big=heapOf(g.create(),[...Array(9)].map(()=>'000000'))
  g.move(big,'pick',0)
  assert.match(g.message(big,k=>k),/54장을 쓸어 2,862점!/)
})

const nudge=()=>load('acorn-nudge')
const WAYS4=['left','up','right','down']
// Read a yard drawn as text: # bush, . hole, $ acorn, * acorn in a hole, @ squirrel, + squirrel on a hole.
const yardOf=text=>{
  const cells=text.split('\n').map(r=>r.padEnd(7)).join('')
  const find=chars=>[...cells].flatMap((c,i)=>chars.includes(c)?[i]:[])
  return {wall:[...cells].map(c=>c==='#'),holes:find('.*+'),acorns:find('$*'),me:find('@+')[0]}
}
// The fewest moves that fill every hole, found breadth first; returns the ways to go.
function shortest(y){
  const D={left:-1,up:-7,right:1,down:7}
  const key=(me,a)=>me+':'+[...a].sort((x,z)=>x-z).join()
  const back=new Map([[key(y.me,y.acorns),null]])
  let queue=[{me:y.me,a:y.acorns}]
  for(const here of queue){
    if(here.a.every(i=>y.holes.includes(i))){
      const path=[]
      for(let k=key(here.me,here.a);back.get(k);k=back.get(k)[0]) path.unshift(back.get(k)[1])
      return path
    }
    for(const way of WAYS4){
      const n=here.me+D[way]
      if(y.wall[n]) continue
      let a=here.a
      if(a.includes(n)){
        const b=n+D[way]
        if(y.wall[b]||a.includes(b)) continue
        a=a.map(i=>i===n?b:i)
      }
      const k=key(n,a)
      if(!back.has(k)){ back.set(k,[key(here.me,here.a),way]); queue.push({me:n,a}) }
    }
  }
  return null
}
const walk=(g,s,ways)=>{ for(const w of ways) g.move(s,'pick',w) }
// The first yard: squirrel at 23, acorn at 24, hole at 12.
const FIRST=['right','right','down','right','up','up']

test('acorn nudge AC-1 starts still in yard 1 of 5, every yard can be cleared at its stated par',async()=>{
  const g=await nudge()
  assert.deepEqual([g.lower,g.action,g.tick,g.slide,g.settle,g.hold,g.points,g.why],[true,undefined,undefined,true,600,600,undefined,undefined])
  assert.equal(g.yards.length,5)
  assert.deepEqual(g.pars,[6,16,20,30,37])
  g.yards.forEach((text,k)=>{
    const y=yardOf(text)
    assert.equal(y.wall.length,49,'7 by 7, yard '+k)
    assert.ok(y.wall.every((w,i)=>w||(i%7&&i%7<6&&i>6&&i<42)),'bushes all round, yard '+k)
    assert.equal(y.acorns.length,y.holes.length,'as many acorns as holes, yard '+k)
    assert.ok(y.acorns.some(i=>!y.holes.includes(i)),'something to do, yard '+k)
    assert.equal(shortest(y).length,g.pars[k],'par of yard '+k)
  })
  const s=g.create()
  assert.deepEqual([s.phase,s.yard,s.me,s.acorns,s.moves,s.total,s.score,s.trail.length],['running',0,23,[24],0,0,0,0])
  assert.deepEqual(s.holes,[12])
  assert.equal(JSON.stringify(g.create()),JSON.stringify(s),'the same first yard every time, no random')
})

test('acorn nudge AC-2 the squirrel walks, bushes stop it, it pushes one acorn and never pulls',async()=>{
  const g=await nudge(),s=g.create()
  g.move(s,'pick','left')
  assert.deepEqual([s.me,s.moves,s.score],[22,1,1])
  g.move(s,'pick','left')
  assert.deepEqual([s.me,s.moves,s.note],[22,1,'wall'],'a bush stops it and costs nothing')
  g.move(s,'pick','right')
  g.move(s,'pick','right')
  assert.deepEqual([s.me,s.acorns,s.moves],[24,[25],3],'walking into the acorn pushes it')
  g.move(s,'pick','left')
  assert.deepEqual([s.me,s.acorns],[23,[25]],'walking away leaves the acorn')
  g.move(s,'pick','right')
  g.move(s,'pick','right')
  g.move(s,'pick','right')
  assert.deepEqual([s.me,s.acorns,s.moves,s.note],[25,[26],6,'blocked'],'an acorn against a bush stays')
  const two=g.create()
  two.acorns=[24,25]
  g.move(two,'pick','right')
  assert.deepEqual([two.me,two.acorns,two.moves,two.note],[23,[24,25],0,'blocked'],'two acorns in a row are too heavy')
})

test('acorn nudge AC-2 a tap in line with the squirrel takes one step that way, others only explain',async()=>{
  const g=await nudge(),s=g.create()
  g.move(s,'pick',23)
  assert.deepEqual([s.me,s.moves,s.note],[23,0,'here'])
  g.move(s,'pick',8)
  assert.deepEqual([s.me,s.moves,s.note],[23,0,'far'],'not in line')
  g.move(s,'pick',2)
  assert.deepEqual([s.me,s.moves],[16,1],'a far spot straight up takes one step up')
  g.move(s,'pick',15)
  assert.deepEqual([s.me,s.moves],[15,2])
  g.move(s,'pick',14)
  assert.deepEqual([s.me,s.moves,s.note],[15,2,'wall'],'a bush in line answers like the arrow')
})

test('acorn nudge AC-2 undo takes back one move, start over returns to the yard as it began',async()=>{
  const g=await nudge(),s=g.create()
  g.move(s,'undo')
  assert.deepEqual([s.me,s.moves,s.note],[23,0,'none'])
  g.move(s,'reset')
  assert.deepEqual([s.me,s.moves,s.note],[23,0,'none'])
  walk(g,s,['right','right','down'])
  g.move(s,'undo')
  assert.deepEqual([s.me,s.acorns,s.moves,s.score,s.note],[25,[26],2,2,'undo'])
  g.move(s,'pick','undo')
  assert.deepEqual([s.me,s.acorns,s.moves],[24,[25],1],'undo pulls the pushed acorn back')
  g.move(s,'pick','right')
  g.move(s,'reset')
  assert.deepEqual([s.me,s.acorns,s.moves,s.score,s.trail.length,s.note],[23,[24],0,0,0,'reset'])
  g.move(s,'undo')
  assert.equal(s.note,'none','start over cannot be undone into the old moves')
})

test('acorn nudge AC-2 filling every hole opens the next yard, the fifth one wins once with the total',async()=>{
  const g=await nudge(),s=g.create()
  walk(g,s,['left','right',...FIRST])
  assert.deepEqual([s.yard,s.moves,s.total,s.score,s.phase,s.note],[1,0,8,8,'running','cleared'])
  assert.deepEqual(s.cleared,{yard:0,moves:8,par:6})
  const y=yardOf(g.yards[1])
  assert.deepEqual([s.me,s.acorns,s.holes],[y.me,y.acorns,y.holes])
  g.move(s,'undo')
  assert.equal(s.note,'none','undo does not reach back into the yard before')
  for(let k=1;k<5;k++){
    s.since=-1e9
    walk(g,s,shortest(yardOf(g.yards[k])))
    assert.equal(s.yard,k<4?k+1:4)
  }
  assert.deepEqual([s.phase,s.score,s.total],['won',8+16+20+30+37,111])
  const before=JSON.stringify(s)
  for(const [a,c] of [['pick','left'],['undo'],['reset'],['pick',10],['left']]) g.move(s,a,c)
  assert.equal(JSON.stringify(s),before,'nothing moves after the end')
  assert.equal(g.display(s,k=>k),'마당 5/5 · 모두 111번')
  assert.equal(g.result(s,k=>k),'모두 111번 움직였어요\n최소 109번')
  assert.equal(g.result(s,(_,e)=>e),'111 moves in all\nFewest 109')
})

test('acorn nudge AC-2 an acorn stuck in a corner off its hole says to undo or start over',async()=>{
  const g=await nudge(),s=g.create()
  assert.equal(g.corner(s),false)
  walk(g,s,['right','right','right'])
  assert.equal(g.corner(s),false,'against one bush it can still slide along')
  s.acorns=[40]
  assert.equal(g.corner(s),true)
  assert.match(g.message(s,k=>k),/구석.*되돌리기.*처음부터/)
  assert.match(g.message(s,(_,e)=>e),/corner.*Undo.*Start over/)
  s.acorns=[12]
  s.holes=[12]
  assert.equal(g.corner(s),false,'an acorn in its hole is home, corner or not')
})

test('acorn nudge AC-2 a quick second tap right after a yard is cleared does not move the squirrel',async()=>{
  const g=await nudge(),s=g.create()
  walk(g,s,FIRST)
  const news=g.message(s,k=>k)
  g.move(s,'pick',s.me-7)
  assert.deepEqual([s.yard,s.moves,s.note],[1,0,'cleared'])
  assert.equal(g.message(s,k=>k),news)
  g.move(s,'pick','up')
  assert.notEqual(s.note,'cleared','arrows are never held back')
  const t=g.create()
  walk(g,t,FIRST)
  t.since=-1e9
  const me=t.me
  g.move(t,'pick',me+1)
  assert.notEqual(t.note,'cleared','a later tap moves or explains as usual')
})

test('acorn nudge AC-2 bad input changes nothing',async()=>{
  const g=await nudge(),s=g.create()
  for(const [a,c] of [['pick',-1],['pick',49],['pick',2.5],['pick','23'],['pick',null],['pick','north'],['start'],['flap'],['pad',3],['drop'],['pick']]){
    const before=JSON.stringify(s)
    g.move(s,a,c)
    assert.equal(JSON.stringify(s),before,a+' '+c)
  }
})

test('acorn nudge AC-3 arrows and WASD move, Backspace Delete and Z undo, other keys are free',async()=>{
  const g=await nudge(),s=g.create()
  const key=code=>g.key({code,key:code,target:{}},s)
  assert.deepEqual(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','KeyA','KeyW','KeyD','KeyS'].map(key),['left','up','right','down','left','up','right','down'])
  assert.deepEqual(['Backspace','Delete','KeyZ'].map(key),['undo','undo','undo'])
  for(const code of ['Digit1','Enter','Space','KeyP','KeyR','Tab','Escape']) assert.equal(key(code),undefined,code)
})

test('acorn nudge AC-1 labels, display, units, buttons and hints in both languages',async()=>{
  const g=await nudge(),s=g.create()
  const ko=k=>k,en=(_,e)=>e
  assert.equal(g.display(s,ko),'마당 1/5 · 모두 0번')
  assert.equal(g.display(s,en),'Yard 1/5 · 0 total')
  assert.deepEqual([g.units(1,ko),g.units(1,en),g.units(12,en)],['1번','1 move','12 moves'])
  assert.match(g.message(s,ko),/도토리를 밀어 구멍에/)
  assert.match(g.message(s,en),/Push the acorns into the holes/)
  const html=g.paint(s,ko)
  assert.equal((html.match(/data-pick="/g)||[]).length,49)
  assert.match(html,/aria-label="4줄 3칸 · 다람쥐"/)
  assert.match(html,/aria-label="4줄 4칸 · 도토리"/)
  assert.match(html,/aria-label="2줄 6칸 · 구멍"/)
  assert.match(html,/aria-label="1줄 1칸 · 덤불"/)
  assert.match(html,/aria-label="2줄 2칸 · 빈 땅"/)
  assert.match(g.paint(s,en),/aria-label="Row 4, spot 3 · squirrel"/)
  assert.match(html,/마당 1 \/ 5 · 구멍 0\/1 · 0번 · 최소 6번/)
  assert.match(g.paint(s,en),/Yard 1\/5 · holes\u00a00\/1 · 0\u00a0moves · par\u00a06</)
  for(const act of ['left','up','right','down','undo','reset']) assert.match(html,new RegExp('data-act="'+act+'"[^>]*aria-label="'),act)
  assert.match(html,/data-act="undo"[^>]*disabled/,'nothing to undo yet')
  walk(g,s,['right','right'])
  assert.match(g.paint(s,ko),/aria-label="4줄 6칸 · 도토리"/)
  assert.doesNotMatch(g.paint(s,ko),/data-act="undo"[^>]*disabled/)
  assert.match(g.message(s,ko),/도토리를 밀었어요/)
  walk(g,s,['down','right','up','up'])
  assert.match(g.message(s,ko),/마당 1 끝! 6번\(최소 6번\)\. 마당 2는 최소 16번이에요/)
  assert.match(g.message(s,en),/Yard 1 done! 6 moves \(fewest 6\)\. Yard 2 takes at least 16/)
  assert.match(g.paint(s,ko),/aria-label="[^"]*구멍에 든 도토리"|구멍 0\/2/)
  s.since=-1e9
  g.move(s,'pick','up')
  assert.match(g.message(s,ko),/다람쥐가 \d줄 \d칸으로 갔어요/)
  g.move(s,'pick','up')
  g.move(s,'pick','up')
  assert.match(g.message(s,ko),/덤불|도토리 뒤/)
  s.phase='won'
  assert.match(g.paint(s,ko),/data-pick="0"[^>]*disabled/)
})

test('acorn nudge AC-1 a note said twice is read again, the Korean particle fits each yard',async()=>{
  const g=await nudge(),s=g.create()
  g.move(s,'pick',8)
  const a=g.message(s,k=>k)
  g.move(s,'pick',8)
  assert.notEqual(g.message(s,k=>k),a)
  // Back and forth: every step changes what is read.
  let last=g.message(s,k=>k)
  for(const way of ['up','down','up','down']){
    g.move(s,'pick',way)
    assert.notEqual(g.message(s,k=>k),last,way)
    last=g.message(s,k=>k)
  }
  const said=[]
  for(let k=0;k<4;k++){
    const t=g.create()
    for(let j=0;j<=k;j++){ t.since=-1e9; walk(g,t,shortest(yardOf(g.yards[j]))) }
    said.push(g.message(t,x=>x).match(/마당 \d[은는]/)[0])
  }
  assert.deepEqual(said,['마당 2는','마당 3은','마당 4는','마당 5는'])
})

test('acorn nudge AC-1 the page and cover draw everything themselves',()=>{
  const page=files('play/acorn-nudge/index.html')
  assert.match(page,/data-game="acorn-nudge"/)
  assert.doesNotMatch(page,/https?:\/\/(?!www\.w3\.org)/)
  assert.doesNotMatch(files('assets/acorn-nudge.svg'),/https?:\/\/(?!www\.w3\.org)|<image/)
})

test('acorn nudge AC-2 review fix: an acorn pushed flat against a bush with no hole along it says to undo',async()=>{
  const g=await nudge(),s=g.create()
  // Up, right, then down twice: the acorn lies on the bottom row, and the only hole is on the top row (review 1).
  walk(g,s,['up','right','down','down'])
  assert.deepEqual(s.acorns,[38])
  assert.equal(g.corner(s),true)
  assert.match(g.message(s,k=>k),/덤불 가.*되돌리기.*처음부터/)
  assert.match(g.message(s,(_,e)=>e),/against a bush.*Undo.*Start over/)
  // Against the right bush the column still holds the hole, so the acorn can slide up to it.
  const t=g.create()
  walk(g,t,['right','right'])
  assert.deepEqual(t.acorns,[26])
  assert.equal(g.corner(t),false)
  // Along a bush that ends, the acorn can still slide out and be pushed away.
  const u=g.create()
  Object.assign(u,{walls:u.walls.map((w,i)=>w&&i!==45),acorns:[38],me:37})
  assert.equal(g.corner(u),false)
  // No step of any fewest-moves way through the five yards is ever called stuck.
  const w=g.create()
  for(let k=0;k<5;k++) for(const way of shortest(yardOf(g.yards[k]))){ g.move(w,'pick',way); assert.equal(g.corner(w),false,'yard '+k+' '+way) }
  assert.equal(w.phase,'won')
  // Every yard starts free.
  for(let k=0;k<5;k++){ const v=g.create(); s.since=-1e9; Object.assign(v,yardOf(g.yards[k]),{walls:yardOf(g.yards[k]).wall}); assert.equal(g.corner(v),false,'yard '+k) }
})

test('acorn nudge AC-1 review fix: a push names where the squirrel stands in a whole sentence',async()=>{
  const g=await nudge(),s=g.create()
  g.move(s,'pick','right')
  assert.match(g.message(s,k=>k),/다람쥐는 4줄 4칸에 있어요/)
})

test('acorn nudge AC-2 review fix: a quick second press of an arrow button right after a yard is cleared waits',async()=>{
  const g=await nudge(),s=g.create()
  walk(g,s,FIRST.slice(0,-1))
  g.move(s,'up')
  assert.equal(s.yard,1)
  const me=s.me
  g.move(s,'up')
  assert.deepEqual([s.me,s.moves,s.note],[me,0,'cleared'],'the yard news stays and the squirrel waits (review 2)')
  g.move(s,'pick','up')
  assert.notEqual(s.note,'cleared','keys are never held back')
  const t=g.create()
  walk(g,t,FIRST)
  t.since=-1e9
  g.move(t,'right')
  assert.notEqual(t.note,'cleared','a later button press moves as usual')
})

test('acorn nudge AC-2 review fix: New game asks first once the squirrel has moved',async()=>{
  const g=await nudge(),s=g.create()
  assert.equal(g.keep(s),false)
  g.move(s,'pick','left')
  assert.equal(g.keep(s),true)
  g.move(s,'reset')
  assert.equal(g.keep(s),false,'nothing to lose after starting yard 1 over')
  walk(g,s,FIRST)
  assert.equal(g.keep(s),true,'a cleared yard is kept')
  assert.match(files('src/mini/common.mjs'),/game\.keep\?\.\(state\)&&!confirm/)
})

const glade=()=>load('glade-sixes')
const cellsOf=text=>[...text].map(Number)
// Every row, column and 2×3 bed of a full board holds 1 to 6 once.
const sixes=cells=>{
  const units=[]
  for(let r=0;r<6;r++) units.push([0,1,2,3,4,5].map(c=>r*6+c))
  for(let c=0;c<6;c++) units.push([0,1,2,3,4,5].map(r=>r*6+c))
  for(let b=0;b<6;b++) units.push([0,1,2,3,4,5].map(k=>(Math.floor(b/2)*2+Math.floor(k/3))*6+(b%2)*3+k%3))
  return units.every(u=>new Set(u.map(i=>cells[i])).size===6&&u.every(i=>cells[i]>=1&&cells[i]<=6))
}
// Brute force count of ways to finish a board, stopping at two.
const ways=cells=>{
  const at=cells.indexOf(0)
  if(at<0) return 1
  let n=0
  for(let v=1;v<=6&&n<2;v++){
    const r=Math.floor(at/6),c=at%6,b0=Math.floor(r/2)*2,c0=Math.floor(c/3)*3
    let ok=true
    for(let k=0;k<6&&ok;k++) if(cells[r*6+k]===v||cells[k*6+c]===v||cells[(b0+Math.floor(k/3))*6+c0+k%3]===v) ok=false
    if(!ok) continue
    cells[at]=v
    n+=ways(cells)
    cells[at]=0
  }
  return n
}
const gko=(ko)=>ko,gen=(_,en)=>en
const plantAll=(g,s,skip=-1)=>{
  for(let i=0;i<36;i++) if(!s.given[i]&&i!==skip){ g.move(s,'pick',i); g.move(s,'pick',100+s.answer[i]) }
}

test('glade sixes AC-1 starts still with the seeds covered, sixteen given and one answer',async()=>{
  const g=await glade(),s=g.create()
  assert.deepEqual([g.lower,g.action,g.press,g.hold,g.slide,g.points,g.swipe,g.note,g.why],[true,true,true,600,undefined,undefined,undefined,undefined,undefined])
  assert.equal(s.phase,'ready')
  assert.equal(s.time,0)
  assert.equal(s.given.filter(Boolean).length,16)
  assert.ok(sixes(s.answer))
  s.given.forEach((v,i)=>{ if(v) assert.equal(v,s.answer[i]) })
  assert.deepEqual(s.cells,s.given)
  assert.equal(ways([...s.given]),1)
  assert.deepEqual(g.solve(s.given),s.answer,'simple steps alone finish every board')
  assert.equal(g.tick(s,1),false)
  assert.equal(s.time,0)
  // Before the start the seeds stay covered.
  assert.doesNotMatch(g.paint(s,gko),/class="seed/)
  assert.match(g.paint(s,gko),/data-given="/)
  // Review 1: a covered board does not show where the given pictures are.
  assert.doesNotMatch(g.paint(s,gko),/class="spot[^"]*given/)
  // Review 2: the picture buttons do not count what is on the covered board either.
  assert.doesNotMatch(g.paint(s,gko),/남음|class="tool used/)
})

test('glade sixes AC-2 many new boards keep twenty empty spots, one answer and no leaks between rounds',async()=>{
  const g=await glade()
  for(let k=0;k<150;k++){
    const s=g.create()
    assert.equal(s.cells.filter(v=>!v).length,20)
    assert.ok(sixes(s.answer))
    assert.deepEqual(g.solve(s.given),s.answer)
    assert.equal(ways([...s.given]),1)
  }
})

test('glade sixes AC-2 the first input only uncovers the board and starts the clock',async()=>{
  const g=await glade()
  for(const [a,arg] of [['pick',7],['pick',103],['pick',100],['start'],['left']]){
    const s=g.create(),before=[...s.cells]
    g.move(s,a,arg)
    assert.equal(s.phase,'running',a+arg)
    assert.deepEqual(s.cells,before,'nothing is planted by the first input')
    if(a==='pick'&&arg<36) assert.equal(s.cursor,arg)
  }
  const s=g.create()
  g.move(s,'start')
  assert.match(g.paint(s,gko),/class="seed/)
})

test('glade sixes AC-2 planting, changing and erasing an empty spot; given spots stay',async()=>{
  const g=await glade(),s=g.create()
  g.move(s,'start')
  const blank=s.given.indexOf(0),fixed=s.given.findIndex(Boolean)
  g.move(s,'pick',blank)
  assert.equal(s.cursor,blank)
  g.move(s,'pick',101)
  assert.equal(s.cells[blank],1)
  g.move(s,'pick',104)
  assert.equal(s.cells[blank],4)
  g.move(s,'pick',100)
  assert.equal(s.cells[blank],0)
  assert.equal(s.note,'erased')
  g.move(s,'pick',fixed)
  const kept=s.cells[fixed]
  g.move(s,'pick',102)
  g.move(s,'pick',100)
  assert.equal(s.cells[fixed],kept)
  assert.equal(s.note,'fixed')
  for(const bad of [-1,36,99,107,1.5,'3',undefined,NaN]) { const copy=JSON.stringify(s); g.move(s,'pick',bad); assert.equal(JSON.stringify(s),copy,String(bad)) }
})

test('glade sixes AC-2 a seed that repeats in its row, column or bed is marked and blocks the finish',async()=>{
  const g=await glade(),s=g.create()
  g.move(s,'start')
  // A blank spot whose row already has a given seed: plant that seed again.
  const blank=s.cells.findIndex((v,i)=>!v&&[0,1,2,3,4,5].some(c=>s.given[Math.floor(i/6)*6+c]))
  const row=Math.floor(blank/6),twin=[0,1,2,3,4,5].map(c=>row*6+c).find(i=>s.given[i])
  g.move(s,'pick',blank)
  g.move(s,'pick',100+s.given[twin])
  assert.ok(g.clashes(s).has(blank))
  assert.ok(g.clashes(s).has(twin))
  assert.equal(s.note,'clash')
  assert.match(g.message(s,gko),/가로줄/)
  assert.match(g.paint(s,gko),/겹침/)
  // Fill every other spot right; the one wrong seed keeps the round going.
  plantAll(g,s,blank)
  assert.equal(s.phase,'running')
  assert.equal(s.cells.filter(v=>!v).length,0)
  assert.match(g.message(s,gko),/겹친/)
  s.time=83.7
  g.move(s,'pick',blank)
  g.move(s,'pick',100+s.answer[blank])
  assert.equal(s.phase,'won')
  assert.equal(s.score,83)
  assert.equal(g.clashes(s).size,0)
  const done=JSON.stringify(s)
  g.move(s,'pick',100)
  g.move(s,'pick',blank)
  g.move(s,'left')
  assert.equal(g.tick(s,1),false)
  assert.equal(JSON.stringify(s),done,'later input is ignored')
})

test('glade sixes AC-2 the clock counts whole seconds only while running and stops at an hour',async()=>{
  const g=await glade(),s=g.create()
  g.move(s,'start')
  assert.equal(g.tick(s,.4),false)
  assert.equal(g.tick(s,.4),false)
  assert.equal(g.tick(s,.4),true,'a new second redraws')
  assert.equal(s.score,0,'the clock is not the score until the end')
  s.time=3598.5
  g.tick(s,5)
  assert.equal(s.time,3599)
  assert.equal(g.tick(s,5),false)
  // A finish in under a second still keeps one second.
  const quick=g.create()
  g.move(quick,'start')
  plantAll(g,quick)
  assert.equal(quick.phase,'won')
  assert.equal(quick.score,1)
})

test('glade sixes AC-3 arrows move the chosen spot and stop at the edges; number keys plant',async()=>{
  const g=await glade(),s=g.create()
  g.move(s,'start')
  s.cursor=0
  g.move(s,'left'); g.move(s,'up')
  assert.equal(s.cursor,0)
  g.move(s,'right'); g.move(s,'down')
  assert.equal(s.cursor,7)
  s.cursor=35
  g.move(s,'right'); g.move(s,'down')
  assert.equal(s.cursor,35)
  const key=code=>g.key({code})
  assert.deepEqual(['Digit1','Digit6','Numpad3'].map(key),[101,106,103])
  assert.deepEqual(['Digit0','Numpad0','Backspace','Delete'].map(key),[100,100,100,100])
  for(const code of ['Digit7','Numpad9','ArrowLeft','Space','Enter','KeyP','toString']) assert.equal(key(code),undefined,code)
})

test('glade sixes AC-1 labels, display and units in both languages',async()=>{
  const g=await glade(),s=g.create()
  assert.equal(g.display(s,gko),'빈칸 20')
  assert.equal(g.display(s,gen),'20 empty')
  assert.equal(g.units(65,gko),'1:05')
  assert.equal(g.units(3599,gen),'59:59')
  assert.equal(g.label(gko),'시작')
  assert.match(g.message(s,gko),/시작/)
  g.move(s,'start')
  const blank=s.given.indexOf(0),fixed=s.given.findIndex(Boolean)
  const ko=g.paint(s,gko),en=g.paint(s,gen)
  const spot=i=>`${Math.floor(i/6)+1}줄 ${i%6+1}칸`
  assert.ok(ko.includes(`aria-label="${spot(blank)} · 빈칸`))
  assert.ok(ko.includes(`aria-label="${spot(fixed)} · 처음부터 있던 `))
  assert.match(en,/aria-label="Row \d, spot \d · empty/)
  assert.match(ko,/aria-label="1 딸기 심기/)
  assert.match(en,/aria-label="6 mushroom/)
  assert.match(ko,/0:00/)
  assert.doesNotMatch(ko+en,/https?:(?!\/\/www\.w3\.org)/)
  s.time=83
  plantAll(g,s)
  assert.match(g.result(s,gko),/1:23/)
  assert.match(g.result(s,gen),/1:23/)
  const page=files('play/glade-sixes/index.html')
  assert.match(page,/data-game="glade-sixes"/)
  assert.doesNotMatch(page,/https?:/)
})

const picnic=()=>load('picnic-trio')
// Picks as if each came a second after the last, past the guard for a quick second tap.
const later=s=>{ if(s) s.at=-1e9 }
const pko=ko=>ko,pen=(_,en)=>en
// Tiles still on the cloth that no other tile lies on.
const open=(g,s)=>s.kinds.map((_,i)=>i).filter(i=>g.free(s,i))
// Picks the tiles in the order the board was dealt in, which always clears it.
function clearAll(g,s,watch=()=>{}){
  for(const i of [...s.order]){ later(s); g.move(s,'pick',i); watch(s) }
}

test('picnic trio AC-1 starts still with 45 tiles in three layers, 15 trios and an empty basket',async()=>{
  const g=await picnic(),s=g.create()
  assert.equal(s.phase,'running')
  assert.equal(s.kinds.length,45)
  assert.deepEqual(s.gone,Array(45).fill(false))
  assert.deepEqual(s.tray,[])
  assert.equal(s.score,0)
  assert.equal(g.spots.filter(p=>p.z===0).length,24)
  assert.equal(g.spots.filter(p=>p.z===1).length,15)
  assert.equal(g.spots.filter(p=>p.z===2).length,6)
  const count=Array(g.names.length).fill(0)
  for(const k of s.kinds) count[k]++
  assert.ok(count.every(n=>n%3===0&&n>0),String(count))
  assert.equal(g.names.length,8)
  // Only the top layer and the uncovered edges are free at the start; every top tile is free.
  const free=open(g,s)
  for(const i of g.spots.map((p,i)=>p.z===2?i:-1).filter(i=>i>=0)) assert.ok(free.includes(i))
  assert.ok(free.length>=6&&free.length<45)
  // The middle of the bottom layer is covered.
  const middle=g.spots.findIndex(p=>p.z===0&&p.x===4&&p.y===2)
  assert.equal(g.free(s,middle),false)
})

test('picnic trio AC-2 every new cloth can be cleared, and its dealt order never holds more than three',async()=>{
  const g=await picnic()
  for(let n=0;n<200;n++){
    const s=g.create()
    let most=0
    assert.equal(s.order.length,45)
    assert.equal(new Set(s.order).size,45)
    clearAll(g,s,x=>{ most=Math.max(most,x.tray.length) })
    assert.equal(s.phase,'won')
    assert.equal(s.score,15)
    assert.ok(most<=2,most)
  }
  // Boards change from round to round.
  assert.notDeepEqual(g.create().kinds,g.create().kinds)
})

test('picnic trio AC-2 a free tile goes to the basket next to its kind, three of a kind clear and count one trio',async()=>{
  const g=await picnic(),s=g.create()
  const free=open(g,s)
  const a=free[0],kind=s.kinds[a]
  g.move(s,'pick',a)
  assert.equal(s.gone[a],true)
  assert.deepEqual(s.tray,[kind])
  // A tile of another kind goes after it, one more of the first kind joins its kind.
  s.tray=[1,2]
  s.kinds[a]=1
  s.gone[a]=false
  g.move(s,'pick',a)
  assert.deepEqual(s.tray,[1,1,2])
  s.tray=[1,1,2]
  s.gone[a]=false
  g.move(s,'pick',a)
  assert.deepEqual(s.tray,[2])
  assert.equal(s.score,1)
  assert.equal(s.phase,'running')
  assert.equal(s.note,'trio')
})

test('picnic trio AC-2 covered tiles, gone tiles and bad input change nothing',async()=>{
  const g=await picnic(),s=g.create()
  const covered=s.kinds.map((_,i)=>i).find(i=>!g.free(s,i))
  const before=JSON.stringify(s)
  for(const bad of [covered,-1,45,1.5,'3',null,undefined,NaN]) g.move(s,'pick',bad)
  g.move(s,'start')
  g.move(s,'left')
  assert.equal(JSON.stringify(s),before)
  const a=open(g,s)[0]
  g.move(s,'pick',a)
  const after=JSON.stringify(s)
  g.move(s,'pick',a)
  assert.equal(JSON.stringify(s),after)
  // Removing a tile frees the ones it covered.
  const under=s.kinds.map((_,i)=>i).filter(i=>!s.gone[i]&&g.covers(a,i))
  for(const i of under) if(g.spots.every((p,j)=>j===a||s.gone[j]||!g.covers(j,i))) assert.ok(g.free(s,i))
})

test('picnic trio AC-2 a seventh tile without a trio fills the basket and ends the round once',async()=>{
  const g=await picnic(),s=g.create()
  s.tray=[0,0,1,1,2,2]
  const a=open(g,s).find(i=>s.kinds[i]>2)??open(g,s)[0]
  s.kinds[a]=3
  g.move(s,'pick',a)
  assert.equal(s.phase,'lost')
  assert.equal(s.tray.length,7)
  const after=JSON.stringify(s)
  g.move(s,'pick',open(g,s)[0])
  assert.equal(JSON.stringify(s),after)
  // The seventh tile that makes a trio does not end the round.
  const t=g.create()
  t.tray=[0,0,1,1,2,2]
  const b=open(g,t)[0]
  t.kinds[b]=2
  g.move(t,'pick',b)
  assert.equal(t.phase,'running')
  assert.deepEqual(t.tray,[0,0,1,1])
  assert.equal(g.points,true)
  assert.match(g.why(s,pko),/일곱 칸/)
  assert.match(g.why(s,pen),/seven/)
  assert.equal(g.why(t,pko),'')
})

test('picnic trio AC-2 the last trio wins once and later input is ignored',async()=>{
  const g=await picnic(),s=g.create()
  clearAll(g,s)
  assert.equal(s.phase,'won')
  const after=JSON.stringify(s)
  g.move(s,'pick',s.order[0])
  assert.equal(JSON.stringify(s),after)
  assert.equal(g.aim(s),null)
})

test('picnic trio AC-3 arrow keys walk between free tiles and stop at the edge',async()=>{
  const g=await picnic(),s=g.create()
  const at=i=>[g.spots[i].x,g.spots[i].y]
  const reading=(a,b)=>at(a)[1]-at(b)[1]||at(a)[0]-at(b)[0]||g.spots[b].z-g.spots[a].z
  for(const order of [s.order,[...s.order].reverse()]){
    const t=g.create()
    Object.assign(t,{kinds:s.kinds,gone:Array(45).fill(false),tray:[],phase:'running'})
    for(const taken of order.slice(0,40)){
      const free=open(g,t)
      const line=[...free].sort(reading)
      for(const i of free){
        // Left and right step one tile in reading order and stop at both ends.
        assert.equal(g.walk(t,i,'ArrowRight'),line[Math.min(line.length-1,line.indexOf(i)+1)])
        assert.equal(g.walk(t,i,'ArrowLeft'),line[Math.max(0,line.indexOf(i)-1)])
        for(const [code,dy] of [['ArrowUp',-1],['ArrowDown',1]]){
          const j=g.walk(t,i,code)
          assert.ok(free.includes(j),code)
          if(j===i) assert.ok(!free.some(k=>(at(k)[1]-at(i)[1])*dy>0),code+' '+i)
          else assert.ok((at(j)[1]-at(i)[1])*dy>0,code)
        }
      }
      // Every free tile can be reached from any other with the arrow keys alone (review 1).
      for(const i of free){
        const seen=new Set([i]),queue=[i]
        for(const here of queue) for(const code of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']){
          const next=g.walk(t,here,code)
          if(!seen.has(next)){ seen.add(next); queue.push(next) }
        }
        assert.equal(seen.size,free.length)
      }
      t.cursor=null
      later(t)
      g.move(t,'pick',taken)
      if(t.phase!=='running') break
    }
  }
  const free=open(g,s)
  assert.equal(g.walk(s,free[0],'KeyQ'),undefined)
  // From the cloth itself an arrow starts on a free tile.
  assert.ok(free.includes(g.walk(s,null,'ArrowDown')))
})

test('picnic trio AC-2 review fix: a quick second tap does not take the tile it just uncovered',async()=>{
  const g=await picnic(),s=g.create()
  // A top tile and a tile that only it covers.
  const top=open(g,s).find(i=>s.kinds.some((_,j)=>g.covers(i,j)&&g.spots.every((_,k)=>k===i||!g.covers(k,j))))
  const under=s.kinds.map((_,j)=>j).find(j=>g.covers(top,j)&&g.spots.every((_,k)=>k===top||!g.covers(k,j)))
  assert.ok(top!==undefined&&under!==undefined)
  g.move(s,'pick',top)
  assert.ok(g.free(s,under))
  const after=JSON.stringify(s)
  g.move(s,'pick',under)
  assert.equal(JSON.stringify(s),after)
  // A tile that was already free is taken at once, and the uncovered one a moment later.
  const other=open(g,s).find(i=>!s.freed.includes(i))
  g.move(s,'pick',other)
  assert.ok(s.gone[other])
  later(s)
  g.move(s,'pick',under)
  assert.ok(s.gone[under])
  // Keyboard focus moves on to a tile that was already free when there is one, so a quick Enter still takes it.
  for(let n=0;n<30;n++){
    const t=g.create()
    for(const i of t.order.slice(0,20)){
      later(t)
      g.move(t,'pick',i)
      const old=open(g,t).filter(j=>!t.freed.includes(j))
      if(old.length) assert.ok(!t.freed.includes(t.cursor),String(t.cursor))
    }
  }
})

test('picnic trio AC-1 labels, display and units in both languages',async()=>{
  const g=await picnic(),s=g.create()
  assert.equal(g.display(s,pko),'0/15 묶음')
  assert.equal(g.display(s,pen),'0/15 trios')
  assert.equal(g.units(1,pen),'1 trio')
  assert.equal(g.units(15,pen),'15 trios')
  assert.equal(g.units(4,pko),'4묶음')
  assert.match(g.message(s,pko),/셋/)
  assert.match(g.message(s,pen),/three/i)
  const a=open(g,s)[0]
  s.tray=[s.kinds[a]]
  const ko=g.paint(s,pko),en=g.paint(s,pen)
  assert.ok(ko.includes(`aria-label="${g.names[s.kinds[a]][0]} · 바구니에 같은 그림 1개`))
  assert.match(en,/aria-label="[a-z ]+ · 1 like it in the basket/)
  assert.match(ko,/aria-label="바구니 1\/7칸: /)
  assert.match(en,/aria-label="Basket 1\/7: /)
  // Covered tiles are only pictures, not buttons.
  assert.equal((ko.match(/<button/g)||[]).length,open(g,s).length)
  assert.doesNotMatch(ko+en,/https?:(?!\/\/www\.w3\.org)/)
  g.move(s,'pick',a)
  assert.match(g.message(s,pko),/담았어요/)
  assert.match(g.message(s,pen),/basket/)
  const w=g.create()
  clearAll(g,w)
  assert.match(g.result(w,pko),/보자기를 다 비웠어요![\s\S]*15묶음/)
  assert.match(g.result(w,pen),/15 trios/)
  const page=files('play/picnic-trio/index.html')
  assert.match(page,/data-game="picnic-trio"/)
  assert.doesNotMatch(page,/https?:/)
})
