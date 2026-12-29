import {stats} from './army.mjs'

const row=n=>Math.floor(n/10), col=n=>n%10
export const distance=(a,b)=>Math.max(Math.abs(row(a)-row(b)),Math.abs(col(a)-col(b)))
const near=Array.from({length:100},(_,i)=>Array.from({length:100},(_,n)=>n).filter(n=>distance(i,n)===1))
const alive=u=>u.hp>0
const front=side=>side?10:-10

export function bonds(team,side){
 const loc=id=>team.find(p=>p.id===id&&p.pos<100)?.pos
 const liu=loc('liu'),cao=loc('cao'),zhou=loc('zhou'),gai=loc('gai'),d=front(side)
 if(col(liu)>0&&col(liu)<9&&[loc('guan'),loc('zhang')].every(p=>Math.abs(p-liu-d)===1))return ['liu','guan','zhang']
 if(cao+d===loc('dun'))return ['cao','dun']
 if(col(zhou)===col(gai)&&(gai-zhou)*d>0)return ['zhou','gai']
 return []
}

function deploy(team,side){
 const link=bonds(team,side)
 return team.filter(p=>p.pos<100).map(p=>{
  const st=stats(p),id=p.id
  const guard=(id==='foot'||link[0]==='cao'&&link.includes(id)?10:0)+
   (team.some(a=>a.id==='sun'&&distance(p.pos,a.pos)===1)?6:0)
  const shield=link[0]==='liu'&&link.includes(id)||['lu','hua'].includes(id)&&team.some(p=>p.id==='dong')?12:0
  return {...p,...st,side,guard,shield,max:st.hp,origin:p.pos,hits:0,
   fire:id==='zhou'&&link.length>0,cover:id==='cross'&&team.some(q=>q.id==='foot'&&p.pos+front(side)===q.pos),
   rider:['horse','zhao','ma'].includes(id),flank:['horse','zhao','gan'].includes(id)}
 })
}

// Shortest free route, truncated to this turn's movement allowance.
function route(u,to,occupied){
 const previous=new Int16Array(100).fill(-1), queue=[u.pos],forward=front(u.side)
 previous[u.pos]=u.pos
 for(let i=0;i<queue.length;i++){
  const a=queue[i]
  const next=near[a].filter(b=>previous[b]<0&&!occupied.has(b)
   &&!(occupied.has(row(a)*10+col(b))&&occupied.has(row(b)*10+col(a))))
  next.sort((a,b)=>(row(b)-row(a))*forward||Math.abs(col(a)-col(to))-Math.abs(col(b)-col(to))||a-b)
  for(const b of next){
   previous[b]=a
   if(distance(b,to)<=u.range){
    const path=[]
    for(let c=b;c!==u.pos;c=previous[c])path.unshift(c)
    return path.slice(0,u.rider?2:1)
   }
   queue.push(b)
  }
 }
 return []
}

function choose(u,enemies,occupied,tick){
 const usual=(a,b)=>distance(u.pos,a.pos)-distance(u.pos,b.pos)||
  (row(b.pos)-row(a.pos))*front(a.side)||col(a.pos)-col(b.pos)
 const canHit=v=>distance(u.pos,v.pos)<=u.range
 const taunt=enemies.find(v=>v.id==='zhang'&&tick<=u.taunted&&canHit(v))
 if(taunt)return taunt
 if(!u.hits&&u.flank){
  const rear=enemies.filter(v=>v.index===u.chase||(v.side?v.pos<20:v.pos>=80))
  rear.sort((a,b)=>Number(b.index===u.chase)-Number(a.index===u.chase)||
   Math.abs(col(a.pos)-col(u.origin))-Math.abs(col(b.pos)-col(u.origin))||usual(a,b))
  for(const v of rear)if(canHit(v)||route(u,v.pos,occupied).length){
   u.chase=v.index
   return v
  }
  u.chase=null
 }
 if(u.id==='xun'&&u.hits%2){
  const target=enemies.filter(canHit).sort((a,b)=>a.hp-b.hp||usual(a,b))[0]
  if(target)return target
 }
 return enemies.slice().sort(usual)[0]
}

function hit(from,to,n){
 to.damage+=n
 to.sources.push([from,n])
}

function strike(u,v,friends,foes,tick){
 const times=++u.hits
 const id=u.id,first=times===1,third=times%3===0
 const beside=foes.filter(w=>row(w.pos)===row(v.pos)&&Math.abs(w.pos-v.pos)===1)
 let amount=u.attack+(u.buff||0)
 u.buff=0
 if(id==='cross'){amount*=3;u.reload=tick+1}
 if(id==='hua'&&first)v.shield=0
 if(id==='zhao'&&first)amount+=10
 if(id==='gan'&&first)amount+=8
 if(id==='huang'&&distance(u.pos,v.pos)>=5)amount+=3
 if(id==='ma'&&u.charge)amount+=6
 if(id==='gai'&&u.hp*2<=u.max)amount+=6
 if(id==='taishi'&&distance(u.pos,v.pos)===1)amount+=5
 if(id==='xun'&&!(times%2))amount+=4
 if(id==='xiang'&&!(times%2))amount+=5
 if(id==='li'&&!(times%2))v.slow=tick+1
 if(id==='cao'&&third)for(const w of friends)if(row(w.pos)===row(u.pos))w.nextBuff=3
 if(id==='dian'&&third)u.shield+=8
 if(id==='meng'&&third)for(const w of friends)if(distance(u.pos,w.pos)===1)w.shield+=4
 if(id==='liao'&&third)for(const w of foes)if(w.pos===v.pos-front(v.side))hit(u,w,9)
 if(id==='zhuge'&&times%4===0)for(const w of foes)hit(u,w,5)
 if(id==='yuan'&&first||id==='guan'&&third)for(const w of beside)hit(u,w,first?5:7)
 if((id==='lu'||id==='zhou')&&third)for(const w of [v,...beside]){
  hit(u,w,id==='lu'?8:6)
  if(u.fire&&times===3){w.burn=tick+2;w.igniter=u}
 }
 hit(u,v,amount)
 u.action='attack'
 u.skill=amount!==u.attack||third&&['guan','lu','zhou','liao','dian','meng','cao'].includes(id)
  ||id==='zhuge'&&times%4===0||id==='yuan'&&first||id==='li'&&times%2===0||id==='hua'&&first
}

export function fight(ours,theirs,record=true){
 const units=[...deploy(ours,0),...deploy(theirs,1)]
 units.forEach((u,index)=>{u.index=index})
 const frames=[]
 function snap(){
  if(record)frames.push({units:units.map(({id,n,hp,max,shield,guard,pos,side,action,target,change,skill})=>
    ({id,n,hp,max,shield,guard,pos,side,action,target,change,skill}))})
 }
 snap()
 let first=null
 for(let tick=1;tick<=32;tick++){
  const live=units.filter(alive),teams=[live.filter(u=>!u.side),live.filter(u=>u.side)]
  const occupied=new Set(live.map(u=>u.pos))
  for(const u of units){
   u.damage=0;u.sources=[]
   if(u.burn>=tick)hit(u.igniter,u,5)
   u.change=0;u.action='idle';u.skill=false;u.target=null;u.path=[]
   if(u.id==='zhang'&&alive(u)&&!u.tauntUsed){
    const close=teams[1-u.side].filter(v=>distance(u.pos,v.pos)===1)
    if(close.length)u.tauntUsed=true
    for(const v of close)v.taunted=tick+1
   }
  }
  // Lock all targets before resolving paths. Attacks hit even if a target moved.
  const movers=[]
  for(const u of live){
   if(u.reload===tick)continue
   const foes=teams[1-u.side],v=choose(u,foes,occupied,tick)
   u.target=v.index
   if(distance(u.pos,v.pos)<=u.range)strike(u,v,teams[u.side],foes,tick)
   else if(!(u.cover&&tick<=2)&&u.slow!==tick)movers.push(u)
  }
  // Resolve direct and area hits together, never retaliate against retaliation.
  const counters=live.filter(u=>u.id==='dun').map(u=>[u,new Set(u.sources.map(([owner])=>owner))])
  for(const [u,attackers] of counters)for(const attacker of attackers)hit(u,attacker,3)
  movers.sort((a,b)=>(a.side-b.side)*(tick%2?1:-1)||a.origin-b.origin)
  for(const u of movers){
   u.path=route(u,units[u.target].pos,occupied)
   for(const n of u.path)occupied.add(n)
  }
  for(const u of live){
   u.charge=u.path.length===2
   if(u.path.length){u.pos=u.path.at(-1);u.action='walk'}
   if(u.nextBuff){u.buff=u.nextBuff;u.nextBuff=0}
   if(u.damage){
    const net=Math.max(0,u.damage-u.guard-(u.id==='xu'&&u.hp*2<=u.max?3:0))
    u.guard=0
    const blocked=Math.min(u.shield,net)
    u.shield-=blocked
    u.change=-Math.min(u.hp,net-blocked)
    u.hp+=u.change
    // Distribute actual health loss proportionally across simultaneous hits.
    for(const [source,n] of u.sources)source.total=(source.total||0)-u.change*n/u.damage
    if(!u.hp&&!u.side&&!first){
     const killer=u.sources.sort((a,b)=>b[1]-a[1])[0][0]
     first={id:u.id,by:killer?.id||null}
    }
   }
  }
  if(tick%3===0)for(const team of teams)if(team.some(u=>u.id==='liu'&&alive(u))){
   const v=team.filter(alive).sort((a,b)=>a.hp/a.max-b.hp/b.max||(row(b.pos)-row(a.pos))*front(a.side)||col(a.pos)-col(b.pos))[0]
   const amount=Math.min(8,v.max-v.hp)
   v.hp+=amount;v.change+=amount
  }
  snap()
  const us=teams[0].some(alive),them=teams[1].some(alive)
  if(!us||!them||tick===32){
   const best=units.filter(u=>!u.side).sort((a,b)=>(b.total||0)-(a.total||0))[0]
   return {frames,won:us&&!them,tick,first,timeout:us&&them,top:{id:best.id,damage:Math.round(best.total||0)}}
  }
 }
}
