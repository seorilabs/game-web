import {range,shuffle} from './common-art.mjs'

const COUNT=7,CAP=4,COLORS=5
// Each stone has its own color and its own mark, so they can be told apart without seeing the colors.
const stones=[null,
  {ko:'빨강',en:'red',fill:'#d9573f',dark:'#8e2f1f',mark:'<circle r="3.2" fill="#ffe3d9"/>'},
  {ko:'노랑',en:'yellow',fill:'#efc23d',dark:'#8a6a0c',mark:'<path d="M0-4L4 3H-4Z" fill="#5c4300"/>'},
  {ko:'파랑',en:'blue',fill:'#4479c9',dark:'#1f417e',mark:'<path d="M-5-1.6H5M-5 1.6H5" stroke="#dce9ff" stroke-width="1.7" stroke-linecap="round"/>'},
  {ko:'초록',en:'green',fill:'#5ea64c',dark:'#2f6224',mark:'<path d="M0-4.2L3.6 0 0 4.2-3.6 0Z" fill="#163d0e"/>'},
  {ko:'보라',en:'purple',fill:'#8d5cc2',dark:'#4f2e78',mark:'<path d="M0-4.5V4.5M-4.5 0H4.5" stroke="#f1e4ff" stroke-width="2" stroke-linecap="round"/>'}]
const pad=['Numpad1','Numpad2','Numpad3','Numpad4','Numpad5','Numpad6','Numpad7']

const name=(c,t)=>t(stones[c].ko,stones[c].en)
const sorted=x=>x.length===CAP&&x.every(c=>c===x[0])
const won=s=>s.stacks.every(x=>!x.length||sorted(x))
const finished=s=>s.stacks.filter(sorted).length
const fits=(stone,to)=>to.length<CAP&&(!to.length||to.at(-1)===stone)
// No stone has anywhere to go, so only undo gets out.
const stuck=s=>s.phase==='running'&&!won(s)&&!s.stacks.some((from,a)=>from.length&&s.stacks.some((to,b)=>a!==b&&fits(from.at(-1),to)))
const moves=(n,t)=>t(n+'번',n+(n===1?' move':' moves'))

// One way to sort every cairn, trying each sensible move once per arrangement; null if none turns up in time.
function solve(stacks,budget=40000){
  const seen=new Set()
  const go=st=>{
    if(st.every(x=>!x.length||sorted(x))) return true
    const key=st.map(x=>x.join('')).sort().join('|')
    if(seen.has(key)||--budget<0) return false
    seen.add(key)
    for(let a=0;a<st.length;a++){
      const from=st[a]
      if(!from.length||sorted(from)) continue
      const one=from.every(c=>c===from[0])
      let empty=false
      for(let b=0;b<st.length;b++){
        const to=st[b]
        if(a===b||!fits(from.at(-1),to)) continue
        // One empty cairn is as good as another, and a cairn of one color gains nothing by moving to one.
        if(!to.length){ if(empty||one) continue; empty=true }
        to.push(from.pop())
        const ok=go(st)
        from.push(to.pop())
        if(ok) return true
      }
    }
    return false
  }
  return go(stacks.map(x=>[...x]))
}

function cairn(s,i,t){
  const x=s.stacks[i],held=s.held===i,done=s.phase!=='running'
  const rock=(c,y)=>`<g transform="translate(20 ${y})" fill="${stones[c].fill}" stroke="${stones[c].dark}" stroke-width="1.6" stroke-linejoin="round">
    <path d="M-16 2Q-17-8-5-9Q11-10 16-3Q18 7 5 9Q-14 10-16 2Z"/><g stroke="none">${stones[c].mark}</g></g>`
  const art=x.map((c,k)=>rock(c,held&&k===x.length-1?16:110-k*21)).join('')
  // A finished cairn grows a small sprout on top.
  const sprout=sorted(x)?`<path d="M20 26V17M20 20Q14 13 10 17Q15 21 20 20M20 18Q26 11 30 15Q25 19 20 18" fill="#7cc35b" stroke="#2f6224" stroke-width="1.4"/>`:''
  const label=t(`${i+1}번 돌탑`,`Cairn ${i+1}`)+(x.length
    ? t(' · 아래부터 ',' · bottom up ')+x.map(c=>name(c,t)).join(', ')+t(' · 맨 위 ',' · top ')+name(x.at(-1),t)
    : t(' · 비었음',' · empty'))+(sorted(x)?t(' · 완성',' · sorted'):'')+(held?t(` · ${name(x.at(-1),t)} 돌을 들었음`,` · holding the ${name(x.at(-1),t)} stone`):'')
  return `<button type="button" data-pick="${i+1}" class="cairn${held?' held':''}${sorted(x)?' sorted':''}" aria-pressed="${held}" aria-label="${label}"${done?' disabled':''}>
    <svg viewBox="0 0 40 132" aria-hidden="true"><ellipse cx="20" cy="124" rx="17" ry="5" fill="#a8c7a0"/>${sprout}${art}</svg><b aria-hidden="true">${i+1}</b></button>`
}

export default {
  lower:true,
  // Reuses the common key hook that turn games opt into; this game reads 1–7, Backspace and Escape.
  slide:true,
  // A quick second tap on the last cairn must not press the result dialog that opens under the finger.
  settle:600,
  // A quick second Enter on the last cairn must not press Play again on the result dialog either.
  hold:600,
  stuck,
  solve,
  create(){
    // Five colors of four stones dealt over five cairns, two cairns left empty; only boards that can be sorted.
    for(let k=0;k<200;k++){
      const all=shuffle(Array.from({length:COLORS*CAP},(_,n)=>Math.floor(n/CAP)+1))
      const stacks=Array.from({length:COLORS},(_,i)=>all.slice(i*CAP,i*CAP+CAP))
      stacks.push([],[])
      if(stacks.slice(0,COLORS).some(x=>new Set(x).size<2)||!solve(stacks)) continue
      return {phase:'running',stacks,held:null,history:[],score:0,note:'',nudge:0}
    }
    // A fixed mixed bank if the search ever runs out.
    const stacks=[[1,2,3,4],[5,1,2,3],[4,5,1,2],[3,4,5,1],[2,3,4,5],[],[]]
    return {phase:'running',stacks,held:null,history:[],score:0,note:'',nudge:0}
  },
  key(e){
    const m=/^Digit([1-7])$/.exec(e.code)
    if(m) return Number(m[1])
    const i=pad.indexOf(e.code)
    if(i>=0) return i+1
    if(['Backspace','Delete'].includes(e.code)) return 'undo'
    if(e.code==='Escape') return 'drop'
  },
  move(s,a,c){
    if(s.phase!=='running') return
    if(a==='pick'&&(c==='undo'||c==='drop')) a=c
    const note=n=>{ s.note=n; s.nudge++ }
    if(a==='undo'){
      if(!s.history.length) return note('none')
      const [from,to]=s.history.pop()
      s.stacks[from].push(s.stacks[to].pop())
      s.held=null
      s.score++
      return note('undo')
    }
    if(a==='drop'){
      if(s.held===null) return
      s.held=null
      return note('drop')
    }
    if(a!=='pick'||!Number.isInteger(c)||c<1||c>COUNT) return
    const i=c-1
    if(s.held===null){
      if(!s.stacks[i].length) return note('empty')
      s.held=i
      s.note=''
      return
    }
    if(s.held===i){ s.held=null; return note('drop') }
    const from=s.stacks[s.held],to=s.stacks[i]
    if(to.length>=CAP) return note('full')
    if(!fits(from.at(-1),to)) return note('color')
    to.push(from.pop())
    s.history.push([s.held,i])
    s.held=null
    s.score++
    s.note=''
    if(won(s)) s.phase='won'
  },
  display:(s,t)=>t(s.score+'번 옮김',s.score+(s.score===1?' move':' moves')),
  units:moves,
  message(s,t){
    // Every other press adds an invisible mark so the live hint is read again for a repeated note.
    const again=s.nudge%2?'':'\u200b'
    const n=finished(s),held=s.held===null?null:s.stacks[s.held].at(-1)
    const sorted=t(`완성한 돌탑 ${n} / 5`,`${n} of 5 cairns sorted`)
    const lifted=held&&t(`${s.held+1}번 돌탑의 ${name(held,t)} 돌을 들었어요. `,`You lifted the ${name(held,t)} stone from cairn ${s.held+1}. `)
    // A stone lifted on a stuck board is still named, so the cairn's yellow ring is explained (review 1).
    if(stuck(s)) return (lifted||'')+t('막혔어요. 어느 돌도 놓을 곳이 없어요. ↶ 되돌리기로 한 수씩 물러나세요.','Stuck: no stone has anywhere to go. Use ↶ Undo to step back.')+again
    if(s.note==='empty') return t('빈 돌탑에는 들 돌이 없어요. 돌이 있는 돌탑을 누르세요.','An empty cairn has no stone to lift. Tap a cairn with stones.')+again
    if(s.note==='none') return t('되돌릴 수가 없어요. 아직 옮긴 돌이 없어요.','Nothing to undo yet.')+again
    if(s.note==='full') return t('그 돌탑은 4개로 꽉 찼어요. 다른 돌탑을 누르세요.','That cairn is full with four stones. Tap another cairn.')+again
    if(s.note==='color'&&held) return t(`${name(held,t)} 돌은 ${name(held,t)} 돌 위나 빈 돌탑에만 놓을 수 있어요.`,
      `A ${name(held,t)} stone only goes on a ${name(held,t)} stone or an empty cairn.`)+again
    if(held) return t(`${s.held+1}번 돌탑의 ${name(held,t)} 돌을 들었어요. 놓을 돌탑을 누르세요. 같은 돌탑을 누르면 내려놓아요.`,
      `You lifted the ${name(held,t)} stone from cairn ${s.held+1}. Tap where it goes, or the same cairn to put it back.`)
    if(s.note==='undo') return t(`한 수 되돌렸어요. 되돌리기도 1번 옮김으로 세어요. ${sorted}`,`Took back one move. Undo counts as a move too. ${sorted}.`)+again
    if(!s.history.length&&!s.score){
      const keys=globalThis.matchMedia?.('(pointer:fine)').matches
      return t('돌탑을 눌러 맨 위 돌을 들고, 놓을 돌탑을 누르세요.','Tap a cairn to lift its top stone, then tap where it goes.')+
        (keys?t(' (숫자 키 1~7, ⌫ 되돌리기)',' (keys 1–7, ⌫ undo)'):'')
    }
    return t(`${sorted} · 같은 색 돌 위나 빈 돌탑에 놓아요.`,`${sorted} · Stones go on their own color or an empty cairn.`)
  },
  paint(s,t){
    const done=s.phase!=='running'
    return `<div class="cairns" data-phase="${s.phase}" data-stacks="${s.stacks.map(x=>x.join('')).join(',')}">${range(COUNT,i=>cairn(s,i,t))}</div>
      <div class="keys"><button type="button" data-act="undo"${done||!s.history.length?' disabled':''}>${t('↶ 되돌리기','↶ Undo')}</button></div>`
  }
}
