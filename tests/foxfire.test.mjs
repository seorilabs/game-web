import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {HEARTS,STEP,boulder,crumble,dart,here,sides,spike,start,step,turn} from '../src/foxfire/rules.mjs'
import {KEY,vault} from '../src/foxfire/save.mjs'

const run=(s,seconds,walk=0)=>{ for(let k=0;k<Math.round(seconds/STEP);k++) step(s,walk); return s }
const until=(s,done,walk=0)=>{ for(let k=0;k<1200&&!done(s);k++) step(s,walk); assert.ok(done(s)); return s }
const types=s=>s.events.map(e=>e.type)
// A small hand-made floor: one hall of five cells going east, with a side room south of the third.
function hall(more={}){
  const f={size:5,ways:Array(25).fill(0),start:0,facing:1,door:24,gate:1,key:23,chests:[],traps:[],gems:[],coins:[],torches:[],n:1,seed:1}
  for(let i=0;i<4;i++){ f.ways[i]|=2; f.ways[i+1]|=8 }
  f.ways[2]|=4; f.ways[7]|=1
  const s=start({seed:1})
  Object.assign(s,{maze:Object.assign(f,more),x:0,z:0,dir:1,last:0,at:0,heading:1,gems:f.gems.map(()=>false),coins:f.coins.map(()=>false),opened:f.chests.map(()=>false),seen:new Set(),known:new Set(),events:[],
    traps:f.traps.map(t=>({clock:0,state:'rest',place:0,going:1,...t}))})
  return s
}

test('foxfire AC-3: nothing moves before the first step, and walking stops at walls',()=>{
  const s=hall()
  assert.equal(s.phase,'ready'); assert.equal(s.time,0)
  run(s,1,1); assert.equal(s.phase,'running'); assert.ok(Math.abs(s.x-1.12)<.03,String(s.x)); assert.equal(s.z,0)
  run(s,8,1); assert.ok(Math.abs(s.x-3.9)<.01,String(s.x))
  run(s,9,-1); assert.ok(Math.abs(s.x-.1)<.01,String(s.x))
})

test('foxfire AC-4: a turn while walking waits for the opening, and an early or late one still finds the hall',()=>{
  const s=hall(); run(s,1.2,1); turn(s,1); assert.equal(s.dir,1,'waits'); assert.ok(s.wait)
  run(s,1.6,1); assert.equal(s.dir,2); assert.ok(s.z>.3&&Math.abs(s.x-2)<.01,`${s.x} ${s.z}`)
  const late=hall(); run(late,2.05,1); assert.ok(late.x>2.2); turn(late,1); assert.equal(late.dir,2); run(late,1,1); assert.ok(late.z>.5&&Math.abs(late.x-2)<.01)
  // With no opening on that side a walker only glances there. Against a wall, or standing, the fox turns on the spot.
  const wall=hall(); run(wall,.3,1); turn(wall,-1); assert.equal(wall.dir,1); assert.equal(types(wall).at(-1),'wall'); run(wall,8,1); turn(wall,-1); assert.equal(wall.dir,0)
  const still=hall(); run(still,.1); turn(still,1); turn(still,1); assert.equal(still.dir,3); turn(still,2); assert.equal(still.dir,1); assert.equal(still.turns,4)
  // Letting go forgets the waiting turn.
  const stop=hall(); run(stop,1.2,1); turn(stop,1); run(stop,.1); run(stop,1.5,1); assert.equal(stop.dir,1)
  const j=hall(); run(j,.01); Object.assign(j,{x:2}); assert.deepEqual(sides(j),{left:false,right:true,front:true,back:false})
})

test('foxfire AC-3: spikes and darts warn first, hurt once, and spare whoever waits',()=>{
  for(const [kind,o,on] of [['spikes',spike,'up'],['darts',dart,'fire']]){
    const s=hall({traps:[{kind,cells:[1],dir:1,side:1,phase:0}]})
    Object.assign(s,{x:1}); run(s,o.rest-.05); assert.equal(s.hearts,HEARTS)
    run(s,.1); assert.equal(s.traps[0].state,'warn'); assert.ok(o.warn>=.6); run(s,o.warn-.1); assert.equal(s.hearts,HEARTS)
    run(s,.1); assert.equal(s.hearts,HEARTS-1); run(s,o[on]-.1); assert.equal(s.hearts,HEARTS-1,'one hit for one strike')
    assert.equal(types(s).filter(x=>x==='hurt').length,1)
    const near=hall({traps:[{kind,cells:[1],dir:1,side:1,phase:0}]}); run(near,12); assert.equal(near.hearts,HEARTS,'the next cell is safe')
  }
})

test('foxfire AC-3: a cracked floor holds a walker, drops a waiter, and grows back',()=>{
  const trap=()=>hall({traps:[{kind:'crumble',cells:[1],dir:1}]})
  const s=trap(); run(s,1.9,1); assert.equal(s.hearts,HEARTS); assert.ok(s.x>2); run(s,.6); assert.equal(s.traps[0].state,'gone')
  until(s,()=>s.hearts<HEARTS,-1); assert.equal(s.traps[0].state,'gone'); assert.equal(s.x,2,'back to the last firm cell'); run(s,crumble.gone+.1); assert.equal(s.traps[0].state,'rest')
  const wait=trap(); run(wait,.9,1); run(wait,1.2); assert.equal(wait.hearts,HEARTS-1); assert.equal(wait.x,0); assert.ok(types(wait).includes('fell'))
})

test('foxfire AC-3: a boulder rolls end to end and misses whoever stands in the side room',()=>{
  const roll=()=>hall({traps:[{kind:'boulder',cells:[0,1,2,3,4],dir:1}]})
  const s=roll(); Object.assign(s,{x:3}); run(s,1.9); assert.equal(s.hearts,HEARTS); run(s,1); assert.equal(s.hearts,HEARTS-1)
  const hid=roll(); Object.assign(hid,{x:2,z:1,dir:0}); run(hid,20); assert.equal(hid.hearts,HEARTS)
  assert.ok(hid.events.some(e=>e.kind==='boulder'&&e.state==='warn')); assert.ok(boulder.wait>=1.5)
})

test('foxfire AC-3: three hits end the run, and nothing moves after that',()=>{
  const s=hall({traps:[{kind:'spikes',cells:[0],dir:1,side:1}]}); run(s,14); assert.equal(s.phase,'lost'); assert.equal(s.hearts,0)
  assert.equal(types(s).filter(x=>x==='lost').length,1)
  const {time,x}=s; run(s,1,1); turn(s,1); assert.deepEqual([s.time,s.x,s.dir],[time,x,1])
})

test('foxfire: treasure counts once, a chest opens face on, and a spare heart becomes points',()=>{
  const s=hall({gems:[1],coins:[{cell:1,dir:1}],chests:[{cell:4,dir:1,holds:150}]}); run(s,6,1)
  assert.equal(s.score,260); assert.ok(s.x<4,'the chest is solid'); run(s,2,-1); run(s,2,1); assert.equal(s.score,260)
  const heart=hearts=>{ const h=hall({chests:[{cell:1,dir:1,holds:'heart'}]}); h.hearts=hearts; run(h,2,1); return [h.hearts,h.score] }
  assert.deepEqual(heart(1),[2,0]); assert.deepEqual(heart(HEARTS),[HEARTS,100])
})

test('foxfire: the door stays shut without the key and leads down with it',()=>{
  const s=hall({door:4,gate:1,key:2}); s.maze.key=7; run(s,6,1); assert.equal(s.floor,1); assert.equal(types(s).filter(x=>x==='locked').length,1)
  s.key=true; until(s,()=>s.floor===2,1); assert.equal(s.phase,'running'); assert.equal(s.key,false); assert.ok(types(s).includes('gate')); assert.equal(s.maze.size,6)
  assert.equal(here(s),s.maze.start)
})

test('foxfire AC-4: a run is kept between visits, and a broken or blocked store does not stop play',()=>{
  const box=(raw=null)=>({raw,getItem(k){ assert.equal(k,KEY); return this.raw },setItem(k,v){ this.raw=v }})
  const a=box(),v=vault(()=>a); v.keep({run:{seed:9,floor:3,hearts:2,score:420},best:900}); assert.deepEqual(vault(()=>a).data.run,{seed:9,floor:3,hearts:2,score:420}); assert.equal(vault(()=>a).data.best,900)
  for(const raw of ['{','{}','null',JSON.stringify({...v.data,run:{seed:9,floor:9,hearts:2,score:1}}),JSON.stringify({...v.data,best:-1})]){ const d=vault(()=>box(raw)); assert.equal(d.problem,'damaged',raw); assert.equal(d.data.run,null) }
  const shut=vault(()=>{ throw Error('denied') }); assert.equal(shut.problem,'blocked'); shut.keep({best:5}); assert.equal(shut.data.best,5)
})

test('foxfire: the font holds every letter the game shows',()=>{
  const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
  const shown=new Set(['play/foxfire-maze/index.html',...readdirSync(new URL('../src/foxfire',import.meta.url)).map(f=>'src/foxfire/'+f)].flatMap(f=>read(f).match(/[가-힣]/g)??[]))
  const held=new Set([...read('assets/foxfire/game.css').match(/RANGE\*\/(.*?)\/\*END/)[1].matchAll(/U\+([0-9A-F]{4})\b/g)].map(m=>String.fromCodePoint(parseInt(m[1],16))))
  assert.deepEqual([...shown].filter(c=>!held.has(c)),[],'run scripts/foxfire_font.py')
})

test('foxfire AC-3: whoever is hit by spikes lands back on firm ground and can stand there',()=>{
  const s=hall({traps:[{kind:'spikes',cells:[2],dir:1,side:1,phase:0}]})
  Object.assign(s,{x:1.4,last:1}); s.traps[0].clock=spike.rest+spike.warn; until(s,s=>s.hearts<HEARTS,1)
  assert.deepEqual([s.x,s.z,s.hearts],[1,0,2])
  run(s,12); assert.equal(s.hearts,2)
})

// A hall drawn as steps from the first cell. bent() goes east along the top, then bends south and ends.
function bent(more={},steps=[1,1,2,2]){
  const s=hall({...more}),f=s.maze; let at=0
  f.ways.fill(0); for(const d of steps){ const next=at+[-5,1,5,-1][d]; f.ways[at]|=[1,2,4,8][d]; f.ways[next]|=[4,8,1,2][d]; at=next }
  s.end=at
  return s
}

test('foxfire AC-4: the fox follows a plain bend, and stops at a fork, a dead end and a bend with a trap behind it',()=>{
  const s=run(bent(),6,1)
  assert.deepEqual([s.dir,Math.round(s.x*1e6)/1e6,Math.round(s.z)],[2,2,2])
  const t=run(bent({traps:[{kind:'spikes',cells:[7],dir:2,side:1,phase:0}]}),4,1)
  assert.deepEqual([t.dir,Math.round(t.x),t.z],[1,2,0])
  const u=hall(); run(u,2.4,1); assert.equal(u.dir,1)
})

test('foxfire AC-4: whenever the fox is told to turn the way the hall bends, it goes around the bend and not back',()=>{
  // From the first step until well after the bend, the thumb may come early or late.
  for(let at=.05;at<3;at+=.05){
    const s=bent(); run(s,at,1); const z=s.z; if(z>.5) break
    turn(s,1); run(s,2.6,1); assert.ok(s.dir===2&&s.z>1,`asked at ${at.toFixed(2)}: ${s.x} ${s.z} facing ${s.dir}`)
  }
  // However late the press comes and wherever the hall goes next, a walker reaches its end and never turns back.
  for(const steps of [[1,1,2,2,2,2],[1,1,2,1,2,2],[1,1,2,1,1,2],[1,1,2,3,3],[1,1,2,2,1,1],[1,2,1,2,1,2,1,2]]) for(const by of [1,-1]) for(let at=.05;at<8;at+=.05){
    const s=bent({},steps); run(s,at,1); if(here(s)===s.end) break
    turn(s,by); until(s,()=>here(s)===s.end,1)
  }
  // Letting go and then turning is the same thumb a moment later.
  // The hall bends right and opens right again a cell on. Pressed at once, it is the bend already taken; a moment later, it is that opening.
  for(const [at,dir] of [[.1,2],[.2,2],[.3,3],[.4,3],[.5,3],[.7,3]]){
    const s=bent({},[1,1,2,2]),m=s.maze.ways; m[7]|=8; m[6]|=2
    while(!s.bent) step(s,1); run(s,at,1); turn(s,1); run(s,1.2,1); assert.equal(s.dir,dir,`asked ${at} after the bend`)
  }
  // The other side takes back a turn still to come.
  const undo=hall(); run(undo,.2,1); turn(undo,1); assert.ok(undo.wait); turn(undo,-1); assert.equal(undo.wait,null); assert.equal(types(undo).at(-1),'wall')
  const lifted=bent(); while(!lifted.bent) step(lifted,1); run(lifted,.3); turn(lifted,1); assert.equal(lifted.dir,2)
  // After a moment it is a new wish. The other way, and around, always work.
  run(lifted,.6); turn(lifted,1); assert.equal(lifted.dir,3)
  const back=bent(); while(!back.bent) step(back,1); turn(back,2); assert.equal(back.dir,0)
  // Turned to a side wall by hand where the hall bends, the fox waits to be told and does not walk back.
  const side=bent(); while(here(side)!==2) step(side,1); step(side,0); turn(side,-1); assert.equal(side.dir,0); run(side,2,1); assert.deepEqual([here(side),side.dir],[2,0])
})

test('foxfire AC-4: the turn buttons light up only where there is a choice',()=>{
  const s=bent(); let lit=0; while(s.z<1){ step(s,1); const {left,right}=sides(s); lit+=left||right } assert.equal(lit,0,'a bend is not a choice')
  const still=bent(); while(here(still)!==2) step(still,1); step(still,0); assert.deepEqual(sides(still),{left:false,right:true,front:false,back:false},'standing still, it shows the way on')
  const fork=hall(); while(here(fork)!==2) step(fork,1); assert.equal(sides(fork).right,true)
  run(fork,6,1); assert.deepEqual(sides(fork),{left:false,right:false,front:false,back:true},'a dead end shows the way back')
})

test('foxfire AC-3: a boulder throws the fox out of its track, and does not come back for it',()=>{
  // The track is the last three cells, the fox came from the first.
  const s=hall({traps:[{kind:'boulder',cells:[2,3,4],dir:1}]}); s.traps[0].place=2; s.traps[0].going=-1; run(s,1.2,1); until(s,()=>s.hearts<HEARTS,1)
  assert.equal(here(s),1); assert.ok(types(s).includes('back')); run(s,20); assert.equal(s.hearts,HEARTS-1)
  // Thrown into a side room, it faces the track it came from and not a wall.
  const t=hall({traps:[{kind:'boulder',cells:[0,1,2,3,4],dir:1}]}); Object.assign(t,{x:2,z:1,dir:0,last:7,heading:0}); run(t,.95,1); turn(t,-1); until(t,()=>t.hearts<HEARTS,1); assert.deepEqual([here(t),t.dir],[7,0])
  // Holding on does not walk it back into the stone. Letting go and pressing again does.
  const {x,z}=t; run(t,6,1); assert.deepEqual([t.x,t.z,t.hearts],[x,z,HEARTS-1]); step(t,0); run(t,.2,1); assert.notEqual(t.z,z)
})
