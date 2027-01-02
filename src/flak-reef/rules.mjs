// Flak Reef rules. No drawing, no clock and no browser here, so Node can play whole runs.
// Distances are in tiles, times in seconds. One step is DT.
export const W=16,H=10,DT=1/30,WAVES=30
export const SIZES=['small','medium','large']
// How much of its damage each ammunition does to small, medium and large creatures.
export const VERSUS={shot:[1,1,1],blast:[.5,1,1.5],wave:[1.5,1,.5]}
export const AMMO=['shot','blast','wave']

// Every route ends at the refinery. calm scales the creatures' health, because short routes are harder to hold. Gates open off the deck, at x=-1 or x=16.
export const MAPS=[
  {id:'dawn',calm:.88,core:[14,8],rocks:[[7,6],[11,0],[0,6],[6,9]],routes:[
    [[-1,1],[13,1],[13,4],[2,4],[2,8],[14,8]]]},
  {id:'spiral',calm:1.07,core:[8,5],rocks:[[0,0],[15,5],[0,9],[12,4]],routes:[
    [[-1,1],[13,1],[13,8],[2,8],[2,3],[10,3],[10,6],[5,6],[5,5],[8,5]]]},
  {id:'twin',calm:.72,core:[14,1],rocks:[[1,0],[1,9],[8,0],[14,6]],routes:[
    [[-1,2],[4,2],[4,5],[9,5],[9,8],[12,8],[12,4],[14,4],[14,1]],
    [[-1,8],[4,8],[4,5],[9,5],[9,2],[12,2],[12,4],[14,4],[14,1]]]}
]

export const TURRETS={
  gun:{ammo:'shot',cost:50,from:0,time:1.4,range:[2.5,2.7,2.9],dmg:[6.5,12,20],cd:[.22,.21,.2],
    specs:['twin','pierce'],gas:6},
  pulse:{ammo:'wave',cost:80,from:0,time:1.8,range:[1.8,2,2.2],dmg:[16,30,54],cd:[.95,.9,.85],
    specs:['wide','resonance'],gas:7},
  missile:{ammo:'blast',cost:100,from:2,time:2.2,range:[4.2,4.5,4.8],dmg:[44,82,142],cd:[1.45,1.4,1.35],
    specs:['salvo','warhead'],gas:8},
  cryo:{ammo:'shot',cost:70,from:3,time:1.8,range:[2.3,2.5,2.7],dmg:[5,9,15],cd:[.5,.45,.4],slow:[.3,.37,.44],
    specs:['freeze','fog'],gas:7},
  radar:{ammo:null,cost:90,from:6,time:2,range:[2.6,2.9,3.2],aura:[.08,.12,.16],
    specs:['control','watch'],gas:7},
  rail:{ammo:'shot',cost:200,from:8,time:2.8,range:[5.2,5.5,5.8],dmg:[72,134,228],cd:[2.7,2.6,2.5],
    specs:['overdrive','harpoon'],gas:10}
}
export const KINDS=Object.keys(TURRETS)
export const MODES=['first','strong','near']

export const FOES={
  ray:{size:0,hp:1,speed:1.5,bite:1,pay:1,r:.3},
  needle:{size:0,hp:.72,speed:2.5,bite:1,pay:1,r:.26},
  jelly:{size:1,hp:1.9,speed:1.2,bite:1,pay:1.7,r:.38},
  polyp:{size:0,hp:.45,speed:1.7,bite:1,pay:.25,r:.22},
  shell:{size:2,hp:4.2,speed:.95,bite:2,pay:3.6,r:.42,armor:1},
  squid:{size:1,hp:1.7,speed:1.55,bite:1,pay:2.2,r:.36,hidden:true},
  eel:{size:1,hp:2.6,speed:1.4,bite:2,pay:2.8,r:.36},
  lantern:{size:2,hp:3.4,speed:1.05,bite:2,pay:3.4,r:.42},
  whale:{size:2,hp:46,speed:.58,bite:10,pay:22,r:.95,armor:1.3,boss:true}
}
export const LEVELS={easy:{hp:.4,core:30},normal:{hp:1,core:20},hard:{hp:1.3,core:15}}

// The thirty waves: [creature, how many, seconds between them, seconds before the first].
const PLAN=[
  [['ray',8,.9]],
  [['ray',12,.7]],
  [['needle',8,.7],['ray',6,.8,3]],
  [['jelly',8,1.1]],
  [['ray',14,.45],['needle',8,.5,4]],
  [['shell',5,1.9],['ray',8,.6,2]],
  [['jelly',10,.8],['needle',10,.4,4]],
  [['shell',7,1.5],['jelly',6,1,3]],
  [['squid',9,1],['ray',12,.5,3]],
  [['whale',1,1],['ray',14,.7,4]],
  [['needle',26,.3]],
  [['squid',10,.8],['shell',6,1.5,2]],
  [['eel',7,1.5],['jelly',10,.8,2]],
  [['shell',12,1.1],['needle',12,.4,5]],
  [['ray',34,.26],['jelly',8,.9,3]],
  [['lantern',5,2],['jelly',14,.7,1]],
  [['squid',16,.6],['needle',12,.4,5]],
  [['eel',9,1.2],['shell',10,1.1,2]],
  [['lantern',6,1.8],['ray',34,.28,1]],
  [['whale',1,1],['shell',8,1.5,5],['squid',8,1,9]],
  [['needle',44,.2]],
  [['jelly',24,.45],['lantern',6,1.8,1]],
  [['shell',18,.8],['eel',8,1.3,2]],
  [['squid',24,.45],['ray',24,.4,2]],
  [['lantern',9,1.3],['shell',14,.9,1]],
  [['needle',34,.24],['eel',12,.9,2]],
  [['jelly',30,.36],['squid',16,.7,3]],
  [['shell',22,.7],['lantern',8,1.5,2]],
  [['ray',50,.18],['needle',30,.3,4],['eel',10,1.1,2]],
  [['whale',2,9],['lantern',6,2.4,6],['squid',16,.9,8],['shell',12,1.4,12]]
]
// After the thirtieth, the same crowds come back in a fixed order, always bigger.
const ENDLESS=[[['shell',24,.6],['lantern',9,1.4,1]],[['needle',60,.16],['eel',12,1,2]],[['squid',32,.35],['jelly',22,.5,2]],
  [['ray',70,.13],['lantern',8,1.5,2]],[['whale',2,7],['eel',12,1.1,3],['shell',14,1,8]]]
export const waveOf=n=>n<WAVES?PLAN[n]:ENDLESS[(n-WAVES)%ENDLESS.length]
export const firstOf=kind=>PLAN.findIndex(wave=>wave.some(([k])=>k===kind))
export const healthOf=(n,level='normal')=>{
  const late=Math.max(0,n-WAVES+1)
  return 21*(1+n*.19)*1.11**n*1.07**late*LEVELS[level].hp
}
export const armorOf=(kind,n)=>FOES[kind].armor?FOES[kind].armor*(2+Math.max(0,n-5)*.55):0
const purse=n=>62+n*13
export const clearPay=n=>24+n*3
export const gasPay=n=>3+Math.floor(n/5)+((n+1)%10?0:8)
export const MINER=[[110,16],[170,20],[250,26],[350,34],[480,44]] // price, extra crystals after every wave
export const ROBOTS=[160,340]
export const THAW=.7 // Seconds after a freeze before the same creature can freeze again, so many cryo turrets do not hold a swarm for good.
export const SPEC_TECH=3 // A specialization opens with this much research in the turret's own ammunition. Radar takes any.
export const TECH=10,BOOST=.33 // Research levels, and what each adds to the damage.
export const techCost=level=>4+level*2
const COUNTDOWN=25

const round=Math.round
const hyp=Math.hypot
export function random(s){ // mulberry32; the state lives in the run, so a saved run continues the same way.
  let t=s.seed=(s.seed+0x6D2B79F5)|0
  t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61)
  return ((t^t>>>14)>>>0)/4294967296
}

// Corners are rounded so that a shoal turns instead of snapping. Points are STEP apart.
const STEP=.1
function trace(points){
  const out=[]
  const line=(a,b)=>{
    const n=Math.max(1,round(hyp(b[0]-a[0],b[1]-a[1])/STEP))
    for(let i=0;i<n;i++)out.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])
  }
  let from=points[0]
  for(let i=1;i<points.length;i++){
    const at=points[i],next=points[i+1],before=points[i-1]
    if(!next){line(from,at);out.push(at);break}
    const u=[Math.sign(at[0]-before[0]),Math.sign(at[1]-before[1])],v=[Math.sign(next[0]-at[0]),Math.sign(next[1]-at[1])],r=.45
    const a=[at[0]-u[0]*r,at[1]-u[1]*r],b=[at[0]+v[0]*r,at[1]+v[1]*r]
    line(from,a)
    for(let k=0;k<7;k++){const t=k/7;out.push([0,1].map(j=>(1-t)*(1-t)*a[j]+2*t*(1-t)*at[j]+t*t*b[j]))}
    from=b
  }
  let d=0
  return out.map((p,i)=>{
    const q=out[Math.min(i+1,out.length-1)],o=out[Math.max(i-1,0)]
    if(i)d+=hyp(p[0]-o[0],p[1]-o[1])
    return {x:p[0],y:p[1],a:Math.atan2(q[1]-o[1],q[0]-o[0]),d}
  })
}
const worlds=MAPS.map(map=>{
  const grid=Array.from({length:H},()=>Array(W).fill('deck'))
  for(const route of map.routes)for(let i=1;i<route.length;i++){
    let [x,y]=route[i-1];const [u,v]=route[i]
    for(;;){if(grid[y]?.[x])grid[y][x]='lane';if(x===u&&y===v)break;x+=Math.sign(u-x);y+=Math.sign(v-y)}
  }
  for(const [x,y] of map.rocks)grid[y][x]='rock'
  grid[map.core[1]][map.core[0]]='core'
  return {...map,grid,tracks:map.routes.map(trace)}
})
export const world=s=>worlds[typeof s==='number'?s:s.map]
export const lengthOf=track=>track.at(-1).d
export function place(track,d,off=0){
  const last=track.length-1
  let i=Math.min(last,Math.max(0,Math.floor(d/track[last].d*last)))
  while(i<last&&track[i+1].d<=d)i++
  while(i>0&&track[i].d>d)i--
  const p=track[i],q=track[Math.min(last,i+1)],t=q.d>p.d?(d-p.d)/(q.d-p.d):0
  let turn=q.a-p.a;if(turn>Math.PI)turn-=2*Math.PI;if(turn<-Math.PI)turn+=2*Math.PI
  const a=p.a+turn*t
  return {x:p.x+(q.x-p.x)*t-Math.sin(a)*off,y:p.y+(q.y-p.y)*t+Math.cos(a)*off,a}
}

export function fresh({map=0,level='normal',seed=1}={}){
  const s={map,level,seed:seed|0,wave:0,phase:'prep',timer:null,clock:0,crystals:220,gas:0,core:LEVELS[level].core,
    turrets:[],foes:[],shots:[],spawns:[],robots:[],jobs:[],tech:{shot:0,blast:0,wave:0},miner:0,
    kills:0,leaks:0,earned:0,nextId:1,endless:false,events:[]}
  addRobot(s)
  return s
}
function addRobot(s){
  const [x,y]=world(s).core
  s.robots.push({x:x-.9-(s.robots.length%2)*.2,y:y-.7+s.robots.length*.45,home:[x-.9-(s.robots.length%2)*.2,y-.7+s.robots.length*.45],job:null,a:Math.PI})
}
const emit=(s,type,more={})=>{if(s.events.length<400)s.events.push({type,...more})}
export const at=(s,x,y)=>s.turrets.find(t=>t.x===x&&t.y===y)
export const canPlace=(s,x,y)=>world(s).grid[y]?.[x]==='deck'&&!at(s,x,y)
export const open=(s,kind)=>s.wave>=TURRETS[kind].from||s.endless

// What a turret can do at a level. Also used to show the next level before paying for it.
export function stats(s,t,level=t.level,spec=t.spec){
  const d=TURRETS[t.kind],i=Math.min(2,level-1),top=level>3
  const out={range:d.range[i],dmg:d.dmg?.[i]??0,cd:d.cd?.[i]??0,slow:d.slow?.[i]??0,aura:d.aura?.[i]??0,haste:0}
  if(top){
    out.dmg*=1.5
    if(spec==='twin')out.cd/=1.55
    if(spec==='pierce'){out.dmg*=1.22;out.pierce=true}
    if(spec==='wide')out.range+=.9
    if(spec==='resonance')out.weaken=.25
    if(spec==='salvo'){out.count=3;out.dmg*=.58}
    if(spec==='warhead'){out.splash=1;out.dmg*=.9}
    if(spec==='freeze'){out.freeze=.8;out.slow=.5}
    if(spec==='fog'){out.fog=true;out.slow=.5}
    if(spec==='overdrive')out.grow=.1
    if(spec==='harpoon'){out.range+=1;out.large=1.75}
    if(spec==='control'){out.haste=.22;out.aura=.2}
    if(spec==='watch'){out.range+=1.2;out.aura=.2;out.everywhere=true}
  }
  if(d.ammo)out.dmg*=1+BOOST*s.tech[d.ammo]
  return out
}
// Radars lift the turrets around them. Only the strongest one counts.
export function refresh(s){
  for(const t of s.turrets)t.st=stats(s,t)
  const radars=s.turrets.filter(t=>t.kind==='radar'&&t.ready&&t.off<=0)
  for(const t of s.turrets){
    if(t.kind==='radar')continue
    let aura=0,haste=0
    for(const r of radars)if(hyp(r.x-t.x,r.y-t.y)<=r.st.range){aura=Math.max(aura,r.st.aura);haste=Math.max(haste,r.st.haste)}
    t.boost=aura;t.st.dmg*=1+aura;t.st.cd/=1+haste
  }
}
export const upCost=t=>t.level<3?round(TURRETS[t.kind].cost*[.9,1.7][t.level-1]/5)*5:t.level===3?round(TURRETS[t.kind].cost*2.6/5)*5:0
export const upGas=t=>t.level===3?TURRETS[t.kind].gas:0
// The order a turret is waiting for. Repairs are not orders: a shocked turret can have one of each.
export const pending=(s,t)=>s.jobs.find(j=>j.id===t.id&&j.act!=='fix')
// What selling gives back: work that is not finished in full, the rest at three quarters.
export function refund(s,t){
  const job=pending(s,t),back=job?job.pay??t.spent:0
  return back+Math.floor((t.spent-back)*.75)
}

export function build(s,kind,x,y){
  const d=TURRETS[kind]
  if(ended(s)||!open(s,kind)||!canPlace(s,x,y)||s.crystals<d.cost)return null
  s.crystals-=d.cost
  const t={id:s.nextId++,kind,x,y,level:1,spec:null,mode:'first',spent:d.cost,ready:false,cool:0,off:0,a:-Math.PI/2,kills:0}
  s.turrets.push(t);s.jobs.push({id:t.id,act:'build',left:d.time,total:d.time,by:null})
  refresh(s);emit(s,'order',{x,y})
  return t
}
export const specOpen=(s,kind)=>(TURRETS[kind].ammo?[TURRETS[kind].ammo]:AMMO).some(a=>s.tech[a]>=SPEC_TECH)
export function upgrade(s,t,spec=null){
  if(ended(s)||!t.ready||t.level>3||pending(s,t)||s.crystals<upCost(t)||s.gas<upGas(t))return false
  if(t.level===3!==(TURRETS[t.kind].specs.includes(spec))||t.level===3&&!specOpen(s,t.kind))return false
  const pay=upCost(t),gas=upGas(t)
  s.crystals-=pay;s.gas-=gas;t.spent+=pay
  const time=TURRETS[t.kind].time*(t.level===3?1.8:1.2)
  s.jobs.push({id:t.id,act:'up',spec,pay,gas,left:time,total:time,by:null})
  emit(s,'order',{x:t.x,y:t.y})
  return true
}
export function sell(s,t){
  if(ended(s)||!s.turrets.includes(t))return 0
  const back=refund(s,t)
  s.gas+=pending(s,t)?.gas??0
  s.jobs=s.jobs.filter(j=>j.id!==t.id)
  for(const r of s.robots)if(r.job&&!s.jobs.includes(r.job))r.job=null
  s.turrets.splice(s.turrets.indexOf(t),1);s.crystals+=back
  refresh(s);emit(s,'sell',{x:t.x,y:t.y,n:back})
  return back
}
export function research(s,ammo){
  const level=s.tech[ammo]
  if(ended(s)||!(level<TECH)||s.gas<techCost(level))return false
  s.gas-=techCost(level);s.tech[ammo]++;refresh(s);emit(s,'tech')
  return true
}
export function mine(s){
  const next=MINER[s.miner]
  if(ended(s)||!next||s.crystals<next[0])return false
  s.crystals-=next[0];s.miner++;emit(s,'tech');return true
}
export function hire(s){
  const price=ROBOTS[s.robots.length-1]
  if(ended(s)||!price||s.crystals<price)return false
  s.crystals-=price;addRobot(s);emit(s,'tech');return true
}
export const income=s=>clearPay(s.wave)+MINER.slice(0,s.miner).reduce((n,m)=>n+m[1],0)
export const ended=s=>s.phase==='won'||s.phase==='lost'
export const earlyBonus=s=>s.timer===null?0:Math.floor(s.timer*(.5+s.wave*.06))

export function start(s){
  if(s.phase!=='prep')return false
  const bonus=earlyBonus(s),timer=s.timer
  s.crystals+=bonus;s.timer=null;s.phase='fight';s.clock=0
  const plan=waveOf(s.wave),routes=world(s).tracks.length
  const weight=plan.reduce((n,[kind,count])=>n+FOES[kind].pay*count,0)
  const each=purse(s.wave)/weight
  let turn=0
  s.spawns=plan.flatMap(([kind,count,gap,delay=0])=>Array.from({length:count},(_,i)=>({kind,at:delay+i*gap,route:0,pay:each*FOES[kind].pay})))
    .sort((a,b)=>a.at-b.at)
  for(const spawn of s.spawns)spawn.route=turn++%routes
  emit(s,'wave',{n:s.wave,bonus,timer})
  return true
}
function spawn(s,kind,route,pay,d=0){
  const f=FOES[kind],hp=f.hp*healthOf(s.wave,s.level)*world(s).calm*(f.boss&&s.wave>20?.8:1)
  s.foes.push({id:s.nextId++,kind,route,d,off:f.boss?0:(random(s)-.5)*.56,hp,max:hp,pay,armor:armorOf(kind,s.wave),size:f.size,
    slow:0,slowFor:0,frozen:-THAW,weak:0,tick:random(s)*2+1.5,seen:!f.hidden,calls:f.boss?2:0,x:-9,y:-9,a:0,hit:0})
  const e=s.foes.at(-1);move(s,e,0)
  return e
}
function move(s,f,dt){
  f.slowFor-=dt;f.frozen-=dt;f.weak-=dt;f.hit-=dt
  if(f.slowFor<=0)f.slow=0
  const boss=FOES[f.kind].boss
  f.d+=dt*FOES[f.kind].speed*(f.frozen>0?0:1-f.slow*(boss?.5:1))
  const track=world(s).tracks[f.route],end=lengthOf(track)
  const p=place(track,Math.min(f.d,end),f.off*Math.min(1,(end-f.d)/2))
  f.x=p.x;f.y=p.y;f.a=p.a;f.to=end-f.d
}
function hurt(s,f,dmg,ammo,t,pierce=false){
  if(f.hp<=0)return 0
  let n=dmg*VERSUS[ammo][f.size]*(f.size===2?t?.st.large??1:1)*(f.weak>0?1.25:1)
  if(!pierce)n=Math.max(n*.2,n-f.armor)
  f.hp-=n;f.hit=.08
  if(f.hp<=0)kill(s,f,t)
  return n
}
function kill(s,f,t){
  s.kills++;if(t)t.kills++
  s.earned+=f.pay
  const whole=Math.floor(s.earned);s.crystals+=whole;s.earned-=whole
  emit(s,'kill',{x:f.x,y:f.y,kind:f.kind,a:f.a,n:whole})
  if(f.kind==='jelly')for(const side of [-.25,.25]){
    const p=spawn(s,'polyp',f.route,f.pay*.15,Math.max(0,f.d+side));p.off=side
  }
}
const inRange=(t,f)=>hyp(f.x-t.x,f.y-t.y)<=t.st.range+FOES[f.kind].r*.5
const targetable=f=>f.hp>0&&f.seen&&f.x>-.9
function pick(s,t,skip=[]){
  let best=null,score=-Infinity
  for(const f of s.foes){
    if(!targetable(f)||skip.includes(f)||!inRange(t,f))continue
    let v=t.mode==='strong'?f.hp*1000-f.to:t.mode==='near'?-hyp(f.x-t.x,f.y-t.y):-f.to
    if(t.kind==='cryo'&&f.slow>=t.st.slow)v-=1e6 // Spread the cold before repeating it.
    if(v>score){score=v;best=f}
  }
  return best
}
function chill(f,slow,time){if(slow>=f.slow){f.slow=slow;f.slowFor=time}}
function fire(s,t){
  const st=t.st
  if(t.kind==='pulse'){
    const near=s.foes.filter(f=>targetable(f)&&inRange(t,f))
    if(!near.length)return false
    for(const f of near){if(st.weaken)f.weak=2;hurt(s,f,st.dmg,'wave',t)}
    emit(s,'pulse',{x:t.x,y:t.y,r:st.range,spec:t.spec});return true
  }
  if(t.kind==='cryo'&&st.fog){
    const near=s.foes.filter(f=>targetable(f)&&inRange(t,f))
    if(!near.length)return false
    for(const f of near){chill(f,st.slow,.9);hurt(s,f,st.dmg*.55,'shot',t)}
    emit(s,'fog',{x:t.x,y:t.y,r:st.range});return true
  }
  const f=pick(s,t)
  if(!f)return false
  t.a=Math.atan2(f.y-t.y,f.x-t.x)
  if(t.kind==='gun'){
    emit(s,'gun',{x:t.x,y:t.y,u:f.x,v:f.y,spec:t.spec});hurt(s,f,st.dmg,'shot',t,st.pierce)
  }else if(t.kind==='cryo'){
    chill(f,st.slow,1.3);t.count=(t.count??0)+1
    if(st.freeze&&t.count%4===0)for(const g of s.foes)if(!FOES[g.kind].boss&&g.frozen<=-THAW&&targetable(g)&&hyp(g.x-f.x,g.y-f.y)<=1)g.frozen=st.freeze
    emit(s,'cryo',{x:t.x,y:t.y,u:f.x,v:f.y});hurt(s,f,st.dmg,'shot',t)
  }else if(t.kind==='missile'){
    const taken=[f]
    while(taken.length<(st.count??1)){const g=pick(s,t,taken);if(!g)break;taken.push(g)}
    for(let i=0;i<(st.count??1);i++){
      const g=taken[i%taken.length]
      s.shots.push({x:t.x,y:t.y,a:t.a+(i-((st.count??1)-1)/2)*.7,to:g,u:g.x,v:g.y,by:t,dmg:st.dmg,splash:st.splash,life:3})
    }
    emit(s,'launch',{x:t.x,y:t.y,a:t.a})
  }else if(t.kind==='rail'){
    const c=Math.cos(t.a),d=Math.sin(t.a),hits=[]
    for(const g of s.foes){
      if(!targetable(g))continue
      const u=(g.x-t.x)*c+(g.y-t.y)*d,v=Math.abs((g.y-t.y)*c-(g.x-t.x)*d)
      if(u>0&&u<=st.range+.3&&v<=.22+FOES[g.kind].r)hits.push([u,g])
    }
    // Every creature on the way takes some of the force, unless the rail is an overdrive.
    hits.sort((a,b)=>a[0]-b[0]).forEach(([,g],i)=>hurt(s,g,st.dmg*Math.max(.4,1+(st.grow??-.15)*Math.min(8,i)),'shot',t))
    emit(s,'rail',{x:t.x,y:t.y,a:t.a,r:st.range+.3})
  }
  return true
}
function fly(s,m){
  if(targetable(m.to)){m.u=m.to.x;m.v=m.to.y}
  const want=Math.atan2(m.v-m.y,m.u-m.x);let turn=want-m.a
  while(turn>Math.PI)turn-=2*Math.PI;while(turn<-Math.PI)turn+=2*Math.PI
  m.a+=Math.max(-.42,Math.min(.42,turn));m.life-=DT
  const speed=8.5*DT,gap=hyp(m.u-m.x,m.v-m.y)
  if(gap>speed*1.4&&m.life>0){m.x+=Math.cos(m.a)*speed;m.y+=Math.sin(m.a)*speed;return true}
  if(m.splash){
    for(const f of s.foes)if(targetable(f)&&hyp(f.x-m.u,f.y-m.v)<=m.splash+FOES[f.kind].r*.5)hurt(s,f,f===m.to?m.dmg:m.dmg*.6,'blast',m.by)
  }else if(targetable(m.to))hurt(s,m.to,m.dmg,'blast',m.by)
  emit(s,'burst',{x:m.u,y:m.v,r:m.splash??.35})
  return false
}
function work(s,r){
  if(r.job&&!s.jobs.includes(r.job))r.job=null
  if(!r.job){
    // Broken turrets first, then the oldest order.
    const free=s.jobs.filter(j=>!j.by&&!s.jobs.some(k=>k.by&&k.id===j.id))
    r.job=free.find(j=>j.act==='fix')??free[0]??null
    if(r.job)r.job.by=r
  }
  const t=r.job&&s.turrets.find(t=>t.id===r.job.id)
  const [x,y]=t?[t.x+.34,t.y+.34]:r.home,gap=hyp(x-r.x,y-r.y),speed=5.5*DT
  if(gap>.02)r.a=Math.atan2(y-r.y,x-r.x)
  if(gap>speed){r.x+=(x-r.x)/gap*speed;r.y+=(y-r.y)/gap*speed;r.busy=false;return}
  r.x=x;r.y=y;r.busy=Boolean(t)
  if(!t)return
  r.a=Math.atan2(t.y-r.y,t.x-r.x)
  r.job.left-=DT
  if(r.job.left>0)return
  const j=r.job
  s.jobs.splice(s.jobs.indexOf(j),1);r.job=null
  if(j.act==='build')t.ready=true
  if(j.act==='up'){t.level++;t.spec=j.spec}
  if(j.act==='fix')t.off=0
  refresh(s);emit(s,'done',{x:t.x,y:t.y,act:j.act,kind:t.kind,id:t.id})
}

// pace is how many times faster than the clock on the wall the run goes. The countdown always runs in real seconds.
export function step(s,pace=1){
  if(ended(s))return
  s.clock+=DT
  for(const r of s.robots)work(s,r)
  if(s.phase==='prep'){
    if(s.timer!==null&&(s.timer-=DT/pace)<=0){s.timer=0;start(s)}
    return
  }
  while(s.spawns.length&&s.spawns[0].at<=s.clock){const n=s.spawns.shift();spawn(s,n.kind,n.route,n.pay)}
  for(const f of s.foes)move(s,f,DT)
  const radars=s.turrets.filter(t=>t.kind==='radar'&&t.ready&&t.off<=0),everywhere=radars.some(t=>t.st.everywhere)
  for(const f of s.foes)if(FOES[f.kind].hidden)f.seen=everywhere||radars.some(t=>inRange(t,f))
  for(const f of s.foes){
    if(f.hp<=0)continue
    if(f.to<=0){
      s.core=Math.max(0,s.core-FOES[f.kind].bite);s.leaks++;f.hp=0
      emit(s,'leak',{x:f.x,y:f.y,n:FOES[f.kind].bite})
      if(!s.core){s.phase='lost';emit(s,'lost');return}
      continue
    }
    if(f.calls&&f.hp<f.max*f.calls/3){ // A wounded whale lets out the rays riding under it.
      f.calls--
      for(let i=0;i<6;i++){const r=spawn(s,'ray',f.route,0,Math.max(0,f.d-.9+i*.3));r.off=(i%2?.3:-.3)}
      emit(s,'call',{x:f.x,y:f.y})
    }
    if(f.kind!=='eel'&&f.kind!=='lantern'||f.frozen>0)continue
    f.tick-=DT
    if(f.tick>0)continue
    if(f.kind==='lantern'){
      f.tick=1.2
      const near=s.foes.filter(g=>g!==f&&g.hp>0&&g.hp<g.max&&hyp(g.x-f.x,g.y-f.y)<1.7)
      for(const g of near)g.hp=Math.min(g.max,g.hp+g.max*(FOES[g.kind].boss?.006:.06))
      if(near.length)emit(s,'heal',{x:f.x,y:f.y})
    }else{
      f.tick=.4
      const prey=s.turrets.filter(t=>t.ready&&t.off<=0&&hyp(t.x-f.x,t.y-f.y)<1.9).sort((a,b)=>hyp(a.x-f.x,a.y-f.y)-hyp(b.x-f.x,b.y-f.y))[0]
      if(prey){
        f.tick=4.5;prey.off=12;refresh(s)
        s.jobs.push({id:prey.id,act:'fix',left:1,total:1,by:null})
        emit(s,'zap',{x:f.x,y:f.y,u:prey.x,v:prey.y})
      }
    }
  }
  for(const t of s.turrets){
    if(t.off>0&&(t.off-=DT)<=0){t.off=0;s.jobs=s.jobs.filter(j=>!(j.id===t.id&&j.act==='fix'));refresh(s)}
    if(!t.ready||t.off>0||t.kind==='radar')continue
    t.cool-=DT
    if(t.cool<=0)t.cool=fire(s,t)?Math.max(0,t.cool+t.st.cd):0
  }
  s.shots=s.shots.filter(m=>fly(s,m))
  s.foes=s.foes.filter(f=>f.hp>0)
  if(!s.foes.length&&!s.spawns.length)settle(s)
}
function settle(s){
  const pay=income(s),gas=gasPay(s.wave)
  s.crystals+=pay;s.gas+=gas;s.shots=[]
  emit(s,'clear',{n:s.wave,pay,gas})
  s.wave++
  if(s.wave===WAVES&&!s.endless){s.phase='won';emit(s,'won');return}
  s.phase='prep';s.timer=COUNTDOWN
}
export function goOn(s){ // Keep defending after the thirtieth wave.
  if(s.phase!=='won')return false
  s.endless=true;s.phase='prep';s.timer=null;return true
}
export const stars=(level,core)=>core>=LEVELS[level].core*.9?3:core>=LEVELS[level].core*.5?2:1

// A run is saved while nothing is flying: turrets, orders and money, no positions.
export function pack(s){
  return {v:1,map:s.map,level:s.level,seed:s.seed,wave:s.wave,crystals:s.crystals,gas:s.gas,core:s.core,tech:{...s.tech},miner:s.miner,
    robots:s.robots.length,kills:s.kills,leaks:s.leaks,earned:s.earned,endless:s.endless,timer:s.timer===null?null:round(s.timer*10)/10,
    turrets:s.turrets.map(({id,kind,x,y,level,spec,mode,spent,ready,kills})=>({id,kind,x,y,level,spec,mode,spent,ready,kills})),
    jobs:s.jobs.filter(j=>j.act!=='fix').map(({id,act,spec,pay,gas})=>({id,act,spec:spec??null,pay,gas}))}
}
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
export function unpack(r){
  try{
    if(r?.v!==1||!int(r.map,0,MAPS.length-1)||!LEVELS[r.level]||!int(r.seed,-2147483648,2147483647)||!int(r.wave,0,9999)||
      !int(r.crystals,0,1e9)||!int(r.gas,0,1e9)||!int(r.core,1,LEVELS[r.level].core)||!AMMO.every(a=>int(r.tech[a],0,TECH))||
      !int(r.miner,0,MINER.length)||!int(r.robots,1,ROBOTS.length+1)||!int(r.kills,0,1e9)||!int(r.leaks,0,1e9)||
      !(r.earned>=0&&r.earned<1)||!(r.timer===null||Number.isFinite(r.timer)&&r.timer>=0&&r.timer<=COUNTDOWN)||typeof r.endless!=='boolean'||r.endless!==r.wave>=WAVES)return null
    const s=fresh(r)
    Object.assign(s,{wave:r.wave,crystals:r.crystals,gas:r.gas,core:r.core,tech:{shot:r.tech.shot,blast:r.tech.blast,wave:r.tech.wave},
      miner:r.miner,kills:r.kills,leaks:r.leaks,earned:r.earned,endless:r.endless,timer:r.timer})
    while(s.robots.length<r.robots)addRobot(s)
    for(const t of r.turrets){
      const d=TURRETS[t.kind]
      if(!d||!canPlace(s,t.x,t.y)||!int(t.level,1,4)||(t.level===4)!==d.specs.includes(t.spec)||!MODES.includes(t.mode)||
        !int(t.spent,0,1e6)||typeof t.ready!=='boolean'||!int(t.id,1,1e9)||s.turrets.some(u=>u.id===t.id)||!int(t.kills,0,1e9))return null
      s.turrets.push({id:t.id,kind:t.kind,x:t.x,y:t.y,level:t.level,spec:t.spec??null,mode:t.mode,spent:t.spent,ready:t.ready,cool:0,off:0,a:-Math.PI/2,kills:t.kills})
      s.nextId=Math.max(s.nextId,t.id+1)
    }
    for(const j of r.jobs){
      const t=s.turrets.find(t=>t.id===j.id),d=t&&TURRETS[t.kind]
      if(!t||pending(s,t)||(j.act==='build')===t.ready||j.act!=='build'&&(j.act!=='up'||t.level>3||(t.level===3)!==d.specs.includes(j.spec)||j.pay!==upCost(t)||j.gas!==upGas(t)))return null
      const time=d.time*(j.act==='build'?1:t.level===3?1.8:1.2)
      s.jobs.push({id:j.id,act:j.act,spec:j.spec??null,...(j.act==='up'?{pay:j.pay,gas:j.gas}:{}),left:time,total:time,by:null})
    }
    if(s.turrets.some(t=>!t.ready&&!pending(s,t)))return null
    refresh(s)
    return s
  }catch{return null}
}
