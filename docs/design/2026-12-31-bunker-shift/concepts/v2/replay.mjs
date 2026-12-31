import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const page = readFileSync(new URL('./bunker_shift_proto_261231_02.html', import.meta.url), 'utf8')
const rules = page.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0]
const {TUNE, fresh, field, post, booked, ground, move, load, unload, orders, hire, repair, halt, start, step, boost, pursue} =
  runInNewContext('((Math)=>{' + rules + '\nreturn {TUNE,fresh,field,post,booked,ground,move,load,unload,orders,hire,repair,halt,start,step,boost,pursue}})(Math)')
const value=s=>s.units.reduce((sum,u)=>sum+TUNE.team[u.kind].cost,s.cash)
const initial=value(fresh())
assert.equal(initial,24)
const sites=[0,1,2]
function valid(s,repairs){
  assert.equal(new Set(s.units.map(u=>u.id)).size,s.units.length)
  assert.equal(value(s)+repairs,initial+3*s.wave)
  assert.ok(s.units.length<=20 && s.cash>=0 && s.lift>=0 && s.lift<=100)
  for(const i of sites){
    const b=s.bases[i],taken=post(s,i).length+booked(s,i).length
    assert.ok(b.hp>=0&&b.hp<=100&&taken<=(b.hp?4:0))
  }
  for(const u of s.units){
    assert.ok(u.base<0||u.to<0)
    assert.ok(u.hp>=0&&u.hp<=TUNE.team[u.kind].hp)
    assert.ok(Number.isFinite(u.x+u.y))
  }
}
function testOrders(){
  const s=fresh(),team=s.units.filter(field)
  assert.equal(load(s,team,1),3)
  assert.equal(booked(s,1).length,3)
  const u=booked(s,1)[0]
  move(s,[u],{x:220,y:175})
  assert.equal(booked(s,1).length,2)
  for(let i=0;i<180;i++)step(s)
  assert.equal(post(s,1).length,3)
  assert.equal(u.x,220)
  unload(s,post(s,1))
  assert.equal(post(s,1).length,0)
  assert.ok(hire(s,2))
  assert.equal(hire(s,0),null)
  assert.ok(start(s))
  assert.ok(!start(s)&&!hire(s,0)&&!repair(s,0))
  assert.ok(boost(s)&&!boost(s))
  step(s);pursue(u,s.foes[0]);assert.equal(u.order,'focus')
  for(let i=0;i<119;i++)step(s)
  assert.equal(s.boost,0)
  valid(s,0)
}
function run(strategy){
  const s=fresh()
  let ticks=0,peak=0
  while(s.phase==='prep'){
    const w=s.wave
    if(strategy==='snipers'){
      const u=hire(s,2)
      if(u)load(s,[u],[0,1,2,2,0,0,1,2][w])
    }
    if(strategy==='reserve')hire(s,0)
    if(strategy==='outside')unload(s,s.units)
    if(strategy==='flame'){
      const u=hire(s,1)
      if(u)load(s,[u],[0,1,2,2,0,0,1,2][w])
    }
    assert.ok(start(s))
    while(s.phase==='fight'){
      step(s)
      peak=Math.max(peak,s.foes.filter(f=>f.y>=7).length)
      assert.ok(s.t<3600)
    }
    valid(s,0);ticks+=s.t
  }
  console.log(strategy,s.phase,s.wave+1,s.kills,s.lift,s.bases.map(b=>b.hp).join('/'),(ticks/30).toFixed(1),peak)
  return [s.phase,s.kills]
}
testOrders()
for(const [plan,expected] of Object.entries({snipers:['won',687],reserve:['won',687],outside:['lost',138],idle:['lost',523],flame:['lost',686]}))assert.deepEqual(run(plan),expected)
if(process.argv.includes('--stress')){
  let seed=4
  const rnd=n=>(seed=seed*16807%2147483647)%n
  const point=()=>({x:150+rnd(980),y:50+rnd(605)})
  for(const toPost of [false,true])for(let i=0;i<3000;i++){
    const s=fresh(),u=s.units[3],idx=rnd(3)
    Object.assign(u,ground(point()))
    if(toPost)load(s,[u],idx)
    else move(s,[u],point())
    for(let j=0;j<500&&u.order!=='hold';j++)orders(s,u,()=>{})
    assert.equal(u.order,'hold')
    if(toPost)assert.equal(u.base,idx)
  }
  console.log('movement',6000)
  let wins=0,defeats=0
  for(let i=0;i<400;i++){
    const s=fresh()
    let repairs=0
    while(s.phase==='prep'){
      for(const j of sites)if(s.bases[j].hp<40&&repair(s,j))repairs++
      for(let j=0;j<6;j++)hire(s,rnd(3))
      valid(s,repairs)
      assert.ok(start(s))
      while(s.phase==='fight'){
        if(rnd(100)<6){
          const u=s.units[rnd(s.units.length)],idx=rnd(3)
          if(u.base>=0)unload(s,[u])
          else if(field(u)){
            switch(rnd(6)){
              case 0:move(s,[u],point());break
              case 1:move(s,[u],point(),'attack');break
              case 2:halt(u);break
              case 3:if(s.foes.length)pursue(u,s.foes[rnd(s.foes.length)]);break
              default:load(s,[u],idx)
            }
          }
          valid(s,repairs)
        }
        if(rnd(200)===1)boost(s)
        step(s);assert.ok(s.t<3600)
      }
      valid(s,repairs)
    }
    if(s.phase==='won')wins++
    else if(s.phase==='lost')defeats++
  }
  assert.equal(wins+defeats,400)
  console.log({wins,defeats})
}
// 같은 초기 대원과 같은 지출에서 위치만 다르게 명령한다.
function comparePosition(inside){
  const s=fresh()
  const volleys=[]
  if(inside)assert.equal(load(s,s.units.filter(u=>u.kind===1),1),2)
  for(let i=0;i<90;i++)step(s)
  start(s)
  while(s.phase==='fight')step(s,(type,x,y,k)=>{
    if(type==='shot'&&k===1)volleys.push(s.t)
  })
  assert.equal(s.kills,34)
  assert.equal(s.lift,100)
  assert.deepEqual([volleys[0],volleys.length],inside?[71,3]:[213,1])
  console.log(inside?'B':'field','flame',volleys)
  const match=fresh()
  let breach
  while(match.phase==='prep'){
    const wave=match.wave
    const u=hire(match,0)
    if(inside)load(match,[u],[0,1,2,2,0,0,1,2][wave])
    start(match)
    while(match.phase==='fight')step(match,(type,x,y,k)=>{
      if(type==='wreck'&&!breach)breach=[wave+1,match.t,k]
    })
  }
  assert.deepEqual(breach,inside?[7,242,0]:[4,315,0])
  assert.deepEqual([match.phase,match.kills],inside?['lost',680]:['won',687])
  console.log(inside?'garrison':'reserve','breach',breach,match.phase,match.kills)
}
comparePosition(false)
comparePosition(true)
for(const fort of [false,true]){
 const s=fresh()
 let first,clock=0
 while(s.phase==='prep'){
  const wave=s.wave,u=hire(s,2)
  if(fort&&u)load(s,[u],[0,1,2,2,0,0,1,2][wave])
  start(s)
  while(s.phase==='fight')step(s,(type,x,y,k)=>{if(type==="wreck"&&!first)first=[wave+1,s.t,k]})
  clock+=s.t
 }
 const hp=s.bases.map(b=>b.hp).join('/')
 assert.equal(s.kills,687)
 assert.equal(s.lift,100)
 assert.equal(hp,fort?'50/100/100':'0/94/0')
 assert.deepEqual(first,fort?undefined:[7,314,0])
 console.log(fort?'fort':'field',hp,first,(clock/30).toFixed(1))
}
