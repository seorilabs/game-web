// What happens in the maze, sixty steps a second. Lengths are in cells: the next cell is one away.
import {FLOORS,beside,build,cell,dirs,exits,open} from './maze.mjs'

export const STEP=1/60
export const HEARTS=3
export const HALF=.363 // half the width of a hall
// The fox is a circle with this radius in cells. It walks where it looks and slides along walls.
export const BODY=.17
export const TURN=1.9 // quarter turns in a second, with the key held down
const WALK=1.12,SIDE=.85,BACK=.75,SWING=8,REACH=.36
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
  Object.assign(s,{floor:n,maze:f,x,z,dir:f.facing,angle:f.facing,swing:0,spin:0,pace:[0,0],slip:0,moved:0,halt:false,safe:0,last:f.start,key:false,gate:0,away:0,
    gems:f.gems.map(()=>false),coins:f.coins.map(()=>false),opened:f.chests.map(()=>false),seen:new Set(),known:new Set(),locked:0,
    traps:f.traps.map(t=>({...t,clock:t.phase*(t.kind==='spikes'?total(spike):t.kind==='darts'?total(dart):1),state:'rest',place:0,going:1,...(t.kind==='boulder'?{clock:0}:{})}))})
  light(s)
}
export const here=s=>Math.round(s.z)*s.maze.size+Math.round(s.x)
const ahead=(s,i,d)=>open(s.maze,i,d)||(i===s.maze.door&&d===s.maze.gate&&s.gate>=1)
// The map shows cells the fox has stood in and those its lantern reached down the hall.
function light(s){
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

// Where the fox looks: angle counts quarter turns to the right without wrapping, dir is the nearest of the four ways.
export function aim(s,by){
  if(!['ready','running'].includes(s.phase)||s.away) return
  s.angle+=by
  s.dir=(Math.round(s.angle)%4+4)%4
}
// Turns by itself over the next moment: 2 is right around.
export function swing(s,by){ if(['ready','running'].includes(s.phase)&&!s.away){ s.swing+=by; s.events.push({type:'turn'}) } }
// The short way round from where the fox looks to one of the four ways, or to any angle.
export const toward=(s,angle)=>((angle-s.angle+2)%4+4)%4-2

const LOW=HALF,HIGH=1-HALF
// Pushed out of every wall and chest it touches, the fox slides along instead of sticking. The view keeps a little further away.
export function clear(s,x,z,body=BODY){
  const out=(px,pz,far)=>{ const dx=x-px,dz=z-pz,d=Math.hypot(dx,dz); if(d<far&&d>1e-9){ x=px+dx/d*far; z=pz+dz/d*far } }
  const box=(x0,x1,z0,z1)=>out(Math.min(x1,Math.max(x0,x)),Math.min(z1,Math.max(z0,z)),body)
  const i=here(s),c=cell(s.maze,i)
  // Walls come last: between a chest and a wall the wall holds.
  for(let k=0;k<6;k++){
    for(const o of s.maze.chests){ const p=cell(s.maze,o.cell),[dx,dz]=dirs[o.dir]; out(p.x+dx*.2,p.z+dz*.2,.42) }
    for(let d=0;d<4;d++) if(!ahead(s,i,d)){
      const [dx,dz]=dirs[d]
      if(dx) x=dx>0?Math.min(x,c.x+HALF-body):Math.max(x,c.x-HALF+body)
      else z=dz>0?Math.min(z,c.z+HALF-body):Math.max(z,c.z-HALF+body)
    }
    // The four posts between this cell and its neighbours.
    for(const [px,pz] of [[0,0],[-1,0],[0,-1],[-1,-1]]) box(c.x+px+LOW,c.x+px+HIGH,c.z+pz+LOW,c.z+pz+HIGH)
  }
  return [x,z]
}
// walk and side run from -1 to 1, forward and to the right. Starting and stopping take a tenth of a second.
// A held turn key slows the walk a little, so the curve is tight enough for these halls. The mouse needs no such help.
function move(s,walk,side){
  const long=Math.max(1,Math.hypot(walk,side))/(1-.3*Math.abs(s.spin)),want=[walk/long*(walk<0?BACK:1),side/long*SIDE],a=s.angle*Math.PI/2,sin=Math.sin(a),cos=Math.cos(a)
  want.forEach((v,k)=>{ s.pace[k]+=(v-s.pace[k])*.25; if(!v&&Math.abs(s.pace[k])<.02) s.pace[k]=0 })
  const [f,r]=s.pace
  if(!f&&!r){ s.slip=0; return }
  const mx=(sin*f+cos*r)*WALK*STEP,mz=(sin*r-cos*f)*WALK*STEP
  let [x,z]=clear(s,s.x+mx,s.z+mz)
  // Caught on the post beside an opening it walks straight at, the fox slips in: nobody hits a doorway to the inch while turning.
  // Only straight at: at more of a slant it may well mean the other way, and the wall alone decides.
  const i=here(s),wide=Math.abs(mx)>Math.abs(mz),[along,cross]=wide?[mx,mz]:[mz,mx],d=wide?(mx>0?1:3):mz>0?2:0,c=cell(s.maze,i),on=(wide?x-s.x:z-s.z)/along
  // It starts and ends softly, and is never faster than the walk itself.
  s.slip=ahead(s,i,d)&&Math.abs(cross/along)<.34?Math.max(0,Math.min(1,s.slip+(on<(s.slip?.95:.5)?.12:-.12))):0
  if(s.slip){
    const off=wide?c.z-s.z:c.x-s.x,by=Math.sign(off)*Math.min(Math.abs(off),Math.hypot(mx,mz)*.8*s.slip)
    ;[x,z]=clear(s,wide?x:s.x+by,wide?s.z+by:z)
  }
  s.moved=Math.hypot(x-s.x,z-s.z)
  s.x=x
  s.z=z
}

function traps(s){
  // Whoever is hit steps back to firm ground, and is not hit again while catching their breath.
  // Thrown where it no longer sees the trap, it is turned to face it: the way on is where it was.
  const back=(t,type='back')=>{
    const d=exits(s.maze,s.last).find(d=>t.cells.includes(beside(s.maze,s.last,d)))??s.dir,by=toward(s,d)
    if(!s.hearts&&type==='back') return
    Object.assign(s,{...cell(s.maze,s.last),pace:[0,0],swing:0})
    ;[s.x,s.z]=clear(s,s.x,s.z) // a chest may stand there
    if(Math.abs(by)>.6) aim(s,by)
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
            s.halt=true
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
      if(Math.hypot(p.x+dx*t.place-s.x,p.z+dz*t.place-s.z)<boulder.size+.12&&hurt(s,'boulder')){ s.halt=true; back(t) }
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
    if(s.opened[k]||!close(c.cell,-1,.45)||Math.abs(toward(s,c.dir))>.8) return
    s.opened[k]=true
    // A full set of hearts turns the spare one into points.
    if(c.holds==='heart'&&s.hearts<HEARTS){ s.hearts++; gain(s,'chest',0,{k,heart:true}) }
    else gain(s,'chest',c.holds==='heart'?100:c.holds,{k})
  })
  if(!s.key&&close(f.key)){ s.key=true; s.events.push({type:'key'}) }
  // Once it moves, the door opens all the way, wherever the fox looks.
  if(s.gate>0&&s.gate<1) s.gate=Math.min(1,s.gate+STEP/1.1)
  else if(here(s)===f.door&&s.dir===f.gate&&!s.gate){
    if(s.key){
      s.events.push({type:'gate'})
      s.gate=STEP/1.1
    }else if(!s.locked){ s.locked=1; s.events.push({type:'locked'}) }
  }else if(here(s)!==f.door) s.locked=0
}

// One sixtieth of a second. walk, side and spin run from -1 to 1: forward, to the right, and turning right. Nothing moves until the first call.
export function step(s,walk=0,side=0,spin=0){
  if(s.phase==='ready') s.phase='running'
  if(s.phase!=='running') return
  s.time+=STEP
  s.safe=Math.max(0,s.safe-STEP)
  s.moved=0
  if(s.away){
    // Past the open door the fox keeps walking on its own until the next floor, down the middle of the stairs.
    const [dx,dz]=dirs[s.maze.gate],p=cell(s.maze,s.maze.door)
    s.away+=STEP
    s.angle+=toward(s,s.maze.gate)*STEP*6
    s.x+=dx*WALK*STEP*.6+(dx?0:(p.x-s.x)*STEP*5)
    s.z+=dz*WALK*STEP*.6+(dz?0:(p.z-s.z)*STEP*5)
    if(s.away<LEAVE) return
    if(s.floor===FLOORS){
      gain(s,'crown',1000)
      gain(s,'spare',s.hearts*200)
      s.phase='won'
      s.events.push({type:'won'})
    }else{ enter(s,s.floor+1); s.events.push({type:'floor',n:s.floor}) }
    return
  }
  // A light press turns a little, a long one keeps turning.
  s.spin+=(spin-s.spin)*.22
  if(!spin&&Math.abs(s.spin)<.02) s.spin=0
  const swung=Math.sign(s.swing)*Math.min(Math.abs(s.swing),SWING*STEP)
  s.swing-=swung
  if(s.spin||swung) aim(s,s.spin*TURN*STEP+swung)
  // Thrown back by a boulder or a fall, the fox walks again only when told anew: the boulder may be resting right there, and the hole is still open.
  if(!walk&&!side) s.halt=false
  move(s,s.halt?0:walk,s.halt?0:side)
  const i=here(s),p=cell(s.maze,i)
  if(i===s.maze.door&&s.gate>=1){
    const [dx,dz]=dirs[s.maze.gate]
    if((s.x-p.x)*dx+(s.z-p.z)*dz>.3){ s.away=STEP; s.events.push({type:'leave'}); return }
  }
  if(!s.traps.some(t=>t.cells.includes(i))) s.last=i
  light(s)
  traps(s)
  if(s.phase==='running') collect(s)
}
