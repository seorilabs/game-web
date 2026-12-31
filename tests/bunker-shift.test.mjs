import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'

const root = new URL('../',import.meta.url)
const read = name => readFileSync(new URL(name,root),'utf8')
import {fresh, TUNE, field, hire, repair, load, post, booked, move, unload, halt, step, start, boost, pursue, priority} from "../src/bunker-shift/rules.mjs"
import {openCampaign, KEY} from "../src/bunker-shift/progress.mjs"
const after = (s,n,fn) => { for(let i=0;i<n;i++)step(s,fn) }
const team = s => s.units.filter(field)

test('AC-001/008: Korean and English game, home entry and selected terrain',()=>{
  assert.match(read('index.html'),/href="play\/bunker-shift\/"/)
  const page=read('play/bunker-shift/index.html')
  assert.match(page,/data-en="Bunker Shift"/)
  assert.match(page,/벙커 시프트/)
  assert.ok(!existsSync(new URL('assets/bunker-shift/deck.webp',root)))
  assert.ok(JSON.parse(read('docs/qa/feature-inventory.json')).features.some(f=>f.id==='bunker-shift'))
})

test('AC-001/002: first wave, supplies and repair cap',()=>{
  const s=fresh()
  assert.deepEqual([s.lift,s.cash,team(s).length,s.units.length],[100,4,5,8])
  assert.deepEqual([0,1,2].map(i=>post(s,i).length),[1,1,1])
  assert.ok(hire(s,2));assert.equal(hire(s,0),null)
  assert.equal(s.cash,0)
  const r=fresh()
  r.bases[0].hp=0
  assert.ok(repair(r,0));assert.equal(r.bases[0].hp,70)
  assert.ok(repair(r,0));assert.ok(!repair(r,0))
  assert.equal(r.cash,2);assert.equal(r.bases[0].hp,100)
})

test('AC-003: simultaneous reservations, new orders and individual exit',()=>{
  const s=fresh()
  assert.equal(load(s,team(s),1),3)
  const moving=booked(s,1)
  assert.equal(moving.length,3)
  assert.equal(load(s,team(s),1),0)
  assert.deepEqual(booked(s,1),moving)
  const [u]=moving
  move(s,[u],{x:220,y:175})
  assert.equal(booked(s,1).length,2)
  after(s,180)
  assert.deepEqual([u.x,u.y,u.order],[220,175,'hold'])
  assert.equal(post(s,1).length,3)
  unload(s,[post(s,1)[0]])
  assert.equal(post(s,1).length,2)
  assert.equal(team(s).length,4)
  assert.equal(load(s,team(s),1),2)
  after(s,300)
  assert.equal(post(s,1).length,4)
  assert.equal(load(s,team(s),1),0)
})

test('AC-004: field fire and shelter, priority attack and 120 ticks of overdrive',()=>{
  for (const inside of [false,true]) {
    const s=fresh(),shots=[]
    if(inside)load(s,team(s).filter(u=>u.kind===1),1)
    after(s,90)
    assert.ok(start(s));assert.ok(!start(s))
    assert.ok(!repair(s,0)&&!hire(s,0))
    after(s,300,(t,x,y,k)=>{if(t==='shot'&&k===1)shots.push(s.t)})
    assert.deepEqual(shots,inside?[71,71,149]:[213])
    assert.deepEqual([s.wave,s.kills,s.cash],[1,34,7])
  }
  const s=fresh();s.wave=7
  start(s);after(s,65)
  const queen=priority(s,0)
  assert.equal(queen.kind,3)
  const [u]=team(s)
  pursue(u,queen);assert.equal(u.target,queen)
  halt(u);assert.equal(u.target,null)
  assert.ok(boost(s)&&!boost(s));after(s,119);assert.equal(s.boost,1)
  step(s);assert.ok(!s.boost&&!boost(s))
})

test('AC-004: attack move engages en route, normal move holds fire',()=>{
  for(const order of ['move','attack']){
    const s=fresh(),u=team(s)[0]
    s.units=[u];start(s)
    const f=s.queue[0]
    Object.assign(f,{x:u.x+70,y:u.y,hp:100})
    s.foes=[f];s.next=s.queue.length
    move(s,[u],{x:450,y:140},order)
    step(s)
    assert.equal(u.walking,order==='move')
    assert.equal(f.hp<100,order==='attack')
  }
})

test('AC-005: breach ejects crew and cancels pending entry, wounded return at settlement',()=>{
  const s=fresh(),b=s.bases[1],crew=post(s,1)[0]
  const [rescue,casualty]=team(s)
  for(const u of team(s))u.y=565
  load(s,[rescue],1);casualty.hp=0
  b.hp=1;start(s)
  const f=s.queue.find(v=>v.lane===1)
  Object.assign(f,{x:b.x,y:b.y-(72+f.seed%17)*.77,angle:0,cd:1,hp:1})
  s.next=s.queue.length;s.foes=[f];step(s)
  assert.equal(b.hp,0);assert.ok(field(crew));assert.equal(rescue.to,-1)
  assert.equal(s.phase,'prep');assert.ok(field(casualty));assert.equal(s.firstBreach,1)
})

function play(plan){
  const s=fresh()
  while(s.phase==='prep'){
    const w=s.wave
    if(['front','rear'].includes(plan)){
      const u=hire(s,2)
      if(u&&plan==='front')load(s,[u],[0,1,2,2,0,0,1,2][w])
    }
    if(plan==='reserve')hire(s,0)
    if(plan==='outside')unload(s,s.units)
    if(plan==='flame')load(s,[hire(s,1)],[0,1,2,2,0,0,1,2][w])
    start(s)
    while(s.phase==='fight'){step(s);assert.ok(s.t<3600)}
  }
  return [s.phase,s.kills,s.lift,s.bases.reduce((n,b)=>n+b.hp,0)]
}
test('AC-006: deterministic defense and surviving structures for fixed purchases',()=>{
  assert.deepEqual(play('front'),['won',687,100,250])
  assert.deepEqual(play('rear'),['won',687,100,94])
  assert.deepEqual(play('reserve'),['won',687,100,0])
  assert.deepEqual(play('idle'),['lost',523,0,0])
  assert.equal(play('outside')[1],138)
  assert.equal(play('flame')[1],686)
})
function store(raw=null){
  let value=raw
  return {getItem(k){assert.equal(k,KEY);return value},setItem(k,v){assert.equal(k,KEY);value=v}}
}
test('AC-007: recover before launch, settle exactly once and protect a newer tab',()=>{
  const disk=store(),a=openCampaign(disk),s=fresh()
  const u=hire(s,1);load(s,[u],1)
  a.checkpoint(s,[[u],[],[]]);start(s);after(s,80)
  const [outdoor]=team(s)
  pursue(outdoor,s.foes[0])
  assert.equal(outdoor.order,'focus')
  const checkpoint=disk.getItem(KEY)
  a.checkpoint(s,[[],[],[]])
  assert.equal(disk.getItem(KEY),checkpoint)
  assert.equal(a.problem,'')
  assert.ok(JSON.parse(checkpoint).run.units.every(u=>u.order!=='focus'))
  const b=openCampaign(disk),resume=b.resume()
  assert.equal(resume.game.phase,'prep')
  assert.ok(!resume.game.units.some(v=>v.order==='focus'))
  assert.equal(resume.groups[0][0],resume.game.units.at(-1))
  assert.equal(booked(resume.game,1).length,1)
  after(s,450);a.checkpoint(s,[[],[],[]])
  assert.equal(openCampaign(disk).resume().game.cash,4)
  b.checkpoint(resume.game,resume.groups)
  assert.equal(b.problem,'conflict')
  assert.equal(openCampaign(disk).resume().game.wave,1)
  a.finish({...s,phase:'lost',wave:1,kills:34,lift:0})
  assert.equal(openCampaign(disk).resume(),null)
  assert.equal(openCampaign(disk).data.best.kills,34)
})
test('AC-007: malformed, future, duplicated and inaccessible saves stay intact',()=>{
  const disk=store(),s=fresh()
  openCampaign(disk).checkpoint(s,[[],[],[]])
  for(const breakIt of [v=>v.saveVersion++,v=>v.run.cash=400,v=>v.run.units[0].id++,v=>v.run.units[0].x=null,
      v=>v.run.units[1].kind=3,v=>v.run.groups[0]=[999],v=>v.run.wave=9]){
    const raw=JSON.parse(disk.getItem(KEY));breakIt(raw)
    const original=JSON.stringify(raw),broken=store(original),a=openCampaign(broken)
    assert.equal(a.problem,'invalid');a.checkpoint(s,[[],[],[]])
    assert.equal(broken.getItem(KEY),original)
  }
  assert.equal(openCampaign(store('not JSON')).problem,'invalid')
  assert.equal(openCampaign({getItem(){throw Error()}}).problem,'unavailable')
  const noWrite=openCampaign({getItem:()=>null,setItem(){throw Error()}})
  noWrite.checkpoint(s,[[],[],[]]);assert.equal(noWrite.problem,'unavailable')
})
