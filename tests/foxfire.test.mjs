import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {BODY,HALF,HEARTS,STEP,aim,boulder,crumble,dart,here,spike,start,step,swing} from '../src/foxfire/rules.mjs'
import {KEY,vault} from '../src/foxfire/save.mjs'
import {cell,dirs,open} from '../src/foxfire/maze.mjs'

const run=(s,seconds,...way)=>{ for(let k=0;k<Math.round(seconds/STEP);k++) step(s,...way); return s }
const until=(s,done,walk=0)=>{ for(let k=0;k<1200&&!done(s);k++) step(s,walk); assert.ok(done(s)); return s }
const types=s=>s.events.map(e=>e.type)
// A small hand-made floor: one hall of five cells going east, with a side room south of the third.
function hall(more={}){
  const f={size:5,ways:Array(25).fill(0),start:0,facing:1,door:24,gate:1,key:23,chests:[],traps:[],gems:[],coins:[],torches:[],n:1,seed:1}
  for(let i=0;i<4;i++){ f.ways[i]|=2; f.ways[i+1]|=8 }
  f.ways[2]|=4; f.ways[7]|=1
  const s=start({seed:1})
  Object.assign(s,{maze:Object.assign(f,more),x:0,z:0,dir:1,angle:1,last:0,gems:f.gems.map(()=>false),coins:f.coins.map(()=>false),opened:f.chests.map(()=>false),seen:new Set(),known:new Set(),events:[],
    traps:f.traps.map(t=>({clock:0,state:'rest',place:0,going:1,...t}))})
  return s
}

test('foxfire AC-3: nothing moves before the first step, and walking stops at walls',()=>{
  const s=hall()
  assert.equal(s.phase,'ready'); assert.equal(s.time,0)
  run(s,1,1); assert.equal(s.phase,'running'); assert.ok(s.x>1&&s.x<1.12,String(s.x)); assert.ok(Math.abs(s.z)<1e-9)
  const edge=HALF-BODY
  run(s,8,1); assert.ok(Math.abs(s.x-4-edge)<1e-9,String(s.x))
  run(s,9,-1); assert.ok(Math.abs(s.x+edge)<1e-9,String(s.x))
})

test('foxfire AC-4: a held key turns smoothly, a tap turns a little, and the fox walks a curve while it turns',()=>{
  const s=hall(); run(s,.5,0,0,1); assert.ok(s.angle>1.6&&s.angle<1.9,String(s.angle)); assert.deepEqual([s.x,s.z],[0,0])
  const was=s.angle; run(s,.3); assert.ok(s.angle-was<.12,'it stops when the key is let go'); const rest=s.angle; run(s,1); assert.equal(s.angle,rest)
  const tap=hall(); run(tap,.05,0,0,1); run(tap,.3); assert.ok(tap.angle>1.03&&tap.angle<1.15,String(tap.angle)); assert.equal(tap.dir,1)
  const left=hall(); run(left,1,0,0,-1); assert.ok(left.angle<-.5&&left.dir===3,'past north the count goes on below zero')
  // In one go: along the hall and around the corner into the side room, never letting go of the walk.
  const curve=hall(); run(curve,1.5,1); for(let k=0;k<240&&curve.z<.9;k++) step(curve,1,0,curve.angle<2?1:0); assert.equal(here(curve),7,`${curve.x} ${curve.z}`)
  // Turning a little early or late still finds the side room, with the walk key down all the time.
  for(const at of [1.6,1.7,1.8,1.9,2,2.1,2.2]){ const t=hall(); until(t,()=>t.x>=at,1); for(let k=0;k<200&&t.z<.6;k++) step(t,1,0,t.angle<1.95?1:0); assert.equal(here(t),7,`turned at ${at}: ${t.x} ${t.z}`) }
  // Passing the side room at a slant, the fox is never thrown sideways faster than it walks and never trembles, and a released key ends every slide.
  for(let by=-.45;by<=.45;by+=.03){
    const t=hall(); Object.assign(t,{x:1.2}); aim(t,by); let most=0,trembles=0,was=0,leg=1
    for(let k=0;k<180;k++){ const z=t.z; step(t,1); const v=t.z-z; most=Math.max(most,Math.abs(v)); if(v*was<-1e-9){ if(leg<.01) trembles++; leg=0 } leg+=Math.abs(v); if(v) was=v }
    assert.ok(most<.0187&&!trembles,`slant ${by.toFixed(2)}: ${most} ${trembles}`)
  }
  const caught=hall(); Object.assign(caught,{x:2.36,z:.1,angle:2,dir:2}); run(caught,.15,1); const {x}=caught; assert.ok(caught.slip>0); run(caught,1); assert.ok(Math.abs(caught.x-x)<.03,`${x} ${caught.x}`)
  // Around by itself, the short press for looking back.
  const back=hall(); swing(back,2); run(back,.4); assert.equal(back.angle,3); assert.equal(back.dir,3)
})

test('foxfire AC-4: the fox steps sideways, and slides along a wall it walks into at a slant',()=>{
  const s=hall(); Object.assign(s,{x:2}); run(s,1.2,0,1); assert.ok(s.z>.8&&Math.abs(s.x-2)<1e-9,`${s.x} ${s.z}`); assert.equal(s.angle,1)
  // A slant is no faster than straight on.
  const most=(walk,side)=>{ const m=hall(); m.maze.ways.fill(15); Object.assign(m,{x:2,z:2}); let far=0; for(let k=0;k<20;k++){ step(m,walk,side); far=Math.max(far,m.moved) } return far }
  assert.ok(most(1,1)<=most(1,0)&&most(1,1)>most(0,1)*.9)
  // Looking 30 degrees into the wall it still gets along the hall, and into the side room only when it looks there.
  for(const by of [-.33,.33]){ const w=hall(); aim(w,by); run(w,1.4,1); assert.ok(w.x>1.1&&Math.abs(Math.abs(w.z)-(HALF-BODY))<1e-6,`${w.x} ${w.z}`) }
  // Opposite keys cancel out in the game, so nothing moves here either.
  const still=hall(); run(still,1,0,0,0); assert.deepEqual([still.x,still.z,still.moved],[0,0,0])
})

test('foxfire AC-3: however the fox moves, it never enters a wall or a chest and never leaves the maze',()=>{
  let r=7; const random=()=>(r=Math.imul(r,48271)%2147483647,Math.abs(r)/2147483647),pick=()=>Math.round(random()*2-1)
  for(let seed=1;seed<=6;seed++) for(const floor of [1,3,5]){
    const s=start({seed,floor}),f=s.maze; s.traps=[]
    for(let k=0;k<40;k++){
      const way=[pick()||1,pick(),pick()*random()]; if(random()<.2) aim(s,random()*4-2)
      for(let n=0;n<45;n++){
        step(s,...way); if(s.floor!==floor||s.away) break
        const i=here(s),{x,z}=cell(f,i),dx=s.x-x,dz=s.z-z,where=`seed ${seed} floor ${floor}: ${s.x} ${s.z}`
        assert.ok(s.x>-.5&&s.z>-.5&&s.x<f.size-.5&&s.z<f.size-.5,where)
        for(const [d,over] of [[0,-dz],[1,dx],[2,dz],[3,-dx]]) if(!open(f,i,d)) assert.ok(over<HALF-BODY+1e-6||(i===f.door&&d===f.gate&&s.gate>=1),where)
        const post=Math.hypot(Math.max(0,HALF-Math.abs(dx)),Math.max(0,HALF-Math.abs(dz))); assert.ok(post>BODY-.02,where)
        for(const c of f.chests){ const p=cell(f,c.cell),[cx,cz]=dirs[c.dir]; assert.ok(Math.hypot(p.x+cx*.2-s.x,p.z+cz*.2-s.z)>.41,where) }
      }
      if(s.floor!==floor||s.away) break
    }
  }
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
  until(s,()=>s.hearts<HEARTS,-1); assert.equal(s.traps[0].state,'gone'); assert.equal(s.x,2,'back to the last firm cell'); assert.equal(s.dir,3,'and turned to the hole it backed into'); run(s,crumble.gone+.1); assert.equal(s.traps[0].state,'rest')
  const wait=trap(); run(wait,.9,1); run(wait,1.2); assert.equal(wait.hearts,HEARTS-1); assert.equal(wait.x,0); assert.ok(types(wait).includes('fell'))
  // Still holding the walk key after the fall costs one heart and not all three.
  const held=trap(); run(held,.9,1); run(held,.5); until(held,()=>held.hearts<HEARTS,1); run(held,6,1); assert.equal(held.hearts,HEARTS-1); assert.equal(held.x,0)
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
  const {time,x}=s; run(s,1,1); aim(s,1); swing(s,2); run(s,1); assert.deepEqual([s.time,s.x,s.angle],[time,x,1])
})

test('foxfire: treasure counts once, a chest opens face on, and a spare heart becomes points',()=>{
  const s=hall({gems:[1],coins:[{cell:1,dir:1}],chests:[{cell:4,dir:1,holds:150}]}); run(s,6,1)
  assert.equal(s.score,260); assert.ok(s.x<4,'the chest is solid'); run(s,2,-1); run(s,2,1); assert.equal(s.score,260)
  const heart=hearts=>{ const h=hall({chests:[{cell:1,dir:1,holds:'heart'}]}); h.hearts=hearts; run(h,2,1); return [h.hearts,h.score] }
  assert.deepEqual(heart(1),[2,0]); assert.deepEqual(heart(HEARTS),[HEARTS,100])
})

test('foxfire: the door stays shut without the key and leads down with it',()=>{
  const s=hall({door:4,gate:1,key:2}); s.maze.key=7; run(s,6,1); assert.equal(s.floor,1); assert.equal(types(s).filter(x=>x==='locked').length,1)
  s.key=true; until(s,()=>s.gate>.2,1); aim(s,1); run(s,1.2); assert.equal(s.gate,1,'once it moves it opens all the way'); aim(s,-1); until(s,()=>s.floor===2,1); assert.equal(s.phase,'running'); assert.equal(s.key,false); assert.ok(types(s).includes('gate')); assert.equal(s.maze.size,6)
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

// Free to walk along either wall, a hurried fox must still not get past a trap at its edge.
test('foxfire AC-3: no trap can be passed by hugging the wall or cutting the corner',()=>{
  const edge=HALF-BODY
  for(const z of [-edge,0,edge]){
    const spikes=hall({traps:[{kind:'spikes',cells:[1],dir:1,side:1,phase:0}]}); Object.assign(spikes,{z}); spikes.traps[0].clock=spike.rest+spike.warn-.3; until(spikes,()=>spikes.hearts<HEARTS,1)
    const darts=hall({traps:[{kind:'darts',cells:[1],dir:1,side:1,phase:0}]}); Object.assign(darts,{z}); darts.traps[0].clock=dart.rest+dart.warn-.5; until(darts,()=>darts.hearts<HEARTS,1)
    const floor=hall({traps:[{kind:'crumble',cells:[1],dir:1}]}); Object.assign(floor,{x:1,z}); run(floor,1.2); assert.equal(floor.hearts,HEARTS-1)
    const ball=hall({traps:[{kind:'boulder',cells:[0,1,2,3,4],dir:1}]}); Object.assign(ball,{x:3,z}); run(ball,4); assert.ok(ball.hearts<HEARTS)
  }
  // The corner from the hall into the side room, as tight as it goes.
  const turn=hall({traps:[{kind:'spikes',cells:[2],dir:1,side:1,phase:0}]}); Object.assign(turn,{x:1.4,z:edge,last:1}); turn.traps[0].clock=spike.rest+spike.warn
  for(let k=0;k<50&&turn.hearts===HEARTS;k++) step(turn,1,1); assert.equal(turn.hearts,HEARTS-1)
})

test('foxfire AC-3: a boulder throws the fox out of its track, and does not come back for it',()=>{
  // The track is the last three cells, the fox came from the first.
  const s=hall({traps:[{kind:'boulder',cells:[2,3,4],dir:1}]}); s.traps[0].place=2; s.traps[0].going=-1; run(s,1.2,1); until(s,()=>s.hearts<HEARTS,1)
  assert.equal(here(s),1); assert.ok(types(s).includes('back')); run(s,20); assert.equal(s.hearts,HEARTS-1)
  // Thrown into a side room, it faces the track it came from and not a wall.
  const t=hall({traps:[{kind:'boulder',cells:[0,1,2,3,4],dir:1}]}); Object.assign(t,{x:2,z:1,dir:0,angle:0,last:7}); until(t,()=>t.z<.1,1); aim(t,-1); until(t,()=>t.hearts<HEARTS,1); assert.deepEqual([here(t),t.dir],[7,0])
  // Holding on does not walk it back into the stone, whichever way is held. Letting go and pressing again does.
  const {x,z}=t; run(t,3,1); run(t,3,0,1); assert.deepEqual([t.x,t.z,t.hearts],[x,z,HEARTS-1]); step(t,0); run(t,.2,1); assert.notEqual(t.z,z)
})
