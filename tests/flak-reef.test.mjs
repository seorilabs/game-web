import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import * as R from '../src/flak-reef/rules.mjs'
import {openSave,KEY} from '../src/flak-reef/save.mjs'
import {PLANS,play} from './flak_reef_sim.mjs'

const root=new URL('../',import.meta.url),read=name=>readFileSync(new URL(name,root),'utf8')
const run=(s,seconds)=>{for(let i=0;i<Math.round(seconds/R.DT);i++)R.step(s)}
const rich=(more={})=>Object.assign(R.fresh(more),{crystals:1e5,gas:1000,wave:10})
function built(s,kind,x,y,level=1,spec=null){ // A finished turret, without waiting for the robot.
  const t=R.build(s,kind,x,y);assert.ok(t,`${kind} at ${x},${y}`)
  s.jobs=s.jobs.filter(j=>j.id!==t.id);for(const r of s.robots)r.job=null
  Object.assign(t,{ready:true,level,spec});R.refresh(s);return t
}
// A wave with exactly these creatures, each at a distance along its route.
function swarm(s,list){
  R.start(s);s.spawns=[];s.events=[]
  const plan=list.map(([kind,d])=>({kind,d}))
  s.spawns=plan.map(({kind})=>({kind,at:0,route:0,pay:10}));R.step(s)
  plan.forEach(({d},i)=>{s.foes[i].d=d;s.foes[i].off=0});return s.foes.slice()
}
const near=(s,x,y)=>{const track=R.world(s).tracks[0];return track.toSorted((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0].d}

test('the game is in the arcade in both languages, under its own name',()=>{
  const page=read('play/flak-reef/index.html')
  assert.match(read('index.html'),/href="play\/flak-reef\/"/)
  assert.match(page,/data-en="Flak Reef"/)
  assert.ok(JSON.parse(read('docs/qa/feature-inventory.json')).features.some(f=>f.id==='flak-reef'))
  const words=[page,...readdirSync(new URL('src/flak-reef',root)).map(f=>read('src/flak-reef/'+f)),read('assets/flak-reef/game.css')].join('\n')
  assert.doesNotMatch(words,/스타크래프트|starcraft|blizzard|블리자드|테란|terran|저그|zerg|프로토스|protoss|\bSCV\b|뮤탈|mutalisk/i)
})

test('every turret, creature and deck has its picture',()=>{
  for(const name of ['base','robot','missile','clouds','cover',...R.KINDS.map(k=>'head-'+k),...Object.keys(R.FOES).map(k=>'foe-'+k),
    ...R.MAPS.flatMap((_,i)=>[`deck-${i}-wide`,`deck-${i}-tall`])])assert.ok(existsSync(new URL(`assets/flak-reef/${name}.webp`,root)),name)
})

test('routes stay on the lane, end at the refinery and leave room to build',()=>{
  R.MAPS.forEach((map,i)=>{
    const {grid,tracks,core}=R.world(i)
    for(const [x,y] of map.rocks)assert.equal(grid[y][x],'rock')
    for(const route of map.routes)for(let k=1;k<route.length;k++)assert.ok(route[k][0]===route[k-1][0]||route[k][1]===route[k-1][1],'straight '+map.id)
    for(const track of tracks){
      assert.deepEqual([track.at(-1).x,track.at(-1).y],core)
      for(const p of track)if(p.x>-.4)assert.ok(['lane','core'].includes(grid[Math.round(p.y)][Math.round(p.x)]),`${map.id} ${p.x},${p.y}`)
      for(let d=0;d<R.lengthOf(track);d+=.37){const p=R.place(track,d),q=R.place(track,d+.05);assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<.08,'no jumps')}
    }
    assert.ok(grid.flat().filter(c=>c==='deck').length>=90,map.id)
  })
})

test('a robot flies over, builds one order at a time, and a second robot doubles the work',()=>{
  const one=rich(),two=rich();assert.ok(R.hire(two))
  for(const s of [one,two]){assert.ok(R.build(s,'gun',5,2));assert.ok(R.build(s,'gun',6,2));assert.ok(!s.turrets[0].ready)}
  assert.equal(one.crystals,1e5-100)
  const time=s=>{let n=0;while(s.jobs.length){R.step(s);assert.ok(++n<1000)}return n}
  assert.ok(time(two)<time(one)*.8);assert.ok(one.turrets.every(t=>t.ready))
})

test('building needs an open turret, an empty plate and crystals',()=>{
  const s=R.fresh()
  assert.equal(R.build(s,'missile',5,2),null,'opens later');assert.equal(R.build(s,'gun',5,1),null,'lane')
  assert.equal(R.build(s,'gun',7,6),null,'rock');assert.equal(R.build(s,'gun',14,8),null,'refinery');assert.equal(R.build(s,'gun',-1,0),null)
  assert.ok(R.build(s,'gun',5,2));assert.equal(R.build(s,'gun',5,2),null,'taken')
  for(let x=6;R.build(s,'gun',x,2);x++);assert.ok(s.crystals<50&&s.crystals>=0)
})

test('an unfinished order is refunded in full, a finished turret at three quarters',()=>{
  const s=rich(),t=R.build(s,'gun',5,2)
  assert.equal(R.sell(s,t),50);assert.equal(s.crystals,1e5);assert.equal(s.jobs.length,0)
  const u=built(s,'gun',5,2);assert.equal(R.refund(s,u),37);assert.ok(R.upgrade(s,u));assert.equal(R.refund(s,u),45+37,'what the button shows')
  assert.equal(R.sell(s,u),45+37);assert.ok(!s.jobs.length)
  s.tech.shot=3;const w=built(s,'gun',5,2,3),gas=s.gas,money=s.crystals;assert.ok(R.upgrade(s,w,'twin'));assert.equal(s.gas,gas-6)
  R.sell(s,w);assert.equal(s.gas,gas);assert.equal(s.crystals,money+37)
})

test('upgrades take three levels, then one of two specializations for gas',()=>{
  const s=rich(),t=built(s,'missile',5,2)
  assert.ok(!R.upgrade(s,t,'salvo'),'too early');let dmg=t.st.dmg
  for(const level of [2,3]){assert.ok(R.upgrade(s,t));assert.ok(!R.upgrade(s,t),'one order at a time');run(s,8);assert.equal(t.level,level);assert.ok(t.st.dmg>dmg);dmg=t.st.dmg}
  assert.ok(!R.upgrade(s,t));assert.ok(!R.upgrade(s,t,'twin'),'of another turret')
  s.gas=20;s.tech={shot:10,blast:2,wave:10};assert.ok(!R.upgrade(s,t,'salvo'),'explosives research 3 opens it');assert.ok(R.specOpen(s,'radar')&&!R.specOpen(s,'missile'))
  s.tech.blast=3;s.gas=0;assert.ok(!R.upgrade(s,t,'salvo'));s.gas=20
  s.tech={shot:2,blast:2,wave:2};assert.ok(!R.specOpen(s,'radar'));s.tech.blast=3
  assert.ok(R.upgrade(s,t,'salvo'));run(s,8);assert.deepEqual([t.level,t.spec,t.st.count,s.gas],[4,'salvo',3,12]);assert.ok(!R.upgrade(s,t,'warhead'))
  for(const k of R.KINDS)for(const spec of R.TURRETS[k].specs){
    const a=R.stats(s,{kind:k,level:3,spec:null}),b=R.stats(s,{kind:k,level:4,spec})
    const power=x=>x.dmg/(x.cd||1)*(x.count??1)+x.aura*100+x.haste*100;assert.ok(power(b)>power(a),spec)
  }
})

test('ammunition is strong and weak by size, and armor never stops everything',()=>{
  const hurt=(turret,foe)=>{const s=rich();s.wave=5;const t=built(s,turret,5,2);t.st.cd=99;const [f]=swarm(s,[[foe,near(s,5,1)]]);f.hp=f.max=1e6;run(s,2);return (1e6-f.hp)/t.st.dmg}
  assert.ok(Math.abs(hurt('missile','ray')-.5)<.01);assert.ok(Math.abs(hurt('missile','jelly')-1)<.01);assert.ok(hurt('missile','shell')>1.4)
  assert.ok(Math.abs(hurt('pulse','ray')-1.5)<.01);assert.ok(hurt('pulse','shell')<.5)
  const s=rich();s.wave=25;const t=built(s,'gun',5,2);t.st.cd=99
  const [f]=swarm(s,[['shell',near(s,5,1)]]);f.hp=f.max=1e6;run(s,.5);assert.ok(Math.abs(1e6-f.hp-t.st.dmg*.2)<.01,'at least a fifth')
})

test('hidden creatures can only be hit inside a radar, by splash and pierce as well',()=>{
  const s=rich();for(const [k,x,spec] of [['gun',4,'pierce'],['pulse',5,'wide'],['rail',6,'harpoon'],['missile',7,'warhead'],['cryo',8,'fog']])built(s,k,x,2,4,spec)
  const [squid,ray]=swarm(s,[['squid',near(s,5,1)],['ray',near(s,5,1)]]);squid.hp=squid.max=ray.hp=ray.max=1e6
  run(s,1.5);assert.ok(ray.hp<1e6);assert.equal(squid.hp,1e6,'nor by a blast meant for another');assert.ok(!squid.seen)
  squid.d=near(s,5,1)
  const radar=built(s,'radar',5,3);run(s,.6);assert.ok(squid.seen&&squid.hp<1e6)
  R.sell(s,radar);R.step(s);const left=squid.hp;run(s,.5);assert.equal(squid.hp,left,'not even by a missile on its way')
  built(s,'radar',15,9,4,'watch');run(s,.3);assert.ok(squid.seen,'overwatch sees everywhere')
})

test('a radar lifts the turrets in reach, and only the strongest one counts',()=>{
  const s=rich(),t=built(s,'gun',5,2),far=built(s,'gun',12,6),plain=t.st.dmg
  built(s,'radar',6,3);built(s,'radar',4,3);assert.ok(Math.abs(t.st.dmg/plain-1.08)<1e-9);assert.equal(far.st.dmg,plain)
  const cd=t.st.cd;built(s,'radar',5,3,4,'control');assert.ok(Math.abs(t.st.dmg/plain-1.2)<1e-9);assert.ok(t.st.cd<cd)
})

test('eels shut a turret down until a robot repairs it',()=>{
  const s=rich();built(s,'gun',5,2)
  const [eel]=swarm(s,[['eel',near(s,5,1)]]);eel.hp=eel.max=1e6;eel.tick=0
  R.step(s);assert.ok(s.turrets[0].off>11);assert.equal(s.jobs[0].act,'fix')
  const hp=eel.hp;run(s,1);assert.equal(eel.hp,hp);eel.tick=99;run(s,4);assert.equal(s.turrets[0].off,0);assert.ok(!s.jobs.length)
  // An order given meanwhile waits for the repair and is still only one order.
  const t=s.turrets[0];eel.tick=0;eel.d=near(s,5,1);R.step(s);eel.tick=99;assert.ok(t.off>0)
  assert.ok(R.upgrade(s,t));const money=s.crystals;for(let i=0;i<4;i++)assert.ok(!R.upgrade(s,t));assert.equal(s.crystals,money)
  run(s,9);assert.deepEqual([t.off,t.level,s.jobs.length],[0,2,0])
  const q=rich(),gun=built(q,'gun',5,2),radar=built(q,'radar',6,2),lifted=gun.st.dmg,[e]=swarm(q,[['eel',near(q,7,1)]]);e.hp=e.max=1e6;e.tick=0
  R.step(q);assert.ok(radar.off>0);assert.ok(gun.st.dmg<lifted,'a radar that is down lifts nothing');e.tick=99;run(q,6);assert.equal(gun.st.dmg,lifted)
})

test('jellies split, lanterns heal, whales let out a shoal',()=>{
  const s=rich();built(s,'gun',5,2,3)
  let [jelly]=swarm(s,[['jelly',near(s,5,1)]]);jelly.hp=1;run(s,.3);assert.deepEqual(s.foes.map(f=>f.kind),['polyp','polyp'])
  const h=rich(),[lantern,ray]=swarm(h,[['lantern',10],['ray',10.3]]);ray.hp=ray.max/2;lantern.tick=0;R.step(h);assert.ok(ray.hp>ray.max/2)
  const w=rich(),[whale]=swarm(w,[['whale',10]]);whale.hp=whale.max*.6;R.step(w);assert.equal(w.foes.filter(f=>f.kind==='ray').length,6)
  whale.hp=whale.max*.3;R.step(w);R.step(w);assert.equal(w.foes.filter(f=>f.kind==='ray').length,12)
})

test('cold slows, a flash freeze stops, and whales shrug off half',()=>{
  const moved=(kind,spec)=>{const s=rich();if(spec!==undefined)built(s,'cryo',5,2,spec?4:1,spec||null);const [f]=swarm(s,[[kind,near(s,4,1)]]);f.hp=f.max=1e6;const d=f.d;run(s,1.5);return f.d-d}
  assert.ok(moved('ray','')<moved('ray')*.8);assert.ok(moved('ray','freeze')<moved('ray','')*.95);assert.ok(moved('ray','fog')<moved('ray')*.65)
  assert.ok(moved('whale','fog')>moved('whale')*.7)
})

test('a frozen creature stays free for a moment, so many flash freezers never hold a swarm for good',()=>{
  const s=R.fresh({map:0,level:'normal',seed:3});s.wave=15;s.crystals=1e6
  for(let x=3;x<11;x++){const t=R.build(s,'cryo',x,2);Object.assign(t,{ready:true,level:4,spec:'freeze'})}
  s.jobs=[];R.refresh(s);R.start(s)
  const at=new Map();let longest=0,froze=0
  for(let i=0;i<3000&&s.phase==='fight';i++){
    R.step(s);s.events.length=0
    for(const f of s.foes){f.hp=f.max;if(f.frozen>0){const n=(at.get(f.id)??0)+R.DT;at.set(f.id,n);longest=Math.max(longest,n);froze++}else at.set(f.id,0)}
  }
  assert.ok(froze>0);assert.ok(longest<1,`${longest}`)
})
test('creatures that get through cost the refinery, and none left means the run is lost',()=>{
  const s=rich();s.core=3;const end=R.lengthOf(R.world(s).tracks[0]);swarm(s,[['ray',end-.01],['shell',end-.01]])
  run(s,.2);assert.equal(s.core,0);assert.equal(s.phase,'lost');assert.ok(s.events.some(e=>e.type==='lost'))
  const at=JSON.stringify(s.turrets);run(s,1);assert.ok(!R.build(s,'gun',5,2)&&!R.start(s));assert.equal(JSON.stringify(s.turrets),at)
})

test('a cleared wave pays, starts a countdown and the countdown starts the next wave',()=>{
  const s=R.fresh();assert.equal(R.earlyBonus(s),0);run(s,60);assert.equal(s.phase,'prep','the first wave waits')
  s.miner=2;R.start(s);s.spawns=[];const before=s.crystals;R.step(s)
  assert.deepEqual([s.wave,s.phase,s.crystals-before,s.gas],[1,'prep',R.clearPay(0)+16+20,3])
  const bonus=R.earlyBonus(s),t=R.unpack(R.pack(s));assert.ok(bonus>5);R.start(t);assert.equal(t.crystals,s.crystals+bonus)
  const fast=R.unpack(R.pack(s));run(s,24);assert.equal(s.phase,'prep');run(s,1.2);assert.equal(s.phase,'fight')
  for(let i=0;i<30*70;i++)R.step(fast,3);assert.equal(fast.phase,'prep','at three times the speed the countdown still runs in real seconds')
  const late=R.unpack(R.pack(t));assert.equal(late.timer,null);run(fast,1);assert.ok(Math.abs(R.unpack(R.pack(fast)).timer-fast.timer)<.06,'the countdown is saved')
})

test('research and machines cost what they say and stop at their limits',()=>{
  const s=rich(),t=built(s,'gun',5,2),dmg=t.st.dmg
  assert.ok(R.research(s,'shot'));assert.ok(Math.abs(t.st.dmg/dmg-1-R.BOOST)<1e-9);assert.equal(s.gas,996);assert.ok(R.research(s,'blast'));assert.ok(Math.abs(t.st.dmg/dmg-1-R.BOOST)<1e-9)
  while(R.research(s,'wave'));assert.equal(s.tech.wave,R.TECH);while(R.mine(s));assert.equal(s.miner,R.MINER.length);while(R.hire(s));assert.equal(s.robots.length,3)
  const p=R.fresh();p.crystals=p.gas=0;assert.ok(!R.research(p,'shot')&&!R.mine(p)&&!R.hire(p))
})

test('thirty waves win the run, and it can go on without end',()=>{
  const s=rich();s.wave=29;R.start(s);s.spawns=[];R.step(s);assert.deepEqual([s.phase,s.wave],['won',30])
  assert.ok(R.goOn(s));assert.equal(s.phase,'prep');R.start(s);assert.ok(s.spawns.length);s.spawns=[];R.step(s);assert.deepEqual([s.phase,s.wave],['prep',31])
  assert.ok(R.healthOf(35)>R.healthOf(30)&&R.healthOf(30)>R.healthOf(29)*1.1)
  assert.deepEqual([20,18,10,9].map(c=>R.stars('normal',c)),[3,3,2,1])
})

test('a saved run comes back whole and plays on exactly the same',()=>{
  const s=R.fresh({map:1,level:'hard',seed:9});s.crystals=5000;s.gas=40;s.wave=12;R.hire(s);R.mine(s);R.research(s,'wave');s.tech.shot=3
  built(s,'rail',3,2,3).mode='strong';built(s,'pulse',4,4,4,'wide');R.upgrade(s,s.turrets[0],'harpoon');R.build(s,'gun',5,2)
  const a=R.unpack(JSON.parse(JSON.stringify(R.pack(s)))),b=R.unpack(R.pack(s));assert.ok(a)
  assert.deepEqual(R.pack(a),R.pack(s));assert.equal(a.turrets[0].mode,'strong');assert.equal(a.jobs.length,2)
  for(const g of [a,b]){run(g,12);R.start(g);run(g,20)}
  assert.deepEqual(a.foes.map(f=>[f.kind,f.d,f.hp]),b.foes.map(f=>[f.kind,f.d,f.hp]));assert.equal(a.turrets[0].spec,'harpoon')
})

test('a damaged save is refused without losing the records',()=>{
  const good=()=>{const s=rich();s.crystals=500;built(s,'gun',5,2);R.build(s,'gun',6,2);return JSON.parse(JSON.stringify(R.pack(s)))}
  assert.ok(R.unpack(good()))
  for(const spoil of [r=>{r.v=2},r=>{r.map=7},r=>{r.level='god'},r=>{r.core=99},r=>{r.core=0},r=>{r.crystals=-1},r=>{r.crystals=1.5},r=>{r.tech.shot=99},r=>{r.turrets[0].x=5;r.turrets[0].y=1},
    r=>{r.turrets[1].x=5},r=>{r.turrets[0].kind='nuke'},r=>{r.turrets[0].level=4},r=>{r.turrets[0].id=r.turrets[1].id},r=>{r.jobs=[]},r=>{r.jobs.push(r.jobs[0])},r=>{r.jobs[0].id=999},r=>{r.endless=true},r=>{r.wave=31},r=>{delete r.turrets},r=>{r.robots=9},r=>{r.timer=26},r=>{r.timer='5'},r=>{delete r.timer}]){
    const r=good();spoil(r);assert.equal(R.unpack(r),null,String(spoil))
  }
  const box={},store={getItem:k=>box[k]??null,setItem:(k,v)=>{box[k]=v},removeItem:k=>{delete box[k]}}
  const put=more=>{box[KEY]=JSON.stringify({v:1,prefs:{sound:false,volume:900},best:{dawn:{normal:{wave:30,stars:3},easy:{wave:-1,stars:3}},moon:{normal:{wave:3,stars:0}}},...more})}
  put({run:{v:1}});const save=openSave(store)
  assert.deepEqual(save.data,{v:1,prefs:{sound:false,volume:60,motion:true,timed:true},best:{dawn:{normal:{wave:30,stars:3}}},run:null,past:[]});assert.equal(save.lost,'run')
  save.record(0,'normal',12,0);save.record(2,'hard',4,0);assert.ok(save.write());assert.deepEqual(openSave(store).data.best.twin.hard,{wave:4,stars:0});assert.equal(openSave(store).data.best.dawn.normal.wave,30);assert.equal(openSave(store).lost,null)
  const other=openSave(store);other.record(1,'easy',9,0);other.write();save.write();assert.equal(openSave(store).data.best.spiral.easy.wave,9,'another tab keeps its record')
  const run=good(),older={...good(),wave:run.wave-2};put({run,past:[run,older,{v:1},{...older,map:2}]});assert.deepEqual(openSave(store).data.past.map(r=>r.wave),[run.wave,run.wave-2])
  for(const text of ['{','[]','{"v":9}']){box[KEY]=text;assert.equal(openSave(store).lost,'all')}
  delete box[KEY];assert.equal(openSave(store).lost,null)
  const shut=openSave({getItem(){throw Error('no')},setItem(){throw Error('no')}});assert.equal(shut.works,false);assert.equal(shut.lost,null);assert.equal(shut.write(),false);assert.equal(shut.data.run,null)
  const full=openSave({getItem:()=>null,setItem(){throw Error('full')}});assert.equal(full.works,false)
})

test('balance: two different plans win every deck, and no plan wins without research or radar',()=>{
  const wins=(name,more)=>[1,2,3].filter(seed=>play(PLANS[name],{seed,...more}).won).length
  for(const map of [0,1,2]){
    assert.ok(wins('steel',{map})>=1,`steel ${map}`);assert.ok(wins('boom',{map})>=1,`boom ${map}`)
    assert.equal(wins('unread',{map}),0);assert.equal(wins('stubborn',{map}),0);assert.equal(wins('blind',{map}),0);assert.equal(wins('guns',{map}),0)
  }
  assert.equal(wins('mixed',{level:'easy'}),3);assert.ok(wins('careless',{level:'hard'})===0)
})
