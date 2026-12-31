import {range,shuffle} from './common-art.mjs'

const SLOTS=4,TRIES=8
// Each fruit has its own color and outline so they can be told apart without seeing the colors.
const fruits=[null,
  {ko:'딸기',en:'strawberry',fill:'#d8403a',dark:'#8f2622',art:'<path d="M0 10C-9 4-10-3-7-6C-4-8 4-8 7-6C10-3 9 4 0 10Z"/><path d="M-6-6L0-3 6-6 3-9 0-7-3-9Z" fill="#3f9a4e" stroke="#256b33"/><g fill="#ffe08a" stroke="none"><circle cx="-3" cy="-1" r="1"/><circle cx="3" cy="-1" r="1"/><circle cx="0" cy="3" r="1"/><circle cx="-2" cy="6" r=".9"/><circle cx="2" cy="6" r=".9"/></g>'},
  {ko:'귤',en:'tangerine',fill:'#ef8a24',dark:'#9a520c',art:'<circle cx="0" cy="1" r="8.5"/><path d="M0-7Q4-12 9-9Q4-6 0-7Z" fill="#3f9a4e" stroke="#256b33"/><circle cx="-3" cy="-2" r="1.6" fill="#ffc27a" stroke="none"/>'},
  {ko:'레몬',en:'lemon',fill:'#f2cc2e',dark:'#86690a',art:'<path d="M-11 0Q-6-8 0-8Q6-8 11 0Q6 8 0 8Q-6 8-11 0Z"/><path d="M-4-3Q0-5 4-3" fill="none" stroke="#fff3b0" stroke-width="1.6"/>'},
  {ko:'청사과',en:'green apple',fill:'#6fb33f',dark:'#356b17',art:'<path d="M0-4C4-9 10-6 9 1C8 7 4 10 0 8C-4 10-8 7-9 1C-10-6-4-9 0-4Z"/><path d="M0-4L1.5-10" stroke="#6b4423" stroke-width="1.8" fill="none"/><path d="M2-7Q6-11 8-8Q5-6 2-7Z" fill="#3f9a4e" stroke="#256b33"/>'},
  {ko:'블루베리',en:'blueberry',fill:'#3d6fc4',dark:'#1f3f7a',art:'<circle cx="0" cy="1" r="8.5"/><path d="M-3-4L-1-2 0-5 1-2 3-4 2.5-.5-2.5-.5Z" fill="#1f3f7a" stroke="none"/><circle cx="4" cy="4" r="1.5" fill="#a9c4f0" stroke="none"/>'},
  {ko:'포도',en:'grape',fill:'#8a55c0',dark:'#4f2c78',art:'<circle cx="-5" cy="-3" r="3.6"/><circle cx="0" cy="-4" r="3.6"/><circle cx="5" cy="-3" r="3.6"/><circle cx="-2.6" cy="2" r="3.6"/><circle cx="2.6" cy="2" r="3.6"/><circle cx="0" cy="7" r="3.6"/><path d="M0-7.5L1-11" stroke="#6b4423" stroke-width="1.8" fill="none"/>'}]
const pad=['Numpad1','Numpad2','Numpad3','Numpad4','Numpad5','Numpad6']

const name=(c,t)=>t(fruits[c].ko,fruits[c].en)
const names=(list,t,sep=', ')=>list.map(c=>name(c,t)).join(sep)
const tally=(s,t)=>t(`시도 ${s.score} / ${TRIES}`,`Try ${s.score} / ${TRIES}`)
const art=(c,x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})" fill="${fruits[c].fill}" stroke="${fruits[c].dark}" stroke-width="1.3" stroke-linejoin="round">${fruits[c].art}</g>`
// Fruits in the right place, then fruits that are in the lock but somewhere else.
function score(secret,guess){
  let exact=0,near=0
  guess.forEach((c,i)=>{ if(secret[i]===c) exact++; else if(secret.includes(c)) near++ })
  return {exact,near}
}
const left=s=>TRIES-s.score
const tries=(n,t)=>t(n+'번',n+(n===1?' try':' tries'))
const result=(r,t)=>t(`자리까지 맞음 ${r.exact}, 열매만 맞음 ${r.near}`,`${r.exact} in place, ${r.near} elsewhere`)

export default {
  lower:true,
  // Reuses the common key hook that turn games opt into; this game reads 1–6, Backspace and Enter.
  slide:true,
  // A quick second tap on the last check must not press the result dialog that opens under the finger.
  settle:600,
  create(){
    const secret=shuffle([1,2,3,4,5,6]).slice(0,SLOTS)
    return {phase:'running',secret,rows:[],cur:[],score:0,limit:TRIES,note:null,nudge:0}
  },
  key(e){
    const m=/^Digit([1-6])$/.exec(e.code)
    if(m) return Number(m[1])
    const i=pad.indexOf(e.code)
    if(i>=0) return i+1
    if(['Backspace','Delete'].includes(e.code)) return 'erase'
    // Enter on a focused button presses that button instead.
    if(['Enter','NumpadEnter'].includes(e.code)&&!e.target?.closest?.('button,a')) return 'check'
  },
  move(s,a,c){
    if(s.phase!=='running') return
    if(a==='pick'&&(c==='erase'||c==='check')) a=c
    const note=n=>{ s.note=n; s.nudge++ }
    if(a==='pick'){
      if(!Number.isInteger(c)||c<1||c>6) return
      if(s.cur.length>=SLOTS) return note('full')
      if(s.cur.includes(c)) return note('used')
      s.cur.push(c)
      s.note=null
    } else if(a==='erase'){
      if(!s.cur.length) return note('empty')
      s.cur.pop()
      s.note=null
    } else if(a==='check'){
      if(s.cur.length<SLOTS) return note('short')
      s.rows.push({guess:s.cur,...score(s.secret,s.cur)})
      s.cur=[]
      s.score++
      s.note=null
      if(s.rows.at(-1).exact===SLOTS) s.phase='won'
      else if(s.score>=TRIES) s.phase='lost'
    }
  },
  display:tally,
  result:(s,t)=>tally(s,t)+(s.phase==='lost'?t(' · 정답 ',' · Answer ')+names(s.secret,t,' · '):''),
  units:tries,
  message(s,t){
    // Every other press adds an invisible mark so the live hint is read again for a repeated note.
    const again=s.nudge%2?'':'\u200b'
    if(s.note==='used') return t('이미 고른 열매예요. 한 줄에 같은 열매는 한 번만 넣어요.','You already picked that fruit. Each fruit goes in once per guess.')+again
    if(s.note==='full') return t('네 칸이 다 찼어요. 확인을 누르거나 지우세요.','All four slots are full. Check it or erase one.')+again
    if(s.note==='short') return t(`열매 4개를 먼저 고르세요. 지금 ${s.cur.length} / 4`,`Pick four fruits first. ${s.cur.length} of 4 so far`)+again
    if(s.note==='empty') return t('지울 열매가 없어요. 아래 열매를 고르세요.','Nothing to erase. Pick a fruit below.')+again
    if(s.cur.length===SLOTS) return t(`4 / 4: ${names(s.cur,t)} · 확인을 누르세요.`,`4 of 4: ${names(s.cur,t)} · Press Check.`)
    if(s.cur.length) return t(`${s.cur.length} / 4: ${names(s.cur,t)}`,`${s.cur.length} of 4: ${names(s.cur,t)}`)
    if(s.rows.length){
      const r=s.rows.at(-1),n=left(s)
      return t(`●${r.exact} ○${r.near} · ${result(r,t)} · 남은 시도 ${n}`,`●${r.exact} ○${r.near} · ${result(r,t)} · ${n} ${n===1?'try':'tries'} left`)
    }
    const keys=globalThis.matchMedia?.('(pointer:fine)').matches
    return t('다람쥐가 서로 다른 열매 4개로 자물쇠를 잠갔어요. 4개를 골라 확인하면 ●는 자리까지 맞은 열매, ○는 자리만 틀린 열매 수, 작은 점은 없는 열매예요. 8번 안에 여세요.',
      'A squirrel locked its pantry with four different fruits. Pick four and check: ● counts fruits in the right place, ○ fruits in the wrong place, a small dot a fruit not in the lock. Open it within 8 tries.')+
      (keys?t(' (숫자 키 1~6, ⌫ 지우기, Enter 확인)',' (keys 1–6, ⌫ erase, Enter check)'):'')
  },
  paint(s,t){
    const done=s.phase!=='running'
    const top=44,h=30
    // The lock shows question marks until the round ends.
    const lock=range(SLOTS,i=>{
      const x=58+i*44
      return `<circle cx="${x}" cy="22" r="14" fill="#fffef2" stroke="#8a5a2b" stroke-width="2"/>`+
        (done?art(s.secret[i],x,22,1.05):`<text x="${x}" y="28" text-anchor="middle" font-size="17" font-weight="900" fill="#8a5a2b">?</text>`)
    })
    const shackle=s.phase==='won'?'M250 20V10a10 10 0 0 1 20 0':'M250 20V16a10 10 0 0 1 20 0V20'
    const rows=range(TRIES,k=>{
      const y=top+k*h,row=s.rows[k],now=k===s.rows.length&&!done
      const list=row?row.guess:now?s.cur:[]
      const slots=range(SLOTS,i=>{
        const x=58+i*44
        return `<circle cx="${x}" cy="${y+h/2}" r="12" fill="${list[i]?'#fffef2':'#e4efcf'}" stroke="${now&&i===list.length?'#1d4f43':'#b7cf9a'}" stroke-width="${now&&i===list.length?2.4:1.4}"${now&&i===list.length?' stroke-dasharray="4 3"':''}/>`+
          (list[i]?art(list[i],x,y+h/2,.95):'')
      })
      // ● filled for in place, ○ ring for elsewhere, a small dot for no match.
      const pegs=row?range(SLOTS,i=>{
        const x=236+i*15,cy=y+h/2
        return i<row.exact?`<circle cx="${x}" cy="${cy}" r="6" fill="#1d4f43"/>`
          :i<row.exact+row.near?`<circle cx="${x}" cy="${cy}" r="5" fill="#fffef2" stroke="#b44925" stroke-width="2.6"/>`
          :`<circle cx="${x}" cy="${cy}" r="2.4" fill="#748c62"/>`
      }):''
      return `<rect x="4" y="${y+2}" width="292" height="${h-4}" rx="12" fill="${now?'#fff7d6':row?'#eef6dc':'#e6f0d2'}"${now?' stroke="#e0a43a" stroke-width="2"':''}/>`+
        `<text x="20" y="${y+h/2+5}" text-anchor="middle" font-size="13" font-weight="800" fill="#476b4e">${k+1}</text>${slots}${pegs}`
    })
    const list=s.rows.map((r,k)=>`<li>${t(`${k+1}번째: ${names(r.guess,t)} · ${result(r,t)}`,`Try ${k+1}: ${names(r.guess,t)} · ${result(r,t)}`)}</li>`).join('')
    const keys=range(6,k=>{
      const c=k+1,used=s.cur.includes(c)
      const label=c+' · '+name(c,t)+(used?t(' · 골랐어요',' · picked'):'')
      return `<button type="button" data-pick="${c}" class="fruit${used?' used':''}"${done?' disabled':''} aria-label="${label}">
        <svg viewBox="-12 -12 24 24" aria-hidden="true">${art(c,0,0)}</svg><b aria-hidden="true">${c}</b></button>`
    })
    return `<div class="lock" data-phase="${s.phase}" data-rows="${s.rows.map(r=>r.guess.join('')+':'+r.exact+r.near).join(' ')}"${done?` data-secret="${s.secret.join('')}"`:''}>
      <svg viewBox="0 0 300 ${top+TRIES*h+4}" aria-hidden="true">
      <rect x="4" y="2" width="292" height="40" rx="14" fill="#b9814a"/><rect x="4" y="2" width="292" height="36" rx="14" fill="#d29a5c"/>${lock}
      <path d="${shackle}" fill="none" stroke="#7b8a8f" stroke-width="5" stroke-linecap="round"/><rect x="238" y="18" width="44" height="20" rx="6" fill="${s.phase==='won'?'#ffd955':'#9aa9ad'}" stroke="#5f6d71" stroke-width="2"/>${rows}</svg>
      <ol class="sr">${list}</ol>${done?`<p class="sr answer">${t('정답: ','Answer: ')+names(s.secret,t)}</p>`:''}</div>
      <div class="fruits">${keys}</div>
      <div class="keys"><button type="button" data-act="erase"${done?' disabled':''}>${t('⌫ 지우기','⌫ Erase')}</button><button type="button" data-act="check" class="go"${done?' disabled':''}>${t('확인 ✓','Check ✓')}</button></div>`
  }
}
