// Floors of the maze: which walls stand, where the key, door, treasure and traps go. No screen code in here.
export const FLOORS=5
export const dirs=[[0,-1],[1,0],[0,1],[-1,0]] // north, east, south, west: a turn to the right adds one
const back=d=>(d+2)%4
export function random(seed){
  return ()=>{
    seed=seed+0x6D2B79F5|0
    let t=Math.imul(seed^seed>>>15,1|seed)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
const plans=[
  {size:5,chests:1,traps:{spikes:3}},
  {size:6,chests:2,traps:{crumble:3,spikes:2}},
  {size:7,chests:2,traps:{darts:3,spikes:2,crumble:2}},
  {size:8,chests:3,traps:{boulder:1,darts:2,spikes:2,crumble:2}},
  {size:9,chests:3,traps:{boulder:2,darts:3,spikes:3,crumble:3}}]
const GEMS=3

export const at=(f,x,z)=>z*f.size+x
export const cell=(f,i)=>({x:i%f.size,z:Math.floor(i/f.size)})
// The cell one step away, or -1 outside the maze.
export function beside(f,i,d){
  const {x,z}=cell(f,i),nx=x+dirs[d][0],nz=z+dirs[d][1]
  return nx<0||nz<0||nx>=f.size||nz>=f.size?-1:at(f,nx,nz)
}
export const open=(f,i,d)=>Boolean(f.ways[i]>>d&1)
export const exits=(f,i)=>[0,1,2,3].filter(d=>open(f,i,d))
export function steps(f,from){
  const far=Array(f.ways.length).fill(-1),queue=[from]
  far[from]=0
  for(const i of queue) for(const d of exits(f,i)){
    const n=beside(f,i,d)
    if(far[n]<0){ far[n]=far[i]+1; queue.push(n) }
  }
  return far
}
// The shortest walk between two cells, both ends included.
export function route(f,from,to){
  const far=steps(f,to),path=[from]
  while(path.at(-1)!==to) path.push(exits(f,path.at(-1)).map(d=>beside(f,path.at(-1),d)).find(n=>far[n]===far[path.at(-1)]-1))
  return path
}
const straight=(f,i)=>{ const e=exits(f,i); return e.length===2&&e[1]===back(e[0]) }

function carve(size,r){
  const f={size,ways:Array(size*size).fill(0)},join=(i,d)=>{ const n=beside(f,i,d); f.ways[i]|=1<<d; f.ways[n]|=1<<back(d) }
  const active=[Math.floor(r()*size*size)],seen=new Set(active)
  // Mostly long halls, sometimes a branch from an older cell.
  while(active.length){
    const k=r()<.72?active.length-1:Math.floor(r()*active.length),i=active[k]
    const free=[0,1,2,3].filter(d=>{ const n=beside(f,i,d); return n>=0&&!seen.has(n) })
    if(!free.length){ active.splice(k,1); continue }
    const d=free[Math.floor(r()*free.length)],n=beside(f,i,d)
    join(i,d)
    seen.add(n)
    active.push(n)
  }
  // Loops: open some dead ends, so a way back is not always the way in.
  const ends=f.ways.map((_,i)=>i).filter(i=>exits(f,i).length===1)
  const keep=size+3
  for(let n=ends.length;n>keep;n--){
    const i=ends.splice(Math.floor(r()*ends.length),1)[0]
    if(exits(f,i).length>1) continue
    const walls=[0,1,2,3].filter(d=>!open(f,i,d)&&beside(f,i,d)>=0)
    if(walls.length) join(i,walls[Math.floor(r()*walls.length)])
  }
  return f
}

// Straight halls of four to six cells with a side way in between, where a boulder can roll and the fox can hide.
function halls(f){
  const found=[]
  for(let i=0;i<f.ways.length;i++) for(const d of [1,2]){
    if(!open(f,i,d)||open(f,i,back(d))) continue
    const cells=[i]
    while(open(f,cells.at(-1),d)) cells.push(beside(f,cells.at(-1),d))
    const side=cells.map(c=>exits(f,c).some(e=>e%2!==d%2))
    if(cells.length>=4&&cells.length<=6&&side.slice(1,-1).some(Boolean)) found.push({cells,dir:d})
  }
  return found
}

function furnish(f,n,r){
  const {chests,traps:wanted}=plans[n-1],all=f.ways.map((_,i)=>i),used=new Set()
  const pick=list=>list[Math.floor(r()*list.length)],take=i=>{ used.add(i); return i }
  const ends=all.filter(i=>exits(f,i).length===1)
  if(ends.length<3+chests||(wanted.boulder&&!halls(f).length)) return
  f.start=take(pick(ends))
  f.facing=exits(f,f.start)[0]
  const near=steps(f,f.start),free=()=>ends.filter(i=>!used.has(i))
  const best=(list,score)=>list.reduce((a,b)=>score(b)>score(a)?b:a)
  // The door is in the outer wall, so no hall runs behind it and the stairs beyond have room.
  const outer=free().filter(i=>beside(f,i,back(exits(f,i)[0]))<0)
  if(!outer.length) return
  f.door=take(best(outer,i=>near[i]))
  if(near[f.door]<f.size) return
  const gate=steps(f,f.door)
  f.key=take(best(free(),i=>Math.min(near[i],gate[i]*1.3)))
  if(gate[f.key]<f.size-1||near[f.key]<3) return
  // The door stands at the end of its hall, straight ahead of whoever walks in.
  f.gate=back(exits(f,f.door)[0])
  f.chests=[]
  for(let k=0;k<chests;k++){
    const i=take(pick(free()))
    f.chests.push({cell:i,dir:back(exits(f,i)[0]),holds:pick(['heart',50,100,150,200])})
  }
  // A heart in the first chest of the later floors keeps a hurt fox going.
  if(n>1) f.chests[0].holds='heart'
  f.traps=[]
  const quiet=i=>i===f.start||exits(f,f.start).some(d=>beside(f,f.start,d)===i)||i===f.door||i===f.key||f.chests.some(c=>c.cell===i)
  const crowded=i=>[0,1,2,3].some(d=>open(f,i,d)&&f.traps.some(t=>t.cells.includes(beside(f,i,d))))
  const taken=i=>f.traps.some(t=>t.cells.includes(i))
  for(let k=0;k<(wanted.boulder??0);k++){
    const roads=halls(f).filter(h=>!h.cells.some(i=>quiet(i)||taken(i)||crowded(i)))
    if(roads.length) f.traps.push({kind:'boulder',...pick(roads),phase:r()})
    else if(!k) return
  }
  const main=new Set([...route(f,f.start,f.key),...route(f,f.key,f.door)])
  for(const [kind,count] of Object.entries(wanted)){
    if(kind==='boulder') continue
    for(let k=0;k<count;k++){
      const spots=all.filter(i=>straight(f,i)&&!quiet(i)&&!taken(i)&&!crowded(i))
      // The first of each kind stands on the way everyone has to walk.
      const known=spots.filter(i=>main.has(i)),i=pick(k===0&&known.length?known:spots)
      if(i===undefined){ if(!k) return; break }
      f.traps.push({kind,cells:[i],dir:exits(f,i)[0],side:r()<.5?1:3,phase:r()})
    }
  }
  const room=all.filter(i=>!used.has(i)&&!f.traps.some(t=>t.cells.includes(i)))
  const corners=room.filter(i=>exits(f,i).length===1),rest=room.filter(i=>!corners.includes(i)&&i!==f.start&&near[i]>1)
  f.gems=[]
  while(f.gems.length<GEMS){
    const list=corners.length?corners:rest
    if(!list.length) return
    f.gems.push(list.splice(Math.floor(r()*list.length),1)[0])
  }
  // Coins lie in the middle of cells and halfway to the next one, never on a spike plate.
  f.coins=[]
  for(const i of rest) if(r()<.55){
    f.coins.push({cell:i,dir:-1})
    for(const d of [1,2]) if(open(f,i,d)&&r()<.5) f.coins.push({cell:i,dir:d})
  }
  if(f.coins.length<f.size) return
  f.torches=all.flatMap(i=>[0,1,2,3].filter(d=>!open(f,i,d)&&!(i===f.door&&d===f.gate)&&!f.chests.some(c=>c.cell===i&&c.dir===d)
    &&!f.traps.some(t=>t.kind==='darts'&&t.cells[0]===i)).filter(()=>r()<.17).map(d=>({cell:i,dir:d})))
  return f
}

// The same seed always builds the same floor, so a saved game can open it again.
export function build(seed,n){
  const r=random(Math.imul(seed,31)+n*7919|0)
  for(let k=0;k<400;k++){
    const f=furnish(carve(plans[n-1].size,r),n,r)
    if(f) return Object.assign(f,{n,seed})
  }
  throw Error(`no floor ${n} for seed ${seed}`)
}
