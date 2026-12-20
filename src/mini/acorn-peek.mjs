import {range} from './common-art.mjs'

const ROUND=60
const pad=['Numpad7','Numpad8','Numpad9','Numpad4','Numpad5','Numpad6','Numpad1','Numpad2','Numpad3']
const names={
  squirrel:['다람쥐','squirrel'],hedgehog:['고슴도치','hedgehog'],
  fed:['도토리 받음','fed'],ouch:['따끔, 3초 줄어듦','ouch, minus 3 seconds']
}
const clock=s=>{
  const n=Math.ceil(s.time)
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}

const bush=`<path d="M6 98Q2 72 22 70Q24 52 44 58Q56 46 70 58Q92 54 92 74Q100 82 96 98Z" fill="#4f9b5f"/>
  <path d="M10 98Q10 80 26 80Q32 68 46 72Q58 64 70 74Q86 70 90 86Q94 92 92 98Z" fill="#6cbc6f"/>
  ${[[24,86],[52,80],[76,88]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#ff8a7a"/>`).join('')}`
const hole=`<ellipse cx="50" cy="70" rx="30" ry="9" fill="#5a3a24"/>`
const squirrel=`<g class="peek">
  <path d="M70 70Q96 52 82 28Q74 14 64 26Q78 34 70 52Z" fill="#c9733a" stroke="#8a4a22" stroke-width="2"/>
  <path d="M30 72Q28 40 50 38Q72 40 70 72Z" fill="#e0904d"/>
  <circle cx="35" cy="28" r="7" fill="#c9733a"/><circle cx="65" cy="28" r="7" fill="#c9733a"/>
  <circle cx="35" cy="28" r="3.5" fill="#f6c59a"/><circle cx="65" cy="28" r="3.5" fill="#f6c59a"/>
  <ellipse cx="50" cy="44" rx="18" ry="16" fill="#e0904d"/>
  <ellipse cx="50" cy="52" rx="9" ry="6" fill="#fde7cf"/>
  <circle cx="43" cy="42" r="3.4" fill="#22303a"/><circle cx="57" cy="42" r="3.4" fill="#22303a"/>
  <circle cx="44" cy="41" r="1.1" fill="#fff"/><circle cx="58" cy="41" r="1.1" fill="#fff"/>
  <ellipse cx="50" cy="49" rx="2.4" ry="1.8" fill="#5b2e1a"/></g>`
const hedgehog=`<g class="peek">
  <path d="M20 72L16 54 26 58 24 40 34 48 38 30 46 44 54 28 58 44 68 32 68 50 80 42 76 58 86 58 80 72Z" fill="#6d4c3a" stroke="#4a3225" stroke-width="2" stroke-linejoin="round"/>
  <ellipse cx="50" cy="62" rx="20" ry="13" fill="#f2d7b4"/>
  <circle cx="43" cy="59" r="3" fill="#22303a"/><circle cx="57" cy="59" r="3" fill="#22303a"/>
  <circle cx="50" cy="66" r="3" fill="#3a2a22"/></g>`
const acorn=`<g transform="translate(50 30)"><ellipse cx="0" cy="5" rx="8" ry="10" fill="#d99a44"/>
  <path d="M-10 0Q0 -10 10 0Z" fill="#7a4f2a"/><path d="M0 -6v-5" stroke="#7a4f2a" stroke-width="2.5"/></g>`
const art={
  squirrel,hedgehog,
  fed:`<g transform="translate(0 10)">${squirrel}</g>${acorn}
    <text x="80" y="32" font-size="17" font-weight="900" fill="#1d6b4f" stroke="#fff" stroke-width="3" paint-order="stroke" text-anchor="middle" font-family="system-ui">+1</text>`,
  ouch:`<g transform="translate(0 6)">${hedgehog}</g>
    <text x="50" y="32" font-size="17" font-weight="900" fill="#b3261e" stroke="#fff" stroke-width="3" paint-order="stroke" text-anchor="middle" font-family="system-ui">−3s</text>`
}
export const face=kind=>`<svg viewBox="0 0 100 100" aria-hidden="true">${hole}<g transform="translate(0 -13)">${art[kind]??''}</g>${bush}</svg>`
const label=(i,h,t)=>(i+1)+' · '+(h?t(...names[h.kind]):t('빈 덤불','empty bush'))

function begin(s){
  if(s.phase!=='ready') return
  s.phase='running'
  for(const h of s.holes) if(h&&h.life===Infinity) h.life=1.2
}

export default {
  action:true,
  press:true,
  label:t=>t('시작','Start'),
  create:()=>({phase:'ready',time:ROUND,score:0,wait:.6,last:4,
    holes:Array.from({length:9},(_,i)=>i===4?{kind:'squirrel',life:Infinity}:null)}),
  key:e=>{
    const digit=/^Digit([1-9])$/.exec(e.code)
    if(digit) return Number(digit[1])-1
    const i=pad.indexOf(e.code)
    return i<0?undefined:i
  },
  move(s,a,i){
    if(s.phase!=='ready'&&s.phase!=='running') return
    if(a==='start'){ begin(s); return }
    if(a!=='pick'||!Number.isInteger(i)||i<0||i>8) return
    const h=s.holes[i]
    // Before the round only the waiting squirrel starts the clock.
    if(s.phase==='ready'&&h?.kind!=='squirrel') return
    begin(s)
    if(h?.kind==='squirrel'){
      s.score++
      s.holes[i]={kind:'fed',life:.35}
    } else if(h?.kind==='hedgehog'){
      s.time=Math.max(0,s.time-3)
      s.holes[i]={kind:'ouch',life:.5}
      if(!s.time) s.phase='lost'
    }
  },
  tick(s,dt){
    if(s.phase!=='running') return false
    const shown=Math.ceil(s.time)
    let changed=false
    s.time=Math.max(0,s.time-dt)
    if(Math.ceil(s.time)!==shown) changed=true
    if(!s.time){ s.phase='lost'; return true }
    for(const [i,h] of s.holes.entries()){
      if(h&&(h.life-=dt)<=0){ s.holes[i]=null; changed=true }
    }
    s.wait-=dt
    if(s.wait>0) return changed
    const p=1-s.time/ROUND
    const free=s.holes.map((h,i)=>h||i===s.last?-1:i).filter(i=>i>=0)
    const i=free[Math.floor(Math.random()*free.length)]
    const spiky=Math.random()<.28&&p>.1
    if(i!==undefined){
      s.holes[i]={kind:spiky?'hedgehog':'squirrel',life:1.5-.75*p}
      s.last=i
      changed=true
    }
    s.wait=.85-.45*p
    return changed
  },
  display:(s,t)=>t('다람쥐 '+s.score+'마리',s.score+(s.score===1?' squirrel':' squirrels')+' fed'),
  units:(n,t)=>t(n+'마리',n+(n===1?' squirrel':' squirrels')),
  message(s,t){
    if(s.phase==='ready') return t('가운데 다람쥐를 누르면 60초가 시작돼요. 고슴도치는 누르지 마세요.',
      'Tap the middle squirrel to start 60 seconds. Don’t touch the hedgehogs.')
    const keys=globalThis.matchMedia?.('(pointer:fine)').matches
    return t('다람쥐만 누르세요. 고슴도치를 누르면 3초가 줄어요.'+(keys?' 숫자 키 1~9도 돼요.':''),
      'Only squirrels! A hedgehog costs 3 seconds.'+(keys?' Keys 1–9 work too.':''))
  },
  paint(s,t){
    const holes=range(9,i=>{
      const h=s.holes[i],kind=h?.kind??'empty'
      return `<button type="button" data-pick="${i}" data-kind="${kind}" class="hole ${kind}"
        aria-label="${label(i,h,t)}">${face(kind)}</button>`
    })
    return `<div class="grove"><div class="clock"><span>${t('남은 시간','Time left')}</span>
      <i style="--left:${s.time/ROUND*100}%"></i><b>${clock(s)}</b></div>
      <div class="holes">${holes}</div></div>`
  },
  // Update in place so a held finger or keyboard focus stays on the same bush.
  patch(board,s,t){
    if(!board.querySelector('.grove')){ board.innerHTML=this.paint(s,t); return }
    board.querySelector('.clock span').textContent=t('남은 시간','Time left')
    board.querySelector('.clock i').style.setProperty('--left',s.time/ROUND*100+'%')
    board.querySelector('.clock b').textContent=clock(s)
    for(const button of board.querySelectorAll('.hole')){
      const i=Number(button.dataset.pick),h=s.holes[i],kind=h?.kind??'empty'
      if(button.dataset.kind!==kind){
        button.dataset.kind=kind
        button.className='hole '+kind
        button.innerHTML=face(kind)
      }
      const text=label(i,h,t)
      if(button.getAttribute('aria-label')!==text) button.setAttribute('aria-label',text)
    }
  }
}
