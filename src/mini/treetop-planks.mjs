const WIDE=300,START=160,GOAL=30,H=22,GROUND=318,SNAP=4,GROW=12
// The base plank rests on a branch; every plank after it is one floor of the treehouse.
const floors=s=>s.planks.length-1
const speed=s=>Math.min(240,120+4*(s.planks.length-1))
// Planks enter from the left on even floors and from the right on odd floors.
const enter=(s,w)=>floors(s)%2?{x:WIDE-w/2,w,dir:-1}:{x:-w/2,w,dir:1}
const reduce=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function drop(s){
  const top=s.planks.at(-1),cur=s.cur
  s.since=0
  let x,w
  if(Math.abs(cur.x-top.x)<=SNAP){
    x=top.x
    w=cur.w
    s.combo++
    s.gain=2
    s.note='perfect'
    s.chip=null
    // Every third perfect drop in a row wins back a little width.
    if(s.combo%3===0&&w<START){
      const wider=Math.min(START,w+GROW)
      x-=(wider-w)/2
      w=wider
      s.note='grow'
    }
  } else {
    const left=Math.max(cur.x,top.x),right=Math.min(cur.x+cur.w,top.x+top.w)
    if(right-left<=0){
      s.chip={x:cur.x,w:cur.w,level:s.planks.length,age:0}
      s.note='miss'
      s.phase='lost'
      return
    }
    s.chip=cur.x<top.x?{x:cur.x,w:left-cur.x,level:s.planks.length,age:0}
      :{x:right,w:cur.x+cur.w-right,level:s.planks.length,age:0}
    x=left
    w=right-left
    s.combo=0
    s.gain=1
    s.note='cut'
  }
  s.planks.push({x,w})
  s.score+=s.gain
  if(floors(s)>=GOAL){ s.phase='won'; return }
  s.cur=enter(s,w)
}

const plank=(x,y,w,n)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${H-2}" rx="5" fill="${n%2?'#d4935a':'#c78046'}" stroke="#7c4a24" stroke-width="2"/>
  <path d="M${x+6} ${y+7}h${Math.max(0,w*.4)}M${x+w*.55} ${y+13}h${Math.max(0,w*.38-6)}" stroke="#9c6131" stroke-width="1.6" stroke-linecap="round"/></g>`
const leaves=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#6cbc6f"/><circle cx="${x+r*.6}" cy="${y-r*.4}" r="${r*.7}" fill="#86cc78"/>`
// A pointed roof crowns the finished treehouse.
const roof=(x,y,w)=>`<path d="M${x-10} ${y}L${x+w/2} ${y-46}L${x+w+10} ${y}Z" fill="#e0573f" stroke="#a83a28" stroke-width="3" stroke-linejoin="round"/>
  <rect x="${x+w/2-9}" y="${y-24}" width="18" height="16" rx="3" fill="#ffd955" stroke="#a37a10" stroke-width="2"/>`

function scene(s,t){
  // A finished board stops redrawing, so it leaves out the short sparkle and falling piece.
  const n=floors(s),cam=Math.max(0,(n-8)*H),still=reduce()||s.phase==='won'||s.phase==='lost'
  const y=level=>GROUND-level*H+cam
  let art=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8eef6"/><stop offset="1" stop-color="#f1f8de"/></linearGradient></defs>
    <rect width="${WIDE}" height="340" fill="url(#sky)"/>
    <rect x="128" y="-10" width="44" height="360" fill="#9a6a3c"/><path d="M140 0V340M160 0V340" stroke="#83592f" stroke-width="2"/>
    ${leaves(30,60+cam*.4%340,26)}${leaves(262,150+cam*.4%340,30)}${leaves(40,250+cam*.4%340,22)}`
  // The goal line shows how far the top still is.
  const goal=y(GOAL)
  if(goal>-10&&n<GOAL) art+=`<path d="M0 ${goal}H${WIDE}" stroke="#1d6b4f" stroke-width="2" stroke-dasharray="7 6"/>
    <text x="294" y="${goal-6}" text-anchor="end" font-size="13" font-weight="900" fill="#1d6b4f" font-family="system-ui">${t('꼭대기 30층','Top · 30')}</text>`
  if(cam<40) art+=`<path d="M-4 ${GROUND+H-2}Q150 ${GROUND+H-14} 304 ${GROUND+H-2}V340H-4Z" fill="#a9d48a"/>`
  s.planks.forEach((p,i)=>{ const top=y(i); if(top>-H&&top<340) art+=plank(p.x,top,p.w,i) })
  if(s.phase==='won') art+=roof(s.planks.at(-1).x,y(n),s.planks.at(-1).w)
  // Perfect drops sparkle for a moment, unless motion is reduced.
  if(!still&&(s.note==='perfect'||s.note==='grow')&&s.since<.45){
    const p=s.planks.at(-1),r=1-s.since/.45
    art+=`<g fill="#ffd955" stroke="#d78028" stroke-width="1.5" opacity="${r}">${[[p.x-8,y(n)+4],[p.x+p.w+8,y(n)+4],[p.x+p.w/2,y(n)-10]]
      .map(([a,b])=>`<path transform="translate(${a} ${b}) scale(.45)" d="M0-20L6-7 20-6 10 4 13 18 0 11-13 18-10 4-20-6-6-7Z"/>`).join('')}</g>`
  }
  if(s.chip&&!still&&s.chip.age<.9){
    const c=s.chip
    art+=`<g opacity="${1-c.age}" transform="translate(0 ${450*c.age*c.age})">${plank(c.x,y(c.level),c.w,c.level)}</g>`
  }
  if(s.phase==='ready'||s.phase==='running') art+=plank(s.cur.x,y(s.planks.length),s.cur.w,s.planks.length)
  return `<svg viewBox="0 0 ${WIDE} 340" aria-hidden="true">${art}</svg>`
}
const label=(s,t)=>t(`판자 내려놓기 · ${floors(s)}층 / 30층`,`Drop the plank · floor ${floors(s)} of 30`)

export default {
  action:true,
  press:true,
  live:true,
  // The round ends in the middle of quick tapping, so the result dialog ignores presses for a moment.
  hold:700,
  label:t=>t('시작','Start'),
  speed,
  create:()=>({phase:'ready',planks:[{x:(WIDE-START)/2,w:START}],cur:{x:-START/2,w:START,dir:1},
    score:0,combo:0,gain:0,note:null,chip:null,since:1}),
  key(e){
    if(e.code==='ArrowDown') return 0
    if(e.code!=='Space') return
    // Space on another button presses that button instead.
    if(e.target?.closest?.('button,a')&&e.target.dataset?.pick===undefined) return
    return 0
  },
  move(s,a,i){
    if(s.phase!=='ready'&&s.phase!=='running') return
    if(a==='start'){ s.phase='running'; return }
    if(a!=='pick'||i!==0) return
    // The first press only sets the plank moving.
    if(s.phase==='ready'){ s.phase='running'; return }
    // Two fingers landing together, or a press in the same instant as the last drop, place one plank.
    if(s.since<.1) return
    drop(s)
  },
  tick(s,dt){
    if(s.phase!=='running') return false
    const c=s.cur
    c.x+=c.dir*speed(s)*dt
    const mid=c.x+c.w/2
    if(mid>WIDE){ c.x-=2*(mid-WIDE); c.dir=-1 }
    if(mid<0){ c.x-=2*mid; c.dir=1 }
    s.since+=dt
    if(s.chip&&(s.chip.age+=dt)>=.9) s.chip=null
    return true
  },
  display:(s,t)=>t(`${floors(s)}층 · ${s.score}점`,`Floor ${floors(s)} · ${s.score} pts`),
  units:(n,t)=>t(n+'점',n+(n===1?' point':' points')),
  message(s,t){
    if(s.phase==='ready'){
      const keys=globalThis.matchMedia?.('(pointer:fine)').matches
      return t('판을 누르면 판자가 움직여요. 아래 판자 위에 오면 다시 눌러 내려놓으세요. 30층까지 쌓으면 나무집 완성!',
        'Tap the board to set the plank moving. Tap again when it is over the plank below. Stack 30 floors to finish the treehouse!')+
        (keys?t(' (스페이스나 ↓ 키)',' (Space or ↓)'):'')
    }
    const left=GOAL-floors(s)
    // Every other floor adds an invisible mark so the same note is read again.
    const mark=floors(s)%2?'':'\u200b'
    if(s.note==='perfect') return t(`딱 맞았어요! +2점 · 연속 ${s.combo}번 · 꼭대기까지 ${left}층`,`Perfect fit! +2 points · ${s.combo} in a row · ${left} to the top`)+mark
    if(s.note==='grow') return t(`연속 ${s.combo}번 딱! 판자가 넓어졌어요 · 꼭대기까지 ${left}층`,`${s.combo} perfect in a row! The plank grew wider · ${left} to the top`)+mark
    if(s.note==='cut') return t(`삐져나온 부분이 잘려 판자가 좁아졌어요 · 꼭대기까지 ${left}층`,`The overhang was trimmed and the plank is narrower · ${left} to the top`)+mark
    return t(`아래 판자 위에 오면 누르세요 · 꼭대기까지 ${left}층`,`Tap when it is over the plank below · ${left} to the top`)
  },
  paint(s,t){
    return `<button type="button" data-pick="0" class="yard" aria-label="${label(s,t)}" ${this.data(s)}>${scene(s,t)}</button>`
  },
  data(s){
    const c=s.cur,top=s.planks.at(-1)
    return `data-floor="${floors(s)}" data-x="${c.x.toFixed(2)}" data-w="${c.w}" data-dir="${c.dir}" data-top="${top.x}" data-speed="${speed(s)}"`
  },
  // Update in place so keyboard focus and a held finger stay on the same button.
  patch(board,s,t){
    const yard=board.querySelector('.yard')
    if(!yard){ board.innerHTML=this.paint(s,t); return }
    yard.innerHTML=scene(s,t)
    const c=s.cur
    Object.assign(yard.dataset,{floor:floors(s),x:c.x.toFixed(2),w:c.w,dir:c.dir,top:s.planks.at(-1).x,speed:speed(s)})
    const text=label(s,t)
    if(yard.getAttribute('aria-label')!==text) yard.setAttribute('aria-label',text)
  }
}
