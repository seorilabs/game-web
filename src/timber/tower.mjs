// The rules of Wobble Timber. No drawing and no clock: the page calls tick sixty times a second.
import {forget,solid,step,turn} from './solid.mjs'

export const HALF=[.495,.3,1.5],RISE=.6,START=12
// Loose, ordinary and tight blocks. How hard one is to pull also depends on the weight above it.
const FRICTION=[.12,.24,.4],GRIP=[.35,.75]
// The tower rests once no block has gone farther than this in half a second.
const CALM=.012,WAIT=30,LONG=480,FALL=.36,FORCE=2600

const crossed=level=>level%2*Math.PI/2
export function create(random=Math.random){
  forget()
  const blocks=[]
  for(let level=0;level<START;level++) for(let slot=0;slot<3;slot++){
    const roll=random(),grip=roll<GRIP[0]?0:roll<GRIP[1]?1:2,o=slot-1,slip=(random()-.5)*.05,y=level*RISE+HALF[1]
    const b=solid(level%2?[slip,y,o]:[o,y,slip],crossed(level),HALF,FRICTION[grip])
    Object.assign(b,{id:blocks.length,level,slot,grip,rest:y,seed:random(),shade:random()})
    blocks.push(b)
  }
  const T={blocks,phase:'pick',moved:0,held:null,hold:null,aim:1,lower:false,fell:0,awake:true,still:0,time:0,knocks:[]}
  // The blocks sink a hair into each other under their weight; do that before anyone sees the tower.
  for(let i=0;i<200&&T.awake;i++) tick(T)
  return T
}
const top=T=>T.blocks.reduce((m,b)=>b===T.held&&T.phase!=='pull'?m:Math.max(m,b.level),0)
const floor=(T,level)=>T.blocks.filter(b=>b.level===level&&!(b===T.held&&T.phase!=='pull'))
export const floors=T=>top(T)+1
const finished=T=>{ const l=top(T);return floor(T,l).length===3?l:l-1 }

// Why a block may not be pulled, or null.
export const reason=(T,b)=>b.level>=finished(T)?'top':null
export function grab(T,b,end){
  if(T.phase!=='pick'||!b||!T.blocks.includes(b)||reason(T,b)) return false
  const s=end<0?-1:1
  T.held=b
  T.phase='pull'
  T.awake=true
  T.still=T.time=0
  for(const o of T.blocks) o.was=null
  // The hand moves along the block (out) and a little to its side.
  T.hold={from:[...b.p],out:[b.R[2]*s,b.R[8]*s],side:[-b.R[8]*s,b.R[2]*s],along:0,across:0,go:false}
  return true
}
export function drag(T,along,across){
  if(T.phase!=='pull'||T.hold.go||!Number.isFinite(along)||!Number.isFinite(across)) return
  T.hold.along=Math.max(-.4,Math.min(3.8,along))
  T.hold.across=Math.max(-.45,Math.min(.45,across))
}
const pulled=T=>{ const {from,out}=T.hold,p=T.held.p;return (p[0]-from[0])*out[0]+(p[2]-from[2])*out[1] }
// Past the middle the block would tip out by itself, so the hand finishes the pull. A quick flick counts where the
// finger got to, not the block that lags behind it.
export function release(T){
  if(T.phase!=='pull'||T.hold.go) return
  if(Math.max(pulled(T),Math.min(T.hold.along,pulled(T)+1.2))>1.4){ T.hold.go=true;T.hold.across=0;return }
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
  // Fingers carry the block's own weight and keep it from turning.
  const lift=Math.max(-3,Math.min(3,(from[1]-p[1]-S[i+7])*16))-S[i+1]
  S[i+1]+=Math.max(-90*h,Math.min(90*h,lift))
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
  Object.assign(b,{q:[...to.q],v:[0,-.4,0],w:[0,0,0],level:to.level,slot:to.slot,rest:to.p[1]})
  T.held=T.hold=null
  T.lower=false
  T.awake=true
  T.still=T.time=0
  for(const o of T.blocks) o.was=null
  return true
}

// How close the weight above each floor comes to the edge of what holds it: 0 is safe, 1 falls.
// A block being pulled counts as gone already, so the hand feels what its gap will do before it is too late.
// A floor with one side block gone, or with only its middle block, still has half a block to spare and reads .4.
export function danger(T){
  if(T.phase==='fall'||T.phase==='over') return 1
  const all=T.blocks.filter(b=>b!==T.held)
  let x=0,z=0,m=0,worst=0
  for(let l=top(T);l>=0;l--){
    const level=all.filter(b=>b.level===l)
    if(m){
      let near=1e9,far=-1e9,reach=1e9
      for(const c of level){
        const {R}=level[0],dx=x/m-c.p[0],dz=z/m-c.p[2],w=dx*R[0]+dz*R[6]
        near=Math.min(near,w-HALF[0]);far=Math.max(far,w+HALF[0]);reach=Math.min(reach,HALF[2]-Math.abs(dx*R[2]+dz*R[8]))
      }
      const spare=level.length?Math.min(-near,far,reach):0
      worst=Math.max(worst,spare>.5?(1.5-spare)*.4:1-spare*1.2)
    }
    for(const b of level){ x+=b.p[0];z+=b.p[2];m++ }
  }
  const lively=Math.max(...all.map(b=>Math.hypot(...b.v)))
  return Math.max(0,Math.min(1,worst+Math.min(.3,lively*.2)))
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
  step(bodies,{...T.phase==='fall'?{damp:0,rub:.12}:{},held:T.phase==='pull'?held:null,hand:T.phase==='pull'?hand.bind(T):null,knocks:T.knocks})
  // Far enough out, the block is in the hand even if it still brushes a neighbour.
  if(T.phase==='pull'&&pulled(T)>(held.free?2.7:3.3)){
    T.phase='carry'
    T.aim=[1,0,2].find(k=>slots(T)[k].free)
    T.still=T.time=0
  }
  if(T.phase==='fall'){ if(T.time>140){ T.phase='over';T.awake=false;T.fell=T.blocks.filter(b=>b.p[1]<b.rest-FALL).length } return true }
  // Any block that drops, other than the one in the hand, ends the round.
  if(bodies.some(b=>b!==held&&b.p[1]<b.rest-FALL)){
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
