import {range,shuffle} from './common-art.mjs'

const SIZE=6,CELLS=SIZE*SIZE
const moves={ArrowUp:-SIZE,ArrowDown:SIZE,ArrowLeft:-1,ArrowRight:1}

// The tiles above, below and beside a tile, never wrapping to the other side of the meadow.
const sides=at=>[at-SIZE,at+SIZE,at%SIZE?at-1:-1,at%SIZE<SIZE-1?at+1:-1].filter(n=>n>=0&&n<CELLS)
const head=s=>s.path.at(-1)
const soil=s=>s.rock.filter(r=>!r).length
const left=s=>soil(s)-s.path.length
const open=(s,at)=>!s.rock[at]&&!s.path.includes(at)
const stuck=s=>s.phase==='running'&&left(s)>0&&!sides(head(s)).some(n=>open(s,n))
const where=(at,t)=>t(`${Math.floor(at/SIZE)+1}줄 ${at%SIZE+1}칸`,`Row ${Math.floor(at/SIZE)+1}, tile ${at%SIZE+1}`)
const steps=(n,t)=>t(n+'걸음',n+(n===1?' step':' steps'))
const tiles=(n,t)=>t(`${n}칸`,n+(n===1?' soil tile':' soil tiles'))
const backs=(n,t)=>t(`되돌아가기 ${n}번`,n+(n===1?' step back':' steps back'))

// One tunnel from start through every soil tile, trying the tightest tile first; null if none turns up in time.
function tunnel(rock,start,budget=20000){
  const path=[start],seen=new Set(path),soil=rock.filter(r=>!r).length
  const room=n=>sides(n).filter(m=>!rock[m]&&!seen.has(m)).length
  // Gives up early when more than one undug tile has a single way in, since only the tunnel's end can.
  const doomed=()=>{
    const at=path.at(-1)
    let ends=0
    for(let n=0;n<CELLS;n++){
      if(rock[n]||seen.has(n)) continue
      const ways=room(n)+(sides(n).includes(at)?1:0)
      if(!ways||ways===1&&++ends>1) return true
    }
    return false
  }
  const go=()=>{
    if(path.length===soil) return true
    if(--budget<0||doomed()) return false
    const next=sides(path.at(-1)).filter(n=>!rock[n]&&!seen.has(n)).sort((a,b)=>room(a)-room(b))
    for(const n of next){
      path.push(n); seen.add(n)
      if(go()) return true
      path.pop(); seen.delete(n)
    }
    return false
  }
  return go()?path:null
}
// A path on a checkered board alternates colors, so the start must be on the color with more soil.
function fair(rock,start){
  let light=0,dark=0
  for(let n=0;n<CELLS;n++) if(!rock[n]) (Math.floor(n/SIZE)+n)%2?dark++:light++
  const mine=(Math.floor(start/SIZE)+start)%2?dark:light
  return Math.abs(light-dark)<=1&&mine>=light+dark-mine
}

function tile(s,at){
  const path=s.path,i=path.indexOf(at),end=path.length-1
  if(s.rock[at]) return `<path d="M8 29q-2-11 7-15q4-7 12-3q8 2 7 12q1 8-8 9H14q-6 0-6-3z" fill="#aeb3a7" stroke="#6f766b" stroke-width="1.8"/>
    <path d="M15 17q3-3 7-2" stroke="#e3e6de" stroke-width="2" fill="none" stroke-linecap="round"/>`
  if(i<0) return `<circle cx="10" cy="11" r="1.6" fill="#9a7148"/><circle cx="29" cy="27" r="1.9" fill="#9a7148"/><circle cx="25" cy="9" r="1.2" fill="#b08458"/>
    <path d="M14 31q1-4 3-5M17 31q0-4-1-6" stroke="#5e9a4c" stroke-width="1.6" fill="none" stroke-linecap="round"/>`+
    (sides(head(s)).includes(at)&&s.phase==='running'?`<circle cx="20" cy="20" r="8" fill="none" stroke="#4a2f17" stroke-width="2.4" stroke-dasharray="3 3"/>`:'')
  // The tunnel joins this tile to the tiles dug just before and after it.
  const joins=[path[i-1],path[i+1]].filter(n=>n!==undefined).map(n=>n-at)
  const arms=joins.map(d=>({[-SIZE]:'<rect x="12" y="-2" width="16" height="22"/>',[SIZE]:'<rect x="12" y="20" width="16" height="22"/>',
    [-1]:'<rect x="-2" y="12" width="22" height="16"/>',1:'<rect x="20" y="12" width="22" height="16"/>'})[d]).join('')
  const dig=`<g fill="#6e4a2c">${arms}<circle cx="20" cy="20" r="8"/></g>`
  if(i<end) return dig
  return dig+`<ellipse cx="20" cy="22" rx="12" ry="10.5" fill="#5d5266"/><ellipse cx="20" cy="25" rx="7" ry="5" fill="#7b6f84"/>
    <ellipse cx="9" cy="27" rx="3.6" ry="2.4" fill="#f3a9a6"/><ellipse cx="31" cy="27" rx="3.6" ry="2.4" fill="#f3a9a6"/>
    <circle cx="16" cy="18" r="1.6" fill="#1f1a24"/><circle cx="24" cy="18" r="1.6" fill="#1f1a24"/>
    <ellipse cx="20" cy="22.5" rx="3.2" ry="2.4" fill="#f07f8f"/>`
}

export default {
  lower:true,
  // Reuses the common key hook that turn games opt into; arrow keys dig from the mole.
  slide:true,
  // A quick second tap on the last tile must not press the result dialog that opens under the finger.
  settle:600,
  // A quick second Enter on the last tile must not press Play again on the result dialog either (review 2).
  hold:600,
  stuck,
  tunnel,
  create(){
    // Three to six rocks scattered over the meadow; a board is kept only once one tunnel is found through all the soil.
    const count=3+Math.min(3,Math.floor(Math.random()*4))
    for(let k=0;k<400;k++){
      const order=shuffle([...Array(CELLS).keys()])
      const rock=Array(CELLS).fill(false)
      for(const n of order.slice(0,count)) rock[n]=true
      const start=order[count]
      if(fair(rock,start)&&tunnel(rock,start)) return {phase:'running',rock,path:[start],score:0,steps:0,note:''}
    }
    // A winding row-by-row tunnel if the search ever runs out.
    const rock=Array(CELLS).fill(false)
    for(const n of [30,31,32]) rock[n]=true
    return {phase:'running',rock,path:[0],score:0,steps:0,note:''}
  },
  key(e,s){
    const d=moves[e.code]
    if(d===undefined) return
    const at=head(s),next=at+d
    if(next<0||next>=CELLS||Math.abs(d)===1&&Math.floor(next/SIZE)!==Math.floor(at/SIZE)) return -1
    return next
  },
  move(s,a,at){
    if(s.phase!=='running'||a!=='pick'||!Number.isInteger(at)||at<0||at>=CELLS) return
    const path=s.path
    if(path.length>1&&at===path.at(-2)){ path.pop(); s.steps++; s.score++; s.note='back'; return }
    if(at===head(s)){ s.note=''; return }
    if(s.rock[at]){ s.note='rock'; return }
    if(path.includes(at)){ s.note='dug'; return }
    if(!sides(head(s)).includes(at)){ s.note='far'; return }
    path.push(at)
    s.steps++
    s.note=''
    if(!left(s)) s.phase='won'
  },
  display(s,t){
    // The record counts steps back, not steps, so boards with more or fewer rocks compare fairly (review 1).
    // Short enough to stay on one line beside the title, so the board never moves during a round (review 3).
    const text=steps(s.steps,t)+t(` · 되돌림 ${s.score}`,` · ${s.score} back`)
    return s.phase==='won'&&!s.score?text+t(' · 한 번에 성공',' · no steps back'):text
  },
  units:backs,
  message(s,t){
    const n=left(s)
    if(stuck(s)) return t(`막혔어요. 남은 흙 ${n}칸. 바로 전에 판 칸을 눌러 한 칸씩 되돌아가세요.`,
      `Dead end with ${tiles(n,t)} left. Tap the tile you just dug to step back.`)
    if(s.note==='far') return t('두더지 바로 옆(위·아래·양옆) 흙만 팔 수 있어요.','The mole can only dig the soil right beside it: up, down, left or right.')
    if(s.note==='rock') return t('돌은 팔 수 없어요. 돌을 돌아서 가요.','Rocks cannot be dug. Go around them.')
    if(s.note==='dug') return t('이미 판 굴은 다시 지날 수 없어요. 바로 전에 판 칸을 누르면 되돌아가요.','The mole cannot cross its own tunnel. Tap the tile you just dug to step back.')
    if(s.note==='back') return t(`한 칸 되돌아왔어요. 남은 흙 ${n}칸.`,`Stepped back one tile. ${tiles(n,t)} left.`)
    if(s.path.length===1){
      const keys=globalThis.matchMedia?.('(pointer:fine)').matches
      return t(`흙 ${n}칸이 남았어요. 두더지 옆 흙을 눌러 파 보세요.`,`${tiles(n,t)} to go. Tap the soil next to the mole to dig.`)+
        (keys?t(' (방향키로도 파요)',' (arrow keys dig too)'):'')
    }
    return t(`남은 흙 ${n}칸 · 바로 전에 판 칸을 누르면 되돌아가요.`,`${tiles(n,t)} left · Tap the tile you just dug to step back.`)
  },
  paint(s,t){
    const done=s.phase!=='running',at=head(s),back=s.path.at(-2)
    const label=n=>where(n,t)+' · '+(s.rock[n]?t('돌','rock'):n===at?t('두더지','mole'):s.path.includes(n)?t('판 굴','tunnel'):t('흙','soil'))+
      (!done&&n===back?t(' · 되돌아가기',' · step back'):'')+(!done&&open(s,n)&&sides(at).includes(n)?t(' · 팔 수 있음',' · can dig'):'')
    const cls=n=>s.rock[n]?'rock':n===at?'mole':s.path.includes(n)?'dug':sides(at).includes(n)&&!done?'soil next':'soil'
    const tiles=range(CELLS,n=>`<button type="button" data-pick="${n}" class="tile ${cls(n)}" aria-label="${label(n)}"${done?' disabled':''}>
      <svg viewBox="0 0 40 40" aria-hidden="true">${tile(s,n)}</svg></button>`)
    return `<div class="burrow" data-phase="${s.phase}" data-path="${s.path.join(',')}" data-rock="${s.rock.map(v=>v?1:0).join('')}">${tiles}</div>`
  }
}
