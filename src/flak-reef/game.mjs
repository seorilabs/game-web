import {el as $,t,lang,language} from '../../assets/language.mjs'
import {box} from '../../assets/stats.mjs'
import * as R from './rules.mjs'
import {makeView} from './view.mjs'
import {openSave,KEY,BACK} from './save.mjs'
import {sounds} from './sound.mjs'
import * as N from './words.mjs'

const save=openSave(),{prefs}=save.data,audio=sounds(prefs),view=makeView($('scene')),panel=$('panel'),canvas=$('scene')
const calm=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>calm.matches||!prefs.motion
const art=name=>new URL(`../../assets/flak-reef/${name}.webp`,import.meta.url).href
let s=null,loaded=false,failed=false,tool=null,picked=0,cursor=null,paused=false,speed=1,debt=0,last=0,dirty=false,bestBefore=0
let pick={map:0,level:'normal'},hand='mouse',noticeEnd=0,armed='',closing=null
let selling=0,quiet=0,leakEnd=0 // selling: until when a second press sells. quiet: until when a finger cannot press what just moved under it.
const chosen=()=>s?.turrets.find(u=>u.id===picked)
const put=(node,text)=>{if(node.textContent!==String(text))node.textContent=text}
const play=()=>!$('play').hidden
const running=()=>s&&play()&&!paused&&!panel.open&&!R.ended(s)

// ---- small pictures cut from the baked sheets
function pic(sheet,cols,rows,x,y,size,more=''){
  return `<span class="pic" aria-hidden="true" style="width:${size}px;height:${size}px;background-image:url(${art(sheet)});background-size:${cols*size}px ${rows*size}px;background-position:${-x*size}px ${-y*size}px;${more}"></span>`
}
function turretPic(kind,size,level=1){
  const row=level>3?2:level>1?1:0,cols=kind==='pulse'?1:24,x=cols===1?0:21
  return `<span class="pic" aria-hidden="true" style="width:${size}px;height:${size}px;background-image:url(${art('head-'+kind)}),url(${art('base')});background-size:${cols*size}px ${3*size}px,${3*size}px ${size}px;background-position:${-x*size}px ${-row*size}px,${-row*size}px 0"></span>`
}
const foePic=(kind,size)=>pic('foe-'+kind,6,16,1,1,size)
const GEM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 19 9 12 22 5 9ZM5 9H19"/></svg>',GAS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2Q20 12 19 16A7 7 0 0 1 5 16Q4 12 12 2Z"/></svg>'
const cost=(crystals,gas=0)=>`<span class="cost">${crystals?`${GEM}<span>${crystals}</span>`:''}${gas?` ${GAS}<span>${gas}</span>`:''}</span>`
const num=n=>n>=10?Math.round(n):Math.round(n*10)/10

function notify(text,bad=false,time=2600){
  const n=$('notice');put(n,text);n.className=bad?'bad':'';noticeEnd=performance.now()+time
  if(bad)audio.play('no')
}

// ---- title
function routeMap(map){
  const line=route=>'M'+route.map(([x,y])=>`${x} ${y}`).join('L')
  return `<svg viewBox="-1.2 -.8 17.4 10.6" aria-hidden="true">${map.routes.map(r=>`<path d="${line(r)}"/>`).join('')}<circle cx="${map.core[0]}" cy="${map.core[1]}" r=".75" fill="#ffb640" stroke="none"/></svg>`
}
const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n)
function bestText(map,level){
  const b=save.data.best[R.MAPS[map].id]?.[level]
  return b?.wave?(b.stars?starText(b.stars)+' ':'')+t(`최고 ${b.wave}웨이브`,`Best: wave ${b.wave}`):t('기록 없음','No record yet')
}
function drawTitle(){
  const names=N.mapNames(),notes=N.mapNotes(),levels=N.levelNames(),run=save.data.run,focus=document.activeElement?.dataset?.pick
  $('maps').setAttribute('aria-label',t('갑판','Deck'));$('levels').setAttribute('aria-label',t('난이도','Difficulty'))
  $('maps').innerHTML=R.MAPS.map((m,i)=>`<button type="button" role="radio" aria-checked="${i===pick.map}" tabindex="${i===pick.map?0:-1}" data-pick="map${i}" data-map="${i}">${routeMap(m)}<b>${names[m.id]}</b><small>${notes[m.id]}</small><i>${bestText(i,pick.level)}</i></button>`).join('')
  $('levels').innerHTML=Object.keys(R.LEVELS).map(k=>`<button type="button" role="radio" aria-checked="${k===pick.level}" tabindex="${k===pick.level?0:-1}" data-pick="${k}" data-level="${k}">${levels[k]}</button>`).join('')
  if(focus)document.querySelector(`[data-pick="${focus}"]`)?.focus()
  $('resume').hidden=!run
  if(run)put($('resume'),t(`이어하기 · ${names[R.MAPS[run.map].id]} ${run.wave+1}웨이브 · ${levels[run.level]}`,`Resume · ${names[R.MAPS[run.map].id]}, wave ${run.wave+1} · ${levels[run.level]}`))
  put($('begin'),armed==='begin'?t('저장된 판을 지우고 새로 시작할까요? 한 번 더 누르세요','This replaces your saved run. Press again to start'):run?t('새로 시작','New game'):t('갑판 지키러 가기','Defend the deck'))
  $('begin').classList.toggle('action',!run);$('begin').disabled=$('resume').disabled=failed
  put($('warn'),failed?t('그림을 불러오지 못했어요. 새로고침해 주세요.','The pictures did not load. Please reload the page.'):!save.works?t('이 브라우저에는 저장할 수 없어요. 창을 닫으면 기록이 사라져요.','This browser cannot save. Your run ends when you close the page.'):
    save.lost==='run'?t('하던 판이 손상돼 불러오지 못했어요. 최고 기록은 그대로예요.','Your saved run was damaged and could not be opened. Your records are safe.'):
    save.lost?t('저장된 내용이 손상돼 처음부터 시작해요.','Your saved data was damaged, so you start afresh.'):'')
}
function choose(button){
  if(button.dataset.map)pick.map=+button.dataset.map
  if(button.dataset.level)pick.level=button.dataset.level
  armed='';drawTitle()
}
for(const id of ['maps','levels']){
  $(id).onclick=e=>{const b=e.target.closest('button');if(b)choose(b)}
  $(id).onkeydown=e=>{
    const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!step)return
    e.preventDefault();const all=[...$(id).children],i=all.findIndex(b=>b.getAttribute('aria-checked')==='true'),next=all[(i+step+all.length)%all.length]
    next.focus();choose(next)
  }
}
$('begin').onclick=()=>{
  if(save.data.run&&armed!=='begin'){armed='begin';drawTitle();return}
  enter(R.fresh({...pick,seed:(Math.random()*2**31)|0}))
}
$('resume').onclick=()=>{const run=R.unpack(save.data.run);if(run){pick={map:run.map,level:run.level};enter(run,save.data.past);paused=s.timer!==null;refresh()}}
function enter(run,past=[]){
  armed='';selling=0;save.forget();audio.enable();s=run;tool=null;picked=0;cursor=null;paused=false;debt=0;view.clear()
  if(!prefs.timed)s.timer=null
  bestBefore=save.data.best[R.MAPS[s.map].id]?.[s.level]?.wave??0
  $('title').hidden=true;$('play').hidden=false;put($('notice'),'')
  save.data.past=past.length?past:[R.pack(s)]
  tab('build');checkpoint();refresh();canvas.focus({preventScroll:true})
  if(!loaded)notify(t('그림을 불러오는 중이에요','Loading'),false,60000)
}
function leave(){
  if(s&&s.phase==='prep')checkpoint()
  s=null;$('play').hidden=true;$('title').hidden=false;$('privacy').append(box);drawTitle();($('resume').hidden?$('begin'):$('resume')).focus()
}
function keep(run){if(R.unpack(run)){save.data.run=run;save.write()}} // Never replaces a good save with one that cannot be opened.
function checkpoint(){if(s?.phase==='prep'){keep(R.pack(s));dirty=false}}
addEventListener('storage',e=>{if(e.key===KEY&&!play()){save.load();drawTitle()}}) // Another tab went further.

// ---- the panel beside the deck
function herd(wave){
  const names=N.foeNames(),traits=N.foeTraits(),sizes=N.sizeMarks(),sum={}
  for(const [kind,n] of R.waveOf(wave))sum[kind]=(sum[kind]??0)+n
  return Object.entries(sum).map(([k,n])=>`<span title="${names[k]}">${foePic(k,28)}<span class="name">${names[k]}</span> ${n}<i>${sizes[R.FOES[k].size]}</i>${traits[k]?`<em>${traits[k]}</em>`:''}</span>`).join('')
}
function hint(){ // [kind, text]: what matters most right now.
  const kinds=R.waveOf(s.wave).map(([k])=>k),poor=s.crystals<R.TURRETS.gun.cost
  if(!s.turrets.length)return ['do',t('포탑을 고른 다음 길 옆 빈칸을 누르세요. 로봇이 날아가서 지어요.','Pick a turret, then press an empty plate beside the lane. Your robot flies over and builds it.')]
  if(!s.wave&&s.phase==='prep')return ['do',poor?t('이제 웨이브를 시작하세요. 적을 떨어뜨리면 수정이 생겨요.','Now start the wave. Every creature you bring down pays crystals.'):t('포탑을 한두 대 더 짓고 웨이브를 시작하세요. 지은 포탑을 누르면 강화할 수 있어요.','Add one or two more, then start the wave. Press a turret to upgrade it.')]
  if(kinds.some(k=>R.FOES[k].hidden)&&!s.turrets.some(u=>u.kind==='radar'))return ['warn',t('이번 웨이브에는 숨은 적이 있어요. 레이더를 지어야 맞힐 수 있어요.','Hidden creatures this wave. Without a radar nothing can hit them.')]
  const fresh=kinds.find(k=>s.wave&&R.firstOf(k)===s.wave)
  if(fresh)return ['new',`<b>${t('새로운 적','New')} · ${N.foeNames()[fresh]}</b> ${N.foeNotes()[fresh]}`]
  if(s.gas>=4&&!Object.values(s.tech).some(Boolean))return ['do',t('가스가 모였어요. 연구에서 공격력을 올리세요.','You have gas. Raise your damage in Research.')]
  if(s.turrets.some(u=>u.level===3&&!R.specOpen(s,u.kind)))return ['do',t(`연구를 ${R.SPEC_TECH}단계까지 올리면 그 탄을 쓰는 3단계 포탑을 특화할 수 있어요.`,`Research level ${R.SPEC_TECH} lets level 3 turrets of that ammunition specialize.`)]
  return ['',t('포탑을 누르면 능력을 보고 강화할 수 있어요. 다음 웨이브의 적을 보고 상성을 맞추세요.','Press a turret to inspect and upgrade it. Match your ammunition to the next wave.')]
}
const versus=ammo=>{
  const names=N.sizeNames()
  return `<div class="versus">${R.VERSUS[ammo].map((v,i)=>`<span class="${v>1?'up':v<1?'down':''}">${names[i]} ${v*100}%</span>`).join('')}</div>`
}
const button=(act,label,more='',cls='')=>`<button type="button" data-do="${act}" class="${cls}" ${more}>${label}</button>`
function facts(u,next){
  const a=u.st,b=next,out=[]
  const fact=(name,x,y,unit='',cls='')=>out.push(`<span class="${cls}">${name}<b>${x}${y!==undefined&&y!==x?`<u>→${y}</u>`:''}${unit}</b></span>`)
  if(u.kind!=='radar'){fact(t('피해','Damage'),num(a.dmg),b?num(b.dmg):undefined);fact(t('초당 발사','Shots/s'),num(1/a.cd),b?num(1/b.cd):undefined,'',a.slow?'rate':'')}
  else fact(t('공격력 보너스','Damage bonus'),Math.round(a.aura*100),b?Math.round(b.aura*100):undefined,'%')
  fact(t('사거리','Range'),num(a.range),b?num(b.range):undefined)
  if(a.slow)fact(t('감속','Slow'),Math.round(a.slow*100),b?Math.round(b.slow*100):undefined,'%')
  else if(u.kind!=='radar')out.push(`<span class="kills">${t('격추','Kills')}<b id="kills">${u.kills}</b></span>`)
  return `<div class="facts">${out.join('')}</div>`
}
function nextStats(u){ // The next level, with the boosts this turret already has.
  const n=R.stats(s,u,u.level+1,null);n.dmg*=1+(u.boost??0);n.cd*=u.st.cd/R.stats(s,u).cd;return n
}
const studied=u=>{const a=R.TURRETS[u.kind].ammo;return a?s.tech[a]:Math.max(...Object.values(s.tech))} // The level that opens a specialization
const needs=u=>{const a=R.TURRETS[u.kind].ammo,have=`${studied(u)}/${R.SPEC_TECH}`;return a?t(`${N.ammoNames()[a]} 연구 ${have}`,`${N.ammoNames()[a]} Lv ${have}`):t(`아무 연구 ${have}`,`Any ammo Lv ${have}`)}
const locked=u=>{const a=R.TURRETS[u.kind].ammo,name=a&&N.ammoNames()[a];return t(`${name??'아무'} 연구 ${R.SPEC_TECH}단계부터 특화할 수 있어요. 지금 ${studied(u)}단계예요`,`Specializations open with ${name??'any'} research at level ${R.SPEC_TECH}. It is at ${studied(u)} now`)}
// The rows keep their places while a turret is built and upgraded, so that a second press never lands on another button.
function infoHtml(){
  const u=chosen(),names=N.turretNames()
  if(u){
    const job=R.pending(s,u),specs=N.specNames(),notes=N.specNotes(),busy=job?.act==='up',open=R.specOpen(s,u.kind)
    const state=u.off>0?t('감전됨','Shocked'):u.spec?specs[u.spec]:t(`${u.level}단계`,`Level ${u.level}`)
    const title=`<h3><span>${names[u.kind]}</span><small>${state}</small></h3>`
    let up=`<p>${u.spec?notes[u.spec]:t('로봇이 짓고 있어요.','Your robot is building this.')}</p>`
    if(busy)up=button('up',t('강화하는 중','Upgrading'),'disabled','action')
    else if(u.ready&&u.level<3)up=button('up',`${t('강화','Upgrade')} ${cost(R.upCost(u))}`,'','action')
    else if(u.level===3)up=R.TURRETS[u.kind].specs.map((k,i)=>button('spec-'+k,`<kbd>${'QE'[i]}</kbd><span>${specs[k]} ${open?cost(R.upCost(u),R.upGas(u)):`<em>${needs(u)}</em>`}</span><small>${notes[k]}</small>`,`aria-keyshortcuts="${'QE'[i]}"`)).join('')
    const aim=!u.ready||u.kind==='pulse'||u.kind==='radar'||u.spec==='fog'?'':button('mode',`<small>${t('먼저 쏠 적','Target')}</small>${N.modeNames()[u.mode]}`)
    const away=button('sell',u.ready?`<small>${selling?t('한 번 더','Again?'):t('철거','Sell')}</small><span id="refund"></span>`:t('취소하고 전부 돌려받기','Cancel for a full refund'),'',selling?'sure':'')
    return title+facts(u,u.ready&&u.level<3&&!busy?nextStats(u):null)+`<div class="row up">${up}</div><div class="row fixed${aim?'':' wide'}">${aim}${away}${button('close',t('닫기','Close'))}</div>`
  }
  if(tool){
    const d=R.TURRETS[tool],spot=cursor&&hand!=='mouse'&&R.canPlace(s,cursor.x,cursor.y),able=s.crystals>=d.cost
    const put=!able?t('수정이 모자라요','Not enough crystals'):spot?t('여기에 짓기','Build here'):t('지을 빈칸을 누르세요','Press an empty plate')
    return `<h3><span>${names[tool]}</span>${cost(d.cost)}</h3><p>${N.turretNotes()[tool]}</p>${d.ammo&&d.ammo!=='shot'?versus(d.ammo):''}<div class="row">${hand==='mouse'?'':button('place',put,spot&&able?'':'disabled','action')}${button('cancel',t('그만두기','Cancel'))}</div>`
  }
  const [kind,text]=hint()
  return `<p class="hint ${kind}">${text}</p>`
}
function shopHtml(){
  const names=N.shortNames(),full=N.turretNames()
  return R.KINDS.map((k,i)=>R.open(s,k)
    ?`<button type="button" class="${s.wave&&R.TURRETS[k].from===s.wave?'new':''}" data-new="${t('새로','New')}" data-kind="${k}" aria-pressed="${k===tool}" aria-keyshortcuts="${i+1}" aria-label="${full[k]}, ${R.TURRETS[k].cost}"><kbd>${i+1}</kbd>${turretPic(k,54)}<span>${names[k]}</span><b>${R.TURRETS[k].cost}</b></button>`
    :`<button type="button" data-kind="${k}" disabled>${turretPic(k,54).replace('style="','style="filter:grayscale(1) brightness(.6);')}<span>${names[k]}</span><span>${t(`${R.TURRETS[k].from+1}웨이브`,`Wave ${R.TURRETS[k].from+1}`)}</span></button>`).join('')
}
function labHtml(){
  const names=N.ammoNames(),users=N.ammoUsers(),out=R.AMMO.map(a=>{
    const level=s.tech[a],full=level>=R.TECH
    return button('tech-'+a,`<span>${names[a]}</span><small>${users[a]}</small><span>+${Math.round(level*R.BOOST*100)}% ${full?`<span class="cost">${t('완료','Max')}</span>`:cost(0,R.techCost(level))}</span>`)
  })
  const m=R.MINER[s.miner],price=R.ROBOTS[s.robots.length-1]
  out.push(button('mine',`<span>${t('수정 채굴기','Crystal drill')} ${s.miner}/${R.MINER.length}</span><small>${m?t(`웨이브마다 +${m[1]}`,`+${m[1]} every wave`):t('모두 설치함','All installed')}</small>${m?cost(m[0]).replace('class="cost"','class="cost crystal"'):''}`))
  out.push(button('robot',`<span>${t('정비 로봇','Robot')} ${s.robots.length}/${R.ROBOTS.length+1}</span><small>${price?t('한 번에 한 곳 더 짓기','One more order at once'):t('모두 배치함','All out')}</small>${price?cost(price).replace('class="cost"','class="cost crystal"'):''}`))
  return out.join('')
}
// Markup is rebuilt only when its shape changes, so a press is never lost to a redraw. Numbers change in place.
const shown={}
function html(id,key,make){
  if(shown[id]===key)return
  shown[id]=key
  const node=$(id),focus=node.contains(document.activeElement)?document.activeElement.dataset.do??document.activeElement.dataset.kind:null
  node.innerHTML=make()
  if(focus)(node.querySelector(`[data-do="${focus}"]:not(:disabled),[data-kind="${focus}"]`)??canvas).focus({preventScroll:true})
}
let fitted=''
function fit(){ // The pictures alone are enough where the names do not fit.
  const node=document.querySelector('.herd'),key=[lang,s.wave,s.phase,innerWidth,innerHeight].join()
  if(!node||fitted===key)return
  fitted=key;node.classList.remove('tight');node.classList.toggle('tight',node.scrollHeight>node.clientHeight+1||node.scrollWidth>node.clientWidth+1)
}
function refresh(){
  if(!s||!play())return
  const u=chosen(),fight=s.phase==='fight',lab=aside.dataset.tab
  if(picked&&!u)picked=0
  put($('wave'),s.wave<R.WAVES?`${s.wave+1}/${R.WAVES}`:`${s.wave+1}`)
  put($('core'),s.core);put($('crystals'),s.crystals<1e4?s.crystals:Math.floor(s.crystals/1e3)+'k');put($('gas'),s.gas)
  $('coreStat').classList.toggle('low',s.core<=R.LEVELS[s.level].core*.3)
  put($('speed'),speed+'×');$('pause').setAttribute('aria-pressed',paused);$('halt').hidden=!paused||panel.open
  html('nextText',[lang,s.wave,fight].join(),()=>`<h2>${fight?t(`${s.wave+1}웨이브`,`Wave ${s.wave+1}`):t(`다음 · ${s.wave+1}웨이브`,`Next · Wave ${s.wave+1}`)}</h2><div class="herd">${herd(s.wave)}</div>`)
  fit()
  const go=$('launch'),bonus=R.earlyBonus(s)
  go.disabled=fight||R.ended(s)||!loaded;put(go.firstElementChild,fight?t('막는 중','Defending'):t('웨이브 시작','Start wave'))
  put(go.lastElementChild,fight?t(`남은 적 ${s.foes.length+s.spawns.length}`,`${s.foes.length+s.spawns.length} left`):s.timer===null?'':t(`${Math.ceil(s.timer)}초 뒤`,`in ${Math.ceil(s.timer)}s`)+(bonus?` · +${bonus}`:''))
  html('shop',[lang,tool,s.wave,R.KINDS.map(k=>R.open(s,k))].join(),shopHtml)
  for(const b of $('shop').children)b.classList.toggle('poor',!b.disabled&&s.crystals<R.TURRETS[b.dataset.kind].cost)
  if(selling&&(!u?.ready||performance.now()>selling))selling=0
  const job=u&&R.pending(s,u),picking=Boolean(u||tool)
  html('info',u?[lang,'u',u.id,u.level,u.spec,u.ready,u.off>0,job?.act,u.mode,selling,studied(u),u.st.dmg,u.st.cd,u.st.aura].join():tool?[lang,'t',tool,hand,s.crystals>=R.TURRETS[tool].cost,cursor&&hand!=='mouse'&&R.canPlace(s,cursor.x,cursor.y)].join():[lang,'h',hint()].join(),infoHtml)
  if(aside.classList.contains('picking')!==picking)quiet=performance.now()+350
  aside.classList.toggle('picking',picking);aside.classList.toggle('chosen',Boolean(u))
  if(u){
    if($('kills'))put($('kills'),u.kills)
    if($('refund'))put($('refund'),'+'+R.refund(s,u))
    for(const b of $('info').querySelectorAll('[data-do=up],[data-do^=spec]'))b.disabled=Boolean(job)||s.crystals<R.upCost(u)||s.gas<R.upGas(u)||u.level===3&&!R.specOpen(s,u.kind)
  }
  html('lab',[lang,Object.values(s.tech),s.miner,s.robots.length].join(),labHtml)
  const able={...Object.fromEntries(R.AMMO.map(a=>['tech-'+a,s.tech[a]<R.TECH&&s.gas>=R.techCost(s.tech[a])])),
    mine:s.miner<R.MINER.length&&s.crystals>=R.MINER[s.miner][0],robot:s.robots.length<=R.ROBOTS.length&&s.crystals>=R.ROBOTS[s.robots.length-1]}
  for(const b of $('lab').children)b.disabled=!loaded||!able[b.dataset.do]
  $('labDot').hidden=lab==='lab'||!R.AMMO.some(a=>able['tech-'+a])
  if(noticeEnd&&performance.now()>noticeEnd){$('notice').classList.add('off');noticeEnd=0}
}
const aside=document.querySelector('aside')
function tab(name){
  aside.dataset.tab=name;$('tabBuild').setAttribute('aria-selected',name==='build');$('tabLab').setAttribute('aria-selected',name==='lab')
}
$('tabBuild').onclick=()=>{tab('build');picked=0;tool=null;cursor=null;refresh()}
$('tabLab').onclick=()=>{tab('lab');picked=0;tool=null;cursor=null;refresh()}

// ---- orders
function did(ok,why){
  if(ok){dirty=true;audio.play('order')}else if(why)notify(why,true)
  if(ok&&s.phase==='prep')checkpoint()
  refresh();return ok
}
const poor=()=>t('수정이 모자라요','Not enough crystals'),dry=()=>t('가스가 모자라요','Not enough gas')
function take(kind){
  if(!R.open(s,kind))return notify(t(`${R.TURRETS[kind].from+1}웨이브부터 지을 수 있어요`,`Opens at wave ${R.TURRETS[kind].from+1}`),true)
  tool=tool===kind?null:kind;picked=0;selling=0;if(hand!=='key')cursor=null
  tab('build');refresh()
}
function place(x,y){
  if(!R.canPlace(s,x,y))return did(false,R.at(s,x,y)?t('이미 포탑이 있어요','There is already a turret here'):t('갑판의 빈칸에만 지을 수 있어요','Build on empty deck plates'))
  if(s.crystals<R.TURRETS[tool].cost)return did(false,poor())
  const ok=did(R.build(s,tool,x,y))
  if(ok&&hand!=='key')cursor=null
  if(ok&&s.crystals<R.TURRETS[tool].cost){tool=null;refresh()}
  return ok
}
function act(name,byKey=false){
  const u=chosen()
  if(name==='close'){picked=0;refresh();return canvas.focus({preventScroll:true})}
  if(name==='cancel'){tool=null;cursor=null;refresh();return canvas.focus({preventScroll:true})}
  if(name==='place'&&cursor)return place(cursor.x,cursor.y)
  if(name==='mode'&&u){u.mode=R.MODES[(R.MODES.indexOf(u.mode)+1)%R.MODES.length];return did(true)}
  if(name==='sell'&&u?.ready&&!(selling&&(byKey||performance.now()>selling-2750))){ // Selling loses crystals, so it takes two presses, and a double click is one.
    if(!selling){selling=performance.now()+3000;notify(t(`한 번 더 누르면 철거해요 · +${R.refund(s,u)}`,`Press again to sell · +${R.refund(s,u)}`))}
    return refresh()
  }
  if(name==='sell'&&u){
    const back=R.refund(s,u),had=u.ready;selling=0;R.sell(s,u);notify(had?t(`철거했어요 · +${back}`,`Sold · +${back}`):t(`취소했어요 · +${back}`,`Cancelled · +${back}`),false,1800)
    picked=0;canvas.focus({preventScroll:true});audio.play('sell');dirty=true;if(s.phase==='prep')checkpoint();return refresh()}
  if((name==='up'||name.startsWith('spec-'))&&u){
    if(u.level===3&&!R.specOpen(s,u.kind))return did(false,locked(u))
    if(s.crystals<R.upCost(u))return did(false,poor());if(s.gas<R.upGas(u))return did(false,dry())
    return did(R.upgrade(s,u,name==='up'?null:name.slice(5)))
  }
  let ok=false
  if(name.startsWith('tech-')){
    const a=name.slice(5);ok=R.research(s,a)
    if(ok&&s.tech[a]===R.SPEC_TECH)notify(t(`${N.ammoNames()[a]} 포탑의 특화가 열렸어요`,`${N.ammoNames()[a]} turrets can now specialize`))
  }
  if(name==='mine')ok=R.mine(s)
  if(name==='robot')ok=R.hire(s)
  if(ok)audio.play('tech')
  did(ok)
}
const settled=()=>hand!=='touch'||performance.now()>quiet
$('shop').onclick=e=>{const b=e.target.closest('button');if(b&&settled())take(b.dataset.kind)}
for(const id of ['info','lab'])$(id).onclick=e=>{const b=e.target.closest('button');if(b&&settled())act(b.dataset.do)}
// After a press with the mouse or a finger the keys go back to the deck.
$('play').addEventListener('click',e=>{if(e.detail&&!panel.open&&e.target.closest('button'))canvas.focus({preventScroll:true})})
aside.addEventListener('pointerdown',e=>{hand=e.pointerType==='mouse'?'mouse':'touch'})
$('launch').onclick=()=>{R.start(s);paused=false;drain();refresh()}
$('speed').onclick=()=>{speed=speed%3+1;refresh()}
$('pause').onclick=()=>{paused=!paused;refresh()}
$('menu').onclick=()=>menu()

function spot(e){
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,p=view.pointAt(x,y)
  if(hand==='mouse')return view.tileAt(x,y)
  // A finger covers several plates on a small screen, so it gets the nearest one that makes sense.
  let best=null,gap=.95
  for(let j=0;j<R.H;j++)for(let i=0;i<R.W;i++)if(tool?R.canPlace(s,i,j):R.at(s,i,j)){const d=Math.hypot(i-p.x,j-p.y);if(d<gap){gap=d;best={x:i,y:j}}}
  return best??view.tileAt(x,y)
}
canvas.onpointerdown=e=>{hand=e.pointerType==='mouse'?'mouse':'touch';audio.enable()}
canvas.onpointermove=e=>{if(s&&e.pointerType==='mouse'){hand='mouse';cursor=spot(e)}}
canvas.onpointerleave=()=>{if(hand==='mouse')cursor=null}
canvas.onclick=e=>{
  if(!s||!loaded||R.ended(s))return
  const p=spot(e);if(!p)return
  if(tool&&hand==='mouse'&&R.at(s,p.x,p.y)){ // A turret in the way is a turret to look at, except for the second half of a double click.
    if(e.detail>1)return
    tool=null;return select(p)
  }
  if(tool){
    if(hand==='mouse')place(p.x,p.y)
    else if(cursor&&cursor.x===p.x&&cursor.y===p.y)place(p.x,p.y)
    else{cursor=p;refresh()}
    return
  }
  select(p)
}
function select(p){
  const u=R.at(s,p.x,p.y)
  if(!u&&!picked&&hand!=='key'&&R.canPlace(s,p.x,p.y))notify(t('먼저 포탑을 고르세요','Pick a turret first'))
  picked=u&&u.id!==picked?u.id:0;selling=0
  if(u){tab('build');audio.play('order')}
  refresh()
}
canvas.oncontextmenu=e=>{e.preventDefault();tool=null;picked=0;refresh()}
function describe(p){
  const u=R.at(s,p.x,p.y),kind=R.world(s).grid[p.y][p.x]
  return t(`${p.x+1}열 ${p.y+1}행 · `,`Column ${p.x+1}, row ${p.y+1} · `)+(u?N.turretNames()[u.kind]:{deck:t('빈칸','Empty'),lane:t('길','Lane'),rock:t('시설물','Blocked'),core:t('정제로','Refinery')}[kind])
}
function special(i){const k=chosen();if(k?.level===3)act('spec-'+R.TURRETS[k.kind].specs[i])}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!s||!play()||panel.open)return
  // With a Korean keyboard the letter is in the code, not in the key.
  const key=/^Key[A-Z]$/.test(e.code)&&!/^[a-z]$/i.test(e.key)?e.code[3].toLowerCase():e.key.length===1?e.key.toLowerCase():e.key,inCanvas=document.activeElement===canvas||document.activeElement===document.body
  if(!loaded&&key!=='Escape')return
  const n=Number(key)
  if(n>=1&&n<=R.KINDS.length){if(e.repeat)return;hand='key';cursor??={x:2,y:2};take(R.KINDS[n-1]);canvas.focus({preventScroll:true});return e.preventDefault()}
  const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key]
  if(arrow&&play()){
    e.preventDefault();canvas.focus({preventScroll:true});hand='key';const [u,v]=view.turned?[arrow[1],arrow[0]]:arrow
    cursor=cursor?{x:Math.max(0,Math.min(R.W-1,cursor.x+u)),y:Math.max(0,Math.min(R.H-1,cursor.y+v))}:{x:2,y:2}
    notify(describe(cursor),false,1500);return refresh()
  }
  if((key==='Enter'||key===' ')&&inCanvas&&cursor){e.preventDefault();if(e.repeat)return;hand='key';if(tool&&R.at(s,cursor.x,cursor.y))tool=null;return tool?place(cursor.x,cursor.y):select(cursor)}
  if(e.repeat)return
  const shortcut={p:()=>$('pause').click(),f:()=>$('speed').click(),n:()=>{if(!$('launch').disabled)$('launch').click()},
    u:()=>{const k=chosen();if(k?.ready&&k.level<3)act('up');else if(k?.level===3)notify(R.specOpen(s,k.kind)?t('Q나 E로 특화를 고르세요','Choose a specialization with Q or E'):locked(k))},
    q:()=>special(0),e:()=>special(1),x:()=>{if(chosen())act('sell',true)},t:()=>{if($('info').querySelector('[data-do=mode]'))act('mode')},
    Escape:()=>{if(tool||picked){tool=null;picked=0;refresh();canvas.focus({preventScroll:true})}else menu()}}[key]
  if(shortcut){e.preventDefault();audio.enable();shortcut()}
})

// ---- what the rules report back
const SOUND={gun:'gun',pulse:'pulse',launch:'launch',burst:'burst',cryo:'cryo',fog:'fog',rail:'rail',zap:'zap',leak:'leak',clear:'clear',done:'done'}
function drain(){
  const run=s,soon=won=>setTimeout(()=>{if(s===run&&play())result(won)},reduced()?200:900)
  for(const e of s.events){
    view.effect(e,reduced())
    audio.play(e.type==='kill'?e.kind==='whale'?'whale':'kill':e.type==='wave'?R.waveOf(e.n).some(([k])=>k==='whale')?'boss':'wave':SOUND[e.type])
    if(e.type==='zap')notify(t('포탑이 감전됐어요. 로봇이 고치러 가요.','A turret is down. A robot is on its way.'))
    if(e.type==='wave')keep(R.pack({...s,crystals:s.crystals-e.bonus,timer:e.timer>0?e.timer:null})) // Leaving comes back to the moment before the start, without the bonus for it.
    if(e.type==='leak'&&s.core&&performance.now()>leakEnd){leakEnd=performance.now()+1500;notify(t(`정제로가 공격받았어요. 내구도 ${s.core}`,`The refinery was hit. ${s.core} left`))}
    if(e.type==='done')dirty=true
    if(e.type==='clear'){
      dirty=true;notify(t(`${e.n+1}웨이브 방어 · 수정 +${e.pay} · 가스 +${e.gas}`,`Wave ${e.n+1} cleared · +${e.pay} crystals · +${e.gas} gas`),false,3400)
      if(!prefs.timed)s.timer=null
      save.record(s.map,s.level,s.wave,s.phase==='won'?R.stars(s.level,s.core):0)
      if(s.phase==='prep')save.data.past=[R.pack({...s,timer:null}),...save.data.past].slice(0,BACK+1)
    }
    if(e.type==='won'){ // The endless waves can be resumed even if the page is closed now.
      const on=R.pack({...s,endless:true,timer:null});save.data.past=[on];keep(on);audio.play('won');soon(true)
    }
    if(e.type==='lost'){audio.play('lost');soon(false)}
  }
  s.events.length=0
}
// ---- dialogs
function home(){$('langHome').append($('language'));$('privacy').append(box)}
function show(body,kind){
  home()
  $('panelBody').innerHTML=body;panel.dataset.kind=kind;$('panelExtra').replaceChildren(...(kind==='menu'?[$('language'),box]:[]))
  if(!panel.open)panel.showModal()
  refresh()
}
const check=(id,label)=>`<label class="toggle"><span>${label}</span><input type="checkbox" data-pref="${id}" ${prefs[id]?'checked':''}></label>`
function guide(){
  const names=N.turretNames(),notes=N.turretNotes(),foes=N.foeNames(),about=N.foeNotes(),sizes=N.sizeNames()
  const keys=[['1–6',t('포탑 고르기','Choose a turret')],[t('방향키, Enter','Arrows, Enter'),t('칸 옮기기, 짓기와 고르기','Move, build and select')],['N',t('웨이브 시작','Start the wave')],['U, Q / E',t('강화, 특화 고르기','Upgrade, choose a specialization')],['T / X',t('먼저 쏠 적 / 철거(두 번)','Target / sell (twice)')],['P / F',t('멈춤 / 빠르기','Pause / speed')],['Esc',t('취소, 메뉴','Cancel, menu')]]
  return `<details><summary>${t('하는 법','How to play')}</summary><div class="guide"><p>${t('로봇은 명령을 받은 순서대로 날아가서 짓고 강화해요. 적을 격추하거나 웨이브를 막으면 수정과 가스를 받아요. 수정으로는 포탑을, 가스로는 연구와 특화를 해요. 특화는 그 탄의 연구가 3단계일 때 열려요. 카운트다운이 끝나기 전에 시작하면 남은 시간만큼 수정을 더 받아요.','Robots take your orders in turn. Kills and cleared waves pay crystals and gas. Crystals buy turrets, gas buys research and specializations. A specialization opens when its ammunition reaches research level 3. Start a wave before the countdown ends to earn extra crystals.')}</p></div></details>
  <details><summary>${t('포탑과 상성','Turrets and matchups')}</summary><div class="guide">${R.KINDS.map(k=>`<div>${turretPic(k,52)}<p><b>${names[k]}</b><small>${notes[k]}</small></p></div>`).join('')}</div></details>
  <details><summary>${t('하늘바다의 적','Creatures')}</summary><div class="guide">${Object.keys(R.FOES).map(k=>`<div>${foePic(k,48)}<p><b>${foes[k]} · ${sizes[R.FOES[k].size]}</b><small>${about[k]}</small></p></div>`).join('')}</div></details>
  <details><summary>${t('키보드','Keyboard')}</summary><div class="guide">${keys.map(([k,v])=>`<div style="grid-template-columns:110px 1fr"><b>${k}</b><span>${v}</span></div>`).join('')}</div></details>`
}
function menu(){
  if(R.ended(s))return
  closing=null;armed=''
  show(`<h2 id="panelTitle">${t('멈춤','Paused')}</h2><div class="row"><button type="button" class="action" data-go="back">${t('계속하기','Continue')}</button><button type="button" data-go="again">${t('처음부터','Restart')}</button><button type="button" data-go="leave">${t('나가기','Leave')}</button></div><p id="leaveNote" style="margin:10px 0 6px">${s.phase==='fight'?t('웨이브 도중에 나가면 이 웨이브의 준비 단계부터 이어져요.','Leave now and you resume just before this wave.'):t('나가도 지금 상태에서 이어 할 수 있어요.','You can leave and resume from here.')}</p>
  ${check('sound',t('소리','Sound'))}<label class="toggle"><span>${t('음량','Volume')}</span><input type="range" min="0" max="100" data-pref="volume" value="${prefs.volume}"></label>${check('motion',t('화면 흔들림과 구름 움직임','Screen shake and drifting clouds'))}${check('timed',t('카운트다운 뒤 자동 시작','Start waves after a countdown'))}${guide()}`,'menu')
}
function result(won){
  const stars=won?R.stars(s.level,s.core):0,fresh=s.wave>bestBefore,far=save.data.past.at(-1)?.wave??s.wave
  armed=''
  show(`${won?`<div class="stars" role="img" aria-label="${t(`별 ${stars}개`,`${stars} stars`)}">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></div>`:''}<h2 id="panelTitle">${won?t('갑판을 지켜 냈어요','The deck stands'):t('정제로가 멈췄어요','The refinery is down')}</h2>
  <p>${won?t('하늘바다 떼가 물러갔어요. 이대로 끝없이 몰려오는 떼를 막아 볼 수도 있어요.','The swarm has turned away. You can also stay and face an endless one.'):t(`${s.wave+1}웨이브에서 뚫렸어요. 이 웨이브를 준비하면서 수정을 쓰기 전으로 돌아가 다시 막을 수 있어요.`,`Wave ${s.wave+1} broke through. You can go back to before you spent anything on it and try again.`)}</p>
  <div class="score"><span>${t('막은 웨이브','Waves cleared')}<b>${s.wave}</b></span><span>${t('격추','Kills')}<b>${s.kills}</b></span><span>${fresh?t('새 기록','New best'):t('최고 기록','Best')}<b>${Math.max(bestBefore,s.wave)}</b></span></div>
  <div class="row">${won?`<button type="button" class="action" data-go="endless">${t('계속 막기','Keep defending')}</button>`:`<button type="button" class="action" data-go="retry">${t('이 웨이브 다시','Retry this wave')}</button>${far<s.wave?`<button type="button" data-go="rewind">${t(`${far+1}웨이브로 돌아가기`,`Back to wave ${far+1}`)}</button>`:''}`}<button type="button" data-go="again">${t('처음부터','Start over')}</button><button type="button" data-go="leave">${t('갑판 고르기','Choose a deck')}</button></div>`,won?'won':'lost')
}
$('panelBody').onclick=e=>{
  const go=e.target.closest('[data-go]')?.dataset.go;if(!go)return
  if(go==='again'&&armed!=='again'){armed='again';put(e.target.closest('button'),t('정말 처음부터?','Really restart?'));return}
  closing=go;panel.close()
}
$('panelBody').oninput=e=>{
  const id=e.target.dataset.pref;if(!id)return
  prefs[id]=e.target.type==='checkbox'?e.target.checked:+e.target.value
  if(id==='timed'&&!prefs.timed&&s)s.timer=null
  save.write();audio.enable();audio.volume()
}
panel.oncancel=e=>{if(panel.dataset.kind!=='menu')e.preventDefault()}
panel.onclose=()=>{
  home()
  const go=closing,{map,level}=s??pick;closing=null;armed=''
  if(go==='leave')return leave()
  if(go==='again')return enter(R.fresh({map,level,seed:(Math.random()*2**31)|0}))
  if(go==='retry'||go==='rewind'){
    const past=go==='rewind'?save.data.past.slice(-1):save.data.past,run=R.unpack(past[0]??save.data.run)
    return run?enter(run,past):leave()
  }
  if(go==='back')paused=false
  if(go==='endless'){R.goOn(s);checkpoint()}
  else if(s&&R.ended(s))return result(s.phase==='won') // A browser may close the result on a second Escape.
  refresh();canvas.focus({preventScroll:true})
}

function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.min(.1,(now-last)/1000||0);last=now
  if(!s||!loaded||!play())return
  if(running()){
    debt+=dt*speed
    while(debt>=R.DT&&!R.ended(s)){
      for(const list of [s.foes,s.robots,s.shots])for(const o of list){o.px=o.x;o.py=o.y}
      R.step(s,speed);drain();debt-=R.DT
    }
    if(dirty&&s.phase==='prep')checkpoint()
  }
  const seen=cursor&&(tool||hand!=='touch')?cursor:null
  view.draw(s,{tool,cursor:seen,good:seen&&R.canPlace(s,seen.x,seen.y)&&(!tool||s.crystals>=R.TURRETS[tool].cost),picked:chosen(),blend:running()?debt/R.DT:1,paused:!running(),reduced:reduced(),speed},dt)
  refresh()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s&&play()&&!panel.open){paused=true;refresh()}})
addEventListener('pagehide',()=>checkpoint())

$('privacy').append(box)
language(()=>{
  for(const [id,label] of [['menu',t('메뉴','Menu')],['pause',t('멈춤','Pause')],['speed',t('빠르기','Speed')],['scene',t('갑판','Deck')],['coreStat',t('정제로 내구도','Refinery health')],['crystalStat',t('수정','Crystals')],['gasStat',t('가스','Gas')]])$(id).setAttribute('aria-label',label)
  for(const id of ['coreStat','crystalStat','gasStat']){$(id).setAttribute('role','group');$(id).title=$(id).getAttribute('aria-label')}
  drawTitle();put($('notice'),'')
  if(s){if(panel.open){panel.dataset.kind==='menu'?menu():result(panel.dataset.kind==='won');$('language').focus()}refresh()}
})
view.ready().then(()=>{loaded=true;if(play())put($('notice'),'')},()=>{failed=true;if(panel.open){closing='leave';panel.close()}else if(play())leave();drawTitle()})
requestAnimationFrame(frame)
