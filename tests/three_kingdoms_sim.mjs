// Offline balance probe. The recommendations use the same state transitions as the UI.
import {start,act,enemy,slots,stats,suggested,rosters,reinforce} from '../src/three-kingdoms/army.mjs'
import {fight,bonds} from '../src/three-kingdoms/battle.mjs'
import assert from 'node:assert/strict'

function prepare(s,strategy){
 const roster=rosters[s.lord]
 const named=()=>s.army.filter(p=>roster.includes(p.id))
 const owns=id=>named().find(p=>p.id===id)
 function priority(id){
  const copy=owns(id)
  if(strategy===1&&copy)return copy.n%2?5:6
  if(!copy&&named().length<slots(s.stage)[0])return 4
  return copy?2:0
 }
 while(s.gold>=2){
  const best=s.shop.filter(Boolean).sort((a,b)=>priority(b)-priority(a))[0]
  if(!best||!priority(best))break
  if(!act(s,'buy',best,suggested(s,best)))break
 }
 reinforce(s)
 if(strategy===2&&s.stage>=2){
  const foe=enemy(s.lord,s.stage)
  const flank=foe.filter(p=>stats(p).range>1&&p.pos%10<5).length>=2?60:69
  for(const p of s.army.filter(p=>p.id==='horse'))act(s,'move',p.pos,flank)
  if(s.stage>2)for(const p of s.army.filter(p=>p.id==='bow'))act(s,'troop','cross',p.pos)
 }
}
const count=Number(process.argv[2]||300)
for(const lord of ['liu','cao','sun']){
 let changed=false,noLink=false
 for(let strategy=0;strategy<3;strategy++){
  const hearts=[0,0,0,0],loss=Array(9).fill(0),reached=Array(9).fill(0)
  let timeouts=0,stars=0,spent=0
  for(let seed=0;seed<count;seed++){
   const s=start(lord,seed)
   let lost=false,linked=false
   while(s.phase!=='end'){
    const gold=s.gold
    prepare(s,strategy)
    spent+=gold-s.gold
    const foe=enemy(lord,s.stage)
    const outcome=fight(s.army,foe,false)
    if(bonds(s.army,0).length)linked=true
    reached[s.stage]++
    if(outcome.timeout)timeouts++
    if(!outcome.won&&!lost){lost=true;loss[s.stage]++}
    if(!changed&&!outcome.won){
     const source=s.army[0].pos
     for(const to of [60,64,67,73,83,89,94]){
      const attempt=structuredClone(s)
      if(act(attempt,'move',source,to)&&fight(attempt.army,foe,false).won){
       console.log('position swing',lord,strategy,seed,s.stage,source,to)
       changed=true;break
      }
     }
    }
    act(s,'march')
    act(s,'settle',outcome)
    if(s.phase!=='end')act(s,'next')
   }
   stars+=s.army.reduce((a,p)=>a+Math.floor((p.n-1)/2),0)
   hearts[s.hearts]++
   if(!linked&&s.hearts)noLink=true
  }
  console.log(lord,strategy,JSON.stringify({hearts,loss,reached,timeouts,stars,spent,noLink}))
 }
 if(count>=300)assert.ok(changed&&noLink,lord)
}
