import {range,shuffle} from './common-art.mjs'

const SIZE=5,CELLS=SIZE*SIZE
const moves={ArrowUp:-SIZE,ArrowDown:SIZE,ArrowLeft:-1,ArrowRight:1}

// A leaf and the leaves above, below and beside it, never wrapping to the other side.
const cross=at=>[at,at-SIZE,at+SIZE,at%SIZE?at-1:-1,at%SIZE<SIZE-1?at+1:-1].filter(n=>n>=0&&n<CELLS)
function flip(lit,at){ for(const n of cross(at)) lit[n]=!lit[n] }
const awake=s=>s.lit.filter(Boolean).length
const where=(at,t)=>t(`${Math.floor(at/SIZE)+1}줄 ${at%SIZE+1}칸`,`Row ${Math.floor(at/SIZE)+1}, leaf ${at%SIZE+1}`)
const label=(s,at,t)=>where(at,t)+' · '+(s.lit[at]?t('깨어 있음','awake'):t('잠듦','asleep'))
const presses=(n,t)=>t(n+'번',n+(n===1?' press':' presses'))
const tally=(s,t)=>t(`${s.score}번 누름 · 최소 ${s.par}번`,`${s.score} ${s.score===1?'press':'presses'} · least ${s.par}`)

// Fewest presses that wake every firefly: try each top row, then press under every dark leaf down the board.
function least(lit){
  let best=Infinity
  for(let mask=0;mask<1<<SIZE;mask++){
    const board=[...lit]
    let n=0
    for(let c=0;c<SIZE;c++) if(mask>>c&1){ flip(board,c); n++ }
    for(let at=SIZE;at<CELLS;at++) if(!board[at-SIZE]){ flip(board,at); n++ }
    if(board.every(Boolean)) best=Math.min(best,n)
  }
  return best
}

// The firefly: a glowing tail and rays when awake, a dim tail and closed eyes with a small z when asleep.
function bug(on){
  return on
    ? `<circle cx="20" cy="22" r="15" fill="#fff3a0" opacity=".75"/><g stroke="#e0a43a" stroke-width="2.2" stroke-linecap="round"><path d="M20 3v4M20 37v-3M3 22h4M37 22h-3M8 10l3 3M32 10l-3 3"/></g>
      <ellipse cx="20" cy="26" rx="7" ry="6.5" fill="#ffd955" stroke="#c98a12" stroke-width="1.6"/>
      <ellipse cx="13" cy="16" rx="6" ry="3.6" fill="#ffffff" opacity=".85" transform="rotate(-25 13 16)"/><ellipse cx="27" cy="16" rx="6" ry="3.6" fill="#ffffff" opacity=".85" transform="rotate(25 27 16)"/>
      <circle cx="20" cy="15" r="5.5" fill="#3b4a3a"/><circle cx="18" cy="14" r="1.4" fill="#fff"/><circle cx="22" cy="14" r="1.4" fill="#fff"/>`
    : `<ellipse cx="20" cy="26" rx="6.5" ry="6" fill="#8aa07a" stroke="#4d6a45" stroke-width="1.6"/>
      <ellipse cx="13" cy="17" rx="5.5" ry="3.2" fill="#dfe8d2" opacity=".7" transform="rotate(-25 13 17)"/><ellipse cx="27" cy="17" rx="5.5" ry="3.2" fill="#dfe8d2" opacity=".7" transform="rotate(25 27 17)"/>
      <circle cx="20" cy="16" r="5.5" fill="#3b4a3a"/><path d="M16.6 15.6q1.4 1.2 2.6 0M20.8 15.6q1.4 1.2 2.6 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <text x="30" y="11" font-size="9" font-weight="900" fill="#2f5a3a">z</text>`
}

export default {
  lower:true,
  // Reuses the common key hook that turn games opt into; this game reads the arrow keys.
  slide:true,
  // A quick second tap on the last leaf must not press the result dialog that opens under the finger.
  settle:600,
  least,
  create(){
    // Four to six leaves pressed from a fully awake glade, so it can always be woken again
    // and the least count changes from round to round.
    const count=4+Math.min(2,Math.floor(Math.random()*3))
    for(let k=0;k<40;k++){
      const lit=Array(CELLS).fill(true)
      for(const at of shuffle([...Array(CELLS).keys()]).slice(0,count)) flip(lit,at)
      const par=least(lit)
      if(par>=4&&par<=6) return {phase:'running',lit,par,score:0}
    }
    const lit=Array(CELLS).fill(true)
    for(const at of [6,8,12,16,18]) flip(lit,at)
    return {phase:'running',lit,par:5,score:0}
  },
  // Where an arrow key moves focus from a leaf; from the board itself it starts in the middle.
  walk(at,code){
    const d=moves[code]
    if(d===undefined) return
    if(at===null||at===undefined) return Math.floor(CELLS/2)
    const next=at+d
    if(next<0||next>=CELLS||Math.abs(d)===1&&Math.floor(next/SIZE)!==Math.floor(at/SIZE)) return at
    return next
  },
  key(e){
    const pick=e.target?.dataset?.pick
    const next=this.walk(pick===undefined?null:Number(pick),e.code)
    if(next===undefined) return
    const board=e.target?.closest?.('#mini-board')
    if(!board) return
    e.preventDefault()
    board.querySelector(`[data-pick="${next}"]`)?.focus()
  },
  move(s,a,at){
    if(s.phase!=='running'||a!=='pick'||!Number.isInteger(at)||at<0||at>=CELLS) return
    flip(s.lit,at)
    s.score++
    if(s.lit.every(Boolean)) s.phase='won'
  },
  display:tally,
  result:(s,t)=>tally(s,t)+(s.phase==='won'&&s.score<=s.par?t(' · 최소로 성공',' · fewest possible'):''),
  units:presses,
  message(s,t){
    const keys=globalThis.matchMedia?.('(pointer:fine)').matches
    // The goal above the board explains the rule, so the first hint names the first step.
    const asleep=25-awake(s)
    if(!s.score) return t(`잠든 반딧불 ${asleep}마리. 잎 하나를 눌러 무엇이 바뀌는지 보세요.`,
      `${asleep} fireflies are asleep. Tap any leaf to see what changes.`)+
      (keys?t(' (방향키로 옮기고 Enter나 스페이스)',' (arrow keys to move, Enter or Space to tap)'):'')
    return t(`깨어난 반딧불 ${awake(s)} / 25 · 같은 잎을 다시 누르면 되돌아가요.`,`${awake(s)} of 25 awake · Tap the same leaf again to undo it.`)
  },
  paint(s,t){
    const done=s.phase!=='running'
    const leaves=range(CELLS,at=>`<button type="button" data-pick="${at}" class="leaf${s.lit[at]?' on':''}" aria-label="${label(s,at,t)}"${done?' disabled':''}>
      <svg viewBox="0 0 40 40" aria-hidden="true">${bug(s.lit[at])}</svg></button>`)
    return `<div class="glade" data-phase="${s.phase}" data-lit="${s.lit.map(v=>v?1:0).join('')}">${leaves}</div>`
  }
}
