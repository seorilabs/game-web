// What happens in the maze, sixty steps a second. Lengths are in cells: the next cell is one away.
import {FLOORS,beside,build,cell,dirs,exits,open} from './maze.mjs'

export const STEP=1/60
export const HEARTS=3
export const HALF=.363 // half the width of a hall
// Facing a wall the fox stops a little short of the middle, so the wall does not fill the view.
const WALK=1.12,WALL=-.1,REACH=.3,ECHO=.8,LATE=.25
// Seconds in each part of a trap's round.
export const spike={rest:1.7,warn:.7,up:.9}
export const dart={rest:1.6,warn:.8,fire:1.1}
export const crumble={shake:1,gone:3}
export const boulder={speed:1.3,wait:1.6,size:.29}
export const LEAVE=1.4 // the walk down the stairs
const SAFE=1.8 // no second hit this soon after the first
const total=o=>Object.values(o).reduce((a,b)=>a+b)

export function start({seed,floor=1,hearts=HEARTS,score=0}){
  const s={seed,phase:'ready',hearts,score,time:0,events:[]}
  enter(s,floor)
  return s
}
function enter(s,n){
  const f=build(s.seed,n),{x,z}=cell(f,f.start)
  Object.assign(s,{floor:n,maze:f,x,z,dir:f.facing,turns:0,wait:null,bent:null,at:f.start,heading:f.facing,corner:-1,walking:0,halt:0,safe:0,last:f.start,key:false,gate:0,away:0,
    gems:f.gems.map(()=>false),coins:f.coins.map(()=>false),opened:f.chests.map(()=>false),seen:new Set(),known:new Set(),locked:0,
    traps:f.traps.map(t=>({...t,clock:t.phase*(t.kind==='spikes'?total(spike):t.kind==='darts'?total(dart):1),state:'rest',place:0,going:1,...(t.kind==='boulder'?{clock:0}:{})}))})
  look(s)
}
export const here=s=>Math.round(s.z)*s.maze.size+Math.round(s.x)
const ahead=(s,i,d)=>open(s.maze,i,d)||(i===s.maze.door&&d===s.maze.gate&&s.gate>=1)
// The map shows cells the fox has stood in and those its lantern reached down the hall.
function look(s){
  let i=here(s)
  if(i<0||i>=s.maze.ways.length) return
  s.seen.add(i)
  s.known.add(i)
  for(let k=0;k<3&&open(s.maze,i,s.dir);k++){ i=beside(s.maze,i,s.dir); s.known.add(i) }
}
function hurt(s,by){
  if(s.safe>0||s.phase!=='running') return false
  s.hearts--
  s.safe=SAFE
  s.events.push({type:'hurt',by})
  if(!s.hearts){ s.phase='lost'; s.events.push({type:'lost',by}) }
  return true
}

// Just after the fox took a bend by itself.
const echo=(s,by)=>s.bent?.by===by&&s.time-s.bent.at<ECHO
// Turns are always a quarter: 1 right, -1 left, 2 around. While walking, a turn waits for the next opening on that side, however far it is.
// With no opening there the fox only glances: a late or stray press must not leave it facing a wall. Standing still, it turns freely.
export function turn(s,by){
  if(!['ready','running'].includes(s.phase)||s.away) return
  const set=()=>{ s.dir=(s.dir+by+4)%4; s.turns+=by; s.wait=null; s.events.push({type:'turn',by}); look(s) }
  const i=here(s),[dx,dz]=dirs[s.dir],past=(s.x-Math.round(s.x))*dx+(s.z-Math.round(s.z))*dz,to=(s.dir+by+4)%4
  // The same turn is already done. Turning again would send the fox back. A press a little later is for the next opening on that side.
  const again=echo(s,by),bend=again&&s.bent.cell===i
  if(again&&(bend?s.walking<=0||s.time-s.bent.at<LATE:!ahead(s,i,to))) return
  if(by===2||s.walking<=0||(!ahead(s,i,s.dir)&&past>=WALL-1e-6)) return set()
  if(!bend&&ahead(s,i,to)&&past>-.12&&past<.4) return set()
  const on=c=>open(s.maze,c,s.dir)?beside(s.maze,c,s.dir):-1
  for(let c=!bend&&past<=-.12?i:on(i);c>=0;c=on(c)) if(ahead(s,c,to)){ s.wait={cell:c,by}; return }
  s.wait=null // the other side takes back a turn still to come
  s.events.push({type:'wall',by})
}

const solid=(s,x,z)=>s.maze.chests.some(c=>{
  const p=cell(s.maze,c.cell),[dx,dz]=dirs[c.dir]
  return Math.hypot(p.x+dx*.2-x,p.z+dz*.2-z)<.42
})
function walk(s,sign){
  const d=sign>0?s.dir:(s.dir+2)%4,[dx,dz]=dirs[d],i=here(s),p={x:Math.round(s.x),z:Math.round(s.z)}
  let left=WALK*STEP*(sign>0?1:.75)
  // Drift back to the middle of the hall first: this is what makes an early or late turn still find the way.
  const side=dx?'z':'x',off=s[side]-p[side]
  if(off){
    const move=Math.min(Math.abs(off),left)
    s[side]-=Math.sign(off)*move
    left-=move*.6
  }
  const along=dx?'x':'z',way=dx||dz,past=(s[along]-p[along])*way
  if(!ahead(s,i,d)) left=Math.min(left,WALL-past)
  if(left<=0) return
  const x=s.x+dx*left,z=s.z+dz*left
  if(solid(s,x,z)&&!solid(s,s.x,s.z)) return
  s.x=x
  s.z=z
  s.moved=left
}

// Where the hall only bends, the fox follows it. It still stops at every fork, at dead ends, and before a trap around the corner.
function plain(s){
  const i=here(s),all=exits(s.maze,i),ways=all.filter(d=>d!==(s.dir+2)%4)
  // Only the way it came in tells which way is on. Turned to a side wall by hand, the fox waits to be told.
  if(s.walking<=0||s.wait||ahead(s,i,s.dir)||ways.length!==1||all.length>1&&s.heading!==s.dir||s.traps.some(t=>t.cells.includes(i))) return 0
  if(!s.traps.some(t=>t.cells.includes(beside(s.maze,i,ways[0])))) return (ways[0]-s.dir+4)%4===1?1:-1
  if(s.corner!==i){ s.corner=i; s.events.push({type:'corner'}) }
  return 0
}
function bend(s){
  const i=here(s),p=cell(s.maze,i),[dx,dz]=dirs[s.dir],by=plain(s)
  if(s.bent&&!echo(s,s.bent.by)) s.bent=null
  if(!by||(s.x-p.x)*dx+(s.z-p.z)*dz<WALL-1e-6||s.x-p.x&&s.z-p.z) return
  s.dir=(s.dir+by+4)%4
  s.turns+=by
  s.bent={cell:i,by,at:s.time}
  s.events.push({type:'turn',by,own:true})
}

function traps(s){
  // Whoever is hit steps back to firm ground, and is not hit again while catching their breath.
  // It faces the trap again, so the way on is where it was.
  const back=(t,type='back')=>{
    const d=exits(s.maze,s.last).find(d=>t.cells.includes(beside(s.maze,s.last,d)))??s.dir,by=(d-s.dir+4)%4
    if(!s.hearts&&type==='back') return
    Object.assign(s,{...cell(s.maze,s.last),wait:null,dir:d,turns:s.turns+(by===3?-1:by)})
    s.events.push({type,by:t.kind})
  }
  for(const t of s.traps){
    const p=cell(s.maze,t.cells[0]),near=Math.max(Math.abs(s.x-p.x),Math.abs(s.z-p.z)),was=t.state
    if(t.kind==='spikes'||t.kind==='darts'){
      const o=t.kind==='spikes'?spike:dart
      t.clock=(t.clock+STEP)%total(o)
      t.state=t.clock<o.rest?'rest':t.clock<o.rest+o.warn?'warn':'on'
      // Spikes fill the plate. Darts cross the hall in one narrow line.
      const [dx]=dirs[t.dir],along=Math.abs(dx?s.x-p.x:s.z-p.z)
      if(t.state==='on'&&(t.kind==='spikes'?near<.33:near<.5&&along<.17)&&hurt(s,t.kind)) back(t)
    }
    if(t.kind==='crumble'){
      if(t.state==='rest'&&near<HALF){ t.state='shake'; t.clock=0 }
      else if(t.state!=='rest'){
        t.clock+=STEP
        if(t.state==='shake'&&t.clock>=crumble.shake){ t.state='gone'; t.clock=0 }
        if(t.state==='gone'){
          if(near<.27&&s.phase==='running'){
            s.safe=0
            hurt(s,'crumble')
            back(t,'fell')
          }
          if(t.clock>=crumble.gone) t.state='rest'
        }
      }
    }
    if(t.kind==='boulder'){
      const end=t.cells.length-1
      if(t.clock>0){ t.clock-=STEP; t.state=t.clock<.5?'warn':'rest' }
      else{
        t.state='on'
        t.place+=t.going*boulder.speed*STEP
        if(t.place<=0||t.place>=end){ t.place=Math.max(0,Math.min(end,t.place)); t.going*=-1; t.clock=boulder.wait; t.state='rest' }
      }
      const [dx,dz]=dirs[t.dir]
      if(Math.hypot(p.x+dx*t.place-s.x,p.z+dz*t.place-s.z)<boulder.size+.12&&hurt(s,'boulder')){ s.halt=s.walking; back(t) }
    }
    if(was!==t.state) s.events.push({type:'trap',kind:t.kind,state:t.state,trap:t})
  }
}

const gain=(s,type,points,more={})=>{ s.score+=points; s.events.push({type,points,...more}) }
function collect(s){
  const f=s.maze,close=(i,d=-1,far=REACH)=>{
    const p=cell(f,i),[dx,dz]=dirs[d]??[0,0]
    return Math.hypot(p.x+dx/2-s.x,p.z+dz/2-s.z)<far
  }
  f.coins.forEach((c,k)=>{ if(!s.coins[k]&&close(c.cell,c.dir)){ s.coins[k]=true; gain(s,'coin',10,{k}) } })
  f.gems.forEach((i,k)=>{ if(!s.gems[k]&&close(i)){ s.gems[k]=true; gain(s,'gem',100,{k}) } })
  f.chests.forEach((c,k)=>{
    if(s.opened[k]||!close(c.cell,-1,.45)||s.dir!==c.dir) return
    s.opened[k]=true
    // A full set of hearts turns the spare one into points.
    if(c.holds==='heart'&&s.hearts<HEARTS){ s.hearts++; gain(s,'chest',0,{k,heart:true}) }
    else gain(s,'chest',c.holds==='heart'?100:c.holds,{k})
  })
  if(!s.key&&close(f.key)){ s.key=true; s.events.push({type:'key'}) }
  if(here(s)===f.door&&s.dir===f.gate&&s.gate<1){
    if(s.key){
      if(!s.gate) s.events.push({type:'gate'})
      s.gate=Math.min(1,s.gate+STEP/1.1)
    }else if(!s.locked){ s.locked=1; s.events.push({type:'locked'}) }
  }else if(here(s)!==f.door) s.locked=0
}

// One sixtieth of a second. walk is 1 forward, -1 back, 0 still. Nothing moves until the first call.
export function step(s,walking=0){
  if(s.phase==='ready') s.phase='running'
  if(s.phase!=='running') return
  s.time+=STEP
  s.safe=Math.max(0,s.safe-STEP)
  s.moved=0
  if(s.away){
    // Past the open door the fox keeps walking on its own until the next floor.
    const [dx,dz]=dirs[s.maze.gate]
    s.away+=STEP
    s.x+=dx*WALK*STEP*.6
    s.z+=dz*WALK*STEP*.6
    if(s.away<LEAVE) return
    if(s.floor===FLOORS){
      gain(s,'crown',1000)
      gain(s,'spare',s.hearts*200)
      s.phase='won'
      s.events.push({type:'won'})
    }else{ enter(s,s.floor+1); s.events.push({type:'floor',n:s.floor}) }
    return
  }
  // Knocked back by the boulder, the fox walks again only when told anew: the boulder may be resting right there.
  if(walking===s.halt) walking=0
  else s.halt=0
  s.walking=walking
  if(!walking) s.wait=null
  if(walking) walk(s,walking)
  if(here(s)!==s.at){ s.at=here(s); s.corner=-1; s.heading=walking<0?(s.dir+2)%4:s.dir }
  if(s.wait&&here(s)===s.wait.cell){
    const [dx,dz]=dirs[s.dir],p=cell(s.maze,s.wait.cell)
    if((s.x-p.x)*dx+(s.z-p.z)*dz>=WALL-1e-6){ const {by}=s.wait; s.dir=(s.dir+by+4)%4; s.turns+=by; s.wait=null; s.events.push({type:'turn',by}) }
  }
  bend(s)
  const i=here(s),p=cell(s.maze,i)
  if(i===s.maze.door&&s.gate>=1){
    const [dx,dz]=dirs[s.maze.gate]
    if((s.x-p.x)*dx+(s.z-p.z)*dz>.3){ s.away=STEP; s.events.push({type:'leave'}); return }
  }
  if(!s.traps.some(t=>t.cells.includes(i))) s.last=i
  look(s)
  traps(s)
  if(s.phase==='running') collect(s)
}
// Where there is something to choose: not at a bend the fox takes by itself, nor back the way it just came.
export function sides(s){
  if(s.away) return {left:false,right:false,front:false,back:false}
  const i=here(s),own=plain(s),side=by=>!own&&!(s.bent?.cell===i&&echo(s,by))&&ahead(s,i,(s.dir+by+4)%4),left=side(-1),right=side(1),front=ahead(s,i,s.dir)
  // At a dead end the way on is back.
  return {left,right,front,back:!own&&!left&&!right&&!front&&!(s.key&&i===s.maze.door&&s.dir===s.maze.gate)}
}
