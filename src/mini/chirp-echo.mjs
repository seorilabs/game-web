import {range} from './common-art.mjs'

const GOAL=15
const names=[['빨간 새','red bird'],['노란 새','yellow bird'],['파란 새','blue bird'],['보라 새','purple bird']]
const colors=['#e0573f','#f0b62a','#3d84d4','#8a5cc8']
const wings=['#b23b28','#c98a12','#25609e','#62399a']
// Each bird has its own crest so the four stay distinct without color.
const crests=[
  '<path d="M44 22Q42 8 52 6Q50 14 56 20Z" fill="#b23b28"/>',
  '<circle cx="50" cy="14" r="6" fill="#c98a12"/><circle cx="58" cy="17" r="4" fill="#c98a12"/>',
  '<path d="M40 24L46 8 52 22 58 10 60 26Z" fill="#25609e"/>',
  '<path d="M48 22Q60 4 70 14Q60 14 56 24Z" fill="#62399a"/>'
]
const notes='<g class="notes" fill="#1d4f43" font-family="system-ui" font-weight="900"><text x="12" y="30" font-size="20">♪</text><text x="76" y="24" font-size="16">♫</text></g>'
export const bird=(i,mood='')=>`<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M4 86Q50 78 96 88" stroke="#8a5a34" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M70 84q8 3 10 -3" stroke="#5b9b52" stroke-width="5" stroke-linecap="round" fill="none"/>
  <g class="body">${crests[i]}
  <path d="M28 60Q8 70 10 80Q24 76 32 70Z" fill="${wings[i]}"/>
  <ellipse cx="50" cy="56" rx="24" ry="22" fill="${colors[i]}"/>
  <ellipse cx="52" cy="62" rx="14" ry="12" fill="#fff6e0"/>
  <path d="M34 54Q44 70 58 60Q46 60 34 50Z" fill="${wings[i]}"/>
  <circle cx="56" cy="44" r="4" fill="#22303a"/><circle cx="57.4" cy="42.6" r="1.3" fill="#fff"/>
  <path d="M${mood==='lit'?'66 44L80 40 66 50L78 54 66 52':'66 44L80 48 66 52'}Z" fill="#f08a24" stroke="#a6561b" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M44 78v8M56 78v8" stroke="#a6561b" stroke-width="3" stroke-linecap="round"/></g>
  ${mood==='lit'?notes:''}${mood==='miss'?'<text x="84" y="28" font-size="26" font-weight="900" fill="#b3261e" stroke="#fff" stroke-width="3" paint-order="stroke" text-anchor="middle" font-family="system-ui">✕</text>':''}
</svg>`
const add=s=>s.song.push(Math.floor(Math.random()*4))
const rest=s=>{ s.mode='rest'; s.timer=.8; s.step=0 }
const mood=(s,i)=>s.lit===i?'lit':s.miss===i?'miss':s.miss!==null&&s.song[s.step]===i?'want':''
const label=(s,i,t)=>(i+1)+' · '+t(...names[i])+
  ({lit:t(' · 노래 중',' · singing'),miss:t(' · 틀림',' · wrong'),want:t(' · 정답',' · right answer')}[mood(s,i)]??'')
const status=(s,t)=>s.phase==='ready'?t('준비','Ready'):s.miss!==null?t('틀렸어요','Wrong bird'):s.mode==='echo'||s.mode==='end'?t('내 차례','Your turn'):t('새들의 노래','Birds singing')

function begin(s){
  if(s.phase!=='ready') return false
  s.phase='running'
  add(s)
  rest(s)
  return true
}

export default {
  action:true,
  press:true,
  live:true,
  goal:GOAL,
  label:t=>t('시작','Start'),
  create:()=>({phase:'ready',mode:'wait',song:[],step:0,play:0,lit:null,timer:0,glow:0,score:0,miss:null}),
  key:e=>{
    const m=/^(?:Digit|Numpad)([1-4])$/.exec(e.code)
    return m?Number(m[1])-1:undefined
  },
  move(s,a,i){
    if(a==='start'){ begin(s); return }
    if(a!=='pick'||!Number.isInteger(i)||i<0||i>3) return
    // The press that starts the round is not an answer.
    if(begin(s)||s.phase!=='running'||s.mode!=='echo') return
    // The round ends a moment later so the result never opens under the finger.
    if(s.song[s.step]!==i){ s.miss=i; s.lit=null; s.glow=0; s.mode='end'; s.timer=.6; return }
    s.lit=i
    s.glow=.25
    if(++s.step<s.song.length) return
    s.score=s.song.length
    if(s.score>=GOAL){ s.mode='end'; s.timer=.6; return }
    add(s)
    rest(s)
  },
  tick(s,dt){
    if(s.phase!=='running') return false
    let changed=false
    if(s.glow>0&&(s.glow-=dt)<=0){ s.glow=0; s.lit=null; changed=true }
    if(s.mode==='echo') return changed
    s.timer-=dt
    if(s.timer>0) return changed
    const n=s.song.length
    if(s.mode==='end'){ s.lit=null; s.phase=s.miss===null?'won':'lost'; return true }
    if(s.mode==='rest'){
      s.mode='listen'
      s.play=0
      s.lit=null
      s.glow=0
      s.timer=.15
      return true
    }
    if(s.lit===null){
      s.lit=s.song[s.play]
      s.timer=Math.max(.3,.62-.024*n)
    } else {
      s.lit=null
      s.timer=Math.max(.1,.2-.006*n)
      if(++s.play>=n){ s.mode='echo'; s.step=0 }
    }
    return true
  },
  display:(s,t)=>t('노래 '+s.score+'음',s.score+(s.score===1?' note':' notes')),
  units:(n,t)=>t(n+'음',n+(n===1?' note':' notes')),
  message(s,t){
    if(s.phase==='ready') return t('시작을 누르면 새들이 차례로 노래해요. 같은 순서로 새를 누르세요.',
      'Press Start and the birds sing in turn. Tap them in the same order.')
    if(s.mode==='end') return s.miss===null?t('노래를 끝까지 따라 불렀어요!','You echoed the whole song!')
      :t(`틀렸어요. ${s.song[s.step]+1}번 새 차례였어요.`,`Wrong bird. It was bird ${s.song[s.step]+1}.`)
    if(s.mode!=='echo') return t('잘 보고 들어요. 노래가 끝나면 내 차례예요.','Watch and listen. Your turn comes when the song ends.')
    const keys=globalThis.matchMedia?.('(pointer:fine)').matches
    return t(`따라 누르세요 · ${s.step+1} / ${s.song.length}번째 새`+(keys?' (숫자 키 1~4)':''),
      `Your turn · bird ${s.step+1} / ${s.song.length}`+(keys?' (keys 1–4)':''))
  },
  paint(s,t){
    const birds=range(4,i=>{
      const m=mood(s,i)
      return `<button type="button" data-pick="${i}" data-mood="${m}" class="bird b${i} ${m}"
        aria-label="${label(s,i,t)}"><b aria-hidden="true">${i+1}</b>${bird(i,m)}</button>`
    })
    const dots=range(s.song.length,k=>`<i class="${(s.mode==='echo'||s.mode==='end')&&k<s.step?'on':''}"></i>`)
    return `<div class="chorus" data-mode="${s.phase==='ready'?'wait':s.mode}"><div class="song"><span>${status(s,t)}</span>
      <span class="dots" aria-hidden="true">${dots}</span></div>
      <div class="birds">${birds}</div></div>`
  },
  // Update in place so a held finger or keyboard focus stays on the same bird.
  patch(board,s,t){
    const chorus=board.querySelector('.chorus')
    if(!chorus){ board.innerHTML=this.paint(s,t); return }
    const mode=s.phase==='ready'?'wait':s.mode
    if(chorus.dataset.mode!==mode) chorus.dataset.mode=mode
    const song=document.createElement('div')
    song.innerHTML=this.paint(s,t)
    const fresh=song.querySelector('.song').innerHTML
    if(chorus.querySelector('.song').innerHTML!==fresh) chorus.querySelector('.song').innerHTML=fresh
    for(const button of board.querySelectorAll('.bird')){
      const i=Number(button.dataset.pick),m=mood(s,i)
      if(button.dataset.mood!==m){
        button.dataset.mood=m
        button.className=`bird b${i} ${m}`
        button.innerHTML=`<b aria-hidden="true">${i+1}</b>${bird(i,m)}`
      }
      const text=label(s,i,t)
      if(button.getAttribute('aria-label')!==text) button.setAttribute('aria-label',text)
    }
  }
}
