import { TUNE, WAVES, fresh, count, post, booked } from './rules.mjs'

export const KEY = 'seori:bunker-shift:v1'
const newId = () => globalThis.crypto?.randomUUID?.() ?? String(Date.now())+'-'+Math.random()
const integer = (value, max, min=0) => Number.isInteger(value) && min<=value && value<=max
const point = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
  p.x>=0 && p.x<=1280 && p.y>=0 && p.y<=720
const killsBefore = wave => count(WAVES.slice(0,wave).flatMap(w=>w.lanes.map(count)))
const validScore = score => score===null || (
  integer(score.cleared,WAVES.length) && integer(score.kills,killsBefore(WAVES.length)) &&
  integer(score.lift,100) && integer(score.forts,300))
function validRun(r){
  if(r===null)return true
  if(!r || !integer(r.wave,7) || r.kills!==killsBefore(r.wave) || !integer(r.lift,100,1) ||
     !integer(r.cash,25) || !integer(r.repairs,25) || r.settled!==r.wave ||
     !(r.firstBreach===null||integer(r.firstBreach,2)) ||
     !Array.isArray(r.hp)||r.hp.length!==3||!r.hp.every(h=>integer(h,100)) ||
     !Array.isArray(r.units)||!integer(r.units.length,TUNE.cap,8))return false
  let cost=r.cash+r.repairs
  for(const [i,u] of r.units.entries()){
    if(!point(u) || u.id!==i+1 || !integer(u.kind,2) || !integer(u.base,2,-1) ||
       !integer(u.to,2,-1) || !Number.isFinite(u.face) || Math.abs(u.face)>Math.PI ||
       !['hold','enter','move','attack'].includes(u.order))return false
    if((u.order==='enter')!==(u.to!==-1) || (u.order==='hold'?u.goal!==null:!point(u.goal)))return false
    if(u.base>=0&&(u.order!=='hold'||u.x!==TUNE.sites[u.base][0]||u.y!==TUNE.sites[u.base][1]))return false
    cost+=TUNE.team[u.kind].cost
  }
  for(let i=0;i<3;i++)if(post(r,i).length+booked(r,i).length>(r.hp[i]?TUNE.seats:0))return false
  return cost===24+r.wave*TUNE.reward && Array.isArray(r.groups) && r.groups.length===3 &&
    r.groups.every(g=>Array.isArray(g)&&new Set(g).size===g.length&&g.every(id=>integer(id,r.units.length,1)))
}
function valid(d){
  return d?.saveVersion===1 && d.rulesVersion===2 && integer(d.revision,Number.MAX_SAFE_INTEGER-1) &&
    typeof d.runId==='string' && typeof d.intro==='boolean' && typeof d.ending==='boolean' &&
    typeof d.settings?.sound==='boolean' && typeof d.settings.motion==='boolean' &&
    integer(d.settings.volume,100) && validScore(d.best) && validRun(d.run)
}

export function score(s){
  return {cleared:s.wave+Number(s.phase==='won'),kills:s.kills,lift:s.lift,forts:count(s.bases.map(b=>b.hp))}
}
function better(a,b){
  if(!b)return true
  for(const key of ['cleared','kills','lift','forts'])if(a[key]!==b[key])return a[key]>b[key]
  return false
}
function pack(s,groups){
  const {wave,cash,kills,repairs,firstBreach,lift}=s
  return {wave,settled:wave,cash,kills,repairs,firstBreach,lift,hp:s.bases.map(b=>b.hp),
    groups:groups.map(group=>group.map(u=>u.id)),
    units:s.units.map(({id,kind,base,to,x,y,face,order,goal})=>({id,kind,base,to,x,y,face,order,
      goal:goal?{x:goal.x,y:goal.y}:null}))}
}
// 전투 중에는 출전 직전 스냅샷을 그대로 남긴다. 정산 시 다음 준비 상태 전체를 한 번에 쓴다.
export function openCampaign(storage){
  let raw=null,problem=''
  let data={saveVersion:1,rulesVersion:2,revision:0,runId:newId(),intro:false,ending:false,
    settings:{sound:true,motion:true,volume:55},best:null,run:null}
  try {
    storage??=window.localStorage
    raw=storage.getItem(KEY)
    if(raw!==null){
      const parsed=JSON.parse(raw)
      if(valid(parsed))data=parsed
      else problem='invalid'
    }
  } catch {problem=raw===null?'unavailable':'invalid'}
  function check(){
    if(problem)return false
    try {
      if(storage.getItem(KEY)!==raw)problem='conflict'
    } catch {problem='unavailable'}
    return !problem
  }
  function flush(){
    if(!check())return
    try{
      const next=JSON.stringify({...data,revision:data.revision+1})
      if(!valid(JSON.parse(next))){problem='invalid';return}
      storage.setItem(KEY,next)
      raw=next;data.revision++
    }catch{problem='unavailable'}
  }
  return {
    data,check,flush,get problem(){return problem},
    checkpoint(s,groups,newGame=false){
      if(s.drill||s.phase!=='prep')return
      if(newGame)data.runId=newId()
      data.run=pack(s,groups)
      flush()
    },
    resume(){
      const r=data.run
      if(!r)return null
      const game=fresh()
      for(const key of ['wave','cash','kills','lift','repairs','firstBreach'])game[key]=r[key]
      game.bases.forEach((b,i)=>b.hp=r.hp[i])
      game.units=r.units.map(({id,kind,base,to,x,y,face,order,goal})=>({
        id,kind,base,to,x,y,face,order,goal:goal&&{x:goal.x,y:goal.y},target:null,
        hp:TUNE.team[kind].hp,wait:0,flash:0,walking:false}))
      game.nextId=game.units.length
      return {game,groups:r.groups.map(group=>group.map(id=>game.units[id-1]))}
    },
    finish(s){
      if(s.drill||!['won','lost'].includes(s.phase))return
      const result=score(s)
      if(better(result,data.best))data.best=result
      data.run=null;flush()
    }
  }
}
