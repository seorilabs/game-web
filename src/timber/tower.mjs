// The rules of Wobble Timber. No drawing and no clock: the page calls tick sixty times a second.
import {forget,solid,step,turn} from './solid.mjs'

export const HALF=[.495,.3,1.5],RISE=.6,START=12
// Loose, ordinary and tight blocks. How hard one is to pull also depends on the weight above it.
const FRICTION=[.12,.24,.4],GRIP=[.35,.75]
// The tower rests once no block has gone farther than this in half a second.
const CALM=.012,WAIT=30,LONG=480,FALL=.36,FORCE=2600,LIFT=40

const crossed=level=>level%2*Math.PI/2
export function create(random=Math.random){
  forget()
  const blocks=[]
  for(let level=0;level<START;level++) for(let slot=0;slot<3;slot++){
    const roll=random(),grip=roll<GRIP[0]?0:roll<GRIP[1]?1:2,o=slot-1,slip=(random()-.5)*.05,y=level*RISE+HALF[1]
    const b=solid(level%2?[slip,y,o]:[o,y,slip],crossed(level),HALF,FRICTION[grip])
    Object.assign(b,{id:blocks.length,level,slot,grip,out:0,rest:y,seed:random(),shade:random()})
    blocks.push(b)
  }
  const T={blocks,phase:'pick',moved:0,held:null,last:null,hold:null,aim:1,lower:false,fell:0,awake:true,still:0,time:0,knocks:[]}
  // The blocks sink a hair into each other under their weight; do that before anyone sees the tower.
  for(let i=0;i<200&&T.awake;i++) tick(T)
  return T
}
const top=T=>T.blocks.reduce((m,b)=>b===T.held&&T.phase!=='pull'?m:Math.max(m,b.level),0)
const floor=(T,level)=>T.blocks.filter(b=>b.level===level&&!(b===T.held&&T.phase!=='pull'))
export const floors=T=>top(T)+1
const finished=T=>{ const l=top(T);return floor(T,l).length===3?l:l-1 }

// How tight a block sits now. Only weight makes a block tight, and just one floor lies on the highest that can be pulled:
// a tight block there would twist that light floor instead of sliding out under it.
export const grip=(T,b)=>b.level<finished(T)-1?b.grip:Math.min(b.grip,1)
// Why a block may not be pulled, or null.
export const reason=(T,b)=>b.level>=finished(T)?'top':null
// b.out is how far a block sticks out along its own axis, kept between pulls: three short pulls count like a long one.
export function grab(T,b,end){
  if(T.phase!=='pick'||!b||!T.blocks.includes(b)||reason(T,b)) return false
  const s=end<0?-1:1,far=b.out*s,out=[b.R[2]*s,b.R[8]*s]
  T.held=b
  b.friction=FRICTION[grip(T,b)]
  T.last=null
  T.phase='pull'
  T.awake=true
  T.still=T.time=0
  for(const o of T.blocks) o.was=null
  // The hand moves along the block (out) from its own place in the tower, and a little to its side.
  T.hold={s,far,from:[b.p[0]-out[0]*far,b.p[1],b.p[2]-out[1]*far],out,side:[-out[1],out[0]],along:far,across:0,go:false}
  return true
}
export function drag(T,along,across){
  if(T.phase!=='pull'||T.hold.go||!Number.isFinite(along)||!Number.isFinite(across)) return
  T.hold.along=Math.max(Math.min(-.4,T.hold.far),Math.min(3.8,T.hold.far+along))
  T.hold.across=Math.max(-.45,Math.min(.45,across))
}
const pulled=T=>{ const {from,out}=T.hold,p=T.held.p;return (p[0]-from[0])*out[0]+(p[2]-from[2])*out[1] }
// Past the middle the block would tip out by itself, so the hand finishes the pull. A finger that flicks counts where it
// got to, not the block that lags behind it; stopping by button counts the block alone.
export const MIDDLE=1.4
export const past=T=>T.phase==='pull'&&(T.hold.go||pulled(T)>MIDDLE)
export function release(T,flick=false){
  if(T.phase!=='pull'||T.hold.go) return
  const far=pulled(T)
  if((flick?Math.max(far,Math.min(T.hold.along,far+1.2)):far)>MIDDLE){ T.hold.go=true;T.hold.across=0;return }
  T.held.out=far*T.hold.s
  T.last=T.held
  T.held=T.hold=null
  T.phase='pick'
  T.still=T.time=0
}
function hand(S,i,h){
  const {from,out,side}=this.hold,p=this.held.p,most=FORCE*h*S[i+12]
  const want=[from[0]+out[0]*this.hold.along+side[0]*this.hold.across,0,from[2]+out[1]*this.hold.along+side[1]*this.hold.across]
  for(const k of [0,2]){
    const v=Math.max(-7,Math.min(7,(want[k]-p[k]-S[i+6+k])*16))-S[i+k]
    S[i+k]+=Math.max(-most,Math.min(most,v))
  }
  // Fingers carry little more than the block's own weight (gravity is 36), or they would lift the blocks on it off
  // their other supports and take them along. They also keep the block from turning.
  const lift=Math.max(-3,Math.min(3,(from[1]-p[1]-S[i+7])*16))-S[i+1]
  S[i+1]+=Math.max(-LIFT*h,Math.min(LIFT*h,lift))
  for(let k=3;k<6;k++) S[i+k]*=.88
}

// The three places above the highest finished floor, in the frame of that floor, which may have shifted.
export function slots(T){
  const l=finished(T),base=floor(T,l),R=base[1].R,mid=[0,1,2].map(k=>(base[0].p[k]+base[1].p[k]+base[2].p[k])/3)
  const taken=new Set(floor(T,l+1).map(b=>b.slot)),q=base[1].q
  // Turned a quarter to cross the floor below; always the same way round, so slot 0 stays on one side.
  const s=Math.SQRT1_2,turned=[q[0]*s-q[2]*s,q[1]*s+q[3]*s,q[2]*s+q[0]*s,q[3]*s-q[1]*s]
  return [0,1,2].map(slot=>({slot,free:!taken.has(slot),level:l+1,q:turned,
    p:mid.map((v,k)=>v+R[k*3+2]*(slot-1)*1.005+R[k*3+1]*(RISE+.015))}))
}
export function place(T,slot){
  if(T.phase!=='carry') return false
  const to=slots(T).find(s=>s.slot===slot)
  if(!to?.free) return false
  T.aim=slot
  T.lower=true
  T.phase='settle'
  return true
}
// Carries the block up beside the tower, across the top and down onto its place. True while it still has a way to go.
function carry(T){
  const b=T.held,to=slots(T).find(s=>s.slot===T.aim),high=to.p[1]+(T.lower?0:1)
  const over=Math.hypot(to.p[0]-b.p[0],to.p[2]-b.p[2]),rise=over>.4?to.p[1]+1-b.p[1]:high-b.p[1]
  const up=Math.max(-.07,Math.min(.3,rise)),go=over>.4&&rise>.5?0:Math.min(over,.3)
  b.p[1]+=up
  if(over) for(const k of [0,2]) b.p[k]+=(to.p[k]-b.p[k])/over*go
  const sign=b.q.reduce((d,v,k)=>d+v*to.q[k],0)<0?-1:1
  b.q=b.q.map((v,k)=>v+(to.q[k]*sign-v)*.2)
  const l=Math.hypot(...b.q)
  b.q=b.q.map(v=>v/l)
  turn(b)
  const left=Math.abs(high-b.p[1])+Math.hypot(to.p[0]-b.p[0],to.p[2]-b.p[2])>.004
  if(!T.lower||left) return left
  Object.assign(b,{q:[...to.q],v:[0,-.4,0],w:[0,0,0],level:to.level,slot:to.slot,out:0,rest:to.p[1]})
  T.held=T.hold=null
  T.lower=false
  T.awake=true
  T.still=T.time=0
  for(const o of T.blocks) o.was=null
  return true
}

// How close the weight above each floor comes to the edge of what holds it: 0 is safe, 1 falls.
// The block in the hand counts as gone already. So does one that is only looked at, given as gone with the end it would
// be pulled by: that tells what its gap, and the pull itself, would do before anyone touches it.
export function danger(T,gone=T.held,end=T.hold?.s??1){
  if(T.phase==='fall'||T.phase==='over') return 1
  const all=T.blocks.filter(b=>b!==gone),roof=finished(T)
  // On its way out a block drags at what lies on it and at what it lies on.
  const tug=gone&&!(gone===T.held&&T.phase!=='pull'),rub=tug?FRICTION[grip(T,gone)]:0,above=rub*(gone?.load??0),below=above+rub
  let x=0,z=0,m=0,least=1.5
  for(let l=top(T);l>=0;l--){
    const level=all.filter(b=>b.level===l)
    // The highest finished floor cannot lose a block, so it always holds what lies on it.
    if(l<roof) least=Math.min(least,level.length?spare(level,x/m,z/m):0)
    // Over a floor farther down, that drag tips the tower as if its weight had moved the same way.
    if(tug&&l<gone.level&&level.length){
      const y=gone.p[1]-level[0].p[1]-HALF[1],far=(above*(y+HALF[1])+below*(y-HALF[1]))/m*end
      least=Math.min(least,spare(level,x/m+gone.R[2]*far,z/m+gone.R[8]*far))
    }
    for(const b of level){ x+=b.p[0];z+=b.p[2];m++ }
  }
  // Half a block to spare, as with one side block gone, is still a steady floor.
  const lean=least>.5?(1.5-least)*.3:1-least*1.4,lively=Math.max(...all.map(b=>Math.hypot(...b.v)))
  return Math.max(0,Math.min(1,lean+Math.min(.3,lively*.2)))
}
// How far (x, z) lies inside the outline around the blocks of one floor, without what sticks out of the tower.
function spare(level,x,z){
  let least=1e9
  for(let k=0;k<24;k++){
    const u=Math.cos(k*Math.PI/12),v=Math.sin(k*Math.PI/12)
    let far=-1e9
    for(const {p,R,out} of level) for(const side of [-HALF[0],HALF[0]]) for(const end of [-1,1]){
      const e=end*Math.min(HALF[2],HALF[2]-end*out)
      far=Math.max(far,(p[0]-x+R[0]*side+R[2]*e)*u+(p[2]-z+R[6]*side+R[8]*e)*v)
    }
    least=Math.min(least,far)
  }
  return least
}

const inHand=T=>T.held&&T.phase!=='pull'
// One sixtieth of a second. False once nothing moves any more.
export function tick(T){
  T.knocks.length=0
  const moving=inHand(T)&&carry(T)
  if(!T.awake) return moving
  T.time++
  const {hold,held}=T
  if(hold?.go) hold.along=Math.min(3.8,Math.max(hold.along,pulled(T))+.06)
  const bodies=inHand(T)?T.blocks.filter(b=>b!==T.held):T.blocks
  // A tower that only leans on a lower floor would look unfinished, so a falling one is slippery.
  step(bodies,{...T.phase==='fall'?{damp:0,rub:.12}:T.phase==='over'?{damp:12}:{},held:T.phase==='pull'?held:null,hand:T.phase==='pull'?hand.bind(T):null,knocks:T.knocks})
  // Far enough out, the block is in the hand even if it still brushes a neighbour.
  if(T.phase==='pull'&&pulled(T)>(held.free?2.7:3.3)){
    T.phase='carry'
    T.aim=[1,0,2].find(k=>slots(T)[k].free)
    T.still=T.time=0
  }
  if(T.phase==='fall'){
    if(T.time>140){ T.phase='over';T.still=T.time=0;T.fell=T.blocks.filter(b=>b.p[1]<b.rest-FALL).length }
    return true
  }
  // The round is decided, but the last blocks still find their place.
  if(T.phase==='over'){
    T.still=T.blocks.every(b=>Math.hypot(...b.v)<.12&&Math.hypot(...b.w)<.12)?T.still+1:0
    if(T.still>20||T.time>600) T.awake=false
    return T.awake
  }
  const lost=bodies.filter(b=>b!==held&&b.p[1]<b.rest-FALL)
  // The block just pulled may tip out after the hand lets go. It is caught, not lost.
  if(T.phase==='pick'&&lost.length===1&&lost[0]===T.last){
    T.held=T.last
    T.phase='carry'
    T.aim=[1,0,2].find(k=>slots(T)[k].free)
    T.still=T.time=0
    return true
  }
  // Any other block that drops ends the round.
  if(lost.length){
    T.phase='fall'
    T.time=0
    // A block still in the hand drops with the rest.
    if(T.held) Object.assign(T.held,{v:[0,0,0],w:[0,0,0]})
    T.held=T.hold=null
    T.lower=false
    return true
  }
  if(T.phase==='pull'||++T.still<WAIT) return true
  T.still=0
  const calm=bodies.every(b=>b.was&&Math.abs(b.p[0]-b.was[0])+Math.abs(b.p[1]-b.was[1])+Math.abs(b.p[2]-b.was[2])<CALM)
  for(const b of bodies) b.was=[...b.p]
  if(!calm&&T.time<LONG) return true
  for(const b of bodies){ b.rest=b.p[1];b.v.fill(0);b.w.fill(0);b.was=null }
  T.awake=false
  if(T.phase==='settle'&&!T.held){ T.moved++;T.phase='pick' }
  return moving
}
