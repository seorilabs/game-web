import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const rules=()=>import('../src/timber/tower.mjs')
const files=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
// A repeatable shuffle, so every run sees the same tower.
export const dice=(seed=7)=>()=>(seed=seed*16807%2147483647)/2147483647
const at=(T,level,slot)=>T.blocks.find(b=>b.level===level&&b.slot===slot)
const run=(R,T,steps,until=()=>false)=>{ for(let i=0;i<steps&&!until();i++) R.tick(T);return T.phase }
// Pulls one block straight out by hand and leaves it above the tower.
const pull=(R,T,b,{end=1,speed=3,side=()=>0}={})=>{
  assert.ok(R.grab(T,b,end))
  for(let i=1;i<400&&T.phase==='pull';i++){ R.drag(T,Math.min(3.6,i*speed/60),side(i));R.tick(T) }
  return T.phase
}
const move=(R,T,b,slot,options)=>{
  if(pull(R,T,b,options)!=='carry') return T.phase
  const free=R.slots(T).filter(s=>s.free)
  R.place(T,slot??free[0].slot)
  run(R,T,400,()=>T.phase!=='settle')
  return T.phase
}

test('timber AC-2 a new tower has twelve crossed floors and stands still untouched',async()=>{
  const R=await rules(),T=R.create(dice())
  assert.equal(T.blocks.length,36);assert.equal(R.floors(T),12);assert.equal(T.moved,0);assert.equal(T.phase,'pick')
  for(let l=0;l<12;l++) assert.equal(T.blocks.filter(b=>b.level===l).length,3)
  const before=T.blocks.map(b=>[...b.p])
  T.awake=true
  run(R,T,300)
  T.blocks.forEach((b,i)=>b.p.forEach((v,k)=>assert.ok(Math.abs(v-before[i][k])<.04,`block ${i} axis ${k}`)))
  assert.equal(T.phase,'pick');assert.equal(T.awake,false)
  const grips=new Set(T.blocks.map(b=>b.grip));assert.deepEqual([...grips].sort(),[0,1,2])
})

test('timber AC-2 only blocks below the highest finished floor can be pulled',async()=>{
  const R=await rules(),T=R.create(dice())
  assert.equal(R.reason(T,at(T,11,1)),'top');assert.equal(R.grab(T,at(T,11,1),1),false);assert.equal(T.phase,'pick')
  assert.equal(R.reason(T,at(T,10,1)),null);assert.equal(R.reason(T,at(T,0,0)),null)
  assert.equal(move(R,T,at(T,5,1)),'pick')
  // One block on floor 13: floor 12 is still the highest finished floor and stays closed.
  assert.equal(R.floors(T),13);assert.equal(R.reason(T,at(T,12,0)),'top');assert.equal(R.reason(T,at(T,11,1)),'top');assert.equal(R.reason(T,at(T,10,1)),null)
})

test('timber AC-2 a block pulled out and placed counts once and starts a crossed floor',async()=>{
  const R=await rules(),T=R.create(dice()),b=at(T,5,1)
  assert.equal(pull(R,T,b),'carry')
  assert.equal(T.moved,0)
  const slots=R.slots(T);assert.equal(slots.length,3);assert.ok(slots.every(s=>s.free))
  assert.equal(R.place(T,7),false);assert.equal(T.phase,'carry')
  assert.equal(R.place(T,1),true);assert.equal(R.place(T,1),false)
  run(R,T,400,()=>T.phase!=='settle')
  assert.equal(T.phase,'pick');assert.equal(T.moved,1);assert.equal(b.level,12);assert.equal(b.slot,1)
  assert.ok(Math.abs(b.p[1]-(12*.6+.3))<.15,String(b.p[1]))
  // Its long side crosses the floor below.
  const along=x=>[x.R[2],x.R[8]],[ax,az]=along(b),[bx,bz]=along(at(T,11,1))
  assert.ok(Math.abs(ax*bx+az*bz)<.05)
  assert.deepEqual(R.slots(T).map(s=>s.free),[true,false,true])
  for(const [level,slot] of [[7,1],[3,1]]) assert.equal(move(R,T,at(T,level,slot)),'pick')
  assert.equal(T.moved,3);assert.equal(R.floors(T),13)
  assert.ok(R.slots(T).every(s=>s.free),'a finished floor opens three new places')
})

test('timber AC-2 letting go early leaves the block, letting go past half finishes the pull',async()=>{
  const R=await rules(),T=R.create(dice()),b=at(T,6,1)
  R.grab(T,b,1)
  for(let i=1;i<20;i++){ R.drag(T,i*.04,0);R.tick(T) }
  R.release(T)
  assert.equal(run(R,T,200),'pick');assert.equal(T.moved,0);assert.equal(T.blocks.length,36)
  R.grab(T,b,1)
  for(let i=1;i<70;i++){ R.drag(T,i*.04,0);R.tick(T) }
  R.release(T)
  run(R,T,200,()=>T.phase==='carry')
  assert.equal(T.phase,'carry')
})

test('timber AC-2 taking a floor down to one side block brings the tower down, once',async()=>{
  const R=await rules(),T=R.create(dice())
  assert.equal(move(R,T,at(T,4,1)),'pick')
  const risky=R.danger(T)
  const last=pull(R,T,at(T,4,0))
  run(R,T,600,()=>T.phase==='over')
  assert.equal(T.phase,'over',last);assert.equal(T.moved,1)
  assert.ok(risky<1&&R.danger(T)===1)
  assert.equal(R.grab(T,at(T,2,1),1),false);assert.equal(R.place(T,0),false);R.release(T);run(R,T,30)
  assert.equal(T.phase,'over');assert.equal(T.moved,1)
  assert.ok(T.blocks.every(b=>b.p.every(Number.isFinite)&&b.p[1]>.2))
})

test('timber AC-2 weak floors read as more dangerous than whole ones',async()=>{
  const R=await rules(),T=R.create(dice()),calm=R.danger(T)
  assert.ok(calm<.2,String(calm))
  move(R,T,at(T,4,0));const one=R.danger(T)
  move(R,T,at(T,4,2));const two=R.danger(T)
  assert.ok(one>calm&&two>calm,[calm,one,two].join())
  assert.equal(T.phase,'pick')
})

test('timber AC-2 a straight slow pull disturbs the tower less than a wild one',async()=>{
  const R=await rules(),shake=options=>{
    const T=R.create(dice()),top=at(T,11,1)
    let most=0
    R.grab(T,at(T,5,2),1)
    for(let i=1;i<300&&T.phase==='pull';i++){ R.drag(T,Math.min(3.6,i*options.speed/60),options.side(i));R.tick(T);most=Math.max(most,Math.hypot(top.p[0],top.p[2])) }
    return most
  }
  const calm=shake({speed:2.4,side:()=>0}),wild=shake({speed:9,side:i=>i%12<6?.45:-.45})
  assert.ok(wild>calm*1.5,`${calm} ${wild}`)
})

test('timber AC-2 bad input changes nothing',async()=>{
  const R=await rules(),T=R.create(dice())
  R.drag(T,1,0);R.release(T);assert.equal(R.place(T,0),false);assert.equal(R.grab(T,undefined,1),false)
  assert.equal(T.phase,'pick');assert.equal(T.moved,0)
  R.grab(T,at(T,3,1),1);assert.equal(R.grab(T,at(T,5,1),1),false)
  R.drag(T,NaN,NaN);R.tick(T)
  assert.ok(T.blocks.every(b=>b.p.every(Number.isFinite)))
})

test('timber AC-2 the same shuffle and the same pulls always end the same way',async()=>{
  const R=await rules(),play=()=>{ const T=R.create(dice(21));move(R,T,at(T,6,0));move(R,T,at(T,2,1));return JSON.stringify(T.blocks.map(b=>b.p)) }
  assert.equal(play(),play())
})

test('timber AC-3 a block pushed back slides into its own gap and leaves the tower as it was',async()=>{
  const R=await rules()
  for(const [level,slot,end,far] of [[8,1,1,1.3],[5,1,-1,1.7],[2,0,1,1.5],[6,2,-1,2.2]]){
    const T=R.create(dice(level*31+slot)),b=at(T,level,slot),name=`floor ${level+1} place ${slot} out ${far}`
    const from=[...b.p],roof=at(T,11,1),was=[...roof.p]
    assert.ok(R.grab(T,b,end))
    for(let i=1;i<=far*30;i++){ R.drag(T,i/30,0);R.tick(T) }
    for(let i=far*30;i>=0;i--){ R.drag(T,i/30,0);R.tick(T) }
    run(R,T,20);R.release(T);run(R,T,400,()=>!T.awake)
    assert.equal(T.phase,'pick',name)
    assert.ok(Math.hypot(b.p[0]-from[0],b.p[2]-from[2])<.2,name+' is back')
    assert.ok(Math.hypot(roof.p[0]-was[0],roof.p[2]-was[2])<.3,name+' top moved '+Math.hypot(roof.p[0]-was[0],roof.p[2]-was[2]).toFixed(2))
  }
})

test('timber AC-2 while a block comes out, the gauge tells what its gap will do to the tower',async()=>{
  const R=await rules(),peak=(T,b)=>{
    let most=0
    assert.ok(R.grab(T,b,1))
    for(let i=1;i<200&&T.phase==='pull';i++){ R.drag(T,i*.03,0);R.tick(T);if(T.phase==='pull') most=Math.max(most,R.danger(T)) }
    return most
  }
  const T=R.create(dice())
  assert.ok(peak(T,at(T,5,1))<.35,'a middle block out of a whole floor is safe')
  const V=R.create(dice())
  const side=peak(V,at(V,5,0));assert.ok(side>.25&&side<.7,'a side block costs more: '+side)
  const U=R.create(dice());move(R,U,at(U,5,0),1)
  assert.equal(U.phase,'pick');R.grab(U,at(U,5,1),1);R.tick(U)
  assert.ok(R.danger(U)>.9,'the last middle block warns as soon as it is held')
})

test('timber AC-3 a block pulled in several short goes comes out, and its own drop never ends the round',async()=>{
  const R=await rules()
  for(const [level,slot,end,part] of [[6,0,1,1],[5,1,-1,.75],[9,1,1,.75],[10,2,1,.6]]){
    const T=R.create(dice(level*17+slot)),b=at(T,level,slot),name=`floor ${level+1} place ${slot} by ${part}`
    let goes=0
    while(T.phase==='pick'&&goes<9){
      goes++
      assert.ok(R.grab(T,b,end),name)
      for(let i=1;i<=part*30&&T.phase==='pull';i++){ R.drag(T,i/30,0);R.tick(T) }
      run(R,T,15,()=>T.phase!=='pull')
      R.release(T);run(R,T,500,()=>T.phase!=='pull'&&!T.awake)
    }
    assert.equal(T.phase,'carry',name)
    assert.ok(goes>1&&goes<=Math.ceil(1.6/part)+1,name+' took '+goes)
  }
})

test('timber AC-2 a block left half out or set on top does not cry wolf',async()=>{
  const R=await rules(),T=R.create(dice())
  R.grab(T,at(T,8,1),1)
  for(let i=1;i<=39;i++){ R.drag(T,i/30,0);R.tick(T) }
  R.release(T);run(R,T,500,()=>!T.awake)
  assert.equal(T.phase,'pick');assert.ok(R.danger(T)<.4,'half out '+R.danger(T))
  R.grab(T,at(T,4,1),1);R.tick(T);assert.ok(R.danger(T)<.4,'a safe block meanwhile '+R.danger(T))
  const V=R.create(dice());move(R,V,at(V,6,1),0)
  assert.equal(V.moved,1);assert.ok(R.danger(V)<.2,'one block on the side of the roof '+R.danger(V))
})

test('timber AC-3 stopping by button counts the block, not the hand ahead of it',async()=>{
  const R=await rules(),T=R.create(dice()),b=at(T,5,1),from=[...b.p]
  assert.ok(R.grab(T,b,1))
  let i=0
  while(Math.hypot(b.p[0]-from[0],b.p[2]-from[2])<1.2){ R.drag(T,++i*.05,0);R.tick(T) }
  R.release(T)
  assert.equal(T.phase,'pick');run(R,T,400,()=>!T.awake)
  assert.equal(T.phase,'pick');assert.ok(Math.hypot(b.p[0]-from[0],b.p[2]-from[2])<1.5)
})

test('timber AC-2 the gauge can tell before a pull what a block would do',async()=>{
  const R=await rules(),T=R.create(dice());move(R,T,at(T,5,0),1)
  assert.equal(T.phase,'pick')
  assert.ok(R.danger(T)<.4,'standing');assert.ok(R.danger(T,at(T,5,1))>.9,'the last middle block');assert.ok(R.danger(T,at(T,2,1))<.4,'a safe one')
})

test('timber AC-2 the gauge counts how a tight block drags the tower over a narrow floor',async()=>{
  const R=await rules()
  // Floors 2 and 4 stand on their middle block, which is narrow in the direction floor 9 is pulled.
  const build=grip=>{
    const T=R.create(dice()),b=at(T,8,1)
    T.blocks=T.blocks.filter(o=>o.level!==1&&o.level!==3||o.slot===1)
    Object.assign(b,{grip,friction:[.12,.24,.4][grip]})
    T.awake=true
    run(R,T,600,()=>!T.awake)
    assert.equal(T.phase,'pick')
    return [T,b]
  }
  const [loose,a]=build(0),[tight,b]=build(2)
  assert.ok(R.danger(loose,a)<.6,String(R.danger(loose,a)));assert.ok(R.danger(tight,b)>=.75,String(R.danger(tight,b)))
  // Without a block in mind both towers are the same.
  assert.ok(Math.abs(R.danger(loose)-R.danger(tight))<.05)
  const hand={speed:1.56,side:i=>.11*Math.sin(i*.17)+.05*Math.sin(i*.41)}
  assert.equal(pull(R,loose,a,hand),'carry');assert.equal(pull(R,tight,b,hand),'fall')
})

test('timber AC-3 the word of the gauge rises at once and does not flicker on the edge',async()=>{
  const {level}=await import('../src/timber/words.mjs')
  let was=0
  const said=[.1,.41,.39,.42,.35,.27,.41,.76,.74,.77,.7,.62,.1,.9,.3].map(d=>was=level(d,was))
  assert.deepEqual(said,[0,1,1,1,1,0,1,2,2,2,2,1,0,2,0])
})

test('timber AC-2 the hand lifts the block alone, not the light floor that lies on it',async()=>{
  const R=await rules(),hand={speed:1.56,side:i=>.11*Math.sin(i*.17)+.05*Math.sin(i*.41)}
  for(const seed of [7,43]){
    const T=R.create(dice(seed))
    for(const [level,slot] of [[3,0],[5,1],[7,2]]) assert.equal(move(R,T,at(T,level,1),slot,hand),'pick')
    // Floor 13 is complete, so nothing but its three blocks lies on floor 12.
    const b=at(T,11,1)
    Object.assign(b,{grip:2,friction:.4})
    assert.ok(R.danger(T,b)<.4)
    assert.equal(pull(R,T,b,hand),'carry');assert.equal(run(R,T,60),'carry')
  }
})

test('timber AC-2 a block with one light floor on it is never tight and slides out under it',async()=>{
  const R=await rules()
  // An edge block pulled straight and slowly used to twist the floor above it off the tower.
  for(const [seed,slot,speed] of [[7,2,1.8],[19,0,.96],[43,0,.96]]){
    const T=R.create(dice(seed)),b=at(T,10,slot)
    b.grip=at(T,8,slot).grip=2
    assert.equal(R.grip(T,b),1);assert.equal(R.grip(T,at(T,8,slot)),2)
    assert.ok(R.danger(T,b)<.4)
    assert.equal(pull(R,T,b,{speed}),'carry');assert.equal(run(R,T,60),'carry')
  }
})

test('timber AC-3 the page can tell when a pull no longer stops',async()=>{
  const R=await rules(),T=R.create(dice()),b=at(T,5,1)
  assert.equal(R.past(T),false);R.grab(T,b,1)
  let seen=0
  for(let i=1;i<400&&T.phase==='pull';i++){ if(!R.past(T)) seen=i;R.drag(T,Math.min(3.6,i*.026),0);R.tick(T) }
  assert.ok(seen>45&&seen<65,String(seen));assert.equal(R.past(T),false)
})

test('timber AC-2 fallen blocks come to rest instead of freezing in the air',async()=>{
  const R=await rules()
  for(const [seed,level] of [[7,6],[21,3],[33,8]]){
    const T=R.create(dice(seed));move(R,T,at(T,level,1),1);if(T.phase==='pick') move(R,T,at(T,level,0))
    run(R,T,400,()=>T.phase==='over');assert.equal(T.phase,'over')
    run(R,T,1200,()=>!T.awake);assert.equal(T.awake,false)
    // Everything rests on the table or on something right below it.
    for(const b of T.blocks){
      const low=b.p[1]-[0,1,2].reduce((h,k)=>h+Math.abs(b.R[3+k])*R.HALF[k],0)
      assert.ok(low<.1||T.blocks.some(o=>o!==b&&o.p[1]<b.p[1]+.8&&Math.hypot(...o.p.map((v,k)=>v-b.p[k]))<3.1),`seed ${seed} block ${b.id} hangs at ${low.toFixed(2)}`)
      assert.ok(Math.hypot(...b.v)<.6,`seed ${seed} block ${b.id} still moves ${Math.hypot(...b.v).toFixed(2)}`)
    }
  }
})

test('timber AC-3 a quick flick past half its length still takes the block out',async()=>{
  const R=await rules(),T=R.create(dice()),b=at(T,6,1)
  R.grab(T,b,1)
  for(let i=1;i<=6;i++){ R.drag(T,i*.4,0);R.tick(T) }
  R.release(T,true)
  assert.equal(run(R,T,200,()=>T.phase!=='pull'),'carry')
})

test('timber AC-1 the page is on the home page, runs without outside files and avoids the trademark',()=>{
  assert.match(files('index.html'),/class="feature" href="play\/wobble-timber\/"/)
  const page=files('play/wobble-timber/index.html')
  assert.doesNotMatch(page,/https?:/)
  assert.match(page,/data-game="wobble-timber"/)
  for(const name of ['index.html','play/wobble-timber/index.html','src/timber/words.mjs','src/timber/game.mjs']) assert.doesNotMatch(files(name),/jenga|젠가/i,name)
})
