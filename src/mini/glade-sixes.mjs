import {shuffle} from './common-art.mjs'

const N=6,BLANKS=20,LIMIT=3599,ERASE=100
const names=[['딸기','strawberry'],['도토리','acorn'],['잎','leaf'],['블루베리','blueberry'],['꽃','flower'],['버섯','mushroom']]
const steps={left:[-1,0],up:[0,-1],right:[1,0],down:[0,1]}
// Each kind has its own shape and color, and its number, so the seeds still differ without color.
const art=[
  `<path d="M24 43C12 34 8 24 10 18Q13 11 24 13Q35 11 38 18C40 24 36 34 24 43Z" fill="#e0453a" stroke="#8c1d17" stroke-width="2" stroke-linejoin="round"/>
   <path d="M16 12L24 16L32 12L29 7L24 10L19 7Z" fill="#4f9e45" stroke="#1b4f1d" stroke-width="1.6" stroke-linejoin="round"/>
   <g fill="#ffe08a"><circle cx="18" cy="22" r="1.4"/><circle cx="28" cy="21" r="1.4"/><circle cx="23" cy="28" r="1.4"/><circle cx="31" cy="29" r="1.4"/><circle cx="17" cy="31" r="1.4"/><circle cx="24" cy="36" r="1.4"/></g>`,
  `<path d="M12 21C12 36 18 43 24 44C30 43 36 36 36 21Z" fill="#d99a44" stroke="#7a4f2a" stroke-width="2" stroke-linejoin="round"/>
   <path d="M8 22Q9 11 24 10Q39 11 40 22Z" fill="#7a4f2a" stroke="#4f3018" stroke-width="2" stroke-linejoin="round"/>
   <path d="M24 10V4" stroke="#4f3018" stroke-width="3" stroke-linecap="round"/>`,
  `<path d="M24 4C38 13 39 31 24 42C9 31 10 13 24 4Z" fill="#4f9e45" stroke="#1b4f1d" stroke-width="2" stroke-linejoin="round"/>
   <path d="M24 46V12M24 22L17 16M24 30L31 23M24 36L17 31" stroke="#1b4f1d" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
  `<g stroke="#1e2f73" stroke-width="2"><circle cx="16" cy="29" r="9" fill="#4a64c8"/><circle cx="32" cy="29" r="9" fill="#5b78dc"/><circle cx="24" cy="16" r="9" fill="#3f55b0"/></g>
   <g fill="#1e2f73"><circle cx="16" cy="26" r="1.8"/><circle cx="32" cy="26" r="1.8"/><circle cx="24" cy="13" r="1.8"/></g>`,
  `<g fill="#f7c948" stroke="#9a6a00" stroke-width="1.8"><circle cx="24" cy="11" r="7"/><circle cx="36" cy="20" r="7"/><circle cx="31" cy="35" r="7"/><circle cx="17" cy="35" r="7"/><circle cx="12" cy="20" r="7"/></g>
   <circle cx="24" cy="24" r="7" fill="#e0792b" stroke="#8a3f0c" stroke-width="1.8"/>`,
  `<path d="M19 26H29L31 43H17Z" fill="#f6ead0" stroke="#8a6d45" stroke-width="2" stroke-linejoin="round"/>
   <path d="M6 27C6 14 14 7 24 7C34 7 42 14 42 27Z" fill="#9355c2" stroke="#4d2370" stroke-width="2" stroke-linejoin="round"/>
   <g fill="#fff"><circle cx="16" cy="18" r="2.6"/><circle cx="27" cy="13" r="2.2"/><circle cx="33" cy="21" r="2.6"/><circle cx="22" cy="22" r="1.8"/></g>`]

const row=i=>Math.floor(i/N),col=i=>i%N
const bed=i=>Math.floor(row(i)/2)*2+Math.floor(col(i)/3)
// The row, the column and the 2×3 bed of every spot.
const units=[]
for(let r=0;r<N;r++) units.push({kind:'row',cells:Array.from({length:N},(_,c)=>r*N+c)})
for(let c=0;c<N;c++) units.push({kind:'col',cells:Array.from({length:N},(_,r)=>r*N+c)})
for(let b=0;b<N;b++) units.push({kind:'bed',cells:Array.from({length:N},(_,k)=>(Math.floor(b/2)*2+Math.floor(k/3))*N+(b%2)*3+k%3)})
const peers=Array.from({length:N*N},(_,i)=>units.filter(u=>u.cells.includes(i)))

// A full board: one fixed pattern, then seeds, rows inside a band, bands, columns inside a stack and stacks
// are shuffled, which keeps every row, column and bed whole.
function full(){
  const seeds=shuffle([1,2,3,4,5,6])
  const rows=shuffle([0,1,2]).flatMap(b=>shuffle([0,1]).map(k=>b*2+k))
  const cols=shuffle([0,1]).flatMap(s=>shuffle([0,1,2]).map(k=>s*3+k))
  return Array.from({length:N*N},(_,i)=>{
    const r=rows[row(i)],c=cols[col(i)]
    return seeds[((r%2)*3+Math.floor(r/2)+c)%N]
  })
}
const allowed=(cells,i)=>[1,2,3,4,5,6].filter(v=>peers[i].every(u=>u.cells.every(j=>cells[j]!==v)))
// Finishes a board with the two plain steps a person uses: a spot with one seed left, or a seed with one spot left
// in its row, column or bed. Returns null when those steps get stuck.
function solve(given){
  const cells=[...given]
  for(let moved=true;moved;){
    moved=false
    for(let i=0;i<N*N;i++){
      if(cells[i]) continue
      const can=allowed(cells,i)
      if(can.length===1){ cells[i]=can[0]; moved=true }
    }
    for(const {cells:u} of units) for(let v=1;v<=N;v++){
      if(u.some(j=>cells[j]===v)) continue
      const spots=u.filter(j=>!cells[j]&&allowed(cells,j).includes(v))
      if(spots.length===1){ cells[spots[0]]=v; moved=true }
    }
  }
  return cells.includes(0)?null:cells
}
function dig(answer){
  const given=[...answer]
  let blanks=0
  for(const i of shuffle([...Array(N*N).keys()])){
    if(blanks===BLANKS) break
    given[i]=0
    if(solve(given)) blanks++
    else given[i]=answer[i]
  }
  return blanks===BLANKS?given:null
}
// Every spot whose seed is also in its row, column or bed.
function clashes(s){
  const out=new Set()
  for(const {cells:u} of units) for(const i of u) for(const j of u)
    if(i!==j&&s.cells[i]&&s.cells[i]===s.cells[j]) out.add(i)
  return out
}
const empty=s=>s.cells.filter(v=>!v).length
const clock=n=>{ n=Math.floor(n); return Math.floor(n/60)+':'+String(n%60).padStart(2,'0') }
const spot=(i,t)=>t(`${row(i)+1}줄 ${col(i)+1}칸`,`Row ${row(i)+1}, spot ${col(i)+1}`)
const seed=(v,t)=>t(...names[v-1])
// Korean particles follow the last sound of the word: 딸기가, 잎이.
const josa=(word,after,plain)=>word+((word.charCodeAt(word.length-1)-0xac00)%28?after:plain)
const where={row:['가로줄','row'],col:['세로줄','column'],bed:['밭','bed']}

function begin(s){
  if(s.phase!=='ready') return false
  s.phase='running'
  s.note='start'
  return true
}
function label(s,i,t,bad){
  const v=s.cells[i]
  if(!v) return spot(i,t)+t(' · 빈칸',' · empty')
  return spot(i,t)+' · '+(s.given[i]?t('처음부터 있던 ','given '):t('심은 ','planted '))+seed(v,t)+(bad.has(i)?t(' · 겹침',' · repeats'):'')
}
const picture=(v,cls)=>`<span class="${cls}"><svg viewBox="0 0 48 48" aria-hidden="true">${art[v-1]}</svg><i aria-hidden="true">${v}</i></span>`

export default {
  action:true,
  // Spots and seeds answer on pointerdown, like the bushes of Acorn Peek.
  press:true,
  lower:true,
  // The last seed can be planted under a finger that taps again, so the result dialog waits out a quick second press.
  hold:600,
  label:t=>t('시작','Start'),
  solve,
  clashes,
  // A round in progress asks before New game throws it away.
  keep:s=>s.phase==='running'&&s.cells.some((v,i)=>v&&!s.given[i]),
  create(){
    let answer,given
    for(let tries=0;tries<40&&!given;tries++){ answer=full(); given=dig(answer) }
    // Forty boards that the plain steps cannot dig to twenty spots do not happen in practice; keep the last one whole.
    given??=answer.map((v,i)=>i<BLANKS?0:v)
    return {phase:'ready',time:0,score:0,answer,given,cells:[...given],cursor:given.indexOf(0),note:'',nudge:0,last:null}
  },
  key(e){
    const digit=/^(?:Digit|Numpad)([0-6])$/.exec(e.code)
    if(digit) return ERASE+Number(digit[1])
    if(e.code==='Backspace'||e.code==='Delete') return ERASE
  },
  aim:s=>`[data-pick="${s.cursor}"]`,
  move(s,a,arg){
    if(s.phase!=='ready'&&s.phase!=='running') return
    const valid=a==='start'||steps[a]||a==='pick'&&Number.isInteger(arg)&&(arg>=0&&arg<N*N||arg>=ERASE&&arg<=ERASE+N)
    if(!valid) return
    const first=begin(s)
    if(a==='pick'&&arg<N*N){ s.cursor=arg; s.last=arg; if(!first) s.note='chose' }
    if(first||a==='start') return
    const note=n=>{ s.note=n; s.nudge++ }
    if(steps[a]){
      const [dx,dy]=steps[a],x=col(s.cursor)+dx,y=row(s.cursor)+dy
      if(x>=0&&x<N&&y>=0&&y<N) s.cursor=y*N+x
      s.note='chose'
      return
    }
    if(arg<N*N) return
    const i=s.cursor,v=arg-ERASE
    s.last=i
    if(s.given[i]) return note('fixed')
    if(s.cells[i]===v) return note(v?'same':'erased')
    s.cells[i]=v
    if(!v) return note('erased')
    const bad=clashes(s)
    if(bad.has(i)) return note('clash')
    if(!empty(s)&&!bad.size){
      s.phase='won'
      s.score=Math.max(1,Math.floor(s.time))
      return
    }
    note(empty(s)?'planted':'full')
  },
  tick(s,dt){
    if(s.phase!=='running') return false
    const shown=Math.floor(s.time)
    s.time=Math.min(LIMIT,s.time+dt)
    return Math.floor(s.time)!==shown
  },
  display:(s,t)=>t('빈칸 '+empty(s),empty(s)+' empty'),
  units:n=>clock(n),
  result:(s,t)=>t(`${clock(s.score)} 만에 다 심었어요`,`All planted in ${clock(s.score)}`),
  message(s,t){
    // Every other note adds an invisible mark so the live hint is read again when its words stay the same.
    const again=s.nudge%2?'':'\u200b'
    const i=s.last??s.cursor,v=s.cells[i]
    if(s.phase==='ready') return t('시작을 누르거나 칸을 누르면 그림이 보이고 시간이 흘러요.','Press Start or tap a spot to uncover the pictures and start the clock.')+
      (globalThis.matchMedia?.('(pointer:fine)').matches?t(' 스페이스로도 시작해요.',' Space starts too.'):'')
    if(s.note==='fixed') return t(`${spot(i,t)}은 처음부터 있던 칸이라 바꿀 수 없어요. 빈칸을 고르세요.`,`${spot(i,t)} was there from the start and cannot change. Pick an empty spot.`)+again
    if(!empty(s)&&clashes(s).size) return t('빈칸은 없지만 겹친 칸이 있어요. 빨간 칸을 고치세요.','No empty spots, but some pictures repeat. Fix the red spots.')+again
    if(s.note==='clash'){
      const unit=peers[i].find(u=>u.cells.some(j=>j!==i&&s.cells[j]===v))
      return t(`${josa(names[v-1][0],'이','가')} 같은 ${where[unit.kind][0]}에 또 있어요. 빨간 칸을 고치세요.`,`That ${seed(v,t)} is already in this ${where[unit.kind][1]}. Fix the red spots.`)+again
    }
    if(s.note==='erased') return t(`${spot(i,t)}을 비웠어요 · 빈칸 ${empty(s)}`,`${spot(i,t)} cleared · ${empty(s)} empty`)+again
    if(s.note==='planted'||s.note==='same') return t(`${spot(i,t)}에 ${josa(names[v-1][0],'을','를')} 심었어요 · 빈칸 ${empty(s)}`,`Planted: ${seed(v,t)} at ${spot(i,t)} · ${empty(s)} empty`)+again
    const fine=globalThis.matchMedia?.('(pointer:fine)').matches
    return t('빈칸을 고르고 아래 그림을 누르세요.','Pick an empty spot, then tap a picture below.')+
      (fine?t(' 방향키로 고르고 숫자 키 1~6으로 심어요.',' Arrow keys pick, number keys 1–6 plant.'):'')
  },
  paint(s,t){
    const covered=s.phase==='ready',bad=clashes(s)
    const v=s.cells[s.cursor]
    const spots=Array.from({length:N*N},(_,i)=>{
      const here=s.cells[i],cls=['spot','b'+bed(i)]
      if(i===s.cursor&&!covered) cls.push('pick')
      if(!covered&&(row(i)===row(s.cursor)||col(i)===col(s.cursor)||bed(i)===bed(s.cursor))) cls.push('line')
      if(!covered&&v&&here===v) cls.push('same')
      if(!covered&&bad.has(i)) cls.push('clash')
      // A covered board does not show where the given pictures are (review 1).
      if(s.given[i]&&!covered) cls.push('given')
      const face=covered||!here?'':picture(here,s.given[i]?'seed fixed':'seed')
      // Beds are split by a thin empty track in the grid: 3 columns, track, 3 columns; rows the same in pairs.
      const area=`grid-area:${row(i)+Math.floor(row(i)/2)+1}/${col(i)+Math.floor(col(i)/3)+1}`
      return `<button type="button" data-pick="${i}" class="${cls.join(' ')}" style="${area}" tabindex="${i===s.cursor?0:-1}" aria-label="${covered?spot(i,t):label(s,i,t,bad)}">${face}</button>`
    }).join('')
    // A covered board does not count what is on it (review 2).
    const left=v=>N-s.cells.filter(x=>x===v).length
    const tray=[1,2,3,4,5,6].map(v=>`<button type="button" data-pick="${ERASE+v}" class="tool${left(v)||covered?'':' used'}" aria-label="${v} ${seed(v,t)} ${t('심기','plant')}${covered?'':t(` · ${left(v)}개 남음`,` · ${left(v)} left`)}">${picture(v,'pic')}</button>`).join('')+
      `<button type="button" data-pick="${ERASE}" class="tool erase" aria-label="${t('지우기','Erase')}"><span aria-hidden="true">⌫</span></button>`
    return `<div class="glade${covered?' covered':''}" data-given="${s.given.join('')}" data-cells="${s.cells.join('')}" data-cursor="${s.cursor}">
      <div class="glade-clock"><span>${t('시간','Time')}</span><b>${clock(s.time)}</b></div>
      <div class="plots">${spots}</div><div class="tray">${tray}</div></div>`
  },
  // The clock changes every second, so only the clock is touched unless the board itself changed.
  patch(board,s,t){
    const html=this.paint(s,t)
    const key=html.replace(/<div class="glade-clock">[\s\S]*?<\/div>/,'')
    if(board.dataset.key===key&&board.querySelector('.glade-clock b')){
      board.querySelector('.glade-clock b').textContent=clock(s.time)
      return
    }
    const focus=document.activeElement
    const onSpot=focus===board||board.contains(focus)&&Number(focus.dataset?.pick)<N*N
    const tool=board.contains(focus)?focus.dataset?.pick:undefined
    board.innerHTML=html
    board.dataset.key=key
    if(s.phase!=='running') return
    if(onSpot) board.querySelector(`[data-pick="${s.cursor}"]`)?.focus({preventScroll:true})
    else if(tool!==undefined) board.querySelector(`[data-pick="${tool}"]`)?.focus({preventScroll:true})
  }
}
