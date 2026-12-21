import {range} from './common-art.mjs'

const SOLVED=[1,2,3,4,5,6,7,8,0]
const pad=['Numpad1','Numpad2','Numpad3','Numpad4','Numpad5','Numpad6','Numpad7','Numpad8']
// One forest picture cut into nine squares; each piece shows its own part of it.
const scene=`<symbol id="grove-scene" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#bfe6f2"/>
  <circle cx="58" cy="56" r="30" fill="#ffd955"/><circle cx="58" cy="56" r="40" fill="#ffd955" opacity=".25"/>
  <path d="M150 66q0-22 22-22q8-16 28-10q22-6 30 14q22 2 20 20Z" fill="#fffef2"/>
  <path d="M110 40q0-12 12-12q6-10 18-4q12 0 12 16Z" fill="#fffef2" opacity=".8"/>
  <path d="M0 178Q60 112 134 150Q196 104 300 150V300H0Z" fill="#8cc77a"/>
  <path d="M0 214Q92 176 170 204Q238 180 300 196V300H0Z" fill="#6cbc6f"/>
  <path d="M134 170h44v-26l-22-18-22 18Z" fill="#fff1d6"/><path d="M128 146l28-24 28 24Z" fill="#d55a4c"/>
  <rect x="149" y="152" width="13" height="18" rx="3" fill="#8a5a34"/><rect x="138" y="148" width="9" height="9" rx="2" fill="#7fc6e0"/>
  <g fill="#3f8a54"><path d="M236 172l-30 0 30-120 30 120Z"/><path d="M272 186l-22 0 22-90 22 90Z"/></g>
  <g fill="#2f6e44"><path d="M236 140l-22 0 22-60 22 60Z"/><path d="M272 160l-16 0 16-44 16 44Z"/></g>
  <rect x="230" y="170" width="12" height="26" fill="#8a5a34"/><rect x="267" y="184" width="10" height="20" fill="#8a5a34"/>
  <path d="M34 104l8-5 8 5M54 92l7-4 7 4" stroke="#22303a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="74" cy="250" rx="58" ry="24" fill="#4aa3d0"/><ellipse cx="64" cy="244" rx="30" ry="8" fill="#9ad4ea"/>
  <g transform="translate(86 238)"><ellipse cx="0" cy="6" rx="12" ry="8" fill="#fffef2"/><circle cx="9" cy="-3" r="6" fill="#fffef2"/>
  <path d="M14 -3l7 2-7 2Z" fill="#f08a24"/><circle cx="10" cy="-4" r="1.4" fill="#22303a"/></g>
  <path d="M150 300Q140 256 176 232Q200 216 196 204" stroke="#e7c58c" stroke-width="18" fill="none" stroke-linecap="round"/>
  ${[[120,226,'#ff8a7a'],[124,270,'#ffd955'],[214,282,'#b48fe0'],[206,246,'#ff8a7a']].map(([x,y,c])=>
    `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><circle cx="${x}" cy="${y}" r="2.4" fill="#fff6b0"/>`).join('')}
  <rect x="246" y="242" width="16" height="30" rx="6" fill="#fff6e0"/><path d="M226 248q28-40 56 0Z" fill="#d9534a"/>
  <circle cx="244" cy="236" r="4" fill="#fff"/><circle cx="262" cy="232" r="5" fill="#fff"/>
</symbol>`
const names=[['1줄','row 1'],['2줄','row 2'],['3줄','row 3']]

const blank=s=>s.tiles.indexOf(0)
const line=(a,b)=>a!==b&&(Math.floor(a/3)===Math.floor(b/3)||a%3===b%3)
const placed=s=>s.tiles.filter((n,i)=>n&&n===i+1).length
const near=b=>[b-3,b+3,b%3?b-1:-1,b%3<2?b+1:-1].filter(n=>n>=0&&n<9)
const label=(s,n,t)=>{
  const at=s.tiles.indexOf(n),row=Math.floor(at/3),col=at%3
  return n+' · '+t(`${names[row][0]} ${col+1}칸`,`${names[row][1]}, column ${col+1}`)+
    (s.phase==='running'&&line(at,blank(s))?t(' · 밀 수 있음',' · can slide'):'')
}
const view=n=>`<svg viewBox="${(n+8)%9%3*100} ${Math.floor((n+8)%9/3)*100} 100 100" aria-hidden="true"><use href="#grove-scene" width="300" height="300"/></svg>`
const spot=at=>`--x:${at%3};--y:${Math.floor(at/3)}`

// Walk the gap away from the finished picture so every layout can be solved.
function mix(){
  const tiles=[...SOLVED]
  let b=8,prev=-1
  for(let k=0;k<90;k++){
    const options=near(b).filter(n=>n!==prev)
    const n=options[Math.min(options.length-1,Math.floor(Math.random()*options.length))]
    tiles[b]=tiles[n]
    tiles[n]=0
    prev=b
    b=n
  }
  return tiles
}

export default {
  lower:true,
  slide:true,
  create(){
    let tiles=mix()
    // A walk that wanders back near the picture is replaced by a fixed mixed layout.
    if(tiles.filter((n,i)=>n&&n!==i+1).length<5) tiles=[8,6,7,2,5,4,3,0,1]
    return {phase:'running',tiles,score:0,stuck:null,nudge:0}
  },
  key(e,s){
    const b=blank(s)
    const arrow={ArrowLeft:b%3<2?b+1:-1,ArrowRight:b%3?b-1:-1,ArrowUp:b+3,ArrowDown:b-3}[e.code]
    if(arrow!==undefined) return arrow>=0&&arrow<9?s.tiles[arrow]:0
    const m=/^Digit([1-8])$/.exec(e.code)
    if(m) return Number(m[1])
    const i=pad.indexOf(e.code)
    return i<0?undefined:i+1
  },
  move(s,a,n){
    if(s.phase!=='running'||a!=='pick'||!Number.isInteger(n)||n<1||n>8) return
    const at=s.tiles.indexOf(n)
    let b=blank(s)
    if(!line(at,b)){ s.stuck=n; s.nudge++; return }
    // Every tile between the gap and the pressed tile shifts one square toward the gap.
    const step=Math.floor(at/3)===Math.floor(b/3)?Math.sign(at-b):3*Math.sign(at-b)
    while(b!==at){
      s.tiles[b]=s.tiles[b+step]
      s.tiles[b+step]=0
      b+=step
      s.score++
    }
    s.stuck=null
    if(s.tiles.every((v,i)=>v===SOLVED[i])) s.phase='won'
  },
  display:(s,t)=>t(s.score+'번 이동',s.score+(s.score===1?' move':' moves')),
  units:(n,t)=>t(n+'번',n+(n===1?' move':' moves')),
  message(s,t){
    // Every other press adds an invisible mark so the live hint is read again for a repeated tile.
    if(s.stuck!==null) return t(`${s.stuck}번 조각은 빈칸과 같은 줄이 아니라서 못 움직여요.`,
      `Tile ${s.stuck} is not in line with the gap, so it can't slide.`)+(s.nudge%2?'':'\u200b')
    const keys=globalThis.matchMedia?.('(pointer:fine)').matches
    if(!s.score) return t('빈칸과 같은 줄의 조각을 누르면 빈칸 쪽으로 밀려요. 1부터 8까지 순서대로 맞추세요.',
      'Tap a tile in line with the gap to slide it in. Put 1 to 8 back in order.')+
      (keys?t(' (방향키, 숫자 키 1~8)',' (arrow keys, keys 1–8)'):'')
    return t(`제자리 ${placed(s)} / 8`,`${placed(s)} of 8 tiles in place`)
  },
  paint(s,t){
    const pieces=range(8,i=>{
      const n=i+1,at=s.tiles.indexOf(n)
      return `<button type="button" data-pick="${n}" data-at="${at}" class="piece${at===n-1?' home':''}${s.stuck===n?' stuck':''}" data-nudge="${s.stuck===n?s.nudge:''}" style="${spot(at)}"
        aria-label="${label(s,n,t)}"><span class="art">${view(n)}<b aria-hidden="true">${n}</b></span></button>`
    })
    const done=s.phase==='won'?`<div class="piece done" style="${spot(8)}" aria-hidden="true"><span class="art">${view(0)}</span></div>`:''
    return `<div class="slider" data-phase="${s.phase}"><svg class="defs" aria-hidden="true" width="0" height="0">${scene}</svg>${pieces}${done}</div>`
  },
  // Move pieces in place so a focused tile keeps focus and can glide to its new square.
  patch(board,s,t){
    const slider=board.querySelector('.slider')
    if(!slider||slider.dataset.phase!==s.phase){ board.innerHTML=this.paint(s,t); return }
    for(const button of slider.querySelectorAll('[data-pick]')){
      const n=Number(button.dataset.pick),at=s.tiles.indexOf(n)
      if(button.dataset.at!==String(at)){
        button.dataset.at=at
        button.style.cssText=spot(at)
        button.classList.toggle('home',at===n-1)
      }
      // A tile that cannot slide shakes where the finger is, even when the hint is off screen.
      const nudge=s.stuck===n?String(s.nudge):''
      if(button.dataset.nudge!==nudge){
        button.dataset.nudge=nudge
        button.classList.remove('stuck')
        if(nudge){ void button.offsetWidth; button.classList.add('stuck') }
      }
      const text=label(s,n,t)
      if(button.getAttribute('aria-label')!==text) button.setAttribute('aria-label',text)
    }
  }
}
