export const troops=['foot','bow','cross','horse']
export const rosters={
 liu:['liu','guan','zhang','zhao','zhuge','huang','ma'],
 cao:['cao','dun','liao','xun','xu','dian','yuan'],
 sun:['sun','zhou','gai','xiang','gan','taishi','meng'],
 dong:['dong','lu','hua','li']
}
export const lords=['liu','cao','sun']
export const slots=n=>[Math.ceil(n/2)+1,[2,3,4,5,6,6,7,8][n-1]]
export const rank=n=>Math.ceil(n/2)
export const cell=n=>'ABCDEFGHIJ'[n%10]+(1+Math.floor(n/10))
export const piece=(id,pos)=>({id,pos,n:1})
export const sites=['탁현','사수관','합비','정군산','장판교','적벽','관도','호로관']
export function start(lord,seed){
 return {lord,seed,stage:1,gold:2,hearts:3,phase:'prepare',miss:0,round:1,
  army:[piece(lord,74),piece('foot',lord==='sun'?63:62),piece('bow',93)],shop:rosters[lord].slice(1,4)}
}

// Contiguous indices correspond to the three wooden miniature sheets.
export const roster={
 liu:['유비','Liu Bei',38,6,4], guan:['관우','Guan Yu',56,10], zhang:['장비','Zhang Fei',68,7], zhao:['조운','Zhao Yun',44,10],
 cao:['조조','Cao Cao',42,8,4], dun:['하후돈','Xiahou Dun',62,8], liao:['장료','Zhang Liao',49,10], xun:['순욱','Xun Yu',36,7,4],
 foot:['보병','Infantry',42,5], bow:['궁병','Archer',22,7,5], cross:['연노병','Repeater',24,5,3], horse:['기병','Cavalry',30,8],
 sun:['손권','Sun Quan',44,7,4], zhou:['주유','Zhou Yu',36,9,4], gai:['황개','Huang Gai',64,8], xiang:['손상향','Sun Shangxiang',36,11,4],
 dong:['동탁','Dong Zhuo',64,9,4], lu:['여포','Lü Bu',96,13], hua:['화웅','Hua Xiong',64,10], li:['이유','Li Ru',40,8,4],
 zhuge:['제갈량','Zhuge Liang',34,8,4], huang:['황충','Huang Zhong',32,10,6], ma:['마초','Ma Chao',48,9],
 xu:['허저','Xu Chu',70,7], dian:['전위','Dian Wei',58,9], yuan:['하후연','Xiahou Yuan',37,9,5],
 gan:['감녕','Gan Ning',48,10], taishi:['태사자','Taishi Ci',46,9,4], meng:['여몽','Lü Meng',52,8]
}
export function stats({id,n=1}){
 const [,,hp,attack,range=1]=roster[id],mult=(rank(n)+1)/2
 return {hp:Math.floor(hp*mult),attack:Math.floor(attack*mult),range}
}
const positions={
 liu:[[14,23,25,36,17],[32,5,29,16,37,20,2]],
 cao:[[14,24,36,17,33],[32,2,20,16,35,29,8]],
 sun:[[15,12,32,27,23],[33,8,39,24,36,1,20]],
 dong:[[14,35,33,17],[32,37,8,23,30,39,26,21]]
}
export function enemy(lord,stage){
 const rival=stage===8?'dong':({liu:['cao','sun'],cao:['liu','sun'],sun:['cao','liu']})[lord][(stage-1)%2]
 const [named,common]=positions[rival], [heroes,total]=slots(stage)
 const ids=rival==='dong'?[0,0,1,2,3,3,0,2]:[0,1,3,2,0,rival==='sun'?1:3,rival==='sun'?3:1]
 return [...named.slice(0,heroes).map((p,i)=>piece(rosters[rival][i],stage===1&&rival==='cao'&&i===1?5:p)),
  ...common.slice(0,total).map((p,i)=>piece(troops[ids[i]],p))]
}

function draw(s,paid){
 const owned=s.army.filter(p=>!troops.includes(p.id)&&p.id!==s.lord&&p.n<5).map(p=>p.id)
 const pool=rosters[s.lord].slice(1).filter(id=>!s.army.some(p=>p.id===id&&p.n===5))
 if(paid&&pool.every(id=>s.shop.includes(id)))return false
 const pick=list=>{
  s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0
  return list[Math.floor(s.seed/4294967296*list.length)]
 }
 const next=[]
 while(pool.length&&next.length<3){
  const id=pick(!next.length&&s.miss>=2&&owned.length?owned:pool)
  next.push(id)
  pool.splice(pool.indexOf(id),1)
 }
 if(paid&&pool.length&&next.every(id=>s.shop.includes(id)))next[2]=pick(pool)
 s.miss=!owned.length||next.some(id=>owned.includes(id))?0:s.miss+1
 s.shop=next
 return true
}
const between=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
export function legal(s,army){
 const [heroes,total]=slots(s.stage), named=new Set(),filled=new Set()
 let used=0,soldiers=0
 for(const p of army){
  if(!p||!between(p.pos,60,102)||filled.has(p.pos)||!between(p.n,1,5))return false
  filled.add(p.pos)
  if(troops.includes(p.id)){
   if(p.n!==1||p.pos>=100||++soldiers>total||army.filter(q=>q?.id===p.id).length>3)return false
   if(p.id==='horse'&&s.stage<2||p.id==='cross'&&s.stage<3)return false
  }else{
   if(!rosters[s.lord].includes(p.id)||named.has(p.id))return false
   if(p.id===s.lord&&(p.n!==1||p.pos>=100))return false
   if(p.pos<100&&++used>heroes)return false
   named.add(p.id)
  }
 }
 return named.has(s.lord)
}
export function valid(s){
 return !!s&&lords.includes(s.lord)&&between(s.stage,1,8)&&between(s.gold,0,15)&&between(s.hearts,0,3)
  &&between(s.seed,0,4294967295)&&between(s.round,1,10)&&between(s.miss,0,2)
  &&['prepare','combat','result','end'].includes(s.phase)
  &&(s.phase==='end'?s.hearts===0||s.stage===8:s.hearts>0)
  &&(!['result','end'].includes(s.phase)||typeof s.outcome?.won==='boolean')
  &&Array.isArray(s.army)&&s.army.length<=16&&legal(s,s.army)
  &&Array.isArray(s.shop)&&s.shop.length<=3&&s.shop.every((id,i)=>id===null||rosters[s.lord].slice(1).includes(id)&&s.shop.indexOf(id)===i)
}

// Only commit a full legal transition. UI previews call this on a copy.
export function act(s,action,arg,to){
 if(action==='settle'&&s.phase==='combat'){
  s.outcome=arg
  if(!arg.won)s.hearts--
  s.phase=!s.hearts||arg.won&&s.stage===8?'end':'result'
  const before=s.gold
  if(s.phase==='result')s.gold=Math.min(15,before+(arg.won?3:2))
  s.income=s.gold-before
  return true
 }
 if(action==='next'&&s.phase==='result'){
  if(s.outcome.won)s.stage++
  s.round++
  s.phase='prepare'
  delete s.outcome
  draw(s,false)
  return true
 }
 if(s.phase!=='prepare')return false
 if(action==='march'){s.phase='combat';return true}
 if(action==='roll'){
  if(!s.gold||!draw(s,true))return false
  s.gold--
  return true
 }
 const army=s.army.map(p=>({...p}))
 const from=army.find(p=>p.pos===arg), dest=army.find(p=>p.pos===to)
 if(action==='buy'){
  if(s.gold<2||!arg||!s.shop.includes(arg))return false
  const owned=army.find(p=>p.id===arg)
  if(owned)owned.n++
  else army.push(piece(arg,to))
 }else if(action==='troop'&&troops.includes(arg)){
  if(dest&&!troops.includes(dest.id))return false
  if(dest)dest.id=arg
  else army.push(piece(arg,to))
 }else if(action==='move'&&from&&arg!==to){
  from.pos=to
  if(dest)dest.pos=arg
 }else if(action==='sell'&&from)army.splice(army.indexOf(from),1)
 else return false
 if(!legal(s,army))return false
 if(action==='buy'){s.shop[s.shop.indexOf(arg)]=null;s.gold-=2}
 if(action==='sell'&&!troops.includes(from.id))s.gold=Math.min(15,s.gold+1)
 s.army=army
 return true
}

// Suggestions never spend gold. The player can use any other free cell.
export function suggested(s,id){
 const occupied=new Set(s.army.map(p=>p.pos))
 const owned=s.army.find(p=>p.id===id)
 if(owned&&!troops.includes(id))return owned.pos
 const prefer={guan:63,zhang:65,zhao:71,dun:s.stage===1?63:64,zhou:83,gai:63,horse:69,cross:85,foot:65,bow:97}
 const pos=prefer[id]??(stats({id}).range>1?87:67)
 const choices=Array.from({length:40},(_,i)=>i+60).filter(i=>!occupied.has(i))
 return choices.sort((a,b)=>Math.abs(a-pos)-Math.abs(b-pos))[0]
}

export function reinforce(s){
 const plan=['foot','bow','horse','cross','foot','bow','horse','cross'].slice(0,slots(s.stage)[1])
 const available=[...plan]
 for(const p of s.army){
  const index=available.indexOf(p.id)
  if(index>=0)available.splice(index,1)
 }
 let added=0
 for(const id of available)if(act(s,'troop',id,suggested(s,id)))added++
 return added
}

// Field capacity and the three-per-type limit are separate rules.
export function openSlots(s){
 let [heroes,soldiers]=slots(s.stage)
 for(const unit of s.army){
  if(troops.includes(unit.id))soldiers--
  else if(unit.pos<100)heroes--
 }
 return {heroes,soldiers}
}

// A star is a promise that the card can be placed on that empty square.
export function deployment(s,id){
 const {heroes,soldiers}=openSlots(s)
 if(troops.includes(id)){
  if(s.army.filter(p=>p.id===id).length>=3)return {mode:'limit'}
  if(!soldiers){
   const other=s.army.find(p=>troops.includes(p.id)&&p.id!==id)
   return other?{mode:'swap',pos:other.pos}:{mode:'same'}
  }
 }else{
  if(s.gold<2)return {mode:'poor'}
  if(s.army.some(p=>p.id===id))return {mode:'upgrade'}
  if(!heroes){
   const pos=[100,101,102].find(n=>!s.army.some(p=>p.pos===n))
   return pos?{mode:'bench',pos}:{mode:'full'}
  }
 }
 return {mode:'place',pos:suggested(s,id)}
}
