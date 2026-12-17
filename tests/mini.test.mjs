import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const ids = ['snake','sky-ray','solitaire','mines','pairs','bricks']
const load = async id => (await import('../src/mini/'+id+'.mjs')).default
const step = (game,s,n=1) => { for(let i=0;i<n && s.phase==='running';i++) game.tick(s,1/120) }
const files = name => readFileSync(new URL('../'+name,import.meta.url),'utf8')

test('AC-1 six direct entry points and daily challenge',()=>{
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
  assert.equal(data.size,6)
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
