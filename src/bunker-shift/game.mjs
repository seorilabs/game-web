import {el as $,t,language} from '../../assets/language.mjs'
import {box} from '../../assets/stats.mjs'
import {TUNE,WAVES,alive,field,post,booked,halt,hire,repair,move,load,unload,pursue,boost,start,step,priority,fresh,count,limit,dist} from './rules.mjs'
import {openCampaign,KEY} from './progress.mjs'
import {draw,loadImages,tone,letters} from './field.mjs'
import {sounds} from './sound.mjs'
import {waveText,roster,bugNames,helpText} from './words.mjs'

const canvas=$('scene'),radar=$('radar'),panel=$('shade')
const campaign=openCampaign(),prefs=campaign.data.settings,audio=sounds(prefs)
const osMotion=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>osMotion.matches||!prefs.motion
let images,s=fresh(),selected=[],groups=[[],[],[]],site=-1,mode='',speed=1
let fx=[],drag=null,hover=null,cursor=null,notice='',noticeUntil=0,shake=0,touch=matchMedia('(pointer: coarse)').matches
let rosterKey='',lastTap=null,last=0,debt=0,tick=0,aspect=1,dirty=false
let accept=null,cancel=null,timers=[],wasMoving=false,active=false
const chosen=()=>selected.filter(field)
const paused=()=>panel.open||!active
function render(){
  if(!images)return
  aspect=limit(canvas.clientWidth*720/(1280*canvas.clientHeight),.55,1.29)
  draw({canvas,radar,images,s,selected,site,hover,fx,drag,shake,tick,reduce:reduced(),cursor,aspect})
}
function put(id,text){
  const elem=$(id)
  if(elem.textContent!==String(text))elem.textContent=text
}
function notify(text,time=2200){notice=text;noticeUntil=performance.now()+time}
function effect(type,x,y,k=0,a=0,r=0,b=-1){
  audio.cue(type,x,k)
  if(type==='wreck'){
    notify(t(letters[k]+' 벙커 파괴  ·  긴급 하차','Bunker '+letters[k]+' breached. Evacuating!'))
    shake=9
  }
  if(type==='burst'&&k>1)shake=4
  const ttl=({shot:[4,10,7][k],burst:18,wreck:34,down:19,hit:7,enter:12,order:15,focus:18})[type]
  fx.push({type,x,y,k,a,r,b,t:ttl,ttl,seed:s.clock%13})
}
const commands=[
  ["move",()=>t("이동","Move"),"M","M3 19 20 3M8 3H20V15M3 12V19H10"],
  ["attack",()=>t("공격 이동","Advance"),"A","M2 12H8M16 12H22M12 2V8M12 16V22M20 12A8 8 0 1 1 4 12 8 8 0 1 1 20 12"],
  ["stop",()=>t("위치 사수","Hold"),"H","M4 4H20V13L12 21 4 13ZM12 8V15M9 11H15"],
  ["all",()=>t("야외 전체","Select all"),"F","M3 5H21V19H3ZM7 12H8M12 12H13M17 12H18"],
  ["exit",()=>t("모두 하차","Unload"),"U","M7 19H3V5H14V8M9 13H22L17 8M22 13 17 18"],
  ["repair",()=>t("수리 ▣1","Fix ▣1"),"R","M7 12 2 17 7 22 13 15Q22 15 21 6L16 10 13 7 17 2Q7 1 7 12Z"]
]
function choose(list,add=false){
  selected=add?Array.from(new Set([...chosen(),...list])):list.slice()
  site=-1;mode='';noticeUntil=0
}
function inspect(i){site=i;selected=[];mode='';noticeUntil=0}
function exit(list){
  if(!list.length)return
  unload(s,list);choose(list);dirty=true;audio.play('latch')
  notify(t(list.length+'명 하차  ·  이동할 곳을 고르세요.',list.length+' out. Choose a destination.'))
}
function command(id){
  if(paused()||$(id).disabled)return
  const troops=chosen()
  if(id==='all')choose(s.units.filter(field))
  if(id==='exit')exit(post(s,site))
  if(id==='repair'&&repair(s,site)){
    audio.play('latch');notify(t(letters[site]+' 벙커 수리 완료','Repaired bunker '+letters[site]))
  }
  if(id==='stop'){
    troops.forEach(halt);mode=''
    notify(t('위치 사수  ·  사거리 안의 적을 공격합니다.','Holding position. Firing on enemies in range.'))
  }
  if(id==='move'||id==='attack'){mode=mode===id?'':id;noticeUntil=0}
  dirty=true;hud()
}
function focusFire(foe){
  for(const u of chosen())pursue(u,foe)
  mode='';effect('focus',foe.x,foe.y)
  const name=bugNames()[foe.kind]
  notify(t(letters[foe.lane]+' 진입로  ·  '+name+'벌레 지정 공격','Focusing on '+name+' in lane '+letters[foe.lane]))
}
function go(p,explicit=false){
  const troops=chosen(),i=siteAt(p),foe=enemyAt(p)
  if(!troops.length){
    if(i>=0)inspect(i)
    else notify(t('먼저 야외 병력을 고르세요.','Select troops in the field first.'))
    return
  }
  if(foe&&mode!=='move'&&(i<0||mode==='attack'||explicit&&dist(foe,p)<16))focusFire(foe)
  else if(i!==-1&&mode!=='attack'){
    const n=load(s,troops,i)
    if(n){
      effect('order',s.bases[i].x,s.bases[i].y)
      notify(t(letters[i]+'에 '+n+'명 이동','Sending '+n+' to '+letters[i])+
        (n<troops.length?t('  ·  나머지는 기존 명령 유지',' · Others keep their orders'):''))
    }else if(troops.some(u=>u.to===i)){
      notify(t(letters[i]+' 입장 예약 유지  ·  추가 인원 없음','Already heading to '+letters[i]+' · No new seats reserved'))
    }else notify(s.bases[i].hp?t('만석입니다. 먼저 하차시키세요.','Bunker full. Unload troops first.'):
      t('파괴된 벙커는 준비 중에 수리하세요.','Repair this bunker between waves.'))
  }else{
    for(const q of move(s,troops,p,mode||'move'))effect('order',q.x,q.y)
    notify(mode==='attack'?t('교전하며 이동합니다.','Advancing under fire.'):t('목표 지점으로 이동합니다.','Moving out.'),900)
  }
  mode='';dirty=true
}
function slots(troops,bunker,units){
  const members=bunker?post(s,site):troops,waiting=bunker?booked(s,site):[]
  const key=site+'/'+members.map(u=>u.id).join(',')+'/'+waiting.length
  if(rosterKey===key)return
  rosterKey=key
  $('roster').replaceChildren()
  function seat(label,fn,kind){
    const b=document.createElement('button')
    b.textContent=label;b.className='seat'
    if(kind!==undefined)b.style.color=tone[kind]
    b.disabled=!fn
    if(fn)b.onclick=()=>{fn();hud()}
    $('roster').append(b)
  }
  if(bunker){
    for(let j=0;j<TUNE.seats;j++){
      const u=members[j]
      if(u)seat(units[u.kind][0],()=>{if(u.base===site)exit([u])},u.kind)
      else seat(j<members.length+waiting.length?t('이동 중','En route'):'—',null)
    }
  }else{
    for(let k=0;k<3;k++){
      const byKind=members.filter(u=>u.kind===k)
      seat(units[k][0]+' '+byKind.length,byKind.length?()=>choose(byKind.filter(field)):null,k)
    }
  }
}
const kills=()=>s.drill?s.kills-count(WAVES.slice(0,-1).flatMap(w=>w.lanes.map(count))):s.kills
function targetHud(fight,armed){
  $('threats').hidden=!fight;$('recruits').hidden=fight
  put('recruitTitle',fight?t('지정 공격','Target'):t('병력 증원','Recruit'))
  put('stock',fight?armed?t('표적 선택','Focus'):t('병력 선택','Select units'):'▣ '+s.cash)
  if(!fight)return
  for(let i=0;i<3;i++){
    const f=priority(s,i),button=$('strike'+i),sprite=button.firstElementChild
    button.disabled=!f||!armed
    put('lane'+i,letters[i]+' '+(f?bugNames()[f.kind]:t('대기','Clear')))
    put('life'+i,f?'HP '+f.hp:'—')
    sprite.style.backgroundPosition=f?'14.286% '+((3+f.kind)*500/34)+'%':'0 0'
    sprite.style.visibility=f?'visible':'hidden'
  }
}
function hud(){
  const troops=chosen(),b=s.bases[site],lead=troops[0],units=roster()
  const fight=s.phase==='fight',prep=s.phase==='prep',activeCount=s.units.filter(alive).length
  const remaining=fight?s.foes.length+s.queue.length-s.next:prep?count(WAVES[s.wave].lanes.map(count)):0
  put('wave',String(s.wave+1).padStart(2,'0')+' / 08')
  put('name',waveText()[s.wave][0])
  put('cash',s.cash);put('size',activeCount+'/'+TUNE.cap);put('lift',s.lift+'%')
  put('tally',t('처치 ','Kills ')+String(kills()).padStart(3,'0'))
  targetHud(fight,!!lead)
  put('state',prep?t('공세 준비','Prepare'):s.boost?t('집중 사격 ','Rapid fire ')+(s.boost/30).toFixed(1)+t('초','s'):t('교전 중','In combat'))
  put('inbound',(prep?t('접근 ','Inbound '):t('남은 적 ','Left '))+remaining)
  put('main',prep?t((s.wave+1)+'차 방어 시작','Start wave '+(s.wave+1)):s.spent?t('집중 사격 사용함','Boost used'):t('집중 사격','Rapid fire'))
  $('main').disabled=!prep&&(!fight||s.spent)
  put('mode',mode==='attack'?t('공격 지점','Aim'):mode==='move'?t('이동 지점','Move'):b?t('거점 ','Post ')+letters[site]:t('야외 ','Field ')+s.units.filter(field).length)
  for(const [id] of commands)$(id).classList.toggle('on',mode===id)
  for(const id of ['move','attack','stop'])$(id).disabled=!lead
  $('clear').disabled=!b&&!lead
  $('exit').disabled=!b||!post(s,site).length
  $('all').disabled=!s.units.some(field)
  $('repair').disabled=!prep||!b||b.hp>=100||s.cash<1
  if(b&&b.hp<100)put('repairText','+'+Math.min(TUNE.repair,100-b.hp)+' ▣1')
  else put('repairText',t('수리 ▣1','Fix ▣1'))
  TUNE.team.forEach((u,i)=>$('hire'+i).disabled=!prep||s.units.length>=TUNE.cap||s.cash<u.cost)
  const order={move:t('이동 중','Moving'),enter:t('입장 중','Entering'),attack:t('공격 이동','Advance'),hold:t('위치 사수','Holding'),focus:t('지정 공격','Targeting')}
  const one=troops.length===1
  put('selected',b?letters[site]+t(' 벙커',' bunker'):lead?one?units[lead.kind][0]:t('선택 병력 '+troops.length+'명',troops.length+' selected'):t('지휘 대기','Stand by'))
  const label=one?units[lead.kind][1]+'  '+TUNE.team[lead.kind].range:t('병종별 선택','Filter by class')
  put('role',b?t('내구도 ','Hull ')+b.hp+'%  ·  '+post(s,site).length+'/4':lead?label:t('야외 ','Field ')+s.units.filter(field).length)
  const formation=lead&&troops.every(u=>u.order===lead.order)?order[lead.order]:
    troops.some(u=>u.walking)?t('대형 이동 중','Moving'):t('각자 임무 수행 중','Mixed orders')
  put('status',b?b.hp?t('보호 중  ·  사거리 +70','Safe · Range +70'):t('준비 중 수리 가능','Repair in prep'):
    lead?one?'HP '+lead.hp+'  '+order[lead.order]:formation:t('병사나 벙커 선택','Select a unit'))
  const photo=$('portrait'),pic=b?'b':String(lead?.kind||0)
  if(photo.dataset.pic!==pic){
    photo.dataset.pic=pic
    const art=new URL('../../assets/bunker-shift/'+(b?'bunker':'crew')+'.webp',import.meta.url)
    photo.style.backgroundImage='url("'+art+'")'
    photo.style.backgroundSize=b?'contain':'300% 100%'
    photo.style.backgroundPosition=b?'center':Number(pic)*50+'% center'
  }
  slots(troops,b,units)
  const intro=prep&&!s.wave&&s.units.length===8&&post(s,1).length===1&&!booked(s,1).length
  const pair=troops.filter(u=>u.kind===1&&u.to<0&&!u.walking).length===2
  const guide=intro&&pair&&!mode&&(troops.length===5||troops.length===2)
  let hint
  if(guide)hint=(troops.length===5?t('아래 ‘화염수 2’를 누르고 ','Select Flame 2, then '):t('화염수 2명 선택  ·  ','Flame pair · '))+
    (touch?t('중앙 B를 탭하세요.','tap bunker B.'):t('중앙 B를 우클릭하세요.','right-click B.'))
  else if(mode)hint=t('목표 지점이나 적을 고르세요.','Choose a destination or target.')
  else if(b)hint=b.hp?t('병사 이름을 눌러 하차시키세요.','Select a name to unload.'):t('준비 중 보급 1개로 수리하세요.','Repair in prep for 1 supply.')
  else if(!lead)hint=t('병력이나 벙커를 고르세요.','Select units or a bunker.')
  else if(touch)hint=t('병사 선택 후 땅이나 벙커를 탭하세요.','Select a unit, then tap ground or bunker.')
  else hint=fight?t('우클릭 이동   ·   A 공격 이동   ·   F 야외 전체','Right-click to move · A advance · F select all'):
      t('드래그로 선택하고 땅이나 벙커를 우클릭하세요.','Drag to select. Right-click ground or a bunker.')
  const flashing=performance.now()<noticeUntil
  $('roster').classList.toggle('guide',guide&&!flashing&&troops.length===5)
  put('notice',flashing?notice:hint);$('notice').classList.toggle('alert',flashing)
}

function storageStatus(){
  const issue=campaign.problem
  $('saveNotice').hidden=!issue
  if(issue)put('saveNotice',{
    invalid:t('기존 저장을 보호합니다. 이번 판은 탭에만 남습니다.','Save protected. This round stays in this tab.'),
    unavailable:t('저장할 수 없어 탭에서만 진행합니다.','Storage unavailable. Playing in this tab only.'),
    conflict:t('다른 탭의 기록을 보호합니다. 새로고침하면 불러옵니다.','Newer save in another tab. Reload to resume it.')
  }[issue])
}
function save(newGame=false){
  if(active&&!s.drill&&s.phase==='prep'){
    campaign.checkpoint(s,groups,newGame)
    dirty=false
  }
  storageStatus()
}
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function close(){
  clearTimers();panel.close();accept=cancel=null;last=performance.now();debt=0
}
function dialog(title,desc,ok=t('계속하기','Continue'),fn=close,back=null,backLabel=t('취소','Cancel')){
  clearTimers();mode='';drag=null;accept=fn;cancel=back
  $('story').hidden=$('options').hidden=$('replay').hidden=true
  put('ending',title);put('details',desc);put('resume',ok);put('cancel',backLabel)
  $('cancel').hidden=!back
  if(!panel.open)panel.showModal()
  const focus=panel.scrollHeight>panel.clientHeight||fn===close?'ending':'resume'
  $(focus).focus({preventScroll:true})
  panel.scrollTop=0
}
function film(intro,done){
  const caption=intro?t('마지막 조가 올라올 때까지 버텨요.','Hold until the last crew boards.'):t('전원 탑승.','All miners aboard.')
  dialog(intro?t('월면 채석장','Lunar Quarry'):t('구조 신호','Extraction'),caption,t('건너뛰기','Skip'),done)
  $('story').hidden=false
  $('story').className=(intro?'':'lift')+(reduced()?' still':'')
  if(!intro){
    timers.push(setTimeout(()=>audio.play('gate'),1800))
    timers.push(setTimeout(()=>put('details',t('이제 올라갑니다.','Lift ascending.')),2000))
  }
  timers.push(setTimeout(done,intro?2000:4000))
}
function recordLine(best){
  return best?t('최고 기록  ·  '+best.cleared+'차 방어, '+best.kills+'마리, 승강기 '+best.lift+'%',
    'Best · '+best.cleared+' waves, '+best.kills+' kills, lift '+best.lift+'%')+'\n'+t('벙커 합계 ','Bunker total ')+best.forts+'/300':t('아직 최고 기록이 없습니다.','Complete a round to set a record.')
}
function begin(practice=false,resume=null){
  close();s=resume?.game||fresh(practice);groups=resume?.groups||[[],[],[]]
  put("drill",s.drill?t("일반 전투","Campaign"):t("8차 연습","Practice"));active=true;dirty=false;wasMoving=false;fx=[];hover=lastTap=cursor=drag=null
  shake=0;speed=1;put('speed','1×');rosterKey=''
  choose(s.units.filter(field));hud();render()
  if(practice)notify(t('8차 연습  ·  양쪽 여왕을 막으세요.','Practice · Take down both queens.'))
  if(!resume&&!practice&&!campaign.data.intro){
    film(true,()=>{campaign.data.intro=true;campaign.flush();storageStatus();close()})
  }
}
function newRound(){begin();save(true)}
function results(){
  const success=s.phase==='won',past=campaign.data.best
  const title=(s.drill?t('연습  ·  ','Practice · '):'')+(success?t('구조 완료','Miners rescued'):t('승강기 파괴','Lift destroyed'))
  const first=s.firstBreach
  const lines=[
    success?t('광부 전원이 대피했습니다.','Every miner made it out.'):waveText()[s.wave][1],
    t((s.wave+1)+'차 공세    적 '+kills()+'마리 처치','Wave '+(s.wave+1)+'   ·   '+kills()+' kills'),
    t('승강기 ','Lift ')+s.lift+'%    '+t('남은 벙커 ','Bunkers left ')+s.bases.filter(alive).length,
    t('벙커 내구도  ','Hull   ')+s.bases.map((b,i)=>letters[i]+' '+b.hp).join('   ')]
  if(first!==null)lines.push(t('첫 파손  ','First breach  ')+letters[first])
  campaign.finish(s);storageStatus()
  if(!s.drill){
    if(campaign.data.best!==past)lines.push('',t('최고 기록 경신!','New personal best!'))
    if(past)lines.push(t('이전 ','Previous ')+recordLine(past))
  }
  function summary(){
    dialog(title,lines.join('\n'),s.drill?t('다시 연습','Retry drill'):t('다시 시작','Play again'),
      ()=>s.drill?begin(true):newRound(),s.drill?returnFromDrill:null,t('일반 전투','Campaign'))
    if(success){
      $('replay').hidden=false
      put('replay',t('대피 다시 보기','Replay rescue'))
      $('replay').onclick=()=>film(false,summary)
    }
  }
  if(success&&!s.drill&&!campaign.data.ending){
    film(false,()=>{campaign.data.ending=true;campaign.flush();storageStatus();summary()})
  }else summary()
}
function returnFromDrill(){begin(false,campaign.resume())}
function checkOtherTab(){
  campaign.check()
  storageStatus()
  if(campaign.problem==='conflict'&&!panel.open){
    dialog(t('다른 탭에서 저장했습니다.','Saved in another tab'),
      t('최신 기록을 불러오거나 이 탭에서 저장 없이 계속하세요.','Reload the latest save or continue here without saving.'),
      t('불러오기','Reload'),()=>location.reload(),close,t('저장 없이 계속','Keep playing'))
  }
}
window.addEventListener('storage',event=>{if(event.key===null||event.key===KEY)checkOtherTab()})
window.addEventListener('pagehide',()=>{if(dirty||wasMoving)save()})
window.addEventListener('pageshow',e=>{if(e.persisted)checkOtherTab()})
function refreshSound(){
  $('sound').setAttribute('aria-pressed',String(prefs.sound))
  put('sound',prefs.sound?t('소리 켬','Audio on'):t('소리 끔','Muted'))
  $('audioOn').checked=prefs.sound
  $('volume').value=prefs.volume
  $('motion').checked=reduced()
  $('motion').disabled=osMotion.matches
}
function preference(){
  refreshSound();audio.enable();audio.setVolume();campaign.flush();storageStatus()
}
$('audioOn').onchange=$('sound').onclick=()=>{prefs.sound=!prefs.sound;preference();audio.play('latch')}
$('volume').oninput=()=>{prefs.volume=Number($('volume').value);audio.setVolume()}
$('volume').onchange=()=>{preference();audio.play('latch')}
$('motion').onchange=()=>{prefs.motion=!$('motion').checked;preference()}
$('menu').onclick=()=>{
  dialog(t('작전 설정','Settings'),recordLine(campaign.data.best))
  $('options').hidden=false;refreshSound()
}
$('pause').onclick=()=>dialog(t('일시정지','Paused'),waveText()[s.wave][1])
$('help').onclick=()=>dialog(t('전술 명령','Field manual'),helpText())
$('speed').onclick=()=>{speed=speed===1?2:1;put('speed',speed+'×')}
$('resume').onclick=()=>accept?.()
$('cancel').onclick=()=>cancel?.()
panel.oncancel=e=>{
  e.preventDefault()
  if(cancel)cancel()
  else if(accept===close||!$('story').hidden)accept()
}
$('again').onclick=()=>dialog(t('처음부터 시작','Start over?'),t('현재 전투를 종료하고 1차 준비로 돌아갑니다.','End this battle and start from wave one.'),t('새로 시작','New run'),newRound,close)
$('drill').onclick=()=>{
  if(s.drill){returnFromDrill();return}
  dialog(t('마지막 공세 연습','Last wave practice'),
    t('연습은 기록에 포함되지 않습니다. 일반 전투는 마지막 준비 상태로 돌아옵니다.','Practice the last wave without affecting records. Return to the last campaign checkpoint.'),
    t('연습 시작','Practice'),()=>{save();begin(true)},close)
}
$('clear').onclick=()=>{choose([]);hud()}
$('main').onclick=()=>{
  if(s.phase==='prep'){
    save();start(s)
    notify(s.wave?waveText()[s.wave][1]:t('적이 몰리면 집중 사격을 누르세요.','Use rapid fire when the swarm closes in.'),1900)
    audio.play('latch')
  }else if(boost(s)){audio.play('radio');notify(t('4초간 전원 사격 속도 2배','Double fire rate for four seconds.'))}
  hud()
}

for(const [id,label,key,d] of commands){
  const b=document.createElement('button')
  b.id=id;b.setAttribute('aria-keyshortcuts',key)
  b.innerHTML='<kbd>'+key+'</kbd><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg><span id="'+id+'Text"></span>'
  b.onclick=()=>command(id)
  $('orders').append(b)
}
for(let i=0;i<3;i++){
  const b=document.createElement('button')
  b.id='strike'+i
  b.innerHTML='<span class="foePhoto"></span><span id="lane'+i+'"></span><small id="life'+i+'"></small>'
  b.onclick=()=>{
    const foe=priority(s,i)
    if(foe&&chosen().length&&!paused()){focusFire(foe);hud()}
  }
  $('threats').append(b)
}
TUNE.team.forEach((a,k)=>{
  const b=document.createElement('button')
  b.id='hire'+k
  b.innerHTML='<span class="photo" style="background-position:'+k*50+'% center"></span><span id="job'+k+'"></span><span class="fee">▣ '+a.cost+'</span>'
  b.onclick=()=>{
    const u=hire(s,k)
    if(!u)return
    choose([u]);dirty=true
    effect('order',u.x,u.y)
    notify(roster()[k][0]+t(' 도착  ·  이동할 곳을 고르세요.',' ready. Pick a destination.'));hud()
  }
  $('recruits').append(b)
})
function translate(){
  $('privacy').append(box)
  refreshSound()
  const names=roster()
  for(const [id,label,key] of commands){
    put(id+'Text',label());$(id).title=label()+' ('+key+')'
  }
  for(let i=0;i<TUNE.team.length;i++){
    put('job'+i,names[i][0])
    $('hire'+i).title=names[i][1]+t('  사거리 ','  Range ')+TUNE.team[i].range+'  HP '+TUNE.team[i].hp
    $('strike'+i).title=t('지정 공격  ','Focus fire  ')+letters[i]
  }
  for(const [id,name] of Object.entries({
    speed:t('속도 변경','Change speed'),pause:t('일시정지','Pause'),help:t('조작법','Help'),
    scene:t('전장. 탭으로 순회, 방향키로 조준, 엔터로 선택합니다.','Field. Tab to cycle, arrows to aim, Enter to select.'),
    radar:t('작전 지도. 선택한 병력의 이동 지점을 누르세요.','Map. Click to move selected troops.'),
    shield:t('승강기 내구도','Lift integrity'),supply:t('보급','Supplies'),army:t('병력','Squad size')
  }))$(id).setAttribute('aria-label',name)
  put('menu',t('설정','Settings'))
  put('drill',s.drill?t('일반 전투','Campaign'):t('8차 연습','Practice'))
  rosterKey='';noticeUntil=0
  hud();render();storageStatus()
}
function point(e,target=canvas){
  const r=target.getBoundingClientRect()
  return {x:(e.clientX-r.left)/r.width*1280,y:(e.clientY-r.top)/r.height*720}
}
function siteAt(p){return s.bases.findIndex(b=>Math.abs(p.x-b.x)<89&&p.y>=b.y-96*aspect&&p.y<=b.y+72*aspect)}
function allyAt(p){
  return s.units.filter(field).filter(u=>dist(p,u)<(touch?54:31)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
}
function enemyAt(p){
  const byTouch=f=>Math.hypot((p.x-f.x)*canvas.clientWidth/1280,(p.y-f.y)*canvas.clientHeight/720)
  const distance=touch?byTouch:f=>dist(p,f)
  return s.foes.filter(f=>distance(f)<(touch?22:28*TUNE.foes[f.kind].size)).sort((a,b)=>distance(a)-distance(b))[0]
}
function tap(p,shift){
  const u=allyAt(p),i=siteAt(p),foe=enemyAt(p)
  if(mode&&chosen().length){go(p,true);return}
  if(u){
    const dbl=lastTap&&lastTap.id===u.id&&performance.now()-lastTap.t<320
    if(dbl)choose(s.units.filter(v=>field(v)&&v.kind===u.kind),shift)
    else if(shift&&chosen().includes(u))choose(chosen().filter(v=>v!==u))
    else choose([u],shift)
    lastTap={id:u.id,t:performance.now()}
  }else if((touch||foe)&&chosen().length)go(p,true)
  else if(i!==-1)inspect(i)
  else choose([])
}
canvas.oncontextmenu=radar.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  if(paused()||!e.isPrimary)return
  e.preventDefault();cursor=null;touch=e.pointerType!=='mouse'
  const p=point(e)
  if(e.button===2){go(p,true);hud();return}
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={...p,id:e.pointerId,end:p,box:false}
}
canvas.onpointermove=e=>{
  if(paused())return
  const p=point(e)
  if(drag&&e.pointerId===drag.id){drag.end=p;if(dist(drag,p)>(touch?39:9))drag.box=true}
  hover=allyAt(p)||enemyAt(p)||s.bases[siteAt(p)]
  canvas.classList.toggle('can',!!hover)
}
canvas.onpointerleave=()=>{hover=null}
canvas.onpointercancel=()=>{drag=null}
canvas.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id||e.button!==0||paused())return
  const p=point(e)
  if(drag.box){
    choose(s.units.filter(u=>field(u)&&(u.x-p.x)*(u.x-drag.x)<=0&&(u.y-p.y)*(u.y-drag.y)<=0),e.shiftKey)
    notify(t('야외 병력 '+chosen().length+'명 선택',chosen().length+' selected'),700)
  }else tap(p,e.shiftKey)
  drag=null;hud()
}
radar.onpointerdown=e=>{if(!paused()){e.preventDefault();go(point(e,radar));hud()}}
document.addEventListener('pointerdown',audio.enable,true)
document.addEventListener('keydown',audio.enable,true)
canvas.onfocus=()=>{cursor={x:640,y:112}}
canvas.onblur=()=>{cursor=null}
function keyboardField(e){
  const positions=[...s.units.filter(field),...s.bases]
  if(e.key==='Tab'){
    const current=positions.findIndex(p=>dist(p,cursor)<1)
    const next=current+(e.shiftKey?-1:1)
    if(next<0||next>=positions.length)return false
    cursor={x:positions[next].x,y:positions[next].y}
  }else if(e.key.startsWith('Arrow')){
    const d=e.shiftKey?8:40
    cursor.x=limit(cursor.x+({ArrowLeft:-d,ArrowRight:d}[e.key]||0),50,1230)
    cursor.y=limit(cursor.y+({ArrowUp:-d,ArrowDown:d}[e.key]||0),30,690)
  }else if(e.key==='Enter'){
    touch=false;tap(cursor,e.shiftKey);hud()
  }else return false
  e.preventDefault()
  return true
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||paused())return
  if(document.activeElement===canvas&&cursor&&keyboardField(e))return
  if(e.repeat)return
  const k=e.key.toUpperCase()
  if(k==='ESCAPE'){if(mode)mode='';else choose([]);noticeUntil=0}
  else if(['1','2','3'].includes(k)){
    e.preventDefault()
    const n=Number(k)-1
    if(e.ctrlKey){
      groups[n]=chosen().slice();dirty=true
      notify(t(k+'분대 저장  ·  '+groups[n].length+'명','Group '+k+' set · '+groups[n].length))
    }else{
      choose(groups[n].filter(field))
      notify(t(k+'분대  ·  야외 '+chosen().length+'명','Group '+k+' · '+chosen().length+' in field'))
    }
  }else if(e.ctrlKey)return
  else if(k===' '){
    if(document.activeElement?.matches('button:focus-visible'))return
    e.preventDefault();$('main').click()
  }else if(k==='P')$('pause').click()
  else if(k==='S')command('stop')
  else {const c=commands.find(v=>v[2]===k);if(c)command(c[0])}
  hud()
})
function suspend(){
  if(dirty||wasMoving)save()
  if(!paused()&&s.phase==='fight')$('pause').click()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
document.addEventListener('freeze',suspend)
window.addEventListener('blur',suspend)
function simulate(){
  const before=s.phase
  tick++;shake*=.72
  fx=fx.filter(e=>--e.t>0)
  const entering=chosen().find(u=>u.to>=0)
  step(s,effect)
  if(entering&&entering.base>=0&&!chosen().length){
    inspect(entering.base)
    const range=TUNE.team[1].range
    if(post(s,site).filter(u=>u.kind===1).length>=2)
      notify(t('화염수 2명 엄호 중  ·  사거리 '+range+'에서 '+(range+70)+'로 증가','Two flame troops sheltered · Range '+range+' to '+(range+70)),3200)
    else notify(letters[site]+t(' 벙커 입장  ·  보호 및 사거리 +70',' occupied · Protected, range +70'))
  }
  if(!chosen().length)mode=''
  if(before===s.phase)return
  if(s.phase==='prep'){
    save();audio.play('latch')
    notify(t('방어 성공  ·  보급 +3   ','Wave cleared · +3 supply   ')+waveText()[s.wave][1],3800)
  }else results()
}
function loop(now){
  if(!paused()){
    debt+=Math.min(120,now-last)*speed
    let drawFrame=false
    // 브라우저가 33.333ms 간격을 33.3ms로 반올림할 때 한 프레임 더 기다리지 않는다.
    while(debt>=1000/TUNE.fps-.5){
      debt-=1000/TUNE.fps;drawFrame=true
      simulate()
      if(paused())break
    }
    if(drawFrame||drag){
      const moving=s.units.some(u=>u.walking)
      if(s.phase==='prep'&&(dirty||wasMoving&&!moving))save()
      wasMoving=moving;hud();render()
    }
  }
  last=now;requestAnimationFrame(loop)
}

language(translate)
window.addEventListener('resize',render)
loadImages().then(assets=>{
  images=assets
  const resume=campaign.resume()
  if(resume){
    s=resume.game;selected=s.units.filter(field);hud();render()
    dialog(t('작전 재개','Resume mission'),
      t((s.wave+1)+'차 준비  ·  승강기 ','Wave '+(s.wave+1)+' · Lift ')+s.lift+'%\n'+recordLine(campaign.data.best),
      t('이어하기','Continue'),()=>begin(false,resume),
      ()=>dialog(t('저장된 판을 끝낼까요?','Discard saved run?'),t('최고 기록과 설정은 유지됩니다.','Your best and settings are kept.'),t('새 판','New run'),newRound,()=>begin(false,resume)),t('새 판','New run'))
  }else begin()
  requestAnimationFrame(loop)
}).catch(error=>{
  console.error(error)
  dialog(t('전장을 열 수 없습니다','Could not load battlefield'),t('연결 상태를 확인한 뒤 다시 시도하세요.','Check your connection and try again.'),t('다시 시도','Retry'),()=>location.reload())
})
