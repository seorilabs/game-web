import {range} from './common-art.mjs'

const COLS=7,ROWS=6,YOU=1,SQUIRREL=2
// A second tap on the same column this soon after a drop is one double tap, not two moves.
const GAP=250
const ways=[[1,0],[0,1],[1,1],[1,-1]]
const pad=['Numpad1','Numpad2','Numpad3','Numpad4','Numpad5','Numpad6','Numpad7']
const at=(cols,c,r)=>c>=0&&c<COLS&&r>=0?cols[c][r]:undefined

// The four cells through (c,r) that all hold p, if there are four in a row.
function four(cols,c,r,p){
  for(const [dc,dr] of ways){
    const line=[[c,r]]
    for(const sign of [1,-1])
      for(let k=1;k<4&&at(cols,c+dc*k*sign,r+dr*k*sign)===p;k++) line.push([c+dc*k*sign,r+dr*k*sign])
    if(line.length>=4) return line.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,4)
  }
  return null
}
// Would dropping p into column c make four?
function wins(cols,c,p){
  const r=cols[c].length
  if(r>=ROWS) return false
  cols[c].push(p)
  const hit=four(cols,c,r,p)
  cols[c].pop()
  return !!hit
}
const open=cols=>cols.flatMap((list,c)=>list.length<ROWS?[c]:[])
// A simple score: build own lines, spoil yours, and lean to the middle.
function worth(cols,c){
  const r=cols[c].length
  let value=4-Math.abs(c-3)
  for(const [dc,dr] of ways){
    for(let s=-3;s<=0;s++){
      let mine=1,yours=0,fits=true
      for(let k=0;k<4;k++){
        const x=c+dc*(s+k),y=r+dr*(s+k)
        if(x<0||x>=COLS||y<0||y>=ROWS){ fits=false; break }
        if(x===c&&y===r) continue
        const v=cols[x][y]
        if(v===SQUIRREL) mine++
        if(v===YOU) yours++
      }
      if(!fits) continue
      if(!yours) value+=[0,1,3,9][mine-1]
      else if(mine===1) value+=[0,1,4,0][yours]
    }
  }
  return value
}
// The squirrel takes a win, blocks yours, avoids filling the hole under your winning cell, then scores the rest.
function choose(s){
  const cols=s.cols,list=open(cols)
  const win=list.find(c=>wins(cols,c,SQUIRREL))
  if(win!==undefined) return win
  const block=list.find(c=>wins(cols,c,YOU))
  if(block!==undefined) return block
  const safe=list.filter(c=>{
    cols[c].push(SQUIRREL)
    const bad=wins(cols,c,YOU)
    cols[c].pop()
    return !bad
  })
  const pool=safe.length?safe:list
  const scores=pool.map(c=>worth(cols,c)),best=Math.max(...scores)
  const ties=pool.filter((c,i)=>scores[i]===best)
  return ties[Math.min(ties.length-1,Math.floor(Math.random()*ties.length))]
}
const full=s=>s.cols.every(c=>c.length>=ROWS)
function drop(s,c,p){
  const r=s.cols[c].length
  s.cols[c].push(p)
  return r
}

const piece=(p,x,y)=>p===YOU
  // Pinecone: dark red-brown with crossed scales.
  ?`<g transform="translate(${x} ${y})"><ellipse rx="13" ry="15.5" fill="#8a3f1c" stroke="#4f220c" stroke-width="2"/>
    <path d="M-10-6L10 8M-12 3L5 14M-5-13L12-1M10-6L-10 8M12 3L-5 14M5-13L-12-1" stroke="#d98a4a" stroke-width="1.6" fill="none"/></g>`
  // Acorn: golden nut under a dark cap.
  :`<g transform="translate(${x} ${y})"><path d="M-12-1Q-12 15 0 16Q12 15 12-1Z" fill="#f0b440" stroke="#8a5a12" stroke-width="2"/>
    <path d="M-14-1Q-14-13 0-13Q14-13 14-1Z" fill="#6b4423" stroke="#3d2410" stroke-width="2"/><path d="M0-13V-17" stroke="#3d2410" stroke-width="3" stroke-linecap="round"/></g>`
const who=(p,t)=>p===YOU?t('솔방울','pinecone'):t('도토리','acorn')
function label(s,c,t){
  const list=s.cols[c],n=c+1
  if(!list.length) return t(`${n}번 줄 · 비어 있음`,`Column ${n} · empty`)
  const order=list.map(p=>who(p,t)).join(', ')
  return list.length>=ROWS?t(`${n}번 줄 · 꽉 참 · 아래부터 ${order}`,`Column ${n} · full · from the bottom ${order}`)
    :t(`${n}번 줄 · 아래부터 ${order} · 빈칸 ${ROWS-list.length}`,`Column ${n} · from the bottom ${order} · ${ROWS-list.length} empty`)
}

export default {
  lower:true,
  // Reuses the common key hook that turn games opt into; this game reads 1–7.
  slide:true,
  // A quick second tap on the winning drop must not press the result dialog that opens under the finger.
  settle:600,
  now:()=>globalThis.performance?.now()??Date.now(),
  choose,
  create:()=>({phase:'running',cols:Array.from({length:COLS},()=>[]),score:0,
    mine:null,last:null,line:null,end:null,note:null,nudge:0,at:-1e9}),
  key(e){
    const m=/^Digit([1-7])$/.exec(e.code)
    if(m) return Number(m[1])
    const i=pad.indexOf(e.code)
    if(i>=0) return i+1
  },
  move(s,a,n){
    if(s.phase!=='running'||a!=='pick'||!Number.isInteger(n)||n<1||n>COLS) return
    const c=n-1
    const now=this.now()
    // Checked first, so the second tap of a double tap that filled the column stays silent.
    if(s.mine?.c===c&&now-s.at<GAP) return
    if(s.cols[c].length>=ROWS){ s.note='full'; s.nudge++; return }
    s.at=now
    s.note=null
    s.mine={c,r:drop(s,c,YOU)}
    s.score++
    const mine=four(s.cols,c,s.mine.r,YOU)
    if(mine){ s.line=mine; s.phase='won'; s.end='won'; return }
    if(full(s)){ s.phase='lost'; s.end='draw'; return }
    const k=choose(s)
    s.last={c:k,r:drop(s,k,SQUIRREL)}
    const theirs=four(s.cols,k,s.last.r,SQUIRREL)
    if(theirs){ s.line=theirs; s.phase='lost'; s.end='beaten'; return }
    if(full(s)){ s.phase='lost'; s.end='draw' }
  },
  display(s,t){
    const text=t(`내 수 ${s.score}`,`Your moves ${s.score}`)
    if(s.end==='draw') return text+t(' · 무승부',' · Draw')
    if(s.end==='beaten') return text+t(' · 다람쥐 승리',' · Squirrel wins')
    return text
  },
  units:(n,t)=>t(n+'수',n+(n===1?' move':' moves')),
  message(s,t){
    if(s.note==='full') return t('그 줄은 꽉 찼어요. 다른 줄을 고르세요.','That column is full. Pick another one.')+(s.nudge%2?'':'\u200b')
    if(!s.last){
      const keys=globalThis.matchMedia?.('(pointer:fine)').matches
      return t('줄을 누르면 솔방울이 맨 아래 빈칸으로 떨어져요. 다람쥐보다 먼저 가로, 세로, 대각선으로 4개를 이으세요.',
        'Tap a column to drop a pinecone into its lowest hole. Line up four across, up or diagonally before the squirrel does.')+
        (keys?t(' (숫자 키 1~7)',' (keys 1–7)'):'')
    }
    const n=s.last.c+1
    // Every other move adds an invisible mark so the same column is read again.
    const again=s.score%2?'':'\u200b'
    const danger=open(s.cols).some(c=>wins(s.cols,c,SQUIRREL))
    return t(`다람쥐가 ${n}번 줄에 도토리를 놓았어요. `,`The squirrel dropped an acorn in column ${n}. `)+
      (danger?t('조심! 다람쥐가 다음에 4개를 이을 수 있어요.','Watch out! It can make four next turn.'):t('내 차례예요.','Your turn.'))+again
  },
  paint(s,t){
    const done=s.phase!=='running'
    const line=new Set((s.line||[]).map(([c,r])=>c+':'+r))
    const buttons=range(COLS,c=>{
      const holes=range(ROWS,r=>{
        const y=226-r*40,p=s.cols[c][r]
        const ring=line.has(c+':'+r)?`<circle cx="20" cy="${y}" r="18.5" fill="none" stroke="#ffd955" stroke-width="4"/><circle cx="20" cy="${y}" r="18.5" fill="none" stroke="#1d4f43" stroke-width="1.5"/>`
          :s.last&&s.last.c===c&&s.last.r===r&&!done?`<circle cx="20" cy="${y}" r="18.5" fill="none" stroke="#7a1f10" stroke-width="2.6" stroke-dasharray="5 3"/>`:''
        return `<circle cx="20" cy="${y}" r="16.5" fill="#fffef2" stroke="#9a6a3c" stroke-width="1.5"/>${p?piece(p,20,y):''}${ring}`
      })
      return `<button type="button" data-pick="${c+1}" class="col${s.cols[c].length>=ROWS?' full':''}"${done?' disabled':''} aria-label="${label(s,c,t)}">
        <b aria-hidden="true">${c+1}</b><svg viewBox="0 0 40 246" aria-hidden="true">${holes}</svg></button>`
    })
    return `<div class="four" data-phase="${s.phase}" data-cols="${s.cols.map(c=>c.join('')).join(',')}"${s.line?` data-line="${s.line.map(([c,r])=>c+':'+r).join(' ')}"`:''}>${buttons}</div>`
  }
}
