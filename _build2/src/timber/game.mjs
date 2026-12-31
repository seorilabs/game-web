import {el,language,t} from '../../assets/language.mjs'
import {box as privacy} from '../../assets/stats.mjs'
import {records} from '../mini/record.mjs'
import * as R from './tower.mjs'
import {camera,strike,view} from './view.mjs'
import * as say from './words.mjs'
import {sounds} from './sound.mjs'

const board=el('board'),canvas=board.firstChild,free=el('free'),foot=el('foot'),setup=el('setup'),consent=el('privacy'),dialog=document.querySelector('dialog')
const draw=view(canvas),score=records('wobble-timber'),sound=sounds()
const calm=matchMedia('(prefers-reduced-motion: reduce)')
// How a round looks from outside the rules: who plays, which block is chosen and where the camera is.
let T=R.create(),players=0,turn=0,chosen=null,why=false,auto=0,went=0,pace=0,late=false,record=false,shown='',named='',close=null,frame=0,last=0,owed=0,cam
// The tower seen over a corner, so both kinds of ends and all three places on top show side by side.
const CORNER=.86,VIEW={yaw:CORNER,pitch:.27,zoom:1,high:4,x:0,z:0,wide:4.7}
const want={...VIEW,tall:7.2},now={...want}
const busy=()=>!players||dialog.open
const alive=()=>T.phase!=='fall'&&T.phase!=='over'
const button=(name,text,cls='',more='')=>`<button type="button" data-do="${name}" class="${cls}" ${more}>${text}</button>`
const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const LEFT=icon('M5 12a7 7 0 1 1 2.5 5.4M5 12l-2.6-3M5 12l3.4-2.2'),RIGHT=icon('M19 12a7 7 0 1 0-2.5 5.4M19 12l2.6-3M19 12l-3.4-2.2')
const NEAR=icon('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21M7.5 10.5h6M10.5 7.5v6'),FAR=icon('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21M7.5 10.5h6')

// The end of a block that looks toward the camera: 1 or -1.
const facing=b=>b.R[2]*Math.sin(now.yaw)+b.R[8]*Math.cos(now.yaw)<0?-1:1
const tip=(b,end=facing(b))=>b.p.map((v,k)=>v+b.R[k*3+2]*1.5*end)
// The places on top from left to right, or from back to front when the tower is seen face on.
const deep=row=>Math.abs(row[0].at[0]-row[2].at[0])<Math.abs(row[0].at[1]-row[2].at[1])
function places(){
  const row=R.slots(T).map(s=>({...s,at:cam.project(s.p)})),k=deep(row)?1:0
  return row.sort((a,b)=>a.at[k]-b.at[k])
}

function size(){
  const {width,height}=board.getBoundingClientRect(),dense=Math.min(2,devicePixelRatio||1)
  canvas.width=Math.round(width*dense)
  canvas.height=Math.round(height*dense)
  wake()
}
function aimCamera(){
  const {width,height}=board.getBoundingClientRect(),r=free.getBoundingClientRect(),down=!alive()
  const place={width,height,free:{x:r.left,y:r.top,width:r.width,height:Math.max(120,r.height)}}
  if(down) frameAll(place)
  else want.tall=Math.max(7.2,R.floors(T)*R.RISE+(T.phase==='carry'||T.phase==='settle'?.9:0))
  const ease=calm.matches?1:down?.05:.16
  let moving=false
  for(const k in want){
    const d=want[k]-now[k]
    if(Math.abs(d)<.002) now[k]=want[k]
    else { now[k]+=d*ease;moving=true }
  }
  cam=camera({...place,...now})
  return moving
}
const corners=b=>[0,1,2,3,4,5,6,7].map(c=>b.p.map((v,k)=>[1,2,4].reduce((s,bit,a)=>s+b.R[k*3+a]*R.HALF[a]*(c&bit?1:-1),v)))
// Steps back until the fallen blocks fit; only one that rolled far away may stay outside.
function frameAll(place){
  const middle=k=>{ const at=T.blocks.map(b=>b.p[k]);return (Math.min(...at)+Math.max(...at))/2 }
  Object.assign(want,{x:middle(0),z:middle(2),zoom:1,tall:Math.max(1,...T.blocks.map(b=>b.p[1])),wide:VIEW.wide})
  const {left,right,top,bottom}=free.getBoundingClientRect(),all=T.blocks.map(corners)
  for(;want.wide<30;want.wide*=1.1){
    const c=camera({...place,...want})
    const out=all.filter(b=>b.some(p=>{ const [px,py]=c.project(p);return px<left+8||px>right-8||py<top+8||py>bottom-8 }))
    if(!out.length||out.length<2&&want.wide>20) return
  }
}
function paint(){
  const aimed=T.phase==='carry',ghosts=[]
  if(aimed) for(const s of R.slots(T)) if(s.free) ghosts.push({p:s.p,R:frameOf(s.q),shade:.1,seed:.3,alpha:s.slot===T.aim?.6:.22})
  draw(T.blocks,cam,b=>b===T.held?.55:b===chosen?.8:0,ghosts)
}
function frameOf([x,y,z,w]){
  return [1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]
}

// The round moves in even steps of a sixtieth of a second, however fast the screen is.
function advance(time){
  frame=0
  owed=Math.min(4,owed+Math.max(0,time-last)*.06)
  last=time
  let moving=false
  if(!document.hidden&&!dialog.open||!alive()){
    // A fast screen has frames without a step; they say nothing about whether the round rests.
    moving=owed<1
    for(;owed>=1;owed--){
      const before=T.phase
      if(auto) pullOn()
      moving=R.tick(T)||moving
      for(const k of T.knocks.slice(0,3)) sound.knock(k)
      if(before!==T.phase) changed(before)
    }
  } else owed=0
  // A pull by button, or one a finger let go of, cannot be stopped past the middle; the button and the hint say so.
  if(late!==(R.past(T)&&(auto>0||T.hold.go))){ late=!late;render() }
  sound.slide(T.phase==='pull'?Math.hypot(T.held.v[0],T.held.v[2]):0)
  const turning=aimCamera()
  if(T.phase==='carry'){
    // The names of the places follow the view.
    const row=places(),key=row.map(s=>s.slot).join()+deep(row)
    if(key!==named){ named=key;render() }
  }
  moving=turning||moving||T.awake
  if(draw) paint()
  report()
  if(moving||auto) wake()
}
function wake(){ if(!frame){ if(performance.now()-last>100) last=performance.now()-16;frame=requestAnimationFrame(advance) } }

function changed(before){
  if(T.phase==='carry'){
    auto=0
    chosen=grip=null
    sound.lift()
    // The places are on top, so a closer view waits until the block is down.
    close=want.zoom>1?{zoom:want.zoom,high:want.high}:null
    want.zoom=1
    // Seen face on, the three places hide behind each other, so the view goes to the nearest corner.
    const row=R.slots(T).map(s=>cam.project(s.p)[0])
    if(Math.abs(row[0]-row[2])<scale()*1.1) want.yaw=CORNER+Math.round((want.yaw-CORNER)/(Math.PI/2))*Math.PI/2
  }
  if(T.phase==='pick'&&before==='settle'){
    Object.assign(want,close)
    sound.place()
    if(players>1) turn=1-turn
  }
  if(T.phase==='fall'){ auto=0;chosen=grip=null;sound.crash() }
  if(T.phase==='over') finish()
  render()
}
// The Pull out button and Enter draw the block at an even speed with an ordinary, slightly shaky hand. The way to the
// middle takes almost a second, also for a block that already sticks out, so there is time to stop.
const PULL=.026,TIME=54
function pullOn(){
  if(T.phase!=='pull'){ auto=0;return }
  auto++
  went+=R.past(T)?PULL:pace
  R.drag(T,went,.11*Math.sin(auto*.17)+.05*Math.sin(auto*.41))
}
function pull(){
  if(T.phase==='pull'){ if(!R.past(T)){ auto=0;R.release(T);render();wake() }return }
  if(!chosen||!R.grab(T,chosen,facing(chosen))) return
  auto=1
  went=0
  pace=Math.min(PULL,Math.max(.002,(R.MIDDLE-T.hold.far)/TIME))
  render()
  wake()
}
function choose(b){
  why=!!b&&!!R.reason(T,b)
  chosen=b&&!why?b:null
  if(chosen) sound.feel(R.grip(T,b))
  if(chosen&&want.zoom>1) want.high=b.p[1]
  render()
  wake()
}
function put(slot){
  T.aim=slot
  if(R.place(T,slot)) render()
  wake()
}
function begin(n){
  T=R.create()
  players=n
  turn=0
  chosen=null
  why=record=false
  auto=0
  Object.assign(want,VIEW)
  now.yaw=want.yaw
  close=null
  setup.hidden=true
  if(dialog.open) dialog.close()
  render()
  board.focus({preventScroll:true})
  wake()
}
function home(){
  if(dialog.open) dialog.close()
  T=R.create()
  players=0
  chosen=null
  Object.assign(want,VIEW)
  now.yaw=want.yaw
  setup.hidden=false
  setup.append(consent)
  render()
  setup.querySelector('button').focus({preventScroll:true})
  wake()
}
function finish(){
  record=players===1&&T.moved>0&&(score.best===null||T.moved>score.best)
  if(players===1&&T.moved) score.update(T.moved)
  if(record) sound.cheer()
  open('result')
}

function open(kind){
  auto=0
  release()
  shown=dialog.className=kind
  fill()
  if(!dialog.open) dialog.showModal()
  if(kind==='result') dialog.dataset.fresh=performance.now()
  else delete dialog.dataset.fresh
}
function fill(){
  if(!shown) return
  const focus=dialog.contains(document.activeElement)?document.activeElement.dataset.do:null
  if(shown==='result'){
    const w=say.result({players,turn,moved:T.moved,fell:T.fell,record,best:score.best,temporary:score.temporary},t)
    dialog.innerHTML=`<h2 id="title">${w.title}</h2><p class="big">${w.big}</p><p>${w.small}</p>`+
      button('again',t('다시 하기','Play again'),'main')+button('look',t('탑 보기','See the tower'))+button('home',t('처음 화면','Start screen'))
  } else {
    dialog.innerHTML=`<h2 id="title">${t('메뉴','Menu')}</h2><ul>
      <li>${t('빼낸 블록 말고 다른 블록이 하나라도 떨어지면 끝나요.','The round ends when any block falls, except the one in your hand.')}</li>
      <li>${t('블록을 누르면 헐거운지 알 수 있어요. 빡빡한 블록은 탑을 함께 끌고 나와요.','Choose a block to feel it. Tight ones drag the tower along.')}</li>
      <li>${t('아래 막대는 고른 블록을 빼면 탑이 얼마나 위험해지는지 알려 줘요.','The bar shows how risky the tower gets without the block you chose.')}</li>
      <li>${t('빈 곳을 끌면 탑이 돌고, 두 손가락이나 휠로 가까이 봐요.','Drag the background to turn the tower. Pinch or scroll to look closer.')}</li>
      <li>${t('키보드: 방향키로 고르고 Enter로 빼고 올려요. Esc는 멈추기, Q와 E는 돌리기, +와 -는 확대예요.','Keyboard: arrows choose, Enter pulls and places, Esc stops, Q and E turn, + and - zoom.')}</li></ul>`+
      button('sound',sound.on?t('소리 끄기','Turn sound off'):t('소리 켜기','Turn sound on'))+
      (players?button('again',t('새 판','New round'))+button('home',t('처음 화면','Start screen')):'')+button('close',t('닫기','Close'),'main')
    dialog.append(consent)
  }
  if(focus) dialog.querySelector(`[data-do="${focus}"]`)?.focus()
}
dialog.addEventListener('close',()=>{
  setup.append(consent)
  shown=''
  if(players) board.focus({preventScroll:true})
  wake()
})

function render(){
  const {phase}=T
  el('hud').hidden=foot.hidden=!players
  board.setAttribute('aria-label',t('나무탑','Wooden tower')+(players?`, ${say.floor(R.floors(T),t)}`:''))
  if(players){
    const chip=(name,value,cls='')=>`<p class="${cls}"><small>${name}</small><b>${value}</b></p>`
    el('hud').innerHTML=chip(t('옮긴 블록','Moved'),T.moved)+
      (players>1?chip(t('지금','Now'),t(`${turn+1}번 차례`,`Player ${turn+1}`),'who p'+turn):'')+
      chip(t('높이','Height'),say.floor(R.floors(T),t))+
      (players>1?'':chip(t('최고 기록','Best'),score.best??'—'))
    const line=say.hint({phase,late,picked:chosen&&{level:chosen.level,grip:R.grip(T,chosen)},why,players,turn,moved:T.moved,first:!T.moved},t)
    if(el('hint').textContent!==line) el('hint').textContent=line
    const near=want.zoom>1,row=phase==='carry'?places():[],names=row.length&&deep(row)?say.DEPTHS:say.SIDES,acts=phase==='carry'
      ?row.map((s,i)=>button('slot',t(...names[i]),s.free&&s.slot===T.aim?'main':'',`data-slot="${s.slot}" ${s.free?'':'disabled'} aria-label="${t(names[i][0]+' 자리에 올리기','Place: '+names[i][1].toLowerCase())}"`)).join('')
      :phase==='over'?button('again',t('다시 하기','Play again'),'main')+button('result',t('결과 보기','See result'))
      :button('left',LEFT,'tool',`aria-label="${t('왼쪽으로 돌리기','Turn left')}"`)
        +button('pull',auto?t('멈추기','Stop'):t('빼기','Pull out'),'main',auto&&!late||phase==='pick'&&chosen?'':'disabled')
        +button('near',near?FAR:NEAR,'tool',`aria-label="${near?t('멀리 보기','See it all'):t('가까이 보기','Look closer')}"`)
        +button('right',RIGHT,'tool',`aria-label="${t('오른쪽으로 돌리기','Turn right')}"`)
    if(el('acts').innerHTML!==acts){
      const focus=foot.contains(document.activeElement)?document.activeElement.dataset.do:null
      el('acts').innerHTML=acts
      // When the pressed button is gone, the keyboard goes back to the tower.
      if(focus) (el('acts').querySelector(`[data-do="${focus}"]:enabled`)??board).focus({preventScroll:true})
    }
  }
  el('notice').hidden=!!draw&&(!score.temporary||players>0)
  el('notice').textContent=!draw?t('이 브라우저에서는 탑을 그릴 수 없어요. WebGL 2를 지원하는 브라우저로 열어 주세요.','This browser cannot draw the tower. Please open it in one that supports WebGL 2.')
    :t('지금 탭에서만 최고 기록을 볼 수 있어요.','Best scores are available in this tab only.')
  gauge()
  report()
}
let gauged='',level=0,subject=null
function gauge(){
  if(!players) return
  const about=chosen??T.held,danger=chosen&&!T.held?R.danger(T,chosen,facing(chosen)):R.danger(T)
  level=say.level(danger,T.awake&&about===subject?level:0)
  subject=about
  const word=say.steady(level,T.phase==='pull'||!!chosen,t),key=word+Math.round(danger*40)
  if(key===gauged) return
  gauged=key
  const [label,bar]=el('gauge').children
  if(label.textContent!==word) label.textContent=word
  bar.style.setProperty('--full',Math.round(Math.max(.04,danger)*100)+'%')
  el('gauge').className=['','warn','risk'][level]
}
// What the round looks like, for tests and for anyone reading the page without seeing it.
function report(){
  gauge()
  const b=chosen??(T.phase==='pull'?T.held:null)
  Object.assign(board.dataset,{phase:T.phase,moved:T.moved,floors:R.floors(T),players,turn,awake:T.awake,zoom:want.zoom.toFixed(1),yaw:want.yaw.toFixed(2),
    picked:b?b.level+':'+b.slot:'',at:b&&cam?cam.project(tip(b)).slice(0,2).map(Math.round).join():'',
    places:T.phase==='carry'&&cam?places().filter(s=>s.free).map(s=>s.slot+':'+Math.round(s.at[0])+':'+Math.round(s.at[1])).join(' '):''})
}

// Pointers. A press on a block feels it, a drag along it pulls, and a drag anywhere else turns the tower.
let grip=null,pinch=null
const fingers=new Map()
function hit(x,y,reach=16){
  const ray=cam.ray(x,y)
  let best=null,near=Infinity
  for(const b of T.blocks){ const d=strike(cam.eye,ray,b);if(d<near){ near=d;best=b } }
  if(best) return best
  // A finger that just misses an end still means that block.
  near=reach
  for(const b of T.blocks){ const p=cam.project(tip(b)),d=Math.hypot(p[0]-x,p[1]-y);if(d<near){ near=d;best=b } }
  return best
}
function release(flick){
  if(T.phase==='pull'&&!auto) R.release(T,flick)
  grip=null
}
board.addEventListener('pointerdown',e=>{
  if(busy()||e.button!==0) return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  board.setPointerCapture(e.pointerId)
  if(fingers.size===2){
    if(grip?.b&&T.phase==='pick') choose(grip.was)
    release()
    const [a,b]=[...fingers.values()]
    pinch={gap:Math.hypot(a[0]-b[0],a[1]-b[1]),zoom:want.zoom,y:(a[1]+b[1])/2,high:want.high}
    return
  }
  if(fingers.size>2) return
  grip={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,b:null,mode:'',far:false}
  if(T.phase==='carry'){
    const s=nearest(e.clientX,e.clientY)
    if(s){ grip.mode='put';T.aim=s.slot;render();wake() }
  } else if(T.phase==='pick'){
    const b=hit(e.clientX,e.clientY,e.pointerType==='mouse'?16:28)
    if(b){ grip.b=b;grip.was=chosen;choose(b) } else if(chosen||why) grip.clear=true
  }
})
const nearest=(x,y)=>places().filter(s=>s.free).map(s=>({slot:s.slot,d:Math.hypot(s.at[0]-x,s.at[1]-y)})).filter(s=>s.d<60).sort((a,b)=>a.d-b.d)[0]
board.addEventListener('pointermove',e=>{
  const x=e.clientX,y=e.clientY
  if(fingers.has(e.pointerId)) fingers.set(e.pointerId,[x,y])
  if(pinch&&fingers.size===2){
    const [a,b]=[...fingers.values()]
    zoomTo(pinch.zoom*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.gap)
    want.high=limit(pinch.high+((a[1]+b[1])/2-pinch.y)/scale())
    wake()
    return
  }
  if(!grip){
    // A mouse over the places shows where the block would go.
    if(e.pointerType==='mouse'&&!busy()&&T.phase==='carry'){ const s=nearest(x,y);if(s&&s.slot!==T.aim){ T.aim=s.slot;render();wake() } }
    return
  }
  if(grip.id!==e.pointerId) return
  const dx=x-grip.x,dy=y-grip.y
  if(Math.hypot(dx,dy)>7) grip.far=true
  if(grip.mode==='put'){
    const s=nearest(x,y)
    // Leaving the places behind turns the tower instead of putting the block down.
    if(!s) grip.mode='turn'
    else {
      if(s.slot!==T.aim){ T.aim=s.slot;render();wake() }
      grip.lx=x
      grip.ly=y
      return
    }
  }
  if(!grip.mode&&grip.far){
    grip.mode='turn'
    if(grip.b&&chosen===grip.b&&T.phase==='pick'){
      // Pulls run along the block on the screen; a push the other way takes it out at the back.
      let end=facing(grip.b),line=along(grip.b,end)
      const part=(dx*line.x+dy*line.y)/line.long
      if(Math.abs(part)>Math.hypot(dx,dy)*.6){
        if(part<0){ end=-end;line=along(grip.b,end) }
        if(R.grab(T,grip.b,end)){ grip.mode='pull';grip.line=line;render() }
      }
    }
  }
  if(grip.mode==='pull'&&T.phase==='pull'){
    const {line}=grip,mx=x-grip.x,my=y-grip.y
    R.drag(T,(mx*line.x+my*line.y)/line.long**2,(my*line.x-mx*line.y)/line.long*line.side/line.wide*.7)
    wake()
  } else if(grip.mode==='turn'){
    turnBy(-(x-grip.lx)*.009,(y-grip.ly))
    grip.lx=x
    grip.ly=y
  }
})
// The way a block slides on the screen, how long one unit of it looks, and which way is its side.
function along(b,end){
  const a=cam.project(b.p),o=cam.project(b.p.map((v,k)=>v+b.R[k*3+2]*end)),s=cam.project(b.p.map((v,k)=>v+(k===0?-b.R[8]*end:k===2?b.R[2]*end:0)))
  const x=o[0]-a[0],y=o[1]-a[1],long=Math.max(12,Math.hypot(x,y))
  return {x,y,long,side:Math.sign((s[1]-a[1])*x-(s[0]-a[0])*y)||1,wide:scale()}
}
const scale=()=>{ const a=cam.project([0,now.high,0]),b=cam.project([0,now.high+1,0]);return Math.hypot(a[0]-b[0],a[1]-b[1]) }
const limit=y=>Math.max(.8,Math.min(R.floors(T)*R.RISE,y))
function turnBy(yaw,down){
  want.yaw+=yaw
  if(want.zoom>1) want.high=limit(want.high+down/scale())
  else want.pitch=Math.max(.08,Math.min(.9,want.pitch+down*.004))
  now.yaw=want.yaw;now.pitch=want.pitch;now.high=want.high
  wake()
}
function zoomTo(z,high){
  if(want.zoom===1&&z>1) now.high=now.tall/2+.15,want.high=limit(high??now.high)
  want.zoom=Math.max(1,Math.min(2.6,z<1.05?1:z))
  render()
  wake()
}
function drop(e){
  fingers.delete(e.pointerId)
  if(pinch){ if(!fingers.size) pinch=null;return }
  if(!grip||grip.id!==e.pointerId) return
  const {mode,far,clear}=grip
  if(e.type==='pointerup'&&mode==='put'&&T.phase==='carry') put(T.aim)
  release(true)
  if(clear&&!far) choose(null)
  render()
  wake()
}
for(const end of ['pointerup','pointercancel','lostpointercapture']) board.addEventListener(end,drop)
board.addEventListener('wheel',e=>{
  if(busy()) return
  e.preventDefault()
  const b=hit(e.clientX,e.clientY)
  zoomTo(want.zoom*Math.exp(-e.deltaY*.0022),b?.p[1])
},{passive:false})
board.addEventListener('contextmenu',e=>e.preventDefault())

// Keyboard. Arrows walk over the ends that face the camera.
function walk(dx,dy){
  const open=T.blocks.filter(b=>!R.reason(T,b))
  if(!open.length) return
  // Start in the middle of the tower, on a floor that nobody has touched if there is one.
  if(!chosen){
    const cost=b=>Math.abs(b.level-5)+(T.blocks.filter(o=>o.level===b.level).length<3?99:0)
    choose(open.sort((a,b)=>cost(a)-cost(b)||a.slot-b.slot)[0])
    return
  }
  if(dy){
    for(let l=chosen.level+dy;l>=0&&l<R.floors(T);l+=dy){
      const row=open.filter(b=>b.level===l)
      if(!row.length) continue
      const x=cam.project(tip(chosen))[0]
      choose(row.sort((a,b)=>Math.abs(cam.project(tip(a))[0]-x)-Math.abs(cam.project(tip(b))[0]-x))[0])
      return
    }
  } else {
    const row=open.filter(b=>b.level===chosen.level).sort((a,b)=>cam.project(tip(a))[0]-cam.project(tip(b))[0])
    const next=row[row.indexOf(chosen)+dx]
    if(next) choose(next)
  }
}
window.addEventListener('keydown',e=>{
  if(busy()||e.ctrlKey||e.metaKey||e.altKey) return
  if(e.code==='KeyQ'||e.code==='KeyE'){ want.yaw+=e.code==='KeyQ'?.3:-.3;wake();return }
  if(e.key==='+'||e.key==='='||e.key==='-'){ zoomTo(want.zoom*(e.key==='-'?1/1.4:1.4),chosen?.p[1]);return }
  if(e.key==='Escape'&&T.phase==='pull'){ pull();return }
  const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(arrow){
    e.preventDefault()
    // From here on Enter means the block, not a button pressed before.
    board.focus({preventScroll:true})
    if(T.phase==='pick') walk(...arrow)
    if(T.phase==='carry'&&arrow[0]){
      const row=places().filter(s=>s.free),i=row.findIndex(s=>s.slot===T.aim)+arrow[0]
      if(row[i]){ T.aim=row[i].slot;render();wake() }
    }
  }
  if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button,a')){
    e.preventDefault()
    if(e.repeat) return
    if(T.phase==='carry') put(T.aim)
    else if(T.phase==='over') open('result')
    else if(alive()) pull()
  }
})

const DO={
  solo:()=>begin(1),duo:()=>begin(2),again:()=>begin(players),home,pull,
  left:()=>{ want.yaw+=Math.PI/2;wake() },right:()=>{ want.yaw-=Math.PI/2;wake() },
  near:()=>zoomTo(want.zoom>1?1:1.8,chosen?.p[1]),
  look:()=>dialog.close(),close:()=>dialog.close(),result:()=>open('result'),
  sound:()=>{ sound.toggle();fill() }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  if(!b) return
  sound.wake()
  // A finger still busy with the tower must not press the result that opens under it.
  if(dialog.dataset.fresh&&performance.now()-dialog.dataset.fresh<500) return
  if(b.dataset.do==='slot') put(Number(b.dataset.slot))
  else DO[b.dataset.do]()
})
el('menu').onclick=()=>open('menu')
if(!draw) for(const b of setup.querySelectorAll('[data-do]')) b.disabled=true
canvas.addEventListener('redraw',wake)
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ auto=0;fingers.clear();pinch=null;release() } render();wake() })
new ResizeObserver(size).observe(board)
new ResizeObserver(wake).observe(free)
consent.append(privacy)
language(()=>{ aimCamera();gauged='';render();fill() })
size()
