import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,act,enemy,valid,slots,rosters,stats,troops,deployment,openSlots} from '../src/three-kingdoms/army.mjs'
import {fight,bonds} from '../src/three-kingdoms/battle.mjs'
const piece=(id,pos,n=1)=>({id,pos,n})
const duels=(ours,theirs)=>fight(ours,theirs).frames
const game=()=>start('liu',33)

test('AC-001 & 003: pay only on legal placement, keep bench, promote once per card',()=>{
 const s=game()
 assert.equal(s.gold,2)
 assert.equal(act(s,'buy','guan',59),false)
 assert.equal(s.gold,2)
 assert.ok(act(s,'buy','guan',63))
 assert.equal(s.gold,0)
 Object.assign(s,{gold:10,shop:['guan','zhao','zhang']})
 s.army.push(piece('ma',100),piece('zhuge',101),piece('huang',102))
 s.army.find(p=>p.id==='guan').n=2
 assert.ok(act(s,'buy','guan'))
 assert.equal(act(s,'buy','guan'),false)
 assert.equal(stats(s.army.find(p=>p.id==='guan')).hp,84)
 assert.equal(s.gold,8)
 assert.equal(act(s,'move',74,100),false)
 assert.equal(act(s,'sell',74),false)
 assert.ok(act(s,'move',63,100))
 assert.ok(valid(s))
 assert.ok(act(s,'sell',100))
 assert.equal(s.gold,9)
})
test('AC-002: allegiance and exact oath, wall and fire formation',()=>{
 const army=[piece('liu',74),piece('guan',63),piece('zhang',65)]
 assert.deepEqual(bonds(army,0),['liu','guan','zhang'])
 army[1].pos++
 assert.deepEqual(bonds(army,0),[])
 assert.equal(bonds(enemy('liu',5),1).length,2)
 assert.equal(bonds(enemy('liu',6),1).length,2)
 const a=duels([piece('liu',74),piece('guan',63),piece('zhang',65)],enemy('liu',5))
 assert.equal(a[0].units[0].shield,12)
 assert.equal(a[0].units[3].guard,10)
})
test('AC-004 & 005: identical replay, one settlement, finish or retry, reject corrupt data',()=>{
 for(const won of [true,false]){
  const s=game()
  s.stage=8;s.hearts=1
  assert.ok(act(s,'march'))
  const saved=JSON.stringify(s)
  const result=fight(s.army,enemy(s.lord,s.stage))
  assert.deepEqual(result,fight(JSON.parse(saved).army,enemy(s.lord,s.stage)))
  assert.equal(JSON.stringify(s),saved)
  assert.ok(act(s,'settle',{won}))
  assert.equal(act(s,'settle',{won}),false)
  assert.equal(s.phase,'end')
  assert.equal(s.hearts,won?1:0)
  assert.ok(valid(s))
 }
 const s=game()
 act(s,'march');act(s,'settle',{won:false});act(s,'next')
 assert.deepEqual([s.stage,s.gold,s.hearts],[1,4,2])
 for(const corrupt of [{stage:10},{army:[]},{army:[...s.army,piece('cao',74)]},{shop:['<x>']},{seed:-1}]){
  assert.equal(valid({...s,...corrupt}),false)
 }
})
test('AC-006: 24 opposing formations and seeded sixteen-turn recruitment',()=>{
 for(const lord of ['liu','cao','sun']){
  const s=start(lord,1), replay=start(lord,1)
  for(let n=1;n<=8;n++){
   const a=enemy(lord,n)
   const opponents={liu:['cao','sun'],cao:['liu','sun'],sun:['cao','liu']}
   assert.equal(a[0].id,n===8?'dong':opponents[lord][(n-1)%2])
   assert.ok(a.every(p=>p.pos>=0&&p.pos<40))
   assert.equal(new Set(a.map(p=>p.pos)).size,a.length)
   assert.notEqual(a[0].id,lord)
   assert.ok(a.every(p=>troops.includes(p.id)||rosters[a[0].id].includes(p.id)))
   if(n===8)assert.deepEqual(a.slice(0,4).map(p=>p.id),['dong','lu','hua','li'])
   for(let i=0;i<2;i++){
    for(const r of [s,replay]){
     r.gold=10; act(r,'roll')
     assert.ok(r.shop.every(id=>rosters[lord].includes(id)&&id!==lord))
     assert.equal(new Set(r.shop).size,3)
    }
    assert.deepEqual(s.shop,replay.shop)
   }
  }
 }
})
test('AC-007: reach, reload, first block, flank, cover and pursuit',()=>{
 for(const [id,reach] of [['bow',5],['cross',3]]){
  const near=duels([piece(id,74)],[piece('foot',74-reach*10)])
  assert.equal(near[1].units[1].hp,id==='bow'?42:37)
  assert.equal(near[1].units[1].guard,0)
  if(id==='cross')assert.equal(near[2].units[1].hp,37)
  assert.ok(duels([piece(id,74)],[piece('foot',64-reach*10)])[1].units[0].pos<70)
 }
 const foe=enemy('liu',5)
 const a=duels([piece('horse',68),piece('horse',69),piece('zhao',79)],foe)
 for(const i of [1,2]) assert.equal(a[i].units[0].target,6)
 assert.equal(Math.floor(a[1].units[0].pos/10),4)
 const c=duels([piece('cross',75),piece('foot',65)],[piece('foot',35)])
 assert.equal(c[1].units[0].pos,75)
 assert.equal(c[2].units[2].hp,32) // infantry also hits for 5
 assert.equal(c[3].units[2].hp,27)
 assert.equal(c[3].units[0].action,'idle')
})
test('AC-008: capacity and reservations on the full field',()=>{
 const s=game()
 assert.equal(act(s,'troop','horse',69),false)
 assert.ok(act(s,'troop','foot',93))
 assert.equal(s.gold,2)
 assert.equal(act(s,'troop','bow',99),false)
 assert.deepEqual(slots(8),[5,8])
 const team=enemy('liu',8).concat(piece('zhao',18))
 const frames=duels(team.map(p=>({...p,pos:99-p.pos})),team)
 assert.ok(frames.length<=33&&frames.length>1)
 for(const {units} of frames){
  const pos=units.filter(u=>u.hp>0).map(u=>u.pos)
  assert.ok(pos.every(n=>n>=0&&n<100))
  assert.equal(pos.length,new Set(pos).size)
 }
})
test('AC-006: all recommended openings win before the cap',()=>{
 for(const id of ['liu','cao','sun']){
  const s=start(id,1)
  assert.ok(act(s,'buy',s.shop[0],id==='sun'?83:63))
  assert.ok(fight(s.army,enemy(id,1)).won,id)
 }
})

import {readFileSync} from 'node:fs'
test('AC-001: the bilingual full-screen game is reachable from the arcade',()=>{
 assert.match(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/href="play\/three-kingdoms\/"/)
})

import {openSave} from '../src/three-kingdoms/storage.mjs'
test('AC-004 & 005: isolated browser saves, duplicate tabs, blocked storage, bad versions',()=>{
 let raw=null
 const storage=()=>({getItem:()=>raw,setItem:(_,value)=>{raw=value}})
 const first=openSave(storage,false)
 first.data.game=game()
 first.save()
 const other=openSave(storage,false)
 assert.deepEqual(other.data.game,first.data.game)
 act(first.data.game,'march')
 first.save()
 other.save()
 assert.equal(other.problem,'conflict')
 assert.equal(openSave(storage,false).data.game.phase,'combat')
 const validData=JSON.parse(raw)
 for(const value of ['{}','bad',JSON.stringify({...validData,version:2}),JSON.stringify({...validData,last:[{pos:60,id:'x'}]})]){
  raw=value
  const bad=openSave(storage,false)
  assert.equal(bad.problem,'damaged')
  bad.save()
  assert.equal(raw,value)
 }
 assert.equal(openSave(()=>{throw Error('private')},false).problem,'blocked')
})
test('AC-007: neither faction can bypass a closed front, archers fire from either side',()=>{
 const enemyWall=Array.from({length:10},(_,i)=>piece('foot',30+i))
 const frames=duels([piece('horse',64),piece('bow',67)],[piece('xun',4),...enemyWall])
 assert.notEqual(frames[1].units[0].target,2)
 assert.equal(frames[1].units[1].action,'attack')
 const foe=duels([piece('foot',65)],[piece('cross',35)])
 assert.equal(foe[1].units[0].hp,37)
 assert.equal(foe[2].units[1].action,'idle')
})
import {reinforce} from '../src/three-kingdoms/army.mjs'
test('AC-007: Sun Quan can protect the first cavalry reinforcement at Sishui Pass',()=>{
 const s=start('sun',0)
 act(s,'buy','zhou',83)
 act(s,'march');act(s,'settle',{won:true});act(s,'next')
 assert.equal(reinforce(s),1)
 assert.ok(fight(s.army,enemy('sun',2)).won)
})
test('AC-002: Dun counters each attacker once, including adjacent fire damage',()=>{
 const us=[piece('sun',80),piece('foot',63),piece('bow',93),piece('zhou',67)]
 const foe=[piece('cao',14),piece('dun',24),piece('foot',32),piece('bow',2),piece('horse',20)]
 const frames=duels(us,foe)
 assert.equal(frames[3].units[5].hp,56)
 assert.equal(frames[3].units[3].hp,frames[2].units[3].hp-3)
})

test('Deployment guidance only points to usable tiles, even after recall and on a full bench',()=>{
 const s=game()
 assert.deepEqual(openSlots(s),{heroes:1,soldiers:0})
 assert.deepEqual(deployment(s,'guan'),{mode:'place',pos:63})
 assert.deepEqual(deployment(s,'bow'),{mode:'swap',pos:62})
 assert.ok(act(s,'troop','bow',62))
 assert.equal(deployment(s,'bow').mode,'same')
 assert.ok(act(s,'sell',62))
 assert.deepEqual(openSlots(s),{heroes:1,soldiers:1})
 assert.equal(deployment(s,'foot').mode,'place')
 assert.ok(act(s,'buy','guan',63))
 assert.equal(deployment(s,'zhang').mode,'poor')
 s.gold=4
 s.shop=['zhang','guan','zhao']
 assert.equal(deployment(s,'guan').mode,'upgrade')
 assert.deepEqual(deployment(s,'zhang'),{mode:'bench',pos:100})
 s.army.push(piece('ma',100),piece('zhuge',101),piece('huang',102))
 assert.equal(deployment(s,'zhang').mode,'full')
 s.stage=6
 s.army.push(piece('bow',60),piece('bow',61))
 assert.equal(openSlots(s).soldiers,3)
 assert.equal(deployment(s,'bow').mode,'limit')
})
