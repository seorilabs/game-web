import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const page = readFileSync(new URL('./bunker_shift_proto_261231_01.html', import.meta.url), 'utf8')
const rules = page.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0]
const {TUNE, fresh, hire, refund, fix, transfer, exchange, start, step, boost} =
  runInNewContext(`((Math) => {
     ${rules}
     return {TUNE, fresh, hire, refund, fix, transfer, exchange, start, step, boost}
  })(Math)`)
// 0 속사수, 1 화염수, 2 저격수. 공백으로 A B C를 구분한다.
const plans={
  mixed:["0 10 0","01 10 0","01 10 02","01 102 01","01 102 012","010 101 010","012 012 012","0122 0110 0122"],
  hold:["0 10 0","0 10 01","02 10 01","012 10 01","012 10 012","012 102 012","0120 1020 012","0120 1020 0120"],
  guns:["0 00 0","000 00 0","000 00 000","0000 00 0000","0000 000 0000","0000 0000 0000","0000 0000 0000","0000 0000 0000"],
};
function arrange(s,line){
  for(const [i,b] of s.bases.entries())b.slots.forEach((_,j)=>refund(s,i,j));
  const units=line.split(" ").map(chars=>[...chars].filter(c=>c!=="-").map(Number));
  let budget=s.cash-units.flat().reduce((v,k)=>v+TUNE.team[k].cost,0);
  for(const min of [1,51,100])for(const [i,b] of s.bases.entries())if(b.hp<min&&(budget>0||!b.hp)){fix(s,i);budget--;}
  for(const [i,team] of units.entries())for(const k of team)hire(s,i,k);
}
function trial(plan,power){
 const s=fresh();let elapsed=0;
 const res=[];
 for(const line of plan){
  arrange(s,line);
  const comp=s.bases.map(b=>b.slots.filter(Boolean).map(u=>u.kind).join("")||"-").join(" ");
  if(!start(s))throw Error("no squad");
  let peak=0;
  while(s.phase==="fight"&&s.t<4500){
    if(s.t===100&&power)boost(s,[1,0,2,0,1,1,0,2][s.wave]);
    step(s);peak=Math.max(peak,s.foes.length);
  }
  if(s.t>=4500)throw Error("time");
  elapsed+=s.t;res.push([line===comp?comp:"!"+comp,s.bases.map(b=>b.hp).join(","),s.lift,s.kills,s.phase,s.cash,Math.round(elapsed/3)/10,peak].join(" | "));
  if(s.phase!=="prep")break;
 }
 return res;
}
for(const [id,plan] of Object.entries(plans)){
  for(const useBoost of [false,true]){
    const log=trial(plan,useBoost)
    assert.ok(log.every(line=>!line.startsWith('!')))
    console.log(id,useBoost?'집중':'기본',log.join('\n'))
    if(id==='mixed')assert.match(log.at(-1),/100 \| 687 \| won/)
    if(id==='hold')assert.ok(log.at(-1).includes(useBoost?'won':'lost'))
    if(id==='guns')assert.equal(log.length,useBoost?7:5)
  }
}
for(const dest of [1,2]){
  const s=fresh()
  assert.ok(hire(s,dest,1)&&hire(s,dest,0)&&start(s))
  while(s.phase==='fight'&&s.t<1500) step(s)
  assert.equal(s.phase,'prep')
  assert.equal(s.bases[1].hp,dest===1?100:0)
  assert.equal(s.lift,100)
  if(dest===2)assert.ok(fix(s,1)&&s.bases[1].hp===50)
}
// 마지막 공세의 교대 시점 외에는 같은 조건을 유지한다. 집중 사격은 쓰지 않는다.
for(const [tick,hp,kills] of [[-1,0,673],[180,100,687],[240,17,687],[255,0,673]]){
  const t=fresh()
  for(const line of plans.hold){
    arrange(t,line)
    if(t.wave===7){
      const state = v=>JSON.stringify([v.wave,v.lift,v.cash,v.kills,v.bases])
      assert.equal(state(t),state(fresh(3)))
    }
    assert.ok(start(t))
    while(t.phase==="fight"&&t.t<4500){
      if(t.wave===7&&t.t===tick)assert.ok(exchange(t,1,2,2,1))
      step(t)
    }
    assert.ok(t.t<4500)
  }
  assert.equal(t.lift,hp)
  assert.equal(t.kills,kills)
  assert.equal(t.phase,hp?"won":"lost")
}
const broken=fresh()
for(const line of plans.guns.slice(0,3)){
  arrange(broken,line)
  assert.ok(start(broken))
  while(broken.phase==="fight"&&broken.t<4500)step(broken)
}
assert.equal(broken.bases[2].hp,0)
assert.ok(!transfer(broken,2,0,0)&&!exchange(broken,2,0,0,0))
assert.ok(refund(broken,2,0)&&fix(broken,2))
const s=fresh(1)
assert.ok(transfer(s,0,0,1)&&transfer(s,0,1,1))
assert.ok(!transfer(s,2,0,1))
assert.ok(start(s)&&exchange(s,2,0,1,0))
assert.ok(!exchange(s,1,0,2,0))
assert.ok(!hire(s,0,0)&&!refund(s,1,0)&&!fix(s,0))
for(let i=0;i<44;i++)step(s)
assert.equal(s.bases[2].slots[0].eta,1)
step(s)
assert.equal(s.bases[1].slots[0].eta,0)
assert.equal(s.bases[2].slots[0].eta,0)
assert.ok(boost(s,1)&&!boost(s,2))
for(let i=0;i<120;i++)step(s)
assert.equal(s.bases[1].boost,0)
console.log("배치·파괴·복구·교대·집중 사격 확인")

// 무작위 명령에 대한 불변식 검사다. 사람이 플레이한 승률 자료가 아니다.
for (const n of [0,1,2]){
 const s=fresh(n);
 const sum = () => s.cash+s.bases.flatMap(b=>b.slots).reduce((v,u)=>v+(u?TUNE.team[u.kind].cost:0),0);
 const initial=sum();
 for(let k=0;k<100;k++){
  const b=k%3,j=(k+1)%4,d=(b+2)%3;
  transfer(s,b,j,d);refund(s,d,(j+3)%4);hire(s,d,k%3);exchange(s,b,j,d,(j+2)%4);assert.equal(initial,sum());
 }
}
let ix=722983
function rnd(max){ix=(Math.imul(ix,1664525)+1013904223)>>>0;return Math.floor(ix/2**32*max)}
let wins=0,lost=0,swaps=0,shifts=0,repairs=0
const runs = process.argv.includes("--stress") ? 400 : 10
for(let run=0;run<runs;run++){
 const s=fresh();let spent=0
 function assertValid(){
  const all=s.bases.flatMap(b=>b.slots).filter(Boolean);
  assert.equal(new Set(all).size,all.length);
  assert.equal(s.cash+all.reduce((v,u)=>v+TUNE.team[u.kind].cost,0)+spent,9+4*s.wave);
  assert(s.bases.every(b=>b.hp>=0&&b.hp<=100&&b.slots.length===4));
  assert(s.lift>=0&&s.lift<=100&&s.cash>=0);
 }
 while(s.phase==="prep"){
  for(let i=0;i<3;i++)if(s.bases[i].hp<45&&fix(s,i)){spent++;repairs++}
  for(let j=0;j<12;j++){hire(s,rnd(3),rnd(3));assertValid()}
  assert.ok(start(s));
  while(s.phase==="fight"){
   if(rnd(100)<3){
    let a=rnd(3),b=(a+1+rnd(2))%3,k=rnd(4)
    if(transfer(s,a,k,b))shifts++;else if(exchange(s,a,k,b,rnd(4)))swaps++;
    assertValid()
   }
   if(rnd(200)<1)boost(s,rnd(3))
   step(s);assert(s.t<3600)
  }
  assertValid()
 }
 if(s.phase==="won")wins++;else if(s.phase==="lost")lost++;else throw Error("bad end")
}
assert.equal(wins+lost,runs)
console.log({runs,wins,lost,swaps,shifts,repairs})
