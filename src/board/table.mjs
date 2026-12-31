// One table for every board game: choosing an opponent, playing, saving and the result.
import {el,t,language} from '../../assets/language.mjs'
import {box} from '../../assets/stats.mjs'
import {openSave,replay} from './save.mjs'
import {face,icon,lights} from './look.mjs'
import {subject} from './josa.mjs'

const id=document.body.dataset.game
const [rules,{default:view}]=await Promise.all([import(`./${id}/rules.mjs`),import(`./${id}/view.mjs`)])
const save=openSave(id,()=>localStorage,rules,{foe:4,side:3,...view.settings})
const TWO=3 // The last opponent is a friend on the same device.
const FOES=[['squirrel',()=>t('다람쥐','Squirrel'),()=>t('쉬움','Easy')],['raccoon',()=>t('너구리','Raccoon'),()=>t('보통','Normal')],
  ['owl',()=>t('올빼미','Owl'),()=>t('어려움','Hard')],['pair',()=>t('둘이 두기','Two players'),()=>t('한 기기로','One device')]]
const setting=name=>save.settings[name]??view.defaults?.(name)??(name==='foe'?1:0)
const button=(act,text,{cls='',art='',more=''}={})=>`<button type="button" data-act="${act}" class="${cls}" ${more}>${art&&icon(art)}${text}</button>`

document.body.insertAdjacentHTML('afterbegin',lights)
const setup=el('setup')
setup.insertAdjacentHTML('afterbegin','<div class="hero" aria-hidden="true"></div>')
setup.insertAdjacentHTML('beforeend','<div id="choices"></div>')
setup.append(box)
document.querySelector('main').insertAdjacentHTML('beforeend',`<section id="play" hidden>
<div id="foe" class="strip"></div>
<div id="board" role="group"><svg id="art" viewBox="0 0 ${view.size.join(' ')}" aria-hidden="true"></svg><div id="cells"></div></div>
<div id="mine" class="strip"></div>
<p id="hint"></p>
<div id="acts"></div>
</section>`)
document.body.insertAdjacentHTML('beforeend','<p id="notice" hidden></p><p id="news" class="unseen" aria-live="polite"></p><dialog id="sheet" aria-labelledby="sheet-title" aria-describedby="sheet-text sheet-record"><div id="page"></div><div id="privacy"></div></dialog>')
document.body.style.setProperty('--ratio',view.size[0]/view.size[1])
el('menu').innerHTML=icon('menu')

let round=save.game,state=null,end=null
let picked='',options=[],fresh=false,touch=matchMedia('(any-pointer:coarse)').matches
let worker=null,asked=0,clock=0,thinking=false,stuck=false,ending=false,sprung={at:-600},page=''

// Sound is shared with the mini games.
let sound=true,audio
try { sound=localStorage.getItem('seori:mini:sound')!=='off' } catch { /* On until changed. */ }
function tone(freq,length=.09,at=0,type='sine',loud=.05){
  if(!sound) return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended') audio.resume().catch(()=>{})
    const wave=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+at
    wave.type=type; wave.connect(gain).connect(audio.destination)
    wave.frequency.setValueAtTime(freq,now); wave.frequency.exponentialRampToValueAtTime(freq*.55,now+length)
    gain.gain.setValueAtTime(loud,now); gain.gain.exponentialRampToValueAtTime(.0001,now+length)
    wave.start(now); wave.stop(now+length)
  }catch{ /* Sound is optional. */ }
}
const knock=()=>{ tone(520,.05,0,'triangle',.11); tone(190,.09,0,'sine',.16) } // A piece set down on wood.
const tune=won=>(won?[523,659,784,1047]:[392,330,262]).forEach((f,i)=>tone(f*1.3,.22,i*.13,'triangle',.06))

const alone=()=>round.foe!==TWO
const mine=()=>!end&&!stuck&&(!alone()||state.turn===round.side)
const flip=()=>Boolean(view.flips&&alone()&&round.side)
const who=side=>!alone()?view.side(side):side===round.side?t('나','You'):FOES[round.foe][1]()

function begin(game){
  stop()
  round=game; state=replay(rules,game); end=rules.result(state); picked=''; fresh=false
  setup.hidden=true; el('play').hidden=false; document.body.classList.add('playing')
  el('cells').innerHTML=(flip()?[...view.spots].reverse():view.spots).map(at=>{
    const [x,y]=spotAt(at),part=n=>(n*100).toFixed(3)+'%'
    return `<button type="button" tabindex="-1" data-spot="${at}" style="left:${part(x/view.size[0])};top:${part(y/view.size[1])};width:${part(view.step/view.size[0])}"></button>`
  }).join('')
  cells=[...el('cells').children]
  cells[Math.floor(cells.length/2)].tabIndex=0
  render()
  next()
}
let cells=[]
const spotAt=at=>{ const [x,y]=view.place(at); return flip()?[view.size[0]-x,view.size[1]-y]:[x,y] }

function create(){
  const two=setting('foe')===TWO,side=two?0:setting('side')===2?Math.floor(Math.random()*2):setting('side')
  begin({foe:setting('foe'),side,options:view.options?.(setting,side,two)??{},moves:[]})
  save.keep(round)
  render()
  scrollTo(0,0)
  home()
}
function leave(){
  stop()
  if(!end) save.keep(null)
  round=state=end=null
  setup.hidden=false; el('play').hidden=true; document.body.classList.remove('playing')
  render()
  scrollTo(0,0)
  home()
}

function move(text){
  const before=state
  state=rules.play(state,text) // Throws when the move is not allowed.
  round={...round,moves:[...round.moves,text]}
  end=rules.result(state); picked=''; fresh=true
  if(!end) save.keep(round)
  const said=`${who(before.turn)}: ${view.say(before,text,state)}`
  knock()
  thinking=waiting()
  if(end) finish(said+'.')
  else{ render(); tell(said) }
  fresh=false
  next()
}
const tell=text=>{ el('news').textContent=text } // For screen readers.
function finish(said=''){
  stop()
  picked=''
  shut() // A question about a game that is over needs no answer.
  const outcome=end.winner===null?1:end.winner===round.side?0:2
  if(alone()) save.count(round.foe,outcome)
  save.keep(null)
  ending=true
  render()
  tell(`${said} ${verdict()} ${reason()}`.trim())
  if(outcome!==1) setTimeout(tune,250,!alone()||!outcome)
  // Late enough to see how it ended. Until then the buttons that take the place of the old ones wait too.
  clock=setTimeout(()=>{
    ending=false
    for(const it of el('acts').children) it.disabled=false
    open('end')
    sprung={at:performance.now(),where:'#sheet'}
  },900)
}

// The computer's turn. An answer to a position that has changed since is thrown away.
const waiting=()=>!end&&alone()&&state.turn!==round.side
function next(){
  if(!waiting()) return
  const turn=++asked,from=performance.now()
  stuck=false
  if(!thinking){ thinking=true; render() } // After a move it is drawn already. Drawing it again would stop the piece on its way.
  try{
    worker??=new Worker(new URL('brain.mjs',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{
      if(data.id!==turn||turn!==asked) return
      clearTimeout(clock)
      clock=setTimeout(()=>{ thinking=false; try { move(data.move) } catch { fail() } },Math.max(0,500-(performance.now()-from)))
    }
    worker.onerror=event=>{ event.preventDefault(); if(turn===asked) fail() }
    worker.postMessage({id:turn,game:id,round:{options:round.options,moves:round.moves},level:round.foe})
    clock=setTimeout(fail,10000)
  }catch{ fail() }
}
function stop(){
  asked++
  clearTimeout(clock)
  if(thinking){ worker?.terminate(); worker=null }
  thinking=stuck=ending=false
}
function fail(){ thinking=true; stop(); stuck=true; render(); sprung={at:performance.now(),where:'#acts'}; tell(trouble()+' '+t('다시 생각하기를 눌러 주세요.','Press Try again.')) }
const trouble=()=>t('컴퓨터가 답하지 못했어요. 판은 그대로예요.','No answer came. The board is safe.')

// Against the computer, take back to your own last turn. With a friend, take back one move.
function back(){
  if(!round||end||!round.moves.length) return 0
  if(!alone()) return 1
  const more=state.turn===round.side?2:1
  return round.moves.length>=more?more:0
}
function undo(){
  const more=back()
  stop()
  round={...round,moves:round.moves.slice(0,-more)}
  state=replay(rules,round); picked=''
  save.keep(round)
  tell(more>1?t('두 수 물렀어요.','Two moves taken back.'):t('한 수 물렀어요.','Move taken back.'))
  render()
}

const stones=!view.split // Stones are placed. Everything else moves from one spot to another.
const targets=()=>!mine()?[]:stones?rules.moves(state):rules.moves(state).map(view.split).filter(([from])=>from===picked).map(([,to])=>to)
function choose(at){
  if(!stones) return grab(at)
  if(!targets().includes(at)) return
  if(touch&&picked!==at){ picked=at; render() } // A finger covers several spots, so it has to confirm.
  else move(at)
}

// Pick a piece up, put it down, pick another, or move.
function grab(at){
  if(!mine()) return
  if(picked&&view.blocked?.(state,picked).includes(at)) return // The reason is on the screen already.
  options=picked?rules.moves(state).filter(text=>view.split(text).join()===[picked,at].join()):[]
  if(options.length===1) return move(options[0])
  if(options.length) return open('promote')
  picked=at!==picked&&view.own(state,at)?at:''
  render()
  if(picked) tell(el('hint').textContent)
}

function strip(side){
  const foe=round.foe,me=alone()?side===round.side:side===0
  const animal=me?'duck':alone()?FOES[foe][0]:'friend',on=!end&&state.turn===side
  const words=[['level',alone()&&!me&&FOES[foe][2]()],['side',alone()&&view.side(side)],
    ['now',on&&(thinking?`<i class="dots">${t('생각 중','thinking')}</i>`:me||!alone()?t('둘 차례','to move'):'')]].filter(([,word])=>word)
  return [on,`${face(animal)}<div><strong>${who(side)}</strong><small>${words.map(([name,word],i)=>`<span class="${name}">${word}${i<words.length-1?' · ':''}</span>`).join('')}</small></div>${view.extra?.(state,side)??''}<span class="chip">${view.chip(side,setting)}</span>`]
}

function render(){
  el('menu').setAttribute('aria-label',t('메뉴','Menu'))
  el('notice').hidden=!save.blocked
  el('notice').textContent=t('지금 탭에서만 기록을 볼 수 있어요.','Your games are kept in this tab only.')
  document.body.classList.toggle('blocked',save.blocked)
  if(round) table()
  else choices()
}
function table(){
  const top=alone()?1-round.side:1,free=new Set(targets()),rest={picked,free,fresh,end,flip:flip(),setting}
  for(const [part,side] of [['foe',top],['mine',1-top]]){
    const [on,html]=strip(side)
    el(part).classList.toggle('on',on); el(part).innerHTML=html
  }
  el('board').setAttribute('aria-label',t('판. 방향키로 움직여요.','Board. Use the arrow keys.'))
  el('board').dataset.turn=mine()?state.turn:''
  el('art').innerHTML=view.draw(state,rest)
  const text=round.moves.at(-1),barred=picked&&view.blocked?.(state,picked)||[],last=text&&(stones?text:view.split(text)[1])
  for(const cell of cells){
    const at=cell.dataset.spot
    cell.setAttribute('aria-label',[at,view.label(state,at),at===picked&&t('골랐어요','picked'),picked&&!stones&&free.has(at)&&t('둘 수 있어요','can move here'),barred.includes(at)&&t('둘 수 없어요','cannot move here'),at===last&&t('마지막 수','last move')].filter(Boolean).join(', '))
    cell.className=free.has(at)?'free':''
  }
  el('hint').innerHTML=stuck?trouble()
    :end?`${verdict()} ${whole(reason())}`:mine()?view.hint({state,picked,free,touch}):t(`${subject(who(state.turn))} 생각하고 있어요.`,`${who(state.turn)} is thinking.`)
  // The same buttons stay in place, so a press that began before the computer moved still counts.
  const wait=ending?'disabled':'',html=end?button('again',t('다시 두기','Play again'),{cls:'main',more:wait})+button('leave',t('상대 바꾸기','Change opponent'),{more:wait})
    :(stuck?button('retry',t('다시 생각하기','Try again'),{cls:'main'}):touch&&stones?button('place',t('두기','Place'),{cls:'main',more:picked?'':'disabled'}):'')
    +button('undo',t('무르기','Undo'),{art:'undo',more:back()?'':'disabled'})+(!stuck&&view.acts?.({state,mine:mine(),button})||'')+button('resign',t('기권','Resign'),{art:'flag'})
  const acts=el('acts'),next=document.createElement('div'),names=box=>[...box.children].map(it=>it.dataset.act).join()
  const focus=acts.contains(document.activeElement)&&document.activeElement
  next.innerHTML=html
  if(names(acts)===names(next)) [...acts.children].forEach((it,i)=>{
    const {disabled,innerHTML}=next.children[i]
    it.disabled=disabled
    if(it.innerHTML!==innerHTML) it.innerHTML=innerHTML // In the other language.
  })
  else acts.replaceChildren(...next.children)
  if(focus&&(focus.disabled||!focus.isConnected)) (acts.querySelector(`[data-act="${focus.dataset.act}"]:not(:disabled)`)??spotlight()).focus()
}
const reason=()=>end.reason!=='resign'?view.reason(end):alone()?t('내가 기권했어요.','You resigned.'):t(`${subject(view.side(1-end.winner))} 기권했어요.`,`${view.side(1-end.winner)} resigned.`)
// Words joined by a no-break space stay on one line. WebKit would still break after the point in 47.5.
const whole=text=>text.replace(/\S+\u00a0\S+/g,'<span class="whole">$&</span>')
function verdict(){
  if(end.winner===null) return t('비겼어요.','Draw.')
  if(!alone()) return t(`${subject(view.side(end.winner))} 이겼어요.`,`${view.side(end.winner)} wins.`)
  return end.winner===round.side?t('이겼어요!','You won!'):t(`${subject(who(end.winner))} 이겼어요.`,`${who(end.winner)} won.`)
}

function pick(name,value,html,cls=''){ return `<button type="button" class="${cls}" data-set="${name}" data-value="${value}" aria-pressed="${setting(name)===value}">${html}</button>` }
const score=row=>row.some(Boolean)?t(`${row[0]}승 ${row[1]}무 ${row[2]}패`,`${row[0]}W ${row[1]}D ${row[2]}L`):t('기록 없음','No games')
function choices(){
  const two=setting('foe')===TWO,about={setting,pick,two,side:two?0:setting('side')%2,foe:FOES[setting('foe')][1]()}
  setup.querySelector('.hero').innerHTML=`<div class="wood"><svg viewBox="0 0 ${view.size.join(' ')}">${view.draw(replay(rules,view.hero(about)),{setting,flip:Boolean(view.flips&&about.side)})}</svg></div>`
  const seen=document.activeElement?.dataset
  el('choices').innerHTML=`<div class="who"><h2>${t('누구와 둘까요?','Who do you want to play?')}</h2>
<div class="foes">${FOES.map(([animal,name,level],i)=>pick('foe',i,`${face(animal)}<strong>${name()}</strong><small>${level()}${i<TWO?`<br>${score(save.record[i])}`:''}</small>`)).join('')}</div></div>
<div class="how">${two?'':`<h2>${t('순서','Order')}</h2><div class="picks">${[0,1].map(i=>pick('side',i,`${view.chip(i,setting)}<span>${view.side(i)}<small>${i?t('나중에','second'):t('먼저','first')}</small></span>`)).join('')}${pick('side',2,t('무작위','Random'))}</div>`}
${view.choices?.(about)??''}
<div class="go">${button('start',t('대국 시작','Start game'),{cls:'main'})}</div></div>`
  if(seen?.set) el('choices').querySelector(`[data-set="${seen.set}"][data-value="${seen.value}"]`)?.focus()
  if(box.parentElement!==setup) setup.append(box)
}

const PAGES={
  menu:()=>`<h2 id="sheet-title">${t('메뉴','Menu')}</h2>
${button('close',t('닫기','Close'),{cls:'main'})}${round?button('fresh',t('새 대국','New game')):''}${button('sound',sound?t('소리 끄기','Turn sound off'):t('소리 켜기','Turn sound on'))}
${view.menu?.({pick})??''}
<h3>${t('규칙','Rules')}</h3><ul>${view.rules().map(line=>`<li>${line}</li>`).join('')}</ul>
<p><a href="/assets/board/licenses.txt" target="_blank">${t('글꼴과 그림의 라이선스','Font and artwork licenses')}</a></p>`,
  quit:()=>`<h2 id="sheet-title">${t('두던 판을 그만둘까요?','Leave this game?')}</h2><p id="sheet-text">${t('그만둔 판은 전적에 남지 않아요.','It will not count in your record.')}</p>${button('close',t('계속 두기','Keep playing'),{cls:'main'})}${button('leave',t('새 대국','New game'))}`,
  resign:()=>`<h2 id="sheet-title">${t('기권할까요?','Resign this game?')}</h2><p id="sheet-text">${alone()?t('이 판은 진 것으로 남아요.','It will count as a loss.'):t(`${subject(view.side(1-state.turn))} 이겨요.`,`${view.side(1-state.turn)} will win.`)}</p>${button('close',t('계속 두기','Keep playing'),{cls:'main'})}${button('give',t('기권','Resign'))}`,
  promote:()=>`<h2 id="sheet-title">${t('무엇으로 바꿀까요?','Promote to')}</h2><div class="picks">${options.map(text=>`<button type="button" data-move="${text}">${view.promoted(text,state.turn)}</button>`).join('')}</div>${button('close',t('취소','Cancel'))}`,
  end:()=>`${face(!alone()?'pair':end.winner===round.side?'duck':FOES[round.foe][0])}<h2 id="sheet-title">${verdict()}</h2>
<p id="sheet-text">${whole(reason())}</p>
${alone()?`<p id="sheet-record" class="record">${t(`${FOES[round.foe][1]()} 상대 전적`,`You vs ${FOES[round.foe][1]()}:`)} ${score(save.record[round.foe])}</p>`:''}
${button('again',t('다시 두기','Play again'),{cls:'main'})}${button('leave',t('상대 바꾸기','Change opponent'))}${button('close',t('판 보기','View board'))}`
}
const sheet=el('sheet'),lost=()=>document.activeElement===document.body||!document.activeElement.offsetParent
const shut=()=>{ page=''; if(sheet.open) sheet.close() }
function open(name){
  const focus=page===name&&document.activeElement?.dataset.act,top=page===name?sheet.scrollTop:0
  page=name
  sheet.dataset.page=name
  el('page').innerHTML=PAGES[name]()
  // The visit statistics choice sits under the opponents, and in the menu while a game is on.
  if(name==='menu'&&round) el('privacy').append(box)
  el('privacy').hidden=name!=='menu'||!round
  if(!sheet.open) sheet.showModal()
  if(!el('page').contains(document.activeElement)) (sheet.querySelector(`[data-act="${focus}"]`)??sheet.querySelector('button')).focus()
  sheet.scrollTop=top
}
sheet.addEventListener('close',()=>{
  if(sheet.open) return
  page=''
  if(lost()) home() // The button that opened it may be gone.
})
// Pressing outside the window closes it. A press that starts inside and is dragged out does not.
const beyond=({target,clientX:x,clientY:y})=>{
  const {left,right,top,bottom}=sheet.getBoundingClientRect()
  return target===sheet&&(x<left||x>right||y<top||y>bottom)
}
let outside=false
sheet.addEventListener('pointerdown',event=>{ outside=beyond(event) })
sheet.addEventListener('click',event=>{ if(outside&&beyond(event)) sheet.close() })

const ACTS={
  start:create,again:create,leave,undo,
  place:()=>move(picked),retry:next,rest:()=>move('rest'),
  resign:()=>open('resign'),
  give:()=>{ const loser=alone()?round.side:state.turn; end={winner:1-loser,reason:'resign'}; finish() },
  fresh:()=>end?leave():open('quit'),
  sound:()=>{ sound=!sound; try { localStorage.setItem('seori:mini:sound',sound?'on':'off') } catch { /* This tab only. */ } open('menu'); knock() },
  close:()=>{}
}
el('menu').onclick=()=>open('menu')
// The second half of a double press, less than .6 seconds after the first, may find something new in the same place: a window
// that has opened, or the board behind one that has closed. It was not meant for that, so it is dropped here.
<<<<<<< HEAD
// Pressing the same button twice counts twice. Pressing the same spot of the board, or resting, does not: with two players the
// second would be the other side's move.
// A page just opened may have been opened by a double press on the home page, so nothing counts there yet.
=======
// Pressing the same button twice counts twice. Pressing the same spot of the board does not.
>>>>>>> feature/board-chess
// A press on what came up by itself less than .3 seconds ago was meant for what was there before. One on the board while the
// computer thinks is nothing at all, so the next one counts.
const nameOf=at=>{ const it=at?.closest('button,a'); return it?JSON.stringify([it.id,{...it.dataset}]):at?.closest('dialog')?'window':'' }
const under=(x,y)=>nameOf(document.elementFromPoint(x,y))
let tap={at:-600}
addEventListener('click',event=>{
  const {target,clientX:x,clientY:y,detail,timeStamp:at}=event,name=nameOf(target),key=!detail,spot=target.closest('[data-spot],[data-act=rest]')
  const again=at-tap.at<600&&key===tap.key&&(key||Math.hypot(x-tap.x,y-tap.y)<40)
  if(at-sprung.at<300&&target.closest(sprung.where)||again&&(name===tap.name?spot:key||under(tap.x,tap.y)!==tap.under)){ event.stopImmediatePropagation(); event.preventDefault() }
  else tap=spot&&!mine()?{at:-600}:{at,x,y,key,name,under:under(x,y)}
},true)
document.addEventListener('click',({target})=>{
  const it=target.closest('[data-act],[data-set],[data-spot],[data-move]')
  if(!it||it.disabled) return
  const {act,set,value,spot,move:text}=it.dataset
  if(spot) return choose(spot)
  if(set){ save.choose({[set]:Number(value)}); return refresh() }
  if(act!=='sound'&&(act!=='fresh'||end)) shut()
  text?move(text):ACTS[act]()
  // The button just pressed may be gone. Keep the keyboard on the board or on the chosen opponent.
  if(!sheet.open&&lost()) home()
})

const spotlight=()=>cells.find(cell=>cell.tabIndex===0)
const home=()=>(round?spotlight():el('choices').querySelector('[data-set=foe][aria-pressed=true]')).focus()
// The focus ring is for the keyboard. Some browsers also draw it after a touch.
addEventListener('keydown',event=>{
  document.body.classList.add('keys')
  if(event.key!=='Enter'&&event.key!==' ') tap={at:-600} // The next press is somewhere else.
  else if(event.repeat) event.preventDefault() // Held down, it is still one press.
},true)
addEventListener('pointerdown',()=>document.body.classList.remove('keys'),true)

// The arrow keys walk the board. Only one spot is in the tab order.
el('cells').addEventListener('pointerdown',event=>{ touch=event.pointerType!=='mouse' })
el('cells').addEventListener('focusin',({target})=>{
  for(const cell of cells) if(cell.tabIndex===0) cell.tabIndex=-1
  target.tabIndex=0
})
el('board').addEventListener('keydown',event=>{
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-view.columns,ArrowDown:view.columns}[event.key],i=cells.indexOf(document.activeElement)
  if(event.key==='Enter'||event.key===' ') touch=false
  if(event.key==='Escape'&&picked){ picked=''; render() }
  if(!step||i<0) return
  event.preventDefault()
  if(Math.abs(step)===1&&Math.floor(i/view.columns)!==Math.floor((i+step)/view.columns)) return
  cells[i+step]?.focus()
})

const refresh=()=>{ render(); if(page) open(page) }
if(round) begin(round)
language(refresh)
