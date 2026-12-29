import {range} from './common-art.mjs'

const SIZE=5,START=20,GOAL=4,PONDS=5
// The fewest jumps each pond needs; a pond always takes at least two jumps across and two up.
const PARS=[4,5,6,6,7]
// Ponds for when the random search runs out, one for each par above.
const FIXED=[
  [2,3,1,1,0, 2,2,2,3,1, 3,2,1,2,2, 3,1,1,2,2, 3,1,2,2,2],
  [3,3,3,3,0, 2,2,1,1,1, 1,1,3,2,2, 1,3,1,2,1, 3,1,3,2,1],
  [2,2,1,3,0, 2,3,1,3,2, 3,1,1,2,1, 1,3,3,3,3, 2,1,3,1,2],
  [3,1,1,1,0, 2,3,3,3,3, 1,3,2,3,3, 1,3,3,1,1, 1,3,3,2,1],
  [3,3,2,1,0, 2,3,2,2,3, 3,1,1,1,2, 2,1,2,3,2, 1,1,3,3,1]]
const ways=[['왼쪽으로','left'],['위로','up'],['오른쪽으로','right'],['아래로','down']]
const dirs=['left','up','right','down']
const keys=new Map([['ArrowLeft','left'],['KeyA','left'],['ArrowUp','up'],['KeyW','up'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowDown','down'],['KeyS','down'],['Backspace','undo'],['Delete','undo']])

// Pads a jump reaches from at, as left, up, right and down; null where the jump leaves the pond.
function reach(pads,at){
  const n=pads[at],x=at%SIZE,y=Math.floor(at/SIZE)
  if(!n) return [null,null,null,null]
  return [x-n>=0?at-n:null,y-n>=0?at-SIZE*n:null,x+n<SIZE?at+n:null,y+n<SIZE?at+SIZE*n:null]
}
// The fewest jumps from the start to the flower, or null when the flower cannot be reached.
function least(pads,from=START){
  const far=new Map([[from,0]]),queue=[from]
  for(const at of queue){
    if(at===GOAL) return far.get(at)
    for(const next of reach(pads,at)) if(next!==null&&!far.has(next)){ far.set(next,far.get(at)+1); queue.push(next) }
  }
  return null
}
function level(k){
  for(let tries=0;tries<600;tries++){
    const pads=Array.from({length:SIZE*SIZE},(_,i)=>i===GOAL?0:1+Math.floor(Math.random()*3))
    if(least(pads)===PARS[k]) return pads
  }
  return [...FIXED[k]]
}
const fresh=(s,k)=>Object.assign(s,{pond:k,pads:level(k),at:START,trail:[],jumps:0,par:PARS[k]})
const over=s=>s.extra+Math.max(0,s.jumps-s.par)
const stuck=s=>s.phase==='running'&&s.at!==GOAL&&reach(s.pads,s.at).every(x=>x===null)
const jumps=(n,t)=>t(n+'번 더',n+(n===1?' extra jump':' extra jumps'))
const spot=(at,t)=>t(`${Math.floor(at/SIZE)+1}줄 ${at%SIZE+1}칸`,`Row ${Math.floor(at/SIZE)+1}, pad ${at%SIZE+1}`)

function pad(s,at,t){
  const n=s.pads[at],here=s.at===at,goal=at===GOAL,open=s.phase==='running'&&reach(s.pads,s.at).includes(at)
  const label=spot(at,t)+(goal?t(' · 꽃 연잎, 도착',' · flower pad, the finish'):t(` · ${n}칸 뛰는 연잎`,` · jumps ${n}`))+
    (here?t(' · 개구리가 있어요',' · the frog is here'):open?t(' · 뛸 수 있어요',' · you can jump here'):'')
  const leaf=`<path d="M24 24L30.2 5A20 20 0 1 0 43 17.8Z" fill="${goal?'#9bd38a':'#7cc35b'}" stroke="#2f6224" stroke-width="2" stroke-linejoin="round"/>`
  const flower=goal?`<g transform="translate(24 25)" stroke="#a23d63" stroke-width="1.4">${range(6,i=>`<ellipse rx="4.6" ry="9" transform="rotate(${i*60}) translate(0 -7)" fill="#f7a6c4"/>`)}<circle r="4.6" fill="#ffd955" stroke="#b07a10"/></g>`:''
  const frog=here?`<g transform="translate(24 26)"><g class="frog"><ellipse rx="14" ry="11" fill="#2f8f46" stroke="#123f1f" stroke-width="2"/>
    <circle cx="-7" cy="-9" r="5" fill="#fff" stroke="#123f1f" stroke-width="1.8"/><circle cx="7" cy="-9" r="5" fill="#fff" stroke="#123f1f" stroke-width="1.8"/>
    <circle cx="-6" cy="-9" r="2.2" fill="#123f1f"/><circle cx="8" cy="-9" r="2.2" fill="#123f1f"/><path d="M-6 3Q0 8 6 3" fill="none" stroke="#123f1f" stroke-width="1.8" stroke-linecap="round"/></g></g>`:''
  // The number sits in the middle of the pad, and moves to a corner badge under the frog.
  const count=goal?'':here?`<g transform="translate(38 38)"><circle r="8.5" fill="#fffef2" stroke="#2f6224" stroke-width="1.8"/><text y="4.6" font-size="13">${n}</text></g>`
    :`<circle cx="24" cy="25" r="11" fill="#fffef2" stroke="#2f6224" stroke-width="1.8"/><text x="24" y="31.5" font-size="18">${n}</text>`
  return `<button type="button" data-pick="${at}" class="pad${here?' here':''}${open?' reach':''}${goal?' flower':''}" aria-label="${label}"${s.phase!=='running'?' disabled':''}>
    <svg viewBox="0 0 48 48" aria-hidden="true">${leaf}${flower}${here?'':count}${frog}${here?count:''}</svg></button>`
}

export default {
  lower:true,
  // Arrow keys and WASD come through the common key hook that turn games opt into.
  slide:true,
  // The last jump can end under a finger or a held Enter, so the result dialog waits out a quick second press.
  settle:600,
  hold:600,
  pars:PARS,
  reach,
  least,
  level,
  stuck,
  create(){
    return fresh({phase:'running',extra:0,score:0,note:'',nudge:0,way:null,cleared:null},0)
  },
  key:e=>keys.get(e.code),
  move(s,a,c){
    if(s.phase!=='running') return
    if(a==='pick'&&c==='undo') a='undo'
    const note=n=>{ s.note=n; s.nudge++ }
    if(a==='undo'){
      if(!s.trail.length) return note('none')
      s.at=s.trail.pop()
      s.jumps++
      s.score=over(s)
      return note('undo')
    }
    if(a!=='pick') return
    const next=reach(s.pads,s.at)
    let to
    if(dirs.includes(c)){
      to=next[dirs.indexOf(c)]
      if(to===null){ s.way=dirs.indexOf(c); return note('edge') }
    } else {
      if(!Number.isInteger(c)||c<0||c>=SIZE*SIZE) return
      if(c===s.at) return note('here')
      // A quick second tap on the flower that just opened this pond keeps the pond's news on screen (review 2).
      if(c===GOAL&&s.note==='cleared'&&!s.jumps) return
      if(!next.includes(c)) return note('far')
      to=c
    }
    s.trail.push(s.at)
    s.at=to
    s.jumps++
    s.score=over(s)
    s.note=''
    if(to!==GOAL) return
    s.extra=over(s)
    s.score=s.extra
    s.cleared={jumps:s.jumps,par:s.par}
    if(s.pond===PONDS-1){ s.phase='won'; return }
    fresh(s,s.pond+1)
    note('cleared')
  },
  display:(s,t)=>t(`연못 ${s.pond+1}/${PONDS} · ${s.score}번 더`,`Pond ${s.pond+1}/${PONDS} · +${s.score} jump${s.score===1?'':'s'}`),
  units:jumps,
  result:(s,t)=>s.score?t(`최소보다 ${s.score}번 더 뛰었어요`,`${s.score} jump${s.score===1?'':'s'} over par`):t('모든 연못을 최소로 건넜어요!','Every pond at par!'),
  message(s,t){
    // Every other note adds an invisible mark so the live hint is read again when its words stay the same.
    const again=s.nudge%2?'':'\u200b'
    const n=s.pads[s.at]
    if(stuck(s)) return t(`막혔어요. 이 연잎에서 ${n}칸을 뛰면 모두 연못 밖이에요. ↶ 되돌리기로 돌아가세요.`,
      `Stuck: every ${n}-pad jump from here leaves the pond. Use ↶ Undo to go back.`)+again
    if(s.note==='far') return t(`거기는 못 가요. 개구리는 지금 연잎의 수 ${n}만큼 위·아래·양옆으로 똑바로 뛰어요. 빛나는 연잎을 누르세요.`,
      `Can’t reach that pad. The frog jumps exactly ${n} straight up, down, left or right. Tap a glowing pad.`)+again
    if(s.note==='here') return t('개구리가 이미 이 연잎에 있어요. 빛나는 연잎을 누르세요.','The frog is already on this pad. Tap a glowing pad.')+again
    if(s.note==='edge') return t(`${ways[s.way][0]} ${n}칸 뛰면 연못 밖이에요. 다른 쪽으로 뛰어 보세요.`,
      `A ${n}-pad jump ${ways[s.way][1]} leaves the pond. Try another way.`)+again
    if(s.note==='none') return t('되돌릴 수가 없어요. 아직 뛰지 않았어요.','Nothing to undo yet.')+again
    if(s.note==='undo') return t('한 번 되돌렸어요. 되돌리기도 1번 뜀으로 세어요.','Went back one pad. Undo counts as a jump too.')+again
    if(s.note==='cleared'&&!s.jumps){
      // Ponds 2, 4 and 5 end in a vowel and take 는; pond 3 takes 은 (review 1).
      const c=s.cleared,k=s.pond
      return t(`연못 ${k} 건넜어요! ${c.jumps}번 뜀(최소 ${c.par}번). 연못 ${k+1}${k+1===3?'은':'는'} 최소 ${s.par}번이에요.`,
        `Pond ${k} crossed! ${c.jumps} jumps (par ${c.par}). Pond ${k+1} has par ${s.par}.`)+again
    }
    if(!s.pond&&!s.jumps){
      const fine=globalThis.matchMedia?.('(pointer:fine)').matches
      return t('빛나는 연잎이 지금 뛸 수 있는 곳이에요. 연잎의 수만큼 뛰어 꽃에 딱 멈추세요.','Glowing pads are where the frog can land now, exactly the number on its pad away. Stop right on the flower.')+
        (fine?t(' (방향키, ⌫ 되돌리기)',' (arrow keys, ⌫ undo)'):'')
    }
    // Names where the frog landed, so a jump by arrow key is read out too, even onto a pad with the same number (review 2).
    return t(`개구리는 ${spot(s.at,t)}, ${n}칸 뛰는 연잎에 있어요 · 꽃 연잎에 딱 멈추면 다음 연못이에요`,
      `The frog is on ${spot(s.at,t).replace('Row','row')}, which jumps ${n} · Land right on the flower for the next pond`)+(s.jumps%2?'':'\u200b')
  },
  paint(s,t){
    const head=t(`연못 ${s.pond+1} / ${PONDS} · ${s.jumps}번 뜀 · 최소 ${s.par}번`,`Pond ${s.pond+1} / ${PONDS} · ${s.jumps} jump${s.jumps===1?'':'s'} · par ${s.par}`)
    const done=s.phase!=='running'
    return `<div class="pond" data-pond="${s.pond}" data-at="${s.at}" data-pads="${s.pads.join(',')}">
      <p class="tally-head">${head}</p>
      <div class="pads">${range(SIZE*SIZE,i=>pad(s,i,t))}</div>
      <div class="keys"><button type="button" data-act="undo"${done||!s.trail.length?' disabled':''}>${t('↶ 되돌리기','↶ Undo')}</button></div>
    </div>`
  }
}
