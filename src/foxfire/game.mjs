import {el,language,t} from '../../assets/language.mjs'
import {box} from '../../assets/stats.mjs'
import {FLOORS,beside,cell,dirs,open} from './maze.mjs'
import {HEARTS,STEP,aim,here,start,step,swing} from './rules.mjs'
import {chart} from './map.mjs'
import {vault} from './save.mjs'
import {play,quiet,rumble,sounding,toggle,wake} from './sound.mjs'

const board=el('board'),canvas=el('view'),hud=el('hud'),dialog=document.querySelector('dialog'),sheet=el('sheet')
const store=vault(()=>localStorage,matchMedia('(prefers-reduced-motion:reduce)').matches),{data}=store
const touch=matchMedia('(pointer:coarse)')
el('privacy').append(box)
const icon=(d,more='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${more}>${d}</svg>`
const line='fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'
const art={
  heart:'<path d="M12 21C4 15 2 11 2 7.6A5.3 5.3 0 0 1 12 5a5.3 5.3 0 0 1 10 2.6C22 11 20 15 12 21Z" fill="#ff4d5e" stroke="#5a0c18" stroke-width="1.6"/>',
  coin:'<circle cx="12" cy="12" r="9.5" fill="#ffcf45" stroke="#7a4a00" stroke-width="1.8"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#c98a10" stroke-width="1.8"/>',
  gem:'<path d="M6 4h12l4 6-10 11L2 10Z" fill="#3fdcff" stroke="#0a4a68" stroke-width="1.7" stroke-linejoin="round"/><path d="M2 10h20M8 10l4 11 4-11" fill="none" stroke="#0a4a68" stroke-width="1.2"/>',
  key:'<circle cx="7.5" cy="12" r="4.5" fill="none" stroke="#ffcf45" stroke-width="3"/><path d="M12 12h10M18 12v4M22 12v3" fill="none" stroke="#ffcf45" stroke-width="3" stroke-linecap="round"/>',
  pause:'<path d="M7 4v16M17 4v16" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/>',
  left:`<path d="M20 20v-6a5 5 0 0 0-5-5H5M10 4 5 9l5 5" ${line}/>`,
  right:`<path d="M4 20v-6a5 5 0 0 1 5-5h10M14 4l5 5-5 5" ${line}/>`,
  go:`<path d="M12 21V4M5 11l7-7 7 7" ${line}/>`,
  map:`<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14" ${line}/>`,
  side:`<path d="M3 12h18M7 7l-5 5 5 5M17 7l5 5-5 5" ${line}/>`,
  look:`<path d="M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6ZM12 7v3" ${line}/>`,
  back:`<path d="M6 4v9a5.5 5.5 0 0 0 11 0V6M13 10l4-4.5L21 10" ${line}/>`
}

let scene,s=null,screen='title',before=0,rest=0,said='',say=null,saidAt=0,stride=0,shown='',drawn='',dialogOpen='',dead=false,sure=false
// What is pressed, by where: letting go of a finger must not stop a walk that a button or key still holds.
// Each entry is [walk, side, spin] from -1 to 1. Together they add up, so two keys at once walk a curve or a slant.
const held=new Map()
const pressed=()=>[0,1,2].map(k=>Math.max(-1,Math.min(1,[...held.values()].reduce((sum,way)=>sum+way[k],0))))

function seed(){ return crypto.getRandomValues(new Uint32Array(1))[0]>>>1 }
function begin(run){
  wake()
  // A run given up for a new one still counts for the record.
  if(!run&&data.run) data.best=Math.max(data.best,data.run.score)
  s=start(run??{seed:seed()})
  data.run={seed:s.seed,floor:s.floor,hearts:s.hearts,score:s.score}
  store.keep(data)
  scene.load(s)
  screen='play'
  letGo()
  said=''
  shown=''
  before=0
  paint()
  if(touch.matches) teach('walk',()=>t('왼손으로 밀면 걷고, 오른손으로 밀면 둘러봐요.','Slide your left thumb to walk, your right thumb to look.'))
  else teach('walk',()=>t('↑ ↓로 걷고 ← →로 돌아요. 화면을 누르면 마우스로 둘러봐요.','Walk with ↑ ↓, turn with ← →. Click the view to look with the mouse.'))
  if(!said) tell(goal)
  canvas.focus({preventScroll:true})
  loop()
}
// Words stay long enough to read. Nothing on this line is needed to go on.
// They come as a function, so a change of language can say them again.
function tell(words,long=4.2){ say=words; said=words(); saidAt=long; el('tell').textContent=said; el('tell').classList.add('on') }
function teach(name,words){
  if(data.taught.includes(name)) return
  tell(words,6)
  store.keep({taught:[...data.taught,name]})
}
const lessons={
  spikes:()=>t('가시 바닥이에요. 가시가 내려간 틈에 지나가세요.','Spikes ahead. Cross while they are down.'),
  crumble:()=>t('금 간 바닥이에요. 멈추지 말고 건너세요.','Cracked floor ahead. Keep walking and do not stop on it.'),
  darts:()=>t('석상의 눈이 빛나면 화살이 나와요. 멎은 틈에 지나가세요.','Darts fly when the statue’s eyes glow. Cross while it rests.'),
  boulder:()=>t('붉은 띠를 따라 바위가 굴러요. 옆길로 피하면서 가세요.','A boulder rolls along the red rails. Duck into a side hall.')
}
function notice(){
  // The trap in the next two cells ahead, if there is one the fox has not met.
  for(let i=here(s),k=0;k<2&&open(s.maze,i,s.dir);k++){
    i=beside(s.maze,i,s.dir)
    const trap=s.traps.find(x=>x.cells.includes(i))
    if(trap) return teach(trap.kind,lessons[trap.kind])
  }
}
const goal=()=>s.key?t('문으로 가세요','Go to the door'):t('열쇠를 찾으세요','Find the key')

function listen(e){
  const far=x=>{ const p=cell(s.maze,x.cells[0]),[dx,dz]=dirs[x.dir]; return Math.hypot(p.x+dx*x.place-s.x,p.z+dz*x.place-s.z) }
  if(e.type==='trap') return play(e.kind+'_'+e.state,Math.max(0,1-far(e.trap)/3.2))
  play(e.type==='chest'&&e.heart?'heart':e.type)
  if(e.type==='chest'&&e.heart) play('chest')
  scene.react(e)
  if(['coin','gem','chest'].includes(e.type)) pop(e.heart?icon(art.heart):'+'+e.points)
  if(e.type==='key') tell(()=>t('열쇠를 찾았어요! 이제 문으로 가세요.','You found the key! Now find the door.'))
  if(e.type==='chest') tell(()=>e.heart?t('상자에서 하트가 나왔어요!','A heart was inside!'):t(`보물 상자! ${e.points}점`,`Treasure! ${e.points} points`),3)
  if(e.type==='locked') tell(()=>t('잠긴 문이에요. 열쇠를 먼저 찾으세요.','The door is locked. Find the key first.'))
  if(e.type==='hurt'){
    flash('hurt')
    if(navigator.vibrate&&!data.calm) navigator.vibrate(90)
    if(s.hearts) tell(e.by==='crumble'?()=>t('바닥이 무너졌어요! 다시 생기면 멈추지 말고 건너세요.','The floor gave way! Wait for it to come back, then keep walking.'):e.by==='boulder'?()=>t('바위에 부딪혀 물러났어요. 다시 눌러서 걸으세요.','The boulder knocked you back. Press again to walk.'):lessons[e.by],4)
  }
  // The boulder can throw the fox a few cells: a moment of dark says so.
  if(e.type==='back'&&e.by==='boulder') flash('knock')
  if(e.type==='leave'){ flash('leave'); tell(()=>s.floor===FLOORS?t('여우불 왕관이에요!','The Foxfire Crown!'):t('아래층으로 내려가요.','Down to the next floor.'),3) }
  if(e.type==='floor'){
    data.run={seed:s.seed,floor:s.floor,hearts:s.hearts,score:s.score}
    store.keep({deepest:Math.max(data.deepest,s.floor)})
    scene.load(s)
    flash('enter')
    tell(()=>t(`지하 ${s.floor}층이에요. `,`Floor ${s.floor}. `)+goal())
  }
  if(e.type==='won'||e.type==='lost') finish(e)
}
function flash(name){ const f=el('shade'); f.className=''; void f.offsetWidth; f.className=name }
function pop(html){ const g=el('gain'); g.innerHTML=html; g.className=''; void g.offsetWidth; g.className='on' }

// The hall where the fox waits on the title and after a run.
function hall(){ s=start({seed:20261231}); scene.load(s); before=0 }
let ended
function finish(e){
  const old=data.best
  ended={won:e.type==='won',by:e.by,score:s.score,floor:s.floor,record:s.score>old,best:Math.max(old,s.score)}
  store.keep({run:null,best:ended.best,deepest:Math.max(data.deepest,ended.won?FLOORS+1:s.floor)})
  letGo()
  quiet()
  setTimeout(()=>{ screen='end'; hall(); flash('enter'); paint(); show('end'); loop() },ended.won?500:1100)
}

function paint(){
  board.dataset.screen=screen
  sure=false
  el('title').hidden=screen!=='title'
  hud.hidden=screen==='title'||screen==='end'
  canvas.setAttribute('aria-label',t('미로를 걷는 1인칭 화면','First-person view of the maze'))
  el('pause').innerHTML=icon(art.pause)
  el('pause').setAttribute('aria-label',t('멈춤','Pause'))
  el('map').setAttribute('aria-label',t('지도 크게 보기','Open the map'))
  el('go').innerHTML=icon(art.go)
  el('go').setAttribute('aria-label',t('앞으로 걷기, 누르고 있기','Walk, press and hold'))
  for(const b of document.querySelectorAll('[data-turn]')){
    b.innerHTML=icon(art[{'-1':'left',1:'right',2:'back'}[b.dataset.turn]])
    b.setAttribute('aria-label',{'-1':t('왼쪽으로 돌기','Turn left'),1:t('오른쪽으로 돌기','Turn right'),2:t('뒤로 돌기','Turn around')}[b.dataset.turn])
  }
  const run=data.run,wait=scene?'':'disabled'
  el('start').innerHTML=dead?'':(run?`<button type="button" class="main" data-do="resume" ${wait}>${t(`지하 ${run.floor}층부터 이어 하기`,`Continue from floor ${run.floor}`)}</button><button type="button" data-do="new" ${wait}>${t('처음부터','Start over')}</button>`
    :`<button type="button" class="main" data-do="new" ${wait}>${t('탐험 시작','Enter the maze')}</button>`)+(data.best?`<p class="best">${t('최고 기록','Best')} ${data.best.toLocaleString('en-US')}</p>`:'')
  el('how').innerHTML=(touch.matches?[[art.go,t('왼손으로 밀면 걷기','Left thumb walks')],[art.right,t('오른손으로 밀면 둘러보기','Right thumb looks')]]
    :[[art.go,t('↑ ↓ 앞뒤로 걷기','↑ ↓ Walk')],[art.right,t('← → 돌기','← → Turn')],[art.side,t('A D 옆걸음','A D Sidestep')],[art.look,t('마우스 둘러보기','Mouse Look')],[art.back,t('X 뒤돌기','X Turn back')],[art.map,t('M 지도','M Map')],[art.pause,t('P 멈춤','P Pause')]]).map(([d,x])=>`<li>${icon(d)}<span>${x}</span></li>`).join('')
  const why={blocked:t('저장할 수 없어서 이 창에서만 이어 할 수 있어요.','Saving is blocked, so this run lasts only in this tab.'),damaged:t('저장된 기록을 읽을 수 없어 새로 시작해요.','The saved run could not be read, so this is a fresh start.')}[store.problem]
  if(!dead){ el('notice').hidden=!why; el('notice').textContent=why??'' }
  if(s&&!hud.hidden){
    shown=drawn=''
    status()
    if(said){ said=saidAt>0?say():goal(); el('tell').textContent=said }
  }
  if(dialogOpen) fill(dialogOpen)
}
function status(){
  const count=list=>list.filter(Boolean).length,map=[s.floor,s.key,s.known.size,s.seen.size,count(s.gems),count(s.opened),...[s.x*8,s.z*8,s.angle*12].map(Math.round)].join(),now=[s.hearts,s.score,count(s.gems),s.floor,s.key].join()
  if(map!==drawn) chart(el('chart'),s)
  drawn=map
  if(now===shown) return
  shown=now
  el('hearts').innerHTML=Array.from({length:HEARTS},(_,i)=>icon(art.heart,i<s.hearts?'':'class="gone"')).join('')
  el('hearts').setAttribute('aria-label',t(`하트 ${s.hearts}개`,`${s.hearts} heart${s.hearts===1?'':'s'}`))
  el('score').innerHTML=icon(art.coin)+s.score.toLocaleString('en-US')
  el('gems').innerHTML=icon(art.gem)+s.gems.filter(Boolean).length+'/'+s.gems.length
  el('floor').innerHTML=t(`지하 ${s.floor}층`,`Floor ${s.floor}`)+(s.key?icon(art.key):'')
}
function line2(){
  // With nothing else to say, the line keeps the goal in view.
  if(saidAt<=0&&said!==goal()){ said=goal(); el('tell').textContent=said; el('tell').classList.remove('on') }
}

const row=(id,text)=>`<button type="button" data-do="${id}">${text}</button>`
function fill(name){
  let html=''
  if(name==='pause') html=`<h2 id="head">${t('잠시 멈췄어요','Paused')}</h2><button type="button" class="main" data-do="close">${t('계속하기','Resume')}</button>
    ${row('sound',sounding()?t('소리 켬','Sound on'):t('소리 끔','Sound off'))}${row('calm',data.calm?t('화면 흔들림 끔','Camera motion off'):t('화면 흔들림 켬','Camera motion on'))}
    ${row('language',t('English','한국어'))}${row('leave',t('나가기','Leave'))}<p>${t('이 층의 처음부터 이어 할 수 있어요.','You can continue from the start of this floor.')}</p>`
  if(name==='map') html=`<h2 id="head">${t(`지하 ${s.floor}층 지도`,`Map of floor ${s.floor}`)}</h2><canvas id="large" width="600" height="600" role="img" aria-label="${t('지나온 길의 지도','Map of the halls you have seen')}"></canvas>
    <p class="legend"><span>${icon(art.key.replaceAll('#ffcf45','#c8f56a'))}${t('열쇠','Key')}</span><span><i style="--c:#ff4a2e"></i>${t('함정','Trap')}</span><span><i style="--c:#ffcf4a"></i>${t('상자','Chest')}</span><span><i style="--c:#5fe4ff"></i>${t('보석','Gem')}</span><span><i style="--c:#f2e3c4"></i>${t('문','Door')}</span></p><button type="button" class="main" data-do="close">${t('계속하기','Resume')}</button>`
  if(name==='end'){
    const why={spikes:t('가시에 찔렸어요','The spikes got you'),darts:t('화살에 맞았어요','A dart got you'),crumble:t('무너진 바닥으로 떨어졌어요','You fell through the floor'),boulder:t('바위에 부딪혔어요','The boulder got you')}[ended.by]
    html=`<h2 id="head">${ended.won?t('여우불 왕관을 찾았어요!','You found the Foxfire Crown!'):t(`지하 ${ended.floor}층에서 끝났어요`,`The run ends on floor ${ended.floor}`)}</h2>
      <p>${ended.won?t('다섯 층을 모두 지나왔어요.','All five floors are behind you.'):why}</p><p class="total">${icon(art.coin)}${ended.score.toLocaleString('en-US')}</p>
      <p>${ended.record?t('새 최고 기록!','New best!'):t('최고 기록 ','Best ')+ended.best.toLocaleString('en-US')}</p>
      <button type="button" class="main" data-do="again">${t('다시 탐험하기','Explore again')}</button><a href="../../#games">${t('다른 게임','More games')}</a>`
  }
  sheet.innerHTML=html
  el('privacy').hidden=name!=='pause'
  if(name==='map') chart(el('large'),s,true)
}
let openedAt=0
function show(name){
  if(dialogOpen===name) return
  dialogOpen=name
  dialog.className=name
  letGo(false)
  if(document.pointerLockElement) document.exitPointerLock()
  quiet()
  fill(name)
  if(!dialog.open) dialog.showModal()
  openedAt=performance.now()
  sheet.querySelector('.main')?.focus({preventScroll:true})
}
function close(){
  dialogOpen=''
  if(dialog.open) dialog.close()
  before=0
  scene?.rest()
  canvas.focus({preventScroll:true})
  if(mouse) grab()
  loop()
}
function act(id){
  // Starting over throws a saved run away, so it takes a second press.
  if(id==='new'&&data.run&&!sure){ sure=true; el('start').querySelector('[data-do=new]').textContent=t('저장된 판이 사라져요. 처음부터 할까요?','Your saved run will be lost. Start over?'); return }
  sure=false
  if(id==='new'||id==='again'){ if(dialog.open) dialog.close(); dialogOpen=''; begin() }
  if(id==='resume') begin(data.run)
  if(id==='close') close()
  if(id==='sound'){ toggle(); fill(dialogOpen); sheet.querySelector('[data-do=sound]').focus() }
  if(id==='calm'){ store.keep({calm:!data.calm}); fill(dialogOpen); sheet.querySelector('[data-do=calm]').focus() }
  if(id==='language'){ el('language').click(); sheet.querySelector('[data-do=language]').focus() }
  if(id==='leave'){ mouse=false; dialog.close(); dialogOpen=''; screen='title'; hall(); paint(); loop(); el('start').querySelector('button')?.focus() }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  // The last tap of a run must not press a button that has just appeared under the finger.
  if(b&&!(dialogOpen==='end'&&performance.now()-openedAt<600)) act(b.dataset.do)
})
dialog.addEventListener('cancel',e=>{ e.preventDefault(); if(dialogOpen!=='end') close() })
// Once a run is over only its result opens.
const stop=name=>{ if(playing()&&['ready','running'].includes(s.phase)) show(name) }
el('pause').onclick=()=>stop('pause')
el('map').onclick=()=>stop('map')

const playing=()=>screen==='play'&&!dialogOpen&&s&&!dead
const hold=(name,walk,side=0,spin=0)=>held.set(name,[walk,side,spin])
// Everything let go at once, and the fox stands still: no last bit of a step or a turn after a pause.
// A key still down after a pause goes on as soon as the run does, so keys are kept there.
function letGo(all=true){ for(const name of [...held.keys()]) if(all||!keys[name]) held.delete(name); fingers.clear(); el('stick').hidden=true; s.pace.fill(0); s.spin=0 }
// Two thumbs, each followed by itself. One that lands on the left third is a stick: it walks where it leans, and sideways without turning.
// Any other drags the view around, as far as it moves. So does a mouse, and once clicked it needs no button.
const LEAN=52,DRAG=150,MOUSE=480 // the reach of the stick, and the way to a quarter turn, in pixels
const fingers=new Map()
let mouse=false // the run is steered with the mouse, so going on after a pause takes it again
function grab(){ if(!document.pointerLockElement) try{ canvas.requestPointerLock?.()?.catch?.(()=>{}) }catch{ /* Without the lock, dragging still looks around. */ } }
const lean=v=>Math.sign(v)*Math.min(1,Math.max(0,Math.abs(v)-7)/(LEAN-7))
canvas.addEventListener('pointerdown',e=>{
  if(!playing()||e.button) return
  if(e.pointerType==='mouse') grab()
  const stick=e.pointerType!=='mouse'&&e.clientX<innerWidth*.42&&![...fingers.values()].some(f=>f.stick)
  fingers.set(e.pointerId,{name:'finger'+e.pointerId,stick,x:e.clientX,y:e.clientY})
  if(stick) stand(e.clientX,e.clientY,0,0)
  try{ canvas.setPointerCapture(e.pointerId) }catch{ /* A finger already lifted cannot be followed. */ }
})
function stand(x,y,dx,dy){ const o=el('stick'); o.hidden=false; o.style.translate=`${x}px ${y}px`; o.firstElementChild.style.translate=`${dx}px ${dy}px` }
canvas.addEventListener('pointermove',e=>{
  if(!playing()) return
  if(document.pointerLockElement===canvas) return aim(s,e.movementX/MOUSE)
  const f=fingers.get(e.pointerId)
  if(!f) return
  let dx=e.clientX-f.x,dy=e.clientY-f.y
  if(!f.stick){ aim(s,dx/DRAG); f.x=e.clientX; return }
  // A thumb that wanders off pulls the stick along, so turning back answers at once.
  const far=Math.hypot(dx,dy)
  if(far>LEAN){ f.x+=dx*(1-LEAN/far); f.y+=dy*(1-LEAN/far); dx*=LEAN/far; dy*=LEAN/far }
  stand(f.x,f.y,dx,dy)
  // Nearly straight is straight: a thumb never moves quite up and down.
  hold(f.name,-lean(dy),Math.abs(dx)<Math.abs(dy)*.3?0:lean(dx))
})
const lift=e=>{ const f=fingers.get(e.pointerId); if(!f) return; fingers.delete(e.pointerId); held.delete(f.name); if(f.stick) el('stick').hidden=true }
for(const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,lift)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
// Escape gives the mouse back, and the browser keeps that key to itself. The run waits as it does for any other Escape.
document.addEventListener('pointerlockchange',()=>{ if(document.pointerLockElement) mouse=true; else stop('pause') })
// The buttons for one thumb: held, each does its part, and a thumb that slides sideways off the walk button turns while it walks.
const go=el('go'),pad=el('pad')
for(const b of pad.querySelectorAll('button')){
  const by=+(b.dataset.turn??0),name='button'+by
  let from=0,slid=false
  b.addEventListener('pointerdown',e=>{
    if(e.button||!playing()) return
    from=e.clientX
    slid=false
    if(by===2) return swing(s,2)
    hold(name,b===go?1:0,0,by)
    try{ b.setPointerCapture(e.pointerId) }catch{ /* As above. */ }
  })
  // On a turn button a thumb that slides away is looking around, and the button lets it.
  b.addEventListener('pointermove',e=>{
    if(b===go){ if(held.has(name)) hold(name,1,0,lean(e.clientX-from)); return }
    if(!slid&&(!held.has(name)||Math.abs(e.clientX-from)<22)) return
    if(slid&&playing()) aim(s,(e.clientX-from)/DRAG)
    slid=true
    held.delete(name)
    from=e.clientX
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(type,()=>{ slid=false; held.delete(name) })
  // A click without a pointer comes from the keyboard or a screen reader.
  if(by) b.addEventListener('click',e=>{ if(!e.detail&&playing()) swing(s,by) })
  b.addEventListener('contextmenu',e=>e.preventDefault())
}
const keys={ArrowUp:[1,0,0],KeyW:[1,0,0],ArrowDown:[-1,0,0],KeyS:[-1,0,0],KeyA:[0,-1,0],KeyD:[0,1,0],ArrowLeft:[0,0,-1],ArrowRight:[0,0,1]}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||screen!=='play') return
  if(dialogOpen){
    if(keys[e.code]) held.set(e.code,keys[e.code])
    if(!e.repeat&&((e.code==='KeyP'&&dialogOpen==='pause')||(e.code==='KeyM'&&dialogOpen==='map'))) close()
    return
  }
  const onGo=e.target===go&&(e.code==='Enter'||e.code==='Space')
  if(keys[e.code]||onGo){ held.set(e.code,keys[e.code]??keys.ArrowUp); e.preventDefault() }
  else if(e.code==='KeyX'){ if(!e.repeat) swing(s,2) }
  // Kept from the browser, or the Escape that opens the pause would close it again.
  else if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape')){ e.preventDefault(); stop('pause') }
  else if(!e.repeat&&e.code==='KeyM') stop('map')
})
// While Command is down a Mac does not say which other keys come up.
addEventListener('keyup',e=>{ held.delete(e.code); if(e.key==='Meta') held.clear() })
addEventListener('blur',()=>{ letGo(); stop('pause') })
document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop('pause') })

// The fox stands in whatever height the words leave free.
function pose(){
  if(screen==='play') return null
  const words=(screen==='end'?dialog:document.querySelector('.card')).getBoundingClientRect(),h=innerHeight,end=screen==='end'
  return {top:(end?16:62)/h,bottom:words.top/h,crown:end&&ended.won,sad:end&&!ended.won}
}
let frame=0
function loop(){ if(!frame) frame=requestAnimationFrame(tick) }
function tick(now){
  frame=0
  if(dead||!s) return
  const dt=before?Math.min(.1,(now-before)/1000):STEP
  before=now
  if(playing()){
    // The maze waits for the first move.
    const way=pressed()
    if(s.phase!=='ready'||way.some(Boolean)||s.swing){
      rest+=dt
      let moved=0
      while(rest>=STEP&&['ready','running'].includes(s.phase)){
        const floor=s.floor
        rest-=STEP
        step(s,...way)
        moved+=s.moved??0
        for(const e of s.events.splice(0)) listen(e)
        if(floor!==s.floor) break
      }
      s.moved=moved
      stride+=moved
      if(stride>.29){ stride=0; play('step') }
      const roll=s.traps.filter(x=>x.kind==='boulder'&&x.state==='on').map(x=>{ const p=cell(s.maze,x.cells[0]),[dx,dz]=dirs[x.dir]; return 1-Math.hypot(p.x+dx*x.place-s.x,p.z+dz*x.place-s.z)/4.5 })
      rumble(Math.max(0,...roll)**1.5)
      if(s.phase==='running') notice()
      saidAt-=dt
      line2()
    }
    status()
    board.dataset.at=[s.x.toFixed(3),s.z.toFixed(3),s.angle.toFixed(2)].join()
    board.dataset.phase=s.phase
  }
  scene.draw(s,dt,{show:pose(),late:playing()&&s.phase==='running'?rest:0})
  if(!dialogOpen||dialogOpen==='end') loop()
}
function broken(text){ dead=true; screen='title'; if(dialog.open) dialog.close(); dialogOpen=''; quiet(); paint(); el('notice').hidden=false; el('notice').innerHTML=`${text} <button type="button" onclick="location.reload()">${t('다시 열기','Reload')}</button>` }

language(paint)
try{
  const {view}=await import('./scene.mjs')
  scene=view(canvas,{calm:()=>data.calm})
  hall()
  addEventListener('resize',()=>{ scene.size(); if(dialogOpen) scene.draw(s,0,{show:pose()}) })
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); broken(t('그래픽 연결이 끊겼어요. 이 층의 처음부터 이어 할 수 있어요.','The graphics connection was lost. You can continue from the start of this floor.')) })
  board.dataset.ready='yes'
  paint()
  board.look=()=>({s,...scene.info()}) // for tests/foxfire_browser.py
  loop()
}catch(e){
  console.warn(e)
  broken(t('이 브라우저에서는 3D 화면을 열 수 없어요. 다른 브라우저에서 열어 주세요.','This browser cannot open the 3D view. Please try another one.'))
}
