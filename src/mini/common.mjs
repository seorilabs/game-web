import {el,t,language} from '../../assets/language.mjs'
import {records} from './record.mjs'

const id=document.body.dataset.game
const {default:game}=await import('./'+id+'.mjs')
const main=document.querySelector('main')
const stat=records(id,game.lower)
const arrows={ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',ArrowRight:'right'}
const signs={left:'←',up:'↑',down:'↓',right:'→'}
const btn=(action,text,cls='')=>`<button type="button" data-act="${action}" class="${cls}">${text}</button>`
const actionLabel={
  snake:()=>t('시작','Start'),
  'sky-ray':()=>t('날아오르기','Fly'),
  bricks:()=>t('공 쏘기','Launch')
}
main.insertAdjacentHTML('afterbegin',`<div class="tools">
  <a href="../../#games" data-en="‹ All games">‹ 전체 게임</a>
  <button id="sound" type="button"></button></div>`)
main.querySelector('h1').insertAdjacentHTML('afterend','<div id="score"></div>')
main.insertAdjacentHTML('beforeend',`<div class="stage">
  <div id="mini-board" role="group" tabindex="0" aria-describedby="goal help"></div>
  <div id="pause" hidden><button data-act="resume" class="primary" data-en="Resume">계속하기</button></div>
</div>
<div class="row" id="controls"></div>
<p id="help" aria-live="polite"></p>
<div class="row bottom"><span id="best"></span><button data-act="new" data-en="New game">새 판</button></div>
<p id="warning" role="alert" hidden data-en="Best scores are available in this tab only.">지금 탭에서만 최고 기록을 볼 수 있어요.</p>
<dialog aria-labelledby="outcome"><div id="burst" aria-hidden="true">✦　★　✦</div>
<h2 id="outcome"></h2><p id="result"></p><p id="summary"></p>
<button data-act="new" class="primary" data-en="Play again">다시 하기</button>
<button id="inspect" data-en="View board">판 보기</button>
<a href="../../#games" data-en="More games">다른 게임</a></dialog>`)
const board=el('mini-board'),controls=el('controls'),dialog=document.querySelector('dialog')
let state=game.create(),paused=false,recorded=false,frame=0,last=0,held=null,spot,swap,opened=0
let sound=true,audio
try { sound=localStorage.getItem('seori:mini:sound')!=='off' } catch {}
function tone(freq=432){
  if(!sound) return
  try {
    audio??=new AudioContext()
    if(audio.state==='suspended') audio.resume().catch(()=>{})
    const wave=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
    wave.connect(gain).connect(audio.destination)
    wave.frequency.value=freq
    gain.gain.setValueAtTime(.042,now)
    gain.gain.exponentialRampToValueAtTime(.0001,now+.095)
    wave.start()
    wave.stop(now+.1)
  } catch { /* Sound is optional when audio devices or autoplay are blocked. */ }
}
function soundLabel(){
  el('sound').textContent=sound?t('♪ 소리 켬','♪ Sound on'):t('소리 끔','Sound off')
  el('sound').setAttribute('aria-pressed',sound)
}
el('sound').onclick=()=>{
  sound=!sound
  try { localStorage.setItem('seori:mini:sound',sound?'on':'off') } catch {}
  soundLabel()
}
const done=()=>['won','lost'].includes(state.phase)
const value=n=>game.units(n,t)
function end(){
  const win=state.phase==='won'
  const first=!recorded
  if(first){
    if(win||game.action||game.points) stat.update(state.score)
    recorded=true
    tone(win?990:218)
    if(win&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(let j=0;j<16;j++){
        const particle=document.createElement('i')
        particle.style.cssText=`--turn:${j*22.5}deg;--hue:${j*37}`
        el('burst').append(particle)
        particle.onanimationend=()=>particle.remove()
      }
    }
  }
  dialog.classList.toggle('won',win)
  el('outcome').textContent=win?t('성공했어요!','You did it!'):
    id==='mines'?t('지뢰를 밟았어요','You hit a mine'):t('이번 판 끝!','Game over')
  // The score badge sits above the board, so a longer ending belongs in the dialog only.
  el('result').textContent=(game.result??game.display)(state,t)
  el('summary').textContent=[game.why?.(state,t),stat.best===null?'':t('최고 기록 ','Best ')+value(stat.best)].filter(Boolean).join('\n')
  if(first){ dialog.showModal(); opened=performance.now() }
}

function renderControls(){
  controls.hidden=done()
  main.querySelector('.bottom button').classList.toggle('primary',done())
  // Games with views keep their finished board readable; it has no controls left.
  board.inert=paused||done()&&!game.views
  el('pause').hidden=!paused
  if(done()) return
  if(id==='sky-ray'){
    // Reserve both slots from the first frame so repeat taps always lift.
    controls.innerHTML=btn('start',actionLabel[id](),'primary')+
      (paused?btn('resume',t('계속','Resume')):btn('pause',t('일시정지','Pause')))
    controls.lastChild.disabled=state.phase==='ready'
  } else if(game.action){
    const list=id==='snake'?['left','up','down','right']:id==='bricks'?['left','right']:[]
    const arrows=list.map(dir=>btn(dir,signs[dir],'dir')).join('')
    controls.innerHTML=`<div class="arrows">${arrows}</div>`+
      (paused ? btn('resume',t('계속','Resume'),'primary') : state.phase==='running'
        ? btn('pause',t('일시정지','Pause')) : btn('start',(actionLabel[id]??game.label)(t),'primary'))
    const names={left:t('왼쪽','Left'),right:t('오른쪽','Right'),up:t('위','Up'),down:t('아래','Down')}
    for(const b of controls.querySelectorAll('.dir')) b.setAttribute('aria-label',names[b.dataset.act])
  }
  if(id==='mines'){
    controls.innerHTML=btn('open',t('칸 열기','Reveal'),state.mark?'':'primary')+
      btn('flag-mode',t('⚑ 깃발 꽂기','⚑ Flag'),state.mark?'primary':'')
    for(const b of controls.children) b.setAttribute('aria-pressed',b.classList.contains('primary'))
  }
  if(id==='solitaire'){
    controls.innerHTML=btn('undo',t('↶ 되돌리기','↶ Undo'))+btn('hint',t('힌트','Hint'),'primary')
    controls.firstChild.disabled=!state.history.length
  }
}
function help(){
  if(done()){
    const end=el('outcome').textContent,why=game.why?.(state,t)
    return why?end+(end.endsWith('!')?' ':'. ')+why:end
  }
  if(game.message) return game.message(state,t)
  if(id==='pairs') return ''
  if(id==='snake') return t('방향키나 화면 버튼을 누르거나 판 위에서 밀어 보세요.','Use the arrow keys, buttons or swipe on the board.')
  if(id==='sky-ray') return t('게임판을 누르거나 스페이스를 누르세요.','Tap the board or press Space to rise.')
  if(state.lives<3&&state.phase==='ready') return t('공을 다시 쏘세요. 남은 벽돌부터 시작해요.','Launch again to clear the remaining bricks.')
  return t('좌우 방향키 또는 드래그로 이동해요.','Move with the arrow keys or drag on the board.')
}
function render(redraw=true){
  const focus=document.activeElement
  const data=focus?.dataset
  const selector=data?.pick!==undefined?`[data-pick="${data.pick}"]`:data?.act?`[data-act="${data.act}"]`:null
  if(redraw&&game.patch) game.patch(board,state,t)
  else if(redraw) board.innerHTML=game.paint(state,t)
  if(done()) end()
  renderControls()
  const hint=help()
  if(el('help').textContent!==hint) el('help').textContent=hint
  // Both languages of a live hint, for games that keep it above the board (mini.css).
  const both=el('help').dataset
  if(game.message&&!done()){
    both.ko=game.message(state,ko=>ko)
    both.en=game.message(state,(_,en)=>en)
  } else { delete both.ko; delete both.en }
  el('score').textContent=game.display(state,t)
  el('best').textContent=t('최고 기록 ','Best ')+(stat.best===null?'—':value(stat.best))
  el('warning').hidden=!stat.temporary
  if(!dialog.open&&selector&&!focus.isConnected){
    // Games that switch views inside the board name the control that takes focus next.
    const replacement=main.querySelector(game.aim?.(state)||selector)
    const next=!replacement||replacement.disabled ? board : replacement
    next.focus({preventScroll:true})
    if(game.views&&next!==board) next.scrollIntoView({block:'nearest'})
  }
}
function pause(yes){
  if(!game.action||state.phase!=='running'||done()) return
  // Press games return keyboard focus to the bush that was in use.
  // Live games keep the bush from the first pause when blur and a hidden tab both pause.
  if(yes&&game.press&&!(paused&&game.live)) spot=document.activeElement?.closest?.('#mini-board [data-pick]')?.dataset.pick
  paused=yes
  held=null
  renderControls()
  const back=!yes&&spot!==undefined&&board.querySelector(`[data-pick="${spot}"]`)
  ;(yes?el('pause').firstChild:back||board).focus({preventScroll:true})
  schedule()
}

function input(action,arg){
  if(action==='new'){
    // Long games ask before a game in progress is thrown away.
    if(!dialog.open&&!done()&&game.keep?.(state)&&!confirm(t('하던 판을 그만두고 새 판을 시작할까요?','Quit this game and start a new one?'))) return
    if(dialog.open) dialog.close()
    state=game.create()
    paused=recorded=false
    held=null
    render()
    board.focus({preventScroll:true})
    board.scrollIntoView({block:'nearest'})
    schedule()
    return
  }
  if(done()) return
  if(action==='pause'||action==='resume'){ pause(action==='pause'); return }
  if(paused) return
  if(action==='open'||action==='flag-mode'){
    if(state.mark===(action==='flag-mode')) return
    action='mode'
  }
  const before=state.phase
  game.move(state,action,arg)
  const note=game.note?.(state)
  if(note) tone(note)
  render()
  if(before!==state.phase&&!done()&&!(game.press&&action==='pick'))
    board.focus({preventScroll:true})
  schedule()
}

// Use small physics steps and discard background time on resume.
function schedule(timestamp=performance.now()){
  const active = game.tick && state.phase==='running' && !paused && !document.hidden &&
    (id!=='pairs'||state.delay>0)
  if(!active){ cancelAnimationFrame(frame); frame=0; return }
  if(!frame){ last=timestamp; frame=requestAnimationFrame(advance) }
}
function advance(now){
  let delta=Math.max(0,Math.min(.08,(now-last)/1000))
  const phase=state.phase,score=state.score
  let changed=false
  if(held&&id==='bricks') game.move(state,'pad',state.pad+held*delta*285)
  while(delta>0 && state.phase==='running'){
    const dt=Math.min(delta,1/120)
    if(game.tick(state,dt)!==false) changed=true
    delta-=dt
  }
  if(score!==state.score && game.action) tone(790)
  if(phase!==state.phase||id==='pairs'&&changed) render()
  else if(changed){
    if(game.patch) game.patch(board,state,t)
    else if(id!=='mines') board.innerHTML=game.paint(state,t)
    if(score!==state.score) el('score').textContent=game.display(state,t)
    // Games with live help change their hint between phases, such as a song ending.
    if(game.live){
      const hint=help()
      if(el('help').textContent!==hint) el('help').textContent=hint
    }
  }
  frame=0
  schedule(now)
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) pause(true)
  schedule()
})
window.addEventListener('blur',()=>pause(true))
function inspect(){
  dialog.close()
  main.querySelector('.bottom button').focus()
}
el('inspect').onclick=inspect
dialog.addEventListener('cancel',event=>{ event.preventDefault(); inspect() })
// Games with hold end in the middle of quick tapping, so the result dialog ignores every press for a moment.
dialog.addEventListener('click',e=>{
  if(game.hold&&dialog.open&&performance.now()-opened<game.hold){ e.preventDefault(); e.stopImmediatePropagation() }
},true)
// Games with settle hold back a quick second tap on the same spot once the result opens under the finger,
// so a double tap on the last move does not press Play again, View board or More games.
let pressed
document.addEventListener('click',e=>{
  if(!game.settle||e.detail<1) return
  if(!dialog.open){ pressed=board.contains(e.target)?{x:e.clientX,y:e.clientY,t:performance.now()}:null; return }
  if(pressed&&pressed.t<=opened&&performance.now()-pressed.t<game.settle&&
    Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)<32&&dialog.contains(e.target)){
    e.preventDefault()
    e.stopImmediatePropagation()
  }
},true)
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button) return
  // In games with views, a quick second tap on the spot that just changed the screen is a double tap.
  const tap=game.views&&e.detail>0
  if(tap&&swap&&performance.now()-swap.t<350&&Math.hypot(e.clientX-swap.x,e.clientY-swap.y)<32) return
  const view=board.firstElementChild?.dataset.view
  tone()
  if(button.dataset.act) input(button.dataset.act)
  // Games with press already handled pointer picks on pointerdown.
  if(game.press&&e.detail>0) return
  if(button.dataset.pick!==undefined) input('pick',id==='solitaire'?button.dataset.pick:Number(button.dataset.pick))
  if(tap) swap=board.firstElementChild?.dataset.view!==view||dialog.open?{x:e.clientX,y:e.clientY,t:performance.now()}:null
})
board.addEventListener('contextmenu',e=>{
  const cell=e.target.closest('[data-pick]')
  if(id==='mines'&&cell){ e.preventDefault(); input('flag',Number(cell.dataset.pick)) }
})
function paddle(e){
  const box=board.getBoundingClientRect()
  input('pad',(e.clientX-box.left)*360/box.width)
}
let swipe
board.addEventListener('pointerdown',e=>{
  if(!game.action||!(e.isPrimary||game.press)||e.button!==0||paused||done()) return
  if(game.press){
    const cell=e.target.closest('[data-pick]')
    if(cell){ e.preventDefault(); input('pick',Number(cell.dataset.pick)) }
    return
  }
  board.setPointerCapture(e.pointerId)
  if(id==='sky-ray'){ input('flap'); tone(550) }
  if(id==='snake') swipe=[e.clientX,e.clientY]
  if(id==='bricks') paddle(e)
})
board.addEventListener('pointermove',e=>{
  if(!board.hasPointerCapture(e.pointerId)||paused||done()) return
  if(id==='bricks') paddle(e)
  if(id!=='snake'||!swipe) return
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
  if(Math.max(Math.abs(dx),Math.abs(dy))<13) return
  input(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')
  swipe=[e.clientX,e.clientY]
})

// Games with swipe name the part of the board that takes strokes: each stroke is one move, however long it is.
// That part turns off scrolling (touch-action), so a finger anywhere else still scrolls the page and moves nothing.
if(game.swipe){
  let from=null
  board.addEventListener('pointerdown',e=>{
    from=e.isPrimary&&e.button===0&&e.target.closest(game.swipe)?[e.clientX,e.clientY]:null
  })
  window.addEventListener('pointermove',e=>{
    if(!from||!e.isPrimary) return
    // A mouse release can get lost, for example to a system menu; a mouse that is no longer down draws nothing.
    if(e.pointerType==='mouse'&&!(e.buttons&1)){ from=null; return }
    const dx=e.clientX-from[0],dy=e.clientY-from[1]
    if(Math.max(Math.abs(dx),Math.abs(dy))<20) return
    from=null
    // Left, up, right and down are 0 to 3.
    input('pick',Math.abs(dx)>Math.abs(dy)?dx<0?0:2:dy<0?1:3)
  })
  for(const end of ['pointerup','pointercancel']) window.addEventListener(end,()=>{ from=null })
}

window.addEventListener('keydown',e=>{
  // A held Enter on a focused bush must not keep pressing it.
  if(game.press&&e.repeat&&e.key==='Enter'&&e.target.dataset?.pick!==undefined){ e.preventDefault(); return }
  // In live games a held Enter that ended the round must not press the result buttons.
  if(game.live&&e.repeat&&e.key==='Enter'&&dialog.open){ e.preventDefault(); return }
  // Games with hold also keep a held Space or Enter from pressing the result buttons once the hold is over.
  if(game.hold&&e.repeat&&[' ','Enter'].includes(e.key)&&dialog.open){ e.preventDefault(); return }
  // In games with views a held Enter presses one button, not each button that takes focus next.
  if(game.views&&e.repeat&&e.key==='Enter'&&(dialog.open||e.target.closest?.('#mini-board'))){ e.preventDefault(); return }
  // In slide games a held Enter slides a tile once and never presses the result buttons.
  if(game.slide&&e.repeat&&e.key==='Enter'&&(dialog.open||e.target.closest?.('#mini-board'))){ e.preventDefault(); return }
  if(e.ctrlKey||e.metaKey||e.altKey||done()) return
  const dir=arrows[e.key]
  if(id==='mines'&&e.target.dataset.pick!==undefined){
    const i=Number(e.target.dataset.pick)
    if(e.code==='KeyF'){ e.preventDefault(); input('flag',i) }
    if(dir){
      e.preventDefault()
      const j=i+{up:-7,down:7,left:-1,right:1}[dir]
      if(Math.abs(j%7-i%7)<2) board.children[j]?.focus()
    }
  }
  // Slide games read arrow and number keys without being action games.
  if(game.slide){
    const tile=game.key(e,state)
    if(tile!==undefined){ e.preventDefault(); if(!e.repeat) input('pick',tile) }
    return
  }
  if(!game.action) return
  if(e.code==='KeyP'||e.code==='Escape'){ e.preventDefault(); if(!e.repeat) pause(!paused); return }
  if(paused) return
  const slot=game.key?.(e)
  if(slot!==undefined){ e.preventDefault(); if(!e.repeat) input('pick',slot); return }
  if(dir&&id!=='sky-ray'){
    e.preventDefault()
    if(e.repeat) return
    if(id==='bricks'&&['left','right'].includes(dir)) held=dir==='left'?-1:1
    input(dir)
  }
  if(e.code==='Space'&&(!e.target.closest('button,a')||e.target.classList.contains('dir'))){
    e.preventDefault()
    if(!e.repeat) input(id==='sky-ray'?'flap':'start')
  }
})
window.addEventListener('keyup',e=>{ if(arrows[e.key]) held=null })

language(()=>{
  board.setAttribute('aria-label',main.querySelector('h1').textContent)
  soundLabel()
  render()
})
