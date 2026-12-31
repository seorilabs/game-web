import {range} from './common-art.mjs'

const SIZE=10,ALL=SIZE*SIZE,SPARE=2
// Each flower has its own color and shape so the colors can be told apart without seeing them.
const flowers=[null,
  {fill:'#e0573f',dark:'#a83a28',ko:'빨강',en:'red',shape:'M0-9a4 4 0 1 1 0 8a4 4 0 1 1 0-8M8.6-2.8a4 4 0 1 1-7.6 2.5a4 4 0 1 1 7.6-2.5M5.3 7.3a4 4 0 1 1-4.7-6.5a4 4 0 1 1 4.7 6.5M-5.3 7.3a4 4 0 1 1 4.7-6.5a4 4 0 1 1-4.7 6.5M-8.6-2.8a4 4 0 1 1 7.6 2.5a4 4 0 1 1-7.6-2.5'},
  {fill:'#f2c230',dark:'#a37a10',ko:'노랑',en:'yellow',shape:'M0-10L2.9-4 9.5-3.1 4.7 1.5 5.9 8.1 0 5 -5.9 8.1 -4.7 1.5 -9.5-3.1 -2.9-4Z'},
  {fill:'#3d8fd1',dark:'#245f91',ko:'파랑',en:'blue',shape:'M0-10L8 0 0 10-8 0Z'},
  {fill:'#8b62c9',dark:'#5c3d8e',ko:'보라',en:'purple',shape:'M-7 7L-8-6-3.5-2 0-9 3.5-2 8-6 7 7Z'},
  {fill:'#3fa66a',dark:'#25724a',ko:'초록',en:'green',shape:'M-8 8Q-8-8 8-8Q8 8-8 8Z'}]
// Used when the random board is too plain to be a fair puzzle; a greedy run clears it in 15.
const SPARE_BOARD='3252513332234224111321153411551355344124452244311323444453443221542335335241353351132525452424325155'
const tally=(s,t)=>t(`이동 ${s.score} / ${s.limit}`,`Moves ${s.score} / ${s.limit}`)
const pad=['Numpad1','Numpad2','Numpad3','Numpad4','Numpad5']

const near=i=>[i-SIZE,i+SIZE,i%SIZE?i-1:-1,i%SIZE<SIZE-1?i+1:-1].filter(n=>n>=0&&n<ALL)
// The patch is every cell joined to the top-left corner through its own color.
function patch(cells){
  const seen=new Set([0])
  for(const i of seen) for(const n of near(i)) if(!seen.has(n)&&cells[n]===cells[0]) seen.add(n)
  return seen
}
function flood(cells,c){
  for(const i of patch(cells)) cells[i]=c
  return patch(cells).size
}
// A simple greedy run sets the limit, so every board can be won with moves to spare.
function greedy(cells){
  cells=[...cells]
  let moves=0
  while(patch(cells).size<ALL){
    let best=-1,pick=0
    for(let c=1;c<=5;c++){
      if(c===cells[0]) continue
      const size=flood([...cells],c)
      if(size>best){ best=size; pick=c }
    }
    flood(cells,pick)
    moves++
  }
  return moves
}
const name=(c,t)=>t(flowers[c].ko,flowers[c].en)
const josa=c=>flowers[c].ko==='보라'?'예요':'이에요'
const flower=(c,x,y,scale)=>`<path d="${flowers[c].shape}" transform="translate(${x} ${y}) scale(${scale})" fill="#fffef2" fill-opacity=".9" stroke="${flowers[c].dark}" stroke-width="1.4" stroke-linejoin="round"/>`

// A small bee marks the corner where the patch starts.
const bee=`<g transform="translate(9 9)" aria-hidden="true"><ellipse cx="0" cy="0" rx="6.5" ry="5" fill="#ffd955" stroke="#22303a" stroke-width="1.3"/>
  <path d="M-1.8-4.6v9.2M2.2-4.2v8.4" stroke="#22303a" stroke-width="1.6"/><ellipse cx="-1" cy="-6.5" rx="3.6" ry="2.4" fill="#fffef2" stroke="#22303a" stroke-width="1"/></g>`

export default {
  lower:true,
  // Reuses the common number-key hook that turn games opt into; this game reads only keys 1–5.
  slide:true,
  // A quick second tap on the last flower must not press the result dialog that opens under the finger.
  settle:600,
  create(){
    let cells=Array.from({length:ALL},()=>Math.min(5,Math.floor(Math.random()*5)+1))
    let moves=new Set(cells).size===5?greedy(cells):0
    if(moves<8){
      cells=[...SPARE_BOARD].map(Number)
      moves=greedy(cells)
    }
    return {phase:'running',cells,score:0,limit:moves+SPARE,gain:null,same:null,nudge:0}
  },
  key(e){
    const m=/^Digit([1-5])$/.exec(e.code)
    if(m) return Number(m[1])
    const i=pad.indexOf(e.code)
    return i<0?undefined:i+1
  },
  move(s,a,c){
    if(s.phase!=='running'||a!=='pick'||!Number.isInteger(c)||c<1||c>5) return
    if(c===s.cells[0]){ s.same=c; s.nudge++; return }
    const before=patch(s.cells).size
    const after=flood(s.cells,c)
    s.score++
    s.gain=after-before
    s.same=null
    if(after===ALL) s.phase='won'
    else if(s.score>=s.limit) s.phase='lost'
  },
  display:tally,
  result(s,t){
    if(s.phase!=='lost') return tally(s,t)
    const size=patch(s.cells).size
    return tally(s,t)+t(` · 꽃밭 ${size} / 100칸`,` · patch ${size} of 100`)
  },
  units:(n,t)=>t(n+'번',n+(n===1?' move':' moves')),
  message(s,t){
    // Every other press adds an invisible mark so the live hint is read again for a repeated color.
    if(s.same!==null) return t(`꽃밭이 이미 ${name(s.same,t)}${josa(s.same)}. 다른 꽃을 고르세요.`,
      `Your patch is already ${name(s.same,t)}. Pick another flower.`)+(s.nudge%2?'':'\u200b')
    if(!s.score){
      const keys=globalThis.matchMedia?.('(pointer:fine)').matches
      return t(`아래 꽃을 고르면 왼쪽 위 꽃밭이 그 색으로 바뀌고 맞닿은 같은 꽃이 합쳐져요. ${s.limit}번 안에 판 전체를 한 색으로 만드세요.`,
        `Pick a flower below. Your top-left patch turns that color and joins the matching flowers it touches. Fill the board within ${s.limit} moves.`)+
        (keys?t(' (숫자 키 1~5)',' (keys 1–5)'):'')
    }
    const size=patch(s.cells).size,left=s.limit-s.score
    return t(`꽃밭 ${size} / 100칸 (+${s.gain}) · 남은 이동 ${left}`,
      `Patch ${size} of 100 (+${s.gain}) · ${left} ${left===1?'move':'moves'} left`)
  },
  paint(s,t){
    const own=patch(s.cells),w=30
    const cells=s.cells.map((c,i)=>{
      const x=i%SIZE*w,y=Math.floor(i/SIZE)*w,f=flowers[c]
      // Cells in the patch join into one block; the rest stay as separate flower beds.
      return (own.has(i)?`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${f.fill}"/>`
        :`<rect x="${x+1.5}" y="${y+1.5}" width="${w-3}" height="${w-3}" rx="7" fill="${f.fill}"/>`)+
        flower(c,x+w/2,y+w/2,.95)
    }).join('')
    // Outline the patch so its edge is clear whatever the colors.
    let edge=''
    for(const i of own){
      const x=i%SIZE*w,y=Math.floor(i/SIZE)*w
      if(i<SIZE||!own.has(i-SIZE)) edge+=`M${x} ${y}h${w}`
      if(i>=ALL-SIZE||!own.has(i+SIZE)) edge+=`M${x} ${y+w}h${w}`
      if(i%SIZE===0||!own.has(i-1)) edge+=`M${x} ${y}v${w}`
      if(i%SIZE===SIZE-1||!own.has(i+1)) edge+=`M${x+w} ${y}v${w}`
    }
    const here=s.cells[0]
    const swatches=range(5,k=>{
      const c=k+1,now=c===here
      const label=c+' · '+name(c,t)+(now?t(' · 지금 꽃밭 색',' · patch color'):'')
      return `<button type="button" data-pick="${c}" class="swatch${now?' now':''}${s.same===c?' stuck':''}"${s.phase==='running'?'':' disabled'} aria-label="${label}" style="--fill:${flowers[c].fill};--dark:${flowers[c].dark}">
        <svg viewBox="-12 -12 24 24" aria-hidden="true">${flower(c,0,0,1)}</svg><b aria-hidden="true">${c}</b></button>`
    })
    return `<div class="meadow" data-phase="${s.phase}" data-cells="${s.cells.join('')}" role="img" aria-label="${t(`꽃밭 ${own.size} / 100칸 · ${name(here,t)}`,`Patch ${own.size} of 100 · ${name(here,t)}`)}">
      <svg viewBox="-3 -3 306 306" aria-hidden="true"><rect x="-3" y="-3" width="306" height="306" rx="10" fill="#d9ecb8"/>${cells}
      <path d="${edge}" fill="none" stroke="#fffef2" stroke-width="5" stroke-linecap="round"/><path d="${edge}" fill="none" stroke="#1d4f43" stroke-width="2.4" stroke-linecap="round"/>${bee}</svg></div>
      <div class="palette">${swatches}</div>`
  }
}
