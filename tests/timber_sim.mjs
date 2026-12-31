// node tests/timber_sim.mjs [casual|careful|reckless] [games] [first seed]: plays Wobble Timber with a shaky hand
// and prints how many blocks each round moved. Used to balance friction and the weight of mistakes, not in CI.
import * as R from '../src/timber/tower.mjs'
const [kind='casual',games='8',first='1']=process.argv.slice(2)
// How far the finger strays from the block's line, and how fast it pulls, in block widths.
const HAND={careful:{stray:.06,speed:2.4},casual:{stray:.16,speed:3.6},reckless:{stray:.35,speed:7}}[kind]
const results=[],ends={}
let steps=0
const cpu=process.cpuUsage()
for(let g=0;g<Number(games);g++){
  let s=(Number(first)+g)*7919%2147483647
  const dice=()=>(s=s*16807%2147483647)/2147483647
  const T=R.create(dice)
  while(T.phase==='pick'&&T.moved<45){
    // A person sees which floors are already thin, tries a few blocks and prefers a loose one.
    const open=T.blocks.filter(b=>!R.reason(T,b)).filter(b=>{
      const rest=T.blocks.filter(o=>o.level===b.level&&o!==b).map(o=>o.slot)
      return kind==='reckless'||rest.length===2||rest.length===1&&rest[0]===1
    })
    if(!open.length){ ends['no move']=(ends['no move']??0)+1;break }
    const tries=Array.from({length:kind==='careful'?8:kind==='casual'?3:1},()=>open[dice()*open.length|0])
    const b=tries.sort((a,c)=>a.grip-c.grip)[0],wave=dice()*6
    R.grab(T,b,dice()<.5?-1:1)
    for(let i=1;T.phase==='pull'&&i<500;i++){
      R.drag(T,Math.min(3.6,i*HAND.speed/60),HAND.stray*Math.sin(i*.17+wave)+HAND.stray*.5*Math.sin(i*.41));R.tick(T);steps++
    }
    if(T.phase==='pull'){ ends.stuck=(ends.stuck??0)+1;break }
    if(T.phase==='carry'){
      const free=R.slots(T).filter(s=>s.free)
      // The middle first, then the two sides.
      R.place(T,(free.find(s=>s.slot===1)??free[0]).slot)
    }
    for(let i=0;i<900&&!['pick','over'].includes(T.phase);i++){ R.tick(T);steps++ }
    if(T.phase==='settle'){ ends.restless=(ends.restless??0)+1;break }
  }
  results.push(T.moved)
}
const used=process.cpuUsage(cpu)
results.sort((a,b)=>a-b)
console.log(kind,'moved',results.join(' '),'median',results[results.length>>1],JSON.stringify(ends),'ms/step',(used.user/1e3/steps).toFixed(2))
