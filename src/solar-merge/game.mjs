import {language,t,el} from '../../assets/language.mjs'
import {box as privacy} from '../../assets/stats.mjs'
import {BODIES,TUNE,makeGame,aim,drop,canDrop,exchange,advance} from './rules.mjs'
import {paint} from './board.mjs'
import {orb,makeCanvas} from './art.mjs'
import {readGame,writeGame} from './save.mjs'
import {pop} from './sound.mjs'

const field=el('field'),panel=el('panel'),box=panel.querySelector('.box')
el('privacy').append(privacy)
let store
try { store=window.localStorage } catch { /* Private browsing can disable storage. */ }
const profile=readGame(store,matchMedia('(prefers-reduced-motion: reduce)').matches)
const name=k=>t(...BODIES[k])
const fmt=v=>v.toLocaleString('en-US')
const held=new Set()
let game=profile.game??makeGame(),active=null,fx=[],note='',expiry=0,finish=0,previous=0,debt=0
let hudKey='',menu='',lastRecord=profile.record

function stamp(pic,k,r=36){
  const c=pic.getContext('2d')
  c.clearRect(0,0,100,100)
  orb(c,k,50,50,r)
  return pic
}
const ranks=BODIES.map((_,k)=>{
  const pic=stamp(makeCanvas(100),k,32+Math.min(k,6))
  el('stages').append(pic)
  return pic
})

function save(){
  profile.record=Math.max(profile.record,game.score)
  profile.game=game.phase==='play'&&game.turn?game:null
  el('notice').hidden=writeGame(store,profile)
}
function sound(...args){
  if(profile.sound)pop(...args)
}
function announce(text,ticks=100){
  note=text
  expiry=game.tick+ticks
}
function setText(id,text){
  if(el(id).textContent!==text)el(id).textContent=text
}
function update(){
  const g=game,[k,next]=g.up,ready=canDrop(g)
  paint(g,fx,profile.reduced)
  const high=g.danger>0
  const secs=(Math.ceil((TUNE.limit-g.danger)/9)/10).toFixed(1)
  const label=high?t('한계선 초과 · '+secs+'초','Overflow · '+secs+' s'):
    !ready&&!g.lock&&g.phase==='play'?t('빈 곳으로 옮겨 주세요','Aim for an open spot'):
    g.tick<expiry?note:''
  // Keep the rescue countdown off the piece and the landing guide.
  const msg=el('msg')
  if(high!==msg.classList.contains('alert')){
    msg.classList.toggle('alert',high)
    const target=high?el('stages'):field.parentElement
    target.append(msg)
  }
  setText('msg',label)
  const key=[g.turn,k,next,g.swap,g.score,g.best,ready,g.phase].join('/')
  if(key===hudKey)return
  hudKey=key
  field.dataset.turn=g.turn
  field.dataset.level=g.best+1
  field.dataset.phase=g.phase
  field.setAttribute('aria-label',t('현재 '+name(k)+', 다음 '+name(next)+'. 방향키로 옮기고 스페이스로 놓으세요.',
    name(k)+' now, '+name(next)+' next. Use the arrow keys to aim and Space to drop.'))
  setText('score',fmt(g.score))
  setText('record',fmt(Math.max(g.score,profile.record)))
  setText('nextLabel',name(next))
  setText('charge',g.swap?'1':'0')
  stamp(el('next'),next)
  el('swap').disabled=!g.swap||k===next||g.phase!=='play'
  el('send').disabled=!ready
  ranks.forEach((pic,i)=>{
    pic.title=(i+1)+'. '+name(i)
    pic.classList.toggle('future',i>g.best)
    pic.classList.toggle('here',i===g.best)
  })
  const tip=g.best===9?t('태양 두 개를 만나게 하면 블랙홀이 돼요.','Bring two Suns together to make a black hole.'):
    g.turn===0?t('끌다가 손을 떼거나 떨어뜨리기를 누르세요.','Drag and release, or use the Drop button.'):
    g.swap&&k===next?t('두 천체가 같아 교환권이 그대로 남아요.','Same pair. Your swap is saved.'):
    g.swap?t('다른 종류는 옆에 놓거나 다음 천체와 바꿔 보세요.','Drop a different planet to the side, or try Swap.'):
    t('금성 두 개로 지구를 만들면 교환권이 생겨요.','Pair two Venus planets to earn a swap.')
  setText('tip',tip)
}

function openBox(id,title,copy,items,extra){
  menu=id
  held.clear()
  active=null
  box.replaceChildren()
  const heading=document.createElement('h2')
  heading.id='dialogTitle'
  heading.textContent=title
  box.append(heading)
  if(extra)box.append(extra)
  const p=document.createElement('p')
  p.textContent=copy
  box.append(p)
  items.forEach(([key,text,fn,pressed],i)=>{
    const button=document.createElement('button')
    button.id=key
    button.className=i===0?'action':'swap'
    button.textContent=text
    if(pressed!==undefined)button.setAttribute('aria-pressed',pressed)
    button.onclick=()=>{fn();sound(590,420,.055)}
    box.append(button)
  })
  if(!panel.open)panel.showModal()
  box.querySelector('button').focus({preventScroll:true})
  panel.scrollTop=0
}
function resume(){
  if(game.phase!=='play')return
  menu=''
  panel.close()
  field.focus({preventScroll:true})
  previous=performance.now()
  debt=0
}
function start(){
  game=makeGame()
  lastRecord=profile.record
  fx=[]
  finish=0
  hudKey=''
  resume()
  announce(t('달 두 개를 같은 자리에 놓아 보세요','Drop two moons in the same spot'))
  save()
  update()
}
function toggle(key){
  profile[key]=!profile[key]
  document.body.classList.toggle('reduced',profile.reduced)
  save()
  pause()
  el(key).focus({preventScroll:true})
  update()
}
function restart(){
  openBox('restart',t('새로 시작할까요?','Start over?'),t('지금 판은 끝나고 최고 기록은 남아요.','Your current run ends. Your best score stays.'),
    [['new',t('새 게임','New game'),start],['cancel',t('취소','Cancel'),pause]])
}
function pause(){
  if(game.phase!=='play')return
  save()
  const on=val=>val?t('켜짐','On'):t('꺼짐','Off')
  openBox('pause',t('잠시 멈춤','Paused'),
    t('쌓인 천체가 점선 위에 2초 동안 남아 있으면 끝나요.','Keep the stack below the line. Two seconds above it ends the run.'),[
      ['resume',t('계속하기','Resume'),resume],
      ['sound',t('효과음 ','Sound ')+on(profile.sound),()=>toggle('sound'),profile.sound],
      ['reduced',t('모션 줄이기 ','Reduce motion ')+on(profile.reduced),()=>toggle('reduced'),profile.reduced],
      ['restart',t('처음부터','Start over'),restart]
    ])
}
function guide(){
  if(game.phase!=='play')return
  const rack=document.createElement('div')
  rack.className='entries'
  BODIES.forEach((_,i)=>{
    const item=document.createElement('div')
    item.append(stamp(makeCanvas(100),i),(i+1)+'. '+name(i))
    rack.append(item)
  })
  openBox('guide',t('천체 도감','Planet guide'),t(
    '같은 천체가 닿으면 한 단계 커져요. 지구를 만들면 교환권 한 장을 받아요. 한 장만 보관할 수 있어요. 태양 두 개로 블랙홀에 도전하세요! 방향키로 조준하고 스페이스로 놓고 X로 교환하세요.',
    'Match two to grow. Make Earth to earn one swap. You can hold one at a time. Merge two Suns to make a black hole! Use arrows to aim, Space to drop, X to swap.'),
    [['back',t('돌아가기','Back'),resume]],rack)
}
function complete(){
  const won=game.phase==='won'
  const title=won?t('블랙홀 탄생!','Black hole created!'):t('한계선을 넘었어요','The stack overflowed')
  const img=stamp(makeCanvas(100),game.best)
  img.style.cssText='width:88px;height:88px;margin:auto'
  const best=game.score>lastRecord?t('신기록! ','New best! '):''
  const goal=won?t('다음 판에는 더 높은 점수에 도전하세요.','Try beating your score next time.'):
    t('다음 목표는 '+name(game.best+1)+'입니다.','Next goal · '+name(game.best+1))
  openBox('result',title,best+fmt(game.score)+t('점',' points')+' · '+name(game.best)+' · '+goal,
    [['new',t('한 판 더','Play again'),start]],img)
}
panel.oncancel=e=>{
  e.preventDefault()
  if(menu==='restart')pause()
  else resume()
}
function suspend(){
  held.clear()
  active=null
  if(!panel.open&&game.turn&&game.phase==='play')pause()
}
window.addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
window.addEventListener('pagehide',save)

function shoot(){
  if(panel.open||!drop(game))return
  expiry=0
  if(game.turn===1)announce(t('첫 달 위에 한 번 더!','Place the next moon on top!'),230)
  save()
  update()
  sound(560,175,.12)
}
function swap(){
  if(panel.open||!exchange(game))return
  sound(320,820,.12)
  announce(t('순서를 바꿨어요','Swapped!'),65)
  save()
  update()
}
function position(e){
  const b=field.getBoundingClientRect()
  aim(game,(e.clientX-b.left)*TUNE.width/b.width)
  update()
}
field.onpointerdown=e=>{
  if(active!==null||e.button!==0||panel.open||game.phase!=='play')return
  active=e.pointerId
  field.setPointerCapture(active)
  field.focus({preventScroll:true})
  position(e)
}
field.onpointermove=e=>{
  if(active===e.pointerId||(active===null&&e.pointerType==='mouse'&&!panel.open&&game.phase==='play'))position(e)
}
field.onpointerup=e=>{
  if(active!==e.pointerId)return
  active=null
  const b=field.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)return
  position(e)
  shoot()
}
field.onpointercancel=field.onlostpointercapture=e=>{if(active===e.pointerId)active=null}
el('help').onclick=el('stages').onclick=()=>{sound(520,710,.07);guide()}
el('pause').onclick=()=>{sound(620,390,.055);pause()}
el('send').onclick=shoot
el('swap').onclick=swap
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||panel.open)return
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
    e.preventDefault()
    field.focus({preventScroll:true})
    if(!held.has(e.code)){
      aim(game,game.aim+(e.code==='ArrowLeft'?-6:6))
      update()
    }
    held.add(e.code)
  }else if(e.code==='Escape'&&!e.repeat)pause()
  else if(e.code==='KeyX'&&!e.repeat)swap()
  else if((e.code==='Space'||e.code==='Enter')&&!e.target.closest('button,a')){
    e.preventDefault()
    if(!e.repeat)shoot()
  }
})
window.addEventListener('keyup',e=>held.delete(e.code))

function feedback(){
  const hits=game.events.splice(0)
  const hit=hits.reduce((a,b)=>a.k>b.k?a:b)
  for(const e of hits)fx.push({...e,t:0})
  if(hit.k===10) {
    announce(t('블랙홀 탄생!','Black hole!'))
    sound(1030,110,.42)
  }else if(hit.k===9){
    announce(t('태양 탄생! 이제 블랙홀에 도전하세요','A Sun! Now aim for a black hole.'),185)
    sound(370,1180,.31)
  }else{
    const chain=hit.chain>1?t(' · '+hit.chain+'연쇄',' · '+hit.chain+' chain'):''
    const message=hit.k===4?t('지구 탄생! 교환권 한 장','Earth! One swap ready'):
       t(name(hit.k)+' 탄생!',name(hit.k)+'!')
    announce(message+chain,hit.k===4?135:72)
    sound(280+hit.k*39,560+Math.min(hit.chain,8)*50,.14)
  }
  save()
}
function step(){
  if(held.size)aim(game,game.aim+(held.has('ArrowRight')-held.has('ArrowLeft'))*3)
  if(!game.turn)return
  if(fx.length)fx=fx.filter(f=>++f.t<57)
  if(game.phase!=='play'){
    if(++finish>=72)complete()
    return
  }
  advance(game)
  if(game.events.length)feedback()
  if(game.phase==='lost'){sound(410,120,.3);save()}
}
function frame(now){
  if(!panel.open&&(game.turn||held.size)){
    debt+=Math.max(0,Math.min(90,now-previous))*TUNE.hz/1000
    while(debt>=1&&!panel.open){step();debt--}
    update()
  }
  previous=now
  requestAnimationFrame(frame)
}
document.body.classList.toggle('reduced',profile.reduced)
language(()=>{
  hudKey=''
  el('help').setAttribute('aria-label',t('게임 방법','How to play'))
  el('pause').setAttribute('aria-label',t('일시 정지','Pause'))
  el('stages').setAttribute('aria-label',t('천체 도감','Planet guide'))
  setText('notice',t('저장 불가','Can’t save'))
  el('notice').title=t('이 창을 나가면 진행과 기록이 사라져요.','Leaving this page will lose your progress and score.')
  announce(game.turn?'':t('달 두 개를 같은 자리에 놓아 보세요','Drop two moons in the same spot'))
  update()
})
if(profile.game)pause()
requestAnimationFrame(frame)
