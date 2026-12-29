import {language,t,el} from '../../assets/language.mjs'
import {box} from '../../assets/stats.mjs'
import {start,act,slots,enemy,roster,rosters,troops,rank,piece,reinforce,suggested} from './army.mjs'
import {fight,bonds} from './battle.mjs'
import {openSave,key} from './storage.mjs'
import {name,place,bondName,tactic,attackName} from './words.mjs'
import {button,grid,shop,choice,results,fig,details} from './view.mjs'
import {animate,tone} from './effects.mjs'

const store=openSave(()=>localStorage,matchMedia('(prefers-reduced-motion:reduce)').matches)
const {data,save}=store, scene=document.querySelector('.scene'),wrap=document.querySelector('.gridwrap')
const board=el('board'),dialog=document.querySelector('dialog'),panel=el('panel'),actions=el('actions')
el('privacy').append(box)
let game=data.game, lord=game?.lord||'liu',tab='generals',selected=null,focus=74,hint=''
let battle,frame=0,timer,paused=false,modal='',proceed,drag,ignoreClick=false,preview
const sound=key=>{if(data.sound)tone(key)}
const here=()=>game?.phase==='combat'
const enemies=()=>enemy(lord,game.stage)
function sample(){
 const ids=rosters[lord].slice(0,4).concat('foot','foot','bow','cross','horse','horse')
 const pos=lord==='cao'?[74,64,66,87]:lord==='sun'?[75,82,62,77]:[74,63,65,71]
 return ids.map((id,i)=>piece(id,pos.concat(lord==='sun'?63:62,67,93,86,60,69)[i]))
}
function units(){
 if(here())return battle.frames[frame].units
 const army=game?.army||sample()
 const foe=game?enemies():enemy(lord,5)
 return [...army,...foe.map(p=>({...p,side:1}))]
}
function warning(){
 const reasons={blocked:t('저장할 수 없어 이 창에서만 진행됩니다.','Storage unavailable. This tab only.'),
  damaged:t('기존 기록을 보존합니다. 이번 판은 저장되지 않아요.','Existing save preserved. This game is temporary.'),
  conflict:t('다른 탭에서 변경됐어요. 새로고침하면 최신 판을 엽니다.','Another tab saved. Reload for the latest game.')}
 el('notice').hidden=!store.problem
 el('notice').textContent=reasons[store.problem]||''
}
function gotoSide(mine){
 if(!scene.classList.contains('mag'))return
 wrap.scrollTop=mine?wrap.scrollHeight:0
 wrap.scrollLeft=(wrap.scrollWidth-wrap.clientWidth)/2
 el('zone').textContent=mine?t('적진 보기','Enemy'):t('아군 보기','Allies')
}
function zoom(on){
 scene.classList.toggle('mag',on)
 el('zoom').setAttribute('aria-pressed',on)
 el('zoom').textContent=on?t('− 전체','− Fit'):t('＋ 확대','＋ Zoom')
 gotoSide(true)
}
function draw(){
 const list=units(),stage=game?.stage||5
 el('foe').textContent=t('적군 ','Foe · ')+name(enemy(lord,stage)[0].id)
 el('site').textContent=game?stage+' / 8　'+place(stage):place(stage)
 el('mine').textContent=t('아군 ','Ally · ')+name(lord)
 const army=list.filter(p=>!p.side&&p.pos<100&&p.hp!==0),n=army.filter(p=>troops.includes(p.id)).length
 scene.dataset.stage=stage
 const [m,k]=slots(stage)
 el('count').textContent=t('장수 ','⚔ ')+(army.length-n)+'/'+m+t('　병사 ','　♟ ')+n+'/'+k
 board.innerHTML=grid(list,selected,game,focus,here())
}
function render(){
 document.body.dataset.phase=game?.phase||'choice'
 document.body.classList.toggle('reduced',data.reduced)
 el('settings').setAttribute('aria-label',t('설정과 도움말','Settings and help'))
 const mode=scene.classList.contains('mag')
 el('zoom').textContent=mode?t('− 전체','− Fit'):t('＋ 확대','＋ Zoom')
 if(mode)el('zone').textContent=wrap.scrollTop>0?t('적진 보기','Enemy'):t('아군 보기','Allies')
 el('zoom').hidden=here()
 warning()
 draw()
 if(!game){
  panel.innerHTML=choice(lord,selected,data.best)
  actions.innerHTML=button('start',t('원정 시작','Start campaign')+'　›','primary')
 }else if(here()){
  panel.innerHTML=`<b id="clock">${frame} / 32</b><span id="event"></span>`
  actions.innerHTML=button('speed',data.speed+'×')+button('pause',paused?t('계속','Resume'):t('일시정지','Pause'))
 }else if(game.phase==='prepare'){
  panel.innerHTML=shop(game,tab,selected,hint)
  actions.innerHTML=`<span class="hearts">♥ ${game.hearts}</span><span class="gold" aria-label="${t('금화','Gold')}">◈ ${game.gold}</span>`+button('march',t('출진','Battle')+'　⚔','primary')
 }else{
  panel.innerHTML=results(game)
  actions.innerHTML=game.phase==='end'?button('again',t('새 원정','New campaign'),'primary'):
   button('next',game.outcome.won?t('다음 전장','Next battle'):t('다시 배치','Regroup'),'primary')
 }
}
function pop(type,body){
 modal=type
 el('modal').innerHTML=button('close',t('닫기','Close'),'close')+body
 el('privacy').hidden=type!=='settings'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function ask(text,go){
 proceed=go
 pop('ask',`<h2>${t('확인','Confirm')}</h2><p>${text}</p>`+button('confirm',t('확인','Confirm'),'primary'))
}
function story(end){
 const team=end?data.last:[piece(lord,74)]
 pop(end?'return':'intro',`<div class="story">
 <h2>${end?t('천하 통일','Victory'):name(lord)+t('의 깃발','’s banner')}</h2>
 <div class="flag">⚑</div><div class="parade">${team.map(p=>`<span>${fig(p.id)}${'★'.repeat(rank(p.n))}</span>`).join('')}</div></div>
 <p>${end?t('여덟 전장을 함께 넘었습니다.','Together you conquered all eight battlefields.'):
 t('이 깃발 아래 모인 이들과 함께 여덟 고개를 넘으세요.','Rally your generals under this banner and conquer eight battlefields.')}</p>
 ${button('begin',end?t('돌아가기','Return'):t('진형 짜기','Arrange troops'),'primary')}`)
}
function settings(){
 pop('settings',`<h2>${t('군영','Camp')}</h2>
 <p>${t('최고 기록','Best')}　${Math.floor(data.best/4)} / 8　♥ ${data.best%4}</p>
 <div class="settings">
 ${button('sound',t('효과음 ','Sound ')+(data.sound?t('켬','on'):t('끔','off')))}
 ${button('motion',t('동작 줄이기 ','Less motion ')+(data.reduced?t('켬','on'):t('끔','off')))}
 ${button('help',t('규칙과 장수 도감','How to play & roster'))}
 ${game?button('intro',t('첫 장면','Opening'))+button('restart',t('새 원정','New campaign')):''}
 ${data.last?button('return',t('귀환 다시 보기','Replay victory')):''}</div>
 <p>Seori Labs · ${t('그림은 Codex 내장 이미지 생성으로 제작했습니다.','Illustrations made with Codex image generation.')}</p>`)
}
function help(){
 pop('help',`<h2>${t('전투 안내','Field guide')}</h2>
 <p>${t('아래 네 줄이 아군 진영입니다. 장수를 고른 뒤 칸을 누르거나 끌어 놓으세요. 말을 누른 뒤 다른 위치를 누르면 맞바꿉니다.','Select a general and tap a tile in the bottom four rows, or drag to place. Select a piece and tap a destination to swap.')}</p>
 <p>${t('영입 2금, 후보 교체 1금, 방출 1금 환급. 같은 장수 3장과 5장에 승급합니다. 첫 후보는 고정이고 두 번 연속 강화 후보가 없으면 다음에 한 명이 나옵니다.','Recruit for 2 gold, refresh for 1 or sell for 1. Three and five copies promote a general. The opening trio is fixed. Two draws without an upgrade guarantee one next time if available.')}</p>
 <p>${t('병사는 종류마다 3명까지 무료입니다. 2전부터 기병, 3전부터 연노병이 합류합니다. 32턴까지 적을 전멸시키세요. 동시 전멸과 시간 초과는 패배입니다. 하트를 세 개 잃으면 종료합니다.','Up to three of each troop are free. Cavalry opens in stage 2 and repeaters in stage 3. Eliminate all enemies in 32 turns. Ties and timeouts cost a heart. Lose three and the campaign ends.')}</p>
 <p>${t('방향키로 칸 이동, Enter 또는 Space로 결정, Esc로 취소합니다.','Arrows move focus. Enter or Space selects. Escape cancels.')}</p>
 ${Object.keys(roster).map(id=>`<div class="entry">${fig(id)}<div>${details(piece(id,0))}</div></div>`).join('')}`)
}
function clearSelection(){
 selected=null;hint=''
}
function change(action,arg,to){
 if(!game||!act(game,action,arg,to))return false
 clearSelection()
 save()
 return true
}
function newRun(){
 clearTimeout(timer)
 battle=null;game=data.game=null;lord='liu';tab='generals'
 clearSelection()
 zoom(false);save();render()
}
function choose(id,isTroop){
 clearSelection()
 const owned=game.army.find(p=>p.id===id)
 selected={id,buy:!isTroop,troop:isTroop,n:owned?.n??1}
 if(!isTroop&&game.gold<2)hint=t('금화 2개가 필요해요.','You need 2 gold.')
 if(isTroop&&game.army.filter(p=>troops.includes(p.id)).length>=slots(game.stage)[1])
  hint=t('기존 병사를 누르면 병종을 바꿉니다.','Tap a troop to change its type.')
 focus=suggested(game,id)
 const r=board.firstElementChild.getBoundingClientRect()
 if(Math.min(r.width,r.height)<44&&!drag)zoom(true)
 render()
 if(!drag&&focus<100&&(!owned||isTroop)){gotoSide(true);reveal(focus)}
}
function reveal(n){
 if(scene.classList.contains('mag')){
  const b=board.children[n],x=b.offsetLeft,y=b.offsetTop
  if(x<wrap.scrollLeft||x+b.offsetWidth>wrap.scrollLeft+wrap.clientWidth)wrap.scrollLeft=x-wrap.clientWidth/2
  if(y<wrap.scrollTop||y+b.offsetHeight>wrap.scrollTop+wrap.clientHeight)wrap.scrollTop=y-wrap.clientHeight/2
 }
}
function deploy(pos){
 if(here()||game&&game.phase!=='prepare')return
 const p=units().find(p=>p.pos===pos)
 if(pos<100)focus=pos
 if(!game||!selected||selected.side||p?.side){
  if(game&&p&&!p.side&&pos<100&&Math.min(board.firstElementChild.clientWidth,board.firstElementChild.clientHeight)<44)zoom(true)
  selected=p||null
  hint=''
 }else if(selected.pos===pos)clearSelection()
 else{
  const {id,buy,troop}=selected
  const duplicate=buy&&game.army.some(p=>p.id===id)
  if(duplicate){hint=t('강화 버튼으로 확정하세요.','Press Upgrade to confirm.')}
  else if(change(buy?'buy':troop?'troop':'move',buy||troop?id:selected.pos,pos)){
   sound('deploy')
   const link=bonds(game.army,0)
   if(link.length)hint='◆ '+bondName(lord)+' · '+t('발동','active')
  }else{
   const [max,total]=slots(game.stage)
   hint=buy&&game.gold<2?t('금화가 부족합니다.','Not enough gold.'):
    troop&&game.army.filter(q=>q.id===id).length>=3?t('같은 병사는 3명까지입니다.','Limit of three per troop type.'):
    troop&&game.army.filter(q=>troops.includes(q.id)).length>=total?t('병사를 교체하거나 회수하세요.','Swap or recall a troop.'):
    buy&&game.army.filter(q=>q.pos<100&&!troops.includes(q.id)).length>=max?t('대기석에 놓으세요.','Use the bench.'):
    t('아군의 빈칸을 고르세요.','Choose a free allied tile.')
  }
 }
 render()
 if(selected?.pos<100)reveal(selected.pos)
}
function launch(){
 if(!change('march'))return
 sound('march')
 replay()
}
function replay(){
 clearTimeout(timer)
 paused=false;frame=0
 battle=fight(game.army,enemies())
 zoom(false);render()
 if(document.hidden)pause()
 else timer=setTimeout(step,250)
}
function pause(){
 paused=true
 clearTimeout(timer)
 el('pause').textContent=t('계속','Resume')
}
function step(){
 if(paused||!here())return
 if(frame===battle.tick){
  const {won,timeout,first,top}=battle
  act(game,'settle',{won,timeout,first,top})
  const end=game.phase==='end'
  data.best=Math.max(data.best,4*(game.stage-Number(!won))+game.hearts)
  if(end&&won)data.last=game.army.filter(p=>p.pos<100&&!troops.includes(p.id))
  save();sound(won?'win':'lose');render()
  if(end&&won)story(true)
  return
 }
 const previous=battle.frames[frame].units
 frame++
 const current=battle.frames[frame].units
 draw()
 animate(board,previous,current,data)
 el('clock').textContent=frame+' / 32'
 const move=current.find(p=>p.skill&&p.action==='attack'&&p.id!=='cross')||current.find(p=>p.action==='attack')
 el('event').textContent=move?name(move.id)+(move.skill?' · '+attackName(move.id):'')+' → '+name(current[move.target].id):t('진격','Advancing')
 if(move)sound('hit')
 timer=setTimeout(step,600/data.speed)
}
function handle(b){
 const {id,dataset:d}=b
 if(id==='language'||b.closest('#stats'))return
 if(id==='close'||id==='begin')return dialog.close()
 if(id==='confirm'){
  dialog.close()
  return proceed()
 }
 if(id==='settings'){
  if(here())pause()
  return settings()
 }
 if(id==='sound'||id==='motion'){
  if(id==='sound')data.sound=!data.sound
  else data.reduced=!data.reduced
  save();render();settings()
  return
 }
 if(id==='help')return help()
 if(id==='intro'||id==='return')return story(id==='return')
 if(id==='restart')return ask(t('진행 중인 원정을 끝낼까요? 최고 기록은 남습니다.','End this campaign? Your best score stays.'),newRun)
 if(id==='again')return newRun()
 if(id==='zoom')return zoom(!scene.classList.contains('mag'))
 if(id==='zone')return gotoSide(wrap.scrollTop<(wrap.scrollHeight-wrap.clientHeight)/2)
 if(d.pos!=null)return deploy(Number(d.pos))
 if(d.lord){lord=d.lord;clearSelection();render();return}
 if(id==='start'&&!game){
  game=data.game=start(lord,Math.floor(Math.random()*4294967296))
  const intro=!data.intro
  data.intro=true
  clearSelection();zoom(false);save();render()
  if(intro)story(false)
  return
 }
 if(!game)return
 if(id==='next'&&change('next')){
  tab='generals'
  if([2,3].includes(game.stage))hint=game.stage===2?t('병사 탭에 기병이 합류했어요.','Cavalry unlocked under Troops.'):t('병사 탭에 연노병이 합류했어요.','Repeaters unlocked under Troops.')
  render()
  return
 }
 if(here()){
  if(id==='speed'){data.speed=3-data.speed;save();b.textContent=data.speed+'×'}
  if(id==='pause'){
   if(!paused)pause()
   else{paused=false;b.textContent=t('일시정지','Pause');step()}
  }
  return
 }
 if(game.phase!=='prepare')return
 if(d.buy||d.troop)return choose(d.buy||d.troop,!!d.troop)
 if(id==='march'){
  const [m,k]=slots(game.stage)
  const n=game.army.filter(p=>p.pos<100).length
  if(n<m+k)return ask(t('빈자리가 '+(m+k-n)+'개 있어요. 그대로 출진할까요?','There are '+(m+k-n)+' open slots. March anyway?'),launch)
  return launch()
 }
 if(id==='bond')return pop('bond',`<h2>${bondName(lord)}</h2><p>${tactic(lord)}</p>`)
 if(id==='generals'||id==='troops'){tab=id;clearSelection()}
 if(id==='fill'){clearSelection();reinforce(game);save();sound('deploy')}
 if(id==='roll')change('roll')
 if(id==='cancel')clearSelection()
 if(id==='sell'&&selected){
  const {pos,id:who}=selected
  if(!troops.includes(who))return ask(t('강화 카드도 모두 사라집니다. 1금에 방출할까요?','Sell for 1 gold? All copies will be lost.'),()=>{change('sell',pos);render()})
  change('sell',pos)
 }
 if(id==='upgrade'&&selected?.buy){
  const owned=game.army.find(p=>p.id===selected.id)
  if(!owned)return
  if(change('buy',selected.id)){
   const next=game.army.find(p=>p.id===owned.id)
   hint=name(owned.id)+' '+next.n+'/5　'+'★'.repeat(rank(next.n))
   render()
   sound('promote')
   const target=document.querySelector(`[data-pos="${next.pos}"]`)
   if(!data.reduced&&rank(next.n)>rank(owned.n))target.classList.add('promote')
   return
  }
 }
 render()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(ignoreClick&&e.detail){e.preventDefault();return}
 if(b.id!=='start'&&!b.closest('#stats'))sound('select')
 handle(b)
 if(!e.detail&&!dialog.open&&!b.isConnected){
  const next=b.dataset.pos!=null?board.children[focus]:document.getElementById(b.id)||board.children[focus]
  next?.focus({preventScroll:true})
 }
})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape'&&selected){clearSelection();render();board.children[focus].focus();return}
 if(!board.contains(e.target))return
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-10,ArrowDown:10}[e.key]
 if(!step)return
 e.preventDefault()
 const n=focus+step
 if(n<0||n>99||Math.abs(n%10-focus%10)>1)return
 board.children[focus].tabIndex=-1
 focus=n;reveal(n)
 board.children[n].tabIndex=0
 board.children[n].focus({preventScroll:true})
})
document.addEventListener('pointerdown',e=>{
 ignoreClick=false
 if(!e.isPrimary||e.button!==0||game?.phase!=='prepare'||dialog.open)return
 const b=e.target.closest('[data-buy],[data-troop],[data-pos]')
 if(!b||b.disabled)return
 const d=b.dataset,p=game.army.find(p=>p.pos===Number(d.pos))
 if(!d.buy&&!d.troop&&!p)return
 drag={x:e.clientX,y:e.clientY,id:d.buy||d.troop||p.id,p,troop:!!d.troop}
})
document.addEventListener('pointermove',e=>{
 if(!drag||!e.isPrimary)return
 if(!preview){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return
  preview=document.createElement('div')
  preview.className='ghost';preview.innerHTML=fig(drag.id)
  document.body.append(preview)
  if(drag.p){selected=drag.p;render()}
  else choose(drag.id,drag.troop)
 }
 preview.style.transform=`translate(${e.clientX-26}px,${e.clientY-48}px)`
})
function endDrag(e){
 if(preview){
  preview.remove();preview=null;ignoreClick=true
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pos]')
  if(e.type==='pointerup'&&b)deploy(Number(b.dataset.pos))
  else{clearSelection();render()}
 }
 drag=null
}
document.addEventListener('pointerup',endDrag)
document.addEventListener('pointercancel',endDrag)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&here())pause()})
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==JSON.stringify(data)){save();warning()}})
for(const file of ['pieces','commanders','retainers','courtyard']){
 const image=new Image()
 image.onerror=()=>{
  document.body.classList.add('noart')
  const retry=document.createElement('button')
  retry.textContent=t('그림 다시 받기','Retry images')
  retry.onclick=()=>location.reload()
  if(!el('retry')){
   retry.id='retry'
   document.querySelector('nav').append(retry)
  }
 }
 image.src=new URL('../../assets/three-kingdoms/'+file+'.webp',import.meta.url)
}
if(here())replay()
language(()=>{hint='';render()})
