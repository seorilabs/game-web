// A careful explorer for the tests: it looks ahead at the traps, waits when it has to, and takes every treasure.
import {beside,cell,dirs,exits,open,route} from '../src/foxfire/maze.mjs'
import {boulder,dart,here,spike,step,turn} from '../src/foxfire/rules.mjs'

const TICK=.05,PACE=18 // one cell takes 18 ticks
const sum=o=>o.rest+o.warn+(o.up??o.fire)
function ball(t,when){
  // Where a boulder will be, following the same rules in coarser steps.
  let {place,going,clock}=t,left=when
  const end=t.cells.length-1
  while(left>0){
    if(clock>0){ const w=Math.min(clock,left); clock-=w; left-=w; continue }
    const far=going>0?end-place:place,need=far/boulder.speed
    if(need>left) return place+going*boulder.speed*left
    left-=need
    place=going>0?end:0
    going*=-1
    clock=boulder.wait
  }
  return place
}
function safe(s,traps,x,z,when){
  return traps.every(t=>{
    const p=cell(s.maze,t.cells[0]),near=Math.max(Math.abs(x-p.x),Math.abs(z-p.z))
    if(t.kind==='boulder'){
      const at=ball(t,when),[dx,dz]=dirs[t.dir]
      return Math.hypot(p.x+dx*at-x,p.z+dz*at-z)>boulder.size+.2
    }
    if(near>.55) return true
    if(t.kind==='crumble') return near>.4||t.state==='rest'||(t.state==='shake'&&t.clock+when<.9)
    const o=t.kind==='spikes'?spike:dart
    const on=[-.2,0,.2].some(d=>((t.clock+when+d)%sum(o)+sum(o))%sum(o)>=o.rest+o.warn)
    return !on||(t.kind==='spikes'?near>.4:Math.abs(dirs[t.dir][0]?x-p.x:z-p.z)>.24)
  })
}
// Search through cells and time for the earliest safe arrival at the goal. The answer is its moves: directions, and -1 for each short wait.
// Of two ways to be somewhere at the same time it keeps the one that waits last, so there is time to spare at every trap.
export function plan(s,goal){
  // Traps never touch each other, so only the one in this cell or the next can hurt.
  const by=i=>s.traps.filter(t=>t.cells.includes(i)),from=here(s),at=[[{i:from,t:0,still:true}]],seen=new Map()
  for(let t=0;t<=500;t++) for(const q of at[t]??[]){
    if(q.i===goal){ const list=[]; for(let n=q;n.last;n=n.last) list.unshift(n.move); return list }
    const {x,z}=q.still?s:cell(s.maze,q.i),own=by(q.i),go=(i,t,move)=>{ const k=i+':'+t,way={move,last:q,still:q.still&&move===-1}; if(seen.has(k)) Object.assign(seen.get(k),way); else{ seen.set(k,{i,t,...way}); (at[t]??=[]).push(seen.get(k)) } }
    if(!own.some(t=>t.kind==='crumble')&&[0,1,2,3].every(k=>safe(s,own,x,z,(q.t+k)*TICK))) go(q.i,q.t+3,-1)
    for(const d of exits(s.maze,q.i)){
      const to=cell(s.maze,beside(s.maze,q.i,d)),dx=to.x-x,dz=to.z-z,pace=Math.round(Math.hypot(dx,dz)*PACE),near=[...own,...by(beside(s.maze,q.i,d)).filter(t=>!own.includes(t))]
      let clear=true
      for(let k=0;near.length&&k<=pace&&clear;k++) clear=safe(s,near,x+dx*k/pace,z+dz*k/pace,(q.t+k)*TICK)
      if(clear) go(beside(s.maze,q.i,d),q.t+pace,d)
    }
  }
  return [-1]
}
export function goals(s,greedy=true){
  const f=s.maze,list=[]
  if(greedy){
    f.gems.forEach((i,k)=>{ if(!s.gems[k]) list.push(i) })
    f.chests.forEach((c,k)=>{ if(!s.opened[k]) list.push(c.cell) })
  }
  if(!s.key) list.push(f.key)
  if(!list.length) return f.door
  return list.reduce((a,b)=>route(f,here(s),b).length<route(f,here(s),a).length?b:a)
}
// Plays one floor. careful: false walks straight through everything, the way a hurried player might.
export function explore(s,{careful=true,greedy=true,limit=400,each=()=>{}}={}){
  const floor=s.floor,until=s.time+limit
  let aim=-1,moves=[]
  const go=w=>{ step(s,w); each(s); s.events.length=0 }
  // Just after a bend the same turn counts as done, so a real change of mind takes a moment.
  const face=d=>{ while(s.dir!==d&&['ready','running'].includes(s.phase)){ const by=(d-s.dir+4)%4; turn(s,by===3?-1:by); if(s.dir!==d) go(0) } }
  while(['ready','running'].includes(s.phase)&&s.floor===floor){
    if(s.time>until) throw Error(`stuck on floor ${floor} of seed ${s.seed} at ${here(s)}`)
    if(s.away||s.halt){ go(0); continue }
    const i=here(s),goal=goals(s,greedy),chest=s.maze.chests.find((c,k)=>c.cell===i&&!s.opened[k])
    if(chest&&greedy){ face(chest.dir); go(1); continue }
    if(i===goal&&i===s.maze.door){ face(s.maze.gate); go(1); continue }
    if(i===goal){ go(1); continue }
    const path=route(s.maze,i,goal),firm=c=>!s.traps.some(t=>t.cells.includes(c))
    // Look no further than the last firm cell of the next twelve: far enough to get past any one trap.
    // It keeps to that cell until it gets there: from the next cell another way may look shorter, and it would go back and forth.
    if(aim<0||aim===i) aim=path.slice(1,13).findLast(firm)??goal
    // In the middle of a trap there is no time for second thoughts.
    if(firm(i)||!moves.length) moves=careful?plan(s,aim):[exits(s.maze,i).find(e=>beside(s.maze,i,e)===path[1])]
    const d=moves.shift()
    if(d<0){ for(let k=0;k<9;k++) go(0); continue }
    face(d)
    const next=beside(s.maze,i,d),p=cell(s.maze,next),hearts=s.hearts,near=s.maze.chests.some(c=>c.cell===next)?.3:open(s.maze,next,d)?.02:.105 // the fox stops short of a wall
    while(['ready','running'].includes(s.phase)&&s.hearts===hearts&&Math.hypot(s.x-p.x,s.z-p.z)>near&&open(s.maze,i,d)&&s.time<until) go(1)
  }
  return s
}
