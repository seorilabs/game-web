// node tests/board_match.mjs <game> [games per pair] [ms for hard]: plays the levels against each other (AC-5).
// Each pair runs in its own process, and sides swap every game.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const [game,games='40',limit='',pair]=process.argv.slice(2)
const {start,play,result}=await import(`../src/board/${game}/rules.mjs`)
const {think}=await import(`../src/board/${game}/engine.mjs`)
const openings=await import(`../src/board/${game}/rules.mjs`).then(m=>m.openings?.()??[{}])

if(!pair){
  const parts=4
  const runs=[]
  for(const levels of ['1,0','2,1']) for(let part=0;part<parts;part++) runs.push(new Promise((done,fail)=>{
    const child=spawn(process.execPath,[fileURLToPath(import.meta.url),game,String(Math.ceil(games/parts)),limit,`${levels},${part}`],{stdio:['ignore','pipe','inherit']})
    let out=''
    child.stdout.on('data',data=>out+=data)
    child.on('close',code=>code?fail(Error('match failed')):done(JSON.parse(out)))
  }))
  const all=await Promise.all(runs)
  let good=true
  for(const levels of ['1,0','2,1']){
    const [win,draw,loss,slow,plies]=all.filter(r=>r.levels===levels).reduce((sum,r)=>[0,1,2].map(i=>sum[i]+r.score[i]).concat(Math.max(sum[3],r.slow),sum[4]+r.plies),[0,0,0,0,0])
    const total=win+draw+loss,share=(win+draw/2)/total
    good&&=share>=.65&&slow<2000
    console.log(`${game} level ${levels.replace(',',' against ')}: ${win} won, ${draw} drawn, ${loss} lost, ${(share*100).toFixed(1)}%, ${Math.round(plies/total)} moves a game, slowest ${Math.round(slow)} ms`)
  }
  process.exit(good?0:1)
}

const [high,low,part]=pair.split(',').map(Number),score=[0,0,0]
let slow=0,plies=0
for(let n=0;n<games;n++){
  const first=(n+part)%2
  let state=start(openings[(n+part*games)%openings.length])
  while(!result(state)&&plies<1e6){
    const level=state.turn===first?high:low,from=performance.now()
    const move=think(state,level,limit?{limit:Number(limit)}:{})
    slow=Math.max(slow,performance.now()-from); plies++
    state=play(state,move)
  }
  const {winner}=result(state)
  score[winner===null?1:winner===first?0:2]++
}
console.log(JSON.stringify({levels:`${high},${low}`,score,slow,plies}))
