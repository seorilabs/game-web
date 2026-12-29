import {t} from '../../assets/language.mjs'
import {cell,stats,rank,troops,roster,lords,slots,suggested,rosters} from './army.mjs'
import {bonds,distance} from './battle.mjs'
import {name,bondName,skill,tactic} from './words.mjs'

export const button=(id,words,cls='')=>`<button id="${id}" class="${cls}">${words}</button>`
export function fig(id){
 const idx=Object.keys(roster).indexOf(id),cols=idx<23?4:3,n=idx<23?idx%12:idx-23
 return `<span aria-hidden="true" class="figure ${idx<12?'':idx<23?'more':'extra'}" style="--x:${(n%cols)*100/(cols-1)}%;--y:${Math.floor(n/cols)*(cols===4?50:100)}%"></span>`
}
const stars=p=>'★'.repeat(rank(p.n))
export function details(p){
 const {hp,attack,range}=stats(p)
 return `<b>${name(p.id)} ${troops.includes(p.id)?'':stars(p)}</b> <span>♥${hp} ⚔${attack}${p.id==='cross'?'×3':''} · ${t('사거리','Range')} ${range}</span><p>${skill(p.id)}</p>`
}
function shortName(id){
 const full=name(id)
 return full.includes(' ')?full.split(' ').map(word=>word[0]).join(''):full.slice(0,3)
}
export function grid(units,selected,game,focus,live){
 const board=new Map(units.filter(q=>q.hp!==0&&q.pos<100).map(p=>[p.pos,p]))
 const legal=game?.phase==='prepare'&&selected&&!selected.side
 const active=selected?.pos, goal=legal&&active==null?suggested(game,selected.id):active
 const range=selected?stats(selected).range:0
 const friends=bonds(units.filter(p=>!p.side&&p.hp!==0),0)
 const rivals=bonds(units.filter(p=>p.side&&p.hp!==0),1)
 return Array.from({length:100},(_,pos)=>{
  const p=board.get(pos),row=Math.floor(pos/10),soldier=p&&troops.includes(p.id),side=p?.side
  const classes=['tile', (row+pos)%2&&'dark', row===3&&'edge1',row===6&&'edge2',row>=4&&row<=5&&'buffer',
   legal&&pos>=60&&!p&&'open',active===pos&&'active',pos===goal&&active==null&&'goal',
   range&&goal<100&&pos!==goal&&distance(pos,goal)<=range&&'reach',
   p&&'occupied', side&&'foe',soldier&&'troop',board.has(pos+10)&&'above',board.has(pos-10)&&'touching',
   p&&!live&&(side?rivals:friends).includes(p.id)&&'linked',p?.shield&&'shielded']
  const label=cell(pos)+(p?' '+(side?t('적 ','Enemy '):t('아군 ','Ally '))+name(p.id)+' '+(live?p.hp:soldier?'':stars(p)):'')
  const unit=p?fig(p.id)+(live?`<i class="hp"><i style="width:${100*p.hp/p.max}%"></i></i>${p.shield?'<small class="shield">'+p.shield+'</small>':''}`:
    soldier?'':`<span class="name">${name(p.id)}${p.n>=3?' '+stars(p):''}</span>`):''
  return `<button class="${classes.filter(Boolean).join(' ')}" tabindex="${focus===pos?0:-1}" data-pos="${pos}" data-label="${p?shortName(p.id):''}" aria-label="${label}" title="${label}">${unit}</button>`
 }).join('')
}
export function choice(lord,selected,best){
 return `<div class="welcome"><small>◆　${t('삼국지 원정','CAMPAIGN')}　◆</small>
 <h2>${t('군주를 선택하세요','Choose your ruler')}</h2>
 <p>${t('장수와 병사로 진을 짜고 여덟 전장을 돌파하세요.','Assemble your army and conquer eight battlefields.')}</p></div>
 <div class="lords">${lords.map(id=>`<button data-lord="${id}" aria-pressed="${id===lord}">${fig(id)}${name(id)}</button>`).join('')}</div>
 <div class="info">${selected?details(selected):`<b>${bondName(lord)}</b><p>${tactic(lord)}</p>`}</div>
 <div class="best">${best?t('최고','Best')+' '+Math.floor(best/4)+' / 8':t('장수 25명　·　병종 4종','25 commanders　·　4 troop types')}</div>`
}
export function bench(s){
 return `<div class="bench"><small>${t('대기','Bench')}</small>${[100,101,102].map(n=>{
  const p=s.army.find(a=>a.pos===n)
  return `<button data-pos="${n}" aria-label="${t('대기','Reserve')} ${n-99} ${p?name(p.id):''}">${p?fig(p.id)+name(p.id):'＋'}</button>`
 }).join('')}</div>`
}
const coin='<span class="coin" aria-hidden="true">◈</span>'
export function shop(s,tab,selected,hint){
 const [max,total]=slots(s.stage),count=s.army.filter(p=>troops.includes(p.id)).length
 const full=s.army.filter(p=>p.pos<100).length-count>=max
 const link=bonds(s.army,0)
 const heroes=tab==='generals'
 const cards=heroes?s.shop:troops
 const isTroop=troops.includes(selected?.id)
 let action='',text=''
 if(selected){
  const owned=s.army.find(p=>p.id===selected.id)
  if(selected.buy&&owned){
   const after={...owned,n:owned.n+1},st=stats(after)
   text=`${name(owned.id)} ${owned.n+1}/5　${stars(after)}　♥${stats(owned).hp} → ${st.hp}　⚔${stats(owned).attack} → ${st.attack}`
   action=button('upgrade',t('강화','Upgrade')+' '+coin+'2','gold')
  }else if(selected.buy||selected.troop){
   text=selected.buy&&full?t('출진 정원이 찼어요. 대기석을 선택하세요.','Army full. Select an empty reserve slot.'):t('아래 네 줄에서 자리를 고르세요.','Choose a tile in your four rows.')
  }else if(!selected.side&&selected.id!==s.lord)action=button('sell',isTroop?t('회수','Recall'):t('방출 +1','Sell +1'))
 }else if(count<total&&heroes)text=t('병사 탭에서 빈자리를 무료로 채우세요.','Open Troops to fill vacant slots for free.')
 else if(count===total&&(full||s.gold<2))text=t('진형을 조정하거나 출진하세요.','Adjust your formation or start the battle.')
 else text=heroes?t('장수를 고르고 빛나는 칸에 놓으세요.','Pick a general, then a glowing tile.'):t('한 종류당 3명까지 무료로 배치합니다.','Deploy up to three of each type for free.')
 const available=rosters[s.lord].slice(1).some(id=>!s.shop.includes(id)&&!s.army.some(p=>p.id===id&&p.n===5))
 return `<div class="tabs">
 <button id="generals" aria-pressed="${heroes}">${t('장수','Heroes')}</button>
 <button id="troops" aria-pressed="${!heroes}">${t('병사','Troops')}</button>
 ${heroes?`<button id="roll" ${s.gold&&available?'':'disabled'}>⟳ ${t('교체','Roll')} ${coin}1</button>`:`<button id="fill" ${count===total?'disabled':''}>${t('자동 충원','Auto-fill')}</button>`}</div>
 <div class="cards ${heroes?'':'four'}">${cards.map(id=>{
  if(!id)return '<div class="sold">✓</div>'
  const n=s.army.find(p=>p.id===id)?.n,locked=id==='horse'&&s.stage<2?2:id==='cross'&&s.stage<3?3:0
  const amount=s.army.filter(p=>p.id===id).length
  const subtitle=heroes?(n?`+${n} · `:'')+coin+'2':locked?t(locked+'전부터','Stage '+locked):amount+'/3'
  return `<button data-${heroes?'buy':'troop'}="${id}" aria-pressed="${selected?.id===id&&selected.pos==null}" ${locked?'disabled':''}>${fig(id)}<span>${name(id)}</span><small>${subtitle}</small></button>`
 }).join('')}</div>
 ${heroes?bench(s):''}
 <div class="info" aria-live="polite">
 ${selected?details(selected):`<button id="bond" class="bond">${link.length?'◆':'◇'} ${bondName(s.lord)}　ⓘ</button><p class="explain">${tactic(s.lord)}</p>`}
 <div class="prompt">${hint||text}</div>
 ${selected?`<div class="tools">${action}${button('cancel',t('취소','Cancel'))}</div>`:''}</div>`
}
export function results(s){
 const {won,timeout,first,top}=s.outcome
 const end=s.phase==='end'
 return `<div class="welcome"><small>◆　${s.stage} / 8　◆</small>
 <h2>${end?(won?t('천하 통일','Campaign won'):t('원정 종료','Campaign over')):won?t('승리','Victory'):t('패배','Defeat')}</h2>
 <p>${end?t('돌파한 전장 ','Stages cleared ')+(s.stage-Number(!won))+'/8':(won?'':'♥ −1　')+coin+' +'+s.income}</p></div>
 <div class="info">${timeout?`<b>${t('시간 초과','Time up')}</b>`:''}
 ${first?`<p>${t('첫 전사','First loss')} · ${name(first.id)}${first.by?'　← '+name(first.by):''}</p>`:''}
 ${top?`<p>${t('최다 피해','Most damage')} · ${name(top.id)} ${top.damage}</p>`:''}
 <p>${end?t('새 원정에서 다른 군주와 진형을 시도해 보세요.','Start a new campaign with a different ruler or formation.'):
   won?t('다음 전투에서 모두 체력을 회복합니다.','Your army returns at full health.'):
   s.stage===1?t('보병을 앞에 세워 궁병을 지키세요.','Place infantry in front of your archer.'):
   t('기병을 옆에 놓거나 보병으로 사수를 보호해 보세요.','Try cavalry on the flank or infantry in front of your archers.')}</p></div>`
}
