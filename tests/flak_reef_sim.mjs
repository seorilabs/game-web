// node tests/flak_reef_sim.mjs [runs] [map] [level] [strategy]: plays Flak Reef with simple strategies to measure balance.
// Without a strategy it plays them all, each in its own process.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import * as R from '../src/flak-reef/rules.mjs'

// What each player buys: the share of its money that every turret gets, and how it uses gas.
export const PLANS={
  mixed:{gun:3,pulse:2,missile:3,cryo:1.2,rail:2,radar:1,tech:['shot','blast','wave'],smart:true},
  steel:{gun:3,cryo:1,rail:3.5,radar:1,tech:['shot'],smart:true},
  boom:{gun:1,pulse:2.5,missile:4,cryo:1,radar:1,tech:['blast','wave'],smart:true},
  greedy:{gun:3,pulse:2,missile:3,cryo:1.2,rail:2,radar:1,tech:['shot','blast','wave'],smart:true,mine:5},
  guns:{gun:1,tech:['shot']},
  unread:{gun:3,cryo:1,rail:3.5,radar:1,tech:[],smart:true},
  stubborn:{gun:1,missile:7,cryo:1,radar:1,tech:[],smart:true,mine:4},
  missiles:{gun:1,missile:4,tech:['blast']},
  blind:{gun:3,pulse:2,missile:3,cryo:1,rail:2,tech:['shot','blast','wave'],smart:true},
  careless:{gun:3,pulse:2,missile:3,cryo:1,rail:2,radar:1,tech:[]}
}
const cover=new Map()
function coverage(s,x,y,r){ // How much of the routes a turret would reach from here.
  const key=[s.map,x,y,r].join();if(cover.has(key))return cover.get(key)
  let n=0
  for(const track of R.world(s).tracks)for(const p of track)if(Math.hypot(p.x-x,p.y-y)<=r&&p.x>-.5)n++
  cover.set(key,n/R.world(s).tracks.length);return n/R.world(s).tracks.length
}
export function shop(s,plan,rand){
  for(let guard=0;guard<60;guard++){
    if(plan.mine>s.miner&&s.wave>=s.miner*2+1&&s.turrets.length>=4+s.miner*2&&R.mine(s))continue
    if(s.turrets.length>6&&s.robots.length<(s.wave>14?3:2)&&R.hire(s))continue
    const spent={};for(const k of R.KINDS)spent[k]=s.turrets.filter(t=>t.kind===k).reduce((n,t)=>n+t.spent,0)
    const wanted=R.KINDS.filter(k=>plan[k]&&R.open(s,k)).sort((a,b)=>spent[a]/plan[a]-spent[b]/plan[b])
    if(wanted.includes('radar')&&s.wave<7)wanted.splice(wanted.indexOf('radar'),1)
    const kind=wanted[0]
    if(!kind)return
    const mine=s.turrets.filter(t=>t.kind===kind&&t.ready&&t.level<4&&!R.pending(s,t)).sort((a,b)=>coverage(s,b.x,b.y,2.5)-coverage(s,a.x,a.y,2.5))
    const count=s.turrets.filter(t=>t.kind===kind).length
    const up=mine[0]
    if(up&&count>=2+s.wave/6&&(up.level<3||R.specOpen(s,kind)&&s.gas>=R.upGas(up))){
      if(s.crystals<R.upCost(up))return
      const specs=R.TURRETS[kind].specs
      R.upgrade(s,up,up.level===3?specs[Math.floor(rand()*2)]:null);continue
    }
    if(s.crystals<R.TURRETS[kind].cost)return
    let best=null,score=-1
    for(let y=0;y<R.H;y++)for(let x=0;x<R.W;x++)if(R.canPlace(s,x,y)){
      let v=plan.smart?coverage(s,x,y,R.TURRETS[kind].range[0]):rand()*(coverage(s,x,y,R.TURRETS[kind].range[0])>4?1:.01)
      if(kind==='radar')v+=s.turrets.filter(t=>t.kind!=='radar'&&Math.hypot(t.x-x,t.y-y)<2.6).length*6-s.turrets.filter(t=>t.kind==='radar'&&Math.hypot(t.x-x,t.y-y)<3.4).length*60
      if(v>score){score=v;best=[x,y]}
    }
    if(!best||!R.build(s,kind,...best))return
  }
}
function study(s,plan){
  for(const a of plan.tech.toSorted((a,b)=>s.tech[a]-s.tech[b])){
    if(s.turrets.some(t=>t.level===3&&R.specOpen(s,t.kind))&&s.wave>8&&s.wave%3===0)return // Keep some gas for special turrets.
    R.research(s,a)
  }
}
export function play(plan,{map=0,level='normal',seed=1,until=R.WAVES,log}={}){
  const s=R.fresh({map,level,seed}),rand=()=>R.random(dice),dice={seed:seed*77}
  const cores=[]
  while(!R.ended(s)&&s.wave<until){
    shop(s,plan,rand);study(s,plan)
    for(let i=0;i<30*20&&s.jobs.length;i++)R.step(s)
    R.start(s)
    let n=0
    while(s.phase==='fight'){R.step(s);s.events.length=0;if(++n%90===0){shop(s,plan,rand);study(s,plan)}if(n>30*400)throw Error('a wave never ends')}
    cores.push(s.core)
    log?.(s,n/30)
    if(s.phase==='won'&&until>R.WAVES)R.goOn(s)
  }
  return {wave:s.wave,core:s.core,won:s.phase==='won',cores,s}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [runs=6,map=0,level='normal',name]=process.argv.slice(2)
  if(name){
    const all=Array.from({length:+runs},(_,i)=>play(PLANS[name],{map:+map,level,seed:i+1}))
    const mid=key=>all.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor(all.length/2)]
    const first=Array.from({length:30},(_,w)=>all.filter(r=>r.cores[w]<(r.cores[w-1]??R.LEVELS[level].core)).length)
    console.log(`${level} map ${map} ${name.padEnd(9)} won ${all.filter(r=>r.won).length}/${runs}  wave ${mid('wave')}  core ${mid('core')}  leaks by wave ${first.join('')}`)
  }else await Promise.all(Object.keys(PLANS).map(plan=>new Promise(done=>spawn(process.execPath,[process.argv[1],runs,map,level,plan],{stdio:'inherit'}).on('exit',done))))
}
