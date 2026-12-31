import {range} from './common-art.mjs'

export const DAYS=30
export const LOAN=5500
const DEBT=.1,SAVE=.05,ROOM=100,EXTRA=20
// Name, low and high price. Each village sells about three in four on a given day.
export const goods=[
  ['송로버섯','Truffles',14000,30000],
  ['산삼','Ginseng',5000,14000],
  ['꿀','Honey',1200,4200],
  ['단풍 시럽','Maple syrup',600,1900],
  ['잣','Pine nuts',300,900],
  ['밤','Chestnuts',120,450],
  ['산딸기','Berries',30,150],
  ['솔방울','Pinecones',8,45]
]
// Oak Hill has the owl bank. Every other village always sells its own goods cheaper.
export const towns=[
  ['참나무 언덕','Oak Hill',null],
  ['버섯 골짜기','Mushroom Hollow',0],
  ['약초 비탈','Herb Slope',1],
  ['벌집 들판','Hive Meadow',2],
  ['단풍 계곡','Maple Valley',3],
  ['잣나무 숲','Pine Grove',4]
]
const dear=[
  ['요리사 오소리들이 송로버섯을 찾아 몰려왔어요! 값이 치솟았어요.','Badger chefs are hunting for truffles! Prices soared.'],
  ['감기 걸린 곰들이 산삼을 찾아요! 값이 치솟았어요.','Bears with colds want wild ginseng! Prices soared.'],
  ['꿀단지가 빈 곰들이 줄을 섰어요! 꿀 값이 치솟았어요.','Bears ran out of honey and are lining up! Prices soared.'],
  ['팬케이크 잔치가 열렸어요! 단풍 시럽 값이 치솟았어요.','A pancake party is on! Maple syrup prices soared.'],
  ['다람쥐들이 겨울 준비로 잣을 사들여요! 값이 치솟았어요.','Squirrels are stocking up for winter! Pine nut prices soared.'],
  ['군밤 축제가 열렸어요! 밤 값이 치솟았어요.','A roasted chestnut festival is on! Prices soared.'],
  ['잼 대회가 열렸어요! 산딸기 값이 치솟았어요.','A jam contest is on! Berry prices soared.'],
  ['모두 땔감을 찾아요! 솔방울 값이 치솟았어요.','Everyone wants kindling! Pinecone prices soared.']
]
const cheap=[
  ['멧돼지가 송로버섯을 잔뜩 캐냈어요! 값이 뚝 떨어졌어요.','Boars dug up heaps of truffles! Prices crashed.'],
  ['약초꾼이 산삼 밭을 찾았어요! 값이 뚝 떨어졌어요.','An herb hunter found a ginseng patch! Prices crashed.'],
  ['벌들이 꿀을 넘치게 모았어요! 꿀 값이 뚝 떨어졌어요.','The bees made too much honey! Prices crashed.'],
  ['단풍나무 수액이 콸콸 나와요! 시럽 값이 뚝 떨어졌어요.','The maples are flowing! Syrup prices crashed.'],
  ['잣송이가 한꺼번에 벌어졌어요! 잣 값이 뚝 떨어졌어요.','Cones burst open everywhere! Pine nut prices crashed.'],
  ['밤송이가 우수수 벌어졌어요! 밤 값이 뚝 떨어졌어요.','Chestnut burrs popped everywhere! Prices crashed.'],
  ['산딸기가 풍년이에요! 값이 뚝 떨어졌어요.','A bumper berry crop! Prices crashed.'],
  ['센 바람에 솔방울이 우수수 떨어졌어요! 값이 뚝 떨어졌어요.','A big wind dropped the pinecones! Prices crashed.']
]

export const icons=[
  // Truffle, ginseng, honey, maple syrup, pine nuts, chestnut, berries, pinecone.
  '<circle cx="16" cy="18" r="10" fill="#4a3328"/><circle cx="10" cy="12" r="4" fill="#4a3328"/><circle cx="21" cy="10" r="4.5" fill="#4a3328"/><circle cx="25" cy="19" r="3.5" fill="#4a3328"/><path d="M11 19h2M17 14h2M18 22h2M13 24h1" stroke="#8a6a52" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M16 13Q22 14 20 22L22 29M18 22 14 29M16 13Q10 15 12 22L9 27" stroke="#c99a5c" stroke-width="3.5" stroke-linecap="round" fill="none"/><ellipse cx="16" cy="15" rx="5" ry="4" fill="#e8c58f"/><path d="M16 11V4M16 6L10 3M16 6L22 3" stroke="#3f8a45" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="3.5" r="2.4" fill="#d9483b"/>',
  '<rect x="7" y="9" width="18" height="19" rx="6" fill="#f0b62a"/><rect x="9" y="5" width="14" height="6" rx="2" fill="#8a5a34"/><path d="M11 17h10" stroke="#fff1a0" stroke-width="3" stroke-linecap="round"/><path d="M23 15q3 2 0 6" stroke="#c98a12" stroke-width="2" fill="none"/>',
  '<path d="M13 4h6v5l4 5v14H9V14l4-5Z" fill="#c8642a"/><rect x="12.5" y="2" width="7" height="4" rx="1.5" fill="#6b3a1b"/><path d="M16 15l1.5 3 3-1-1 3 2 1-3 1 .5 3-3-2-3 2 .5-3-3-1 2-1-1-3 3 1Z" fill="#ffd58a"/>',
  '<g fill="#efd9a7" stroke="#b08850" stroke-width="1.6"><path d="M9 20q-3-7 2-9 4 4-2 9Z"/><path d="M17 17q-3-7 2-9 4 4-2 9Z"/><path d="M15 27q-3-7 2-9 4 4-2 9Z"/><path d="M23 25q-3-7 2-9 4 4-2 9Z"/></g>',
  '<path d="M16 5Q27 12 25 22Q22 28 16 28Q10 28 7 22Q5 12 16 5Z" fill="#8a4a22"/><path d="M7.5 22Q16 26 24.5 22Q23 28 16 28Q9 28 7.5 22Z" fill="#e3c08e"/><path d="M12 11q3-3 6 0" stroke="#b97a4a" stroke-width="2" fill="none" stroke-linecap="round"/>',
  '<path d="M16 8Q20 2 26 4Q22 9 16 8Z" fill="#3f8a45"/><circle cx="11" cy="18" r="6" fill="#d9483b"/><circle cx="21" cy="17" r="6" fill="#c8323b"/><circle cx="16" cy="25" r="6" fill="#e0573f"/><path d="M9 16h1M20 15h1M15 23h1" stroke="#ffd0c4" stroke-width="2" stroke-linecap="round"/>',
  '<ellipse cx="16" cy="17" rx="9" ry="12" fill="#9a6634"/><path d="M8 12q8 4 16 0M7.5 18q8.5 4 17 0M9 24q7 4 14 0M16 5v24" stroke="#5e3a1a" stroke-width="1.8" fill="none"/>'
]
export const acorn='<ellipse cx="16" cy="20" rx="8" ry="9" fill="#d99a44"/><path d="M6 15Q16 4 26 15Z" fill="#7a4f2a"/><path d="M16 8V3" stroke="#7a4f2a" stroke-width="3" stroke-linecap="round"/><path d="M12 19q1 5 4 6" stroke="#f2c47c" stroke-width="2" fill="none" stroke-linecap="round"/>'
const icon=art=>`<svg viewBox="0 0 32 32" aria-hidden="true">${art}</svg>`
const place=i=>icon(i?icons[towns[i][2]]:acorn)
const fox=`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 18L38 40 62 40 78 18 76 56Q70 80 50 84Q30 80 24 56Z" fill="#e07a2f"/>
  <path d="M28 26L36 40M72 26L64 40" stroke="#5a2e14" stroke-width="4" stroke-linecap="round"/>
  <path d="M28 58Q40 60 50 84Q60 60 72 58Q66 76 50 84Q34 76 28 58Z" fill="#fff6e8"/>
  <path d="M34 50L46 54M66 50L54 54" stroke="#22303a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="50" cy="76" rx="5" ry="3.5" fill="#22303a"/><path d="M30 36L62 30" stroke="#4b6bb3" stroke-width="7" stroke-linecap="round"/></svg>`
const beaver=`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="60" width="62" height="20" rx="5" fill="#c98f4c" stroke="#8a5a34" stroke-width="3"/>
  <circle cx="22" cy="84" r="9" fill="#fff6e0" stroke="#6b3a1b" stroke-width="4"/><circle cx="56" cy="84" r="9" fill="#fff6e0" stroke="#6b3a1b" stroke-width="4"/>
  <ellipse cx="78" cy="56" rx="16" ry="22" fill="#8a5a34"/><circle cx="76" cy="30" r="14" fill="#9a6a40"/><circle cx="66" cy="20" r="4" fill="#7a4f2a"/><circle cx="86" cy="20" r="4" fill="#7a4f2a"/>
  <circle cx="71" cy="28" r="2.6" fill="#22303a"/><circle cx="82" cy="28" r="2.6" fill="#22303a"/><ellipse cx="76.5" cy="35" rx="4" ry="3" fill="#3a2a22"/>
  <rect x="73" y="38" width="7" height="6" rx="1.5" fill="#fffef2"/><path d="M40 60V38h12" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`

const fmt=n=>(Math.round(n)||0).toLocaleString('en-US')
export const held=s=>s.cargo.reduce((a,b)=>a+b,0)
export const worth=s=>s.cash+s.bank-s.debt
const pick=list=>list[Math.floor(Math.random()*list.length)]
const name=(t,i)=>t(goods[i][0],goods[i][1])
const town=(t,i)=>t(towns[i][0],towns[i][1])
const days=(t,s)=>t(`${s.day} / ${DAYS}일`,`Day ${s.day} / ${DAYS}`)
const acorns=(t,n)=>t(`도토리 ${fmt(n)}개`,`${fmt(n)} acorn${n===1?'':'s'}`)
const pieces=(t,n)=>t(`${fmt(n)}개`,fmt(n))
const btn=(act,text,cls='',more='')=>`<button type="button" data-act="${act}" class="${cls}" ${more}>${text}</button>`

// Today's prices. A missing good is not bought or sold here today. At least four are on sale.
function market(s,quiet){
  const local=towns[s.at][2]
  const shut=goods.map((_,i)=>i!==local&&Math.random()<.25)
  while(shut.filter(x=>!x).length<4) shut[shut.indexOf(true)]=false
  s.prices=goods.map(([,,lo,hi],i)=>{
    if(shut[i]) return null
    const price=lo+Math.floor(Math.random()*(hi-lo+1))
    return i===local?Math.round(price*.75):price
  })
  if(quiet||Math.random()>=.3) return
  const open=s.prices.flatMap((p,i)=>p===null?[]:[i])
  const i=pick(open),up=Math.random()<.5,k=2+Math.random()*2
  s.prices[i]=Math.max(1,Math.round(up?s.prices[i]*k:s.prices[i]/k))
  s.news.push(up?dear[i]:cheap[i])
}
// One thing at most happens on the road. Foxes come for fuller carts.
function road(s){
  const load=held(s),r=Math.random()
  const fox=load?.06+.16*load/s.room:0
  if(r<fox){
    s.event={kind:'fox',toll:Math.max(100,Math.round(s.cash*.2/10)*10)}
    return
  }
  if(r<fox+.08){
    if(s.cash<300) return
    const lost=Math.round(s.cash*(.1+Math.random()*.15))
    s.cash-=lost
    s.news.push([`까치가 지갑에서 도토리 ${fmt(lost)}개를 물고 날아갔어요! 은행에 맡긴 도토리는 무사해요.`,`A magpie flew off with ${fmt(lost)} acorns from your purse! Savings in the bank are safe.`])
    return
  }
  if(r<fox+.16){
    const i=2+Math.floor(Math.random()*6),n=Math.min(s.room-load,2+Math.floor(Math.random()*7))
    if(n<1) return
    s.cargo[i]+=n
    s.news.push([`길가에 떨어진 ${goods[i][0]} ${n}개를 주웠어요.`,`Found by the road: ${goods[i][1].toLowerCase()} ×${n}.`])
    return
  }
  if(r<fox+.23&&s.room<200){
    const price=Math.round((900+400*(s.room-ROOM)/EXTRA+Math.random()*600)/10)*10
    if(s.cash>=price) s.event={kind:'cart',price}
  }
}
function travel(s,i){
  s.day++
  s.at=i
  s.good=null
  s.debt=Math.round(s.debt*(1+DEBT))
  s.bank=Math.round(s.bank*(1+SAVE))
  s.news=[]
  road(s)
  market(s)
  s.view=s.event?'event':'market'
  s.focus=s.event?'.choices button:enabled':'.good:enabled'
}
// Losing goods keeps the average price paid for the rest.
function drop(s,i,n){
  if(!n) return
  s.paid[i]=Math.round(s.paid[i]*(s.cargo[i]-n)/s.cargo[i])
  s.cargo[i]-=n
}
function resolve(s,a){
  const e=s.event
  if(e.kind==='fox'){
    if(a==='pay'&&s.cash>=e.toll){
      s.cash-=e.toll
      s.news.unshift([`여우 패거리에게 통행료 도토리 ${fmt(e.toll)}개를 냈어요.`,`You paid the fox gang a toll of ${fmt(e.toll)} acorns.`])
    } else if(a==='run'){
      if(Math.random()<.55) s.news.unshift(['여우 패거리를 따돌렸어요!','You gave the fox gang the slip!'])
      else {
        let lost=0
        s.cargo.forEach((n,i)=>{ const k=Math.ceil(n/3); lost+=k; drop(s,i,k) })
        s.news.unshift([`도망치다 짐 ${fmt(lost)}개를 떨어뜨렸어요.`,`You dropped ${fmt(lost)} goods while running away.`])
      }
    } else return
  } else if(a==='take'&&s.cash>=e.price){
    s.cash-=e.price
    s.room+=EXTRA
    s.news.unshift([`큰 수레를 샀어요. 짐칸이 ${s.room}칸이 됐어요.`,`You bought a bigger cart. It now holds ${s.room}.`])
  } else if(a!=='skip') return
  s.event=null
  s.view='market'
  s.focus='.good:enabled'
}

// The largest amount the current trade or bank form allows.
export function limit(s){
  const p=s.prices[s.good]
  return {buy:()=>Math.min(Math.floor(s.cash/p),s.room-held(s)),sell:()=>s.cargo[s.good],
    repay:()=>Math.min(s.cash,s.debt),borrow:()=>LOAN-s.loan,deposit:()=>s.cash,withdraw:()=>s.bank}[s.side]()
}
const steps={trade:[1,10],bank:[100,1000]}
// With nothing to confirm, focus waits on the chosen tab instead of a disabled button.
const ready=s=>s.qty?'[data-act="ok"]':'.tabs .on'
function open(s,view,side){
  s.view=view
  s.side=side
  s.qty=limit(s)
  s.focus=ready(s)
}
function settle(s){
  const n=Math.min(s.qty,limit(s)),g=s.good,p=s.prices[g]
  if(n<1) return
  if(s.side==='buy'){
    s.cash-=n*p
    s.cargo[g]+=n
    s.paid[g]+=n*p
    s.note=[`${goods[g][0]} ${n}개를 샀어요. 도토리 ${fmt(n*p)}개를 냈어요.`,`${goods[g][1]}: bought ${fmt(n)} for ${fmt(n*p)} acorns.`]
  } else if(s.side==='sell'){
    drop(s,g,n)
    s.cash+=n*p
    s.note=[`${goods[g][0]} ${n}개를 팔아 도토리 ${fmt(n*p)}개를 받았어요.`,`${goods[g][1]}: sold ${fmt(n)} for ${fmt(n*p)} acorns.`]
  } else if(s.side==='repay'){
    s.cash-=n
    s.debt-=n
    // Repayments cut the borrowed principal first, so they can always be borrowed back.
    s.loan=Math.max(0,s.loan-n)
    s.note=s.debt?[`빚을 도토리 ${fmt(n)}개 갚았어요.`,`You repaid ${fmt(n)} acorns.`]:['빚을 모두 갚았어요!','Your debt is fully paid!']
  } else if(s.side==='borrow'){
    s.cash+=n
    s.debt+=n
    s.loan+=n
    s.note=[`도토리 ${fmt(n)}개를 빌렸어요.`,`You borrowed ${fmt(n)} acorns.`]
  } else if(s.side==='deposit'){
    s.cash-=n
    s.bank+=n
    s.note=[`도토리 ${fmt(n)}개를 맡겼어요.`,`You deposited ${fmt(n)} acorns.`]
  } else {
    s.cash+=n
    s.bank-=n
    s.note=[`도토리 ${fmt(n)}개를 찾았어요.`,`You withdrew ${fmt(n)} acorns.`]
  }
  if(s.view==='trade'){
    s.view='market'
    s.focus=`[data-pick="${g}"]`
    return
  }
  // A second press must not move the rest of the money: choose an amount again.
  s.qty=0
  s.focus=ready(s)
}
function finish(s){
  s.score=worth(s)
  s.phase=s.score>=0?'won':'lost'
  s.view='ledger'
}

function create(){
  const s={phase:'running',day:1,at:0,cash:2000,debt:LOAN,loan:LOAN,bank:0,room:ROOM,score:0,
    cargo:goods.map(()=>0),paid:goods.map(()=>0),prices:[],news:[],note:null,
    view:'market',good:null,side:'buy',qty:0,event:null,focus:null}
  market(s,true)
  return s
}
function move(s,a,i){
  s.note=null
  s.focus=null
  if(s.phase!=='running') return
  if(s.view==='event'){ resolve(s,a); return }
  if(a==='back'&&s.view!=='market'){
    s.focus={bank:'[data-act="bank"]',travel:'[data-act="go"]'}[s.view]??`[data-pick="${s.good}"]`
    s.view='market'
    return
  }
  if(s.view==='market'){
    if(a==='pick'&&Number.isInteger(i)&&s.prices[i]!=null){
      s.good=i
      open(s,'trade',s.cargo[i]?'sell':'buy')
    }
    if(a==='bank'&&s.at===0) open(s,'bank',s.debt&&s.cash?'repay':s.cash?'deposit':s.bank?'withdraw':'borrow')
    if(a==='go'&&s.day<DAYS){ s.view='travel'; s.focus='.town:enabled' }
    if(a==='finish'&&s.day>=DAYS) finish(s)
    return
  }
  if(s.view==='travel'){
    if(a==='pick'&&Number.isInteger(i)&&towns[i]&&i!==s.at) travel(s,i)
    return
  }
  const tabs=s.view==='trade'?['buy','sell']:['repay','borrow','deposit','withdraw']
  if(tabs.includes(a)){ s.side=a; s.qty=limit(s); return }
  const [small,big]=steps[s.view],delta={minus:-small,plus:small,'minus-big':-big,'plus-big':big}[a]
  if(delta) s.qty=Math.max(0,Math.min(limit(s),s.qty+delta))
  if(a==='max') s.qty=limit(s)
  // A step that reaches its end turns itself off, so focus moves on.
  if(a==='max'||delta>0&&s.qty>=limit(s)||delta<0&&!s.qty) s.focus=ready(s)
  if(a==='ok') settle(s)
}

function purse(s,t){
  const cell=(label,value,cls='')=>`<div class="${cls}"><dt>${label}</dt><dd>${value}</dd></div>`
  // Millions need two columns with the label beside the number.
  const long=Math.max(s.cash,s.debt,s.bank)>=1e6
  return `<dl class="purse${long?' long':''}">${cell(t('지갑','Purse'),fmt(s.cash))}${cell(t('빚','Debt'),fmt(s.debt),s.debt?'owe':'')}
    ${cell(t('은행','Bank'),fmt(s.bank))}${cell(t('짐칸','Cart'),held(s)+'/'+s.room)}</dl>`
}
function sign(s,t,left){
  const rest=DAYS-s.day,when=s.phase!=='running'?days(t,s):rest?t(`${rest}일 남음`,`${rest} day${rest===1?'':'s'} left`):t('마지막 날','Last day')
  return `<div class="sign">${left??`<span class="place">${place(s.at)}${town(t,s.at)}</span>`}<span class="day">${when}</span></div>`
}
// Words, not only colors, tell a bargain from a high price.
function tag(i,p,t){
  if(p===null) return ''
  const [,,lo,hi]=goods[i],r=(p-lo)/(hi-lo)
  if(p<lo) return `<small class="low">${t('아주 싸요','bargain')}</small>`
  if(p>hi) return `<small class="high">${t('아주 비싸요','sky-high')}</small>`
  if(r<.2) return `<small class="low">${t('싸요','cheap')}</small>`
  if(r>.8) return `<small class="high">${t('비싸요','pricey')}</small>`
  return ''
}
function row(s,t,i){
  const p=s.prices[i],n=s.cargo[i],chip=tag(i,p,t)
  const price=p===null?t('오늘 안 팔아요','not traded today'):t('값 ','price ')+fmt(p)+(chip?' · '+chip.replace(/<[^>]+>/g,''):'')
  return `<button type="button" data-pick="${i}" class="good" ${p===null?'disabled':''}
    aria-label="${name(t,i)} · ${price} · ${t('가진 것','have')} ${n}">
    ${icon(icons[i])}<span class="name">${name(t,i)}</span><span class="price">${p===null?`<small>${t('안 팔아요','not today')}</small>`:'<b>'+fmt(p)+'</b>'}${chip}</span><span class="own">${n||''}</span></button>`
}
function marketView(s,t){
  const moves=(s.at===0?btn('bank',t('부엉이 은행','Owl Bank'),'bank'):'')+
    (s.day<DAYS?btn('go',t('다른 마을로 →','Travel →'),'primary go'):btn('finish',held(s)?t(`짐 ${held(s)}개 두고 마치기`,`Finish, leaving ${held(s)} goods`):t('장사 마치기','Close the books'),'primary go'))
  return `${sign(s,t)}${purse(s,t)}<div class="goods"><div class="head" aria-hidden="true"><span>${t('물건','Goods')}</span>
    <span>${t('오늘 값','Price')}</span><span>${t('가진 것','Have')}</span></div>${range(goods.length,i=>row(s,t,i))}</div>
    <div class="moves">${moves}</div>`
}
function form(s,t){
  const n=limit(s),[small,big]=steps[s.view],trade=s.view==='trade'
  const tabs=(trade?[['buy','사기','Buy'],['sell','팔기','Sell']]:
    [['repay','빚 갚기','Repay'],['borrow','빌리기','Borrow'],['deposit','맡기기','Deposit'],['withdraw','찾기','Withdraw']])
    .map(([a,ko,en])=>btn(a,t(ko,en),s.side===a?'on':'',`aria-pressed="${s.side===a}"`)).join('')
  const unit=v=>trade?pieces(t,v):fmt(v)
  const verb={buy:['사기','Buy'],sell:['팔기','Sell'],repay:['갚기','Repay'],borrow:['빌리기','Borrow'],deposit:['맡기기','Deposit'],withdraw:['찾기','Withdraw']}[s.side]
  const total=trade?s.qty*s.prices[s.good]:s.qty
  const ok=trade?t(`${fmt(s.qty)}개 ${verb[0]} · 도토리 ${fmt(total)}개`,`${verb[1]} ${fmt(s.qty)} · ${fmt(total)} acorns`)
    :t(`도토리 ${fmt(total)}개 ${verb[0]}`,`${verb[1]} ${fmt(total)} acorns`)
  const free=s.room-held(s)
  const why={buy:n?t(`가진 도토리와 빈 칸(${free}칸)으로 ${fmt(n)}개까지 살 수 있어요`,`Your acorns and ${free} free spaces buy up to ${fmt(n)}`)
      :free?t('도토리가 모자라요','Not enough acorns'):t('짐칸이 꽉 찼어요','Your cart is full'),
    sell:t(`가진 ${fmt(n)}개까지 팔 수 있어요`,`You can sell up to ${fmt(n)}`),
    repay:t(`최대 ${fmt(n)} · 남은 빚 ${fmt(s.debt)}`,`Up to ${fmt(n)} · ${fmt(s.debt)} owed`),
    borrow:t(`갚은 만큼 다시 빌릴 수 있어요 · 지금 ${fmt(n)}까지`,`Borrow back what you repaid · up to ${fmt(n)} now`),
    deposit:t(`지갑의 ${fmt(n)}까지 맡길 수 있어요`,`Up to ${fmt(n)} from your purse`),
    withdraw:t(`맡긴 ${fmt(n)}까지 찾을 수 있어요`,`Up to ${fmt(n)} from the bank`)}[s.side]
  // Each step names its sign and the amount now, which a screen reader hears when focus returns to it.
  const step=(a,v)=>btn(a,v,'step',`aria-label="${v} · ${t('지금','now')} ${unit(s.qty)}" ${(v[0]==='+'?s.qty>=n:s.qty<=0)?'disabled':''}`)
  return `<div class="form"><div class="tabs" role="group" aria-label="${t('할 일','Action')}">${tabs}</div>
    <div class="amount">${step('minus-big','−'+fmt(big))}${step('minus','−'+fmt(small))}
    <output>${unit(s.qty)}</output>${step('plus','+'+fmt(small))}${step('plus-big','+'+fmt(big))}</div>
    <p class="limit">${why}</p>
    <div class="confirm">${btn('max',t('최대로','Max'),'',s.qty===n?'disabled':'')}${btn('ok',ok,'primary',s.qty>0?'':'disabled')}</div></div>`
}
function tradeView(s,t){
  const g=s.good,avg=s.cargo[g]?Math.round(s.paid[g]/s.cargo[g]):null
  return `${sign(s,t,btn('back',t('‹ 장터로','‹ Market'),'return'))}
    <div class="side"><div class="item">${icon(icons[g])}<div><b>${name(t,g)}</b> ${tag(g,s.prices[g],t)}
    <p>${t('값','Price')} ${fmt(s.prices[g])} · ${t('가진 것','Have')} ${s.cargo[g]}${avg===null?'':' · '+t('평균 산 값','Avg. paid')+' '+fmt(avg)}</p></div></div></div>
    ${form(s,t)}`
}
function bankView(s,t){
  return `${sign(s,t,btn('back',t('‹ 장터로','‹ Market'),'return'))}
    <div class="side"><div class="item">${icon(acorn)}<div><b>${t('부엉이 은행','Owl Bank')}</b>
    <p>${t('빚 이자 하루 10% · 맡긴 도토리 이자 하루 5%, 까치와 여우도 못 가져가요','Debt grows 10% a day · savings earn 5% a day, safe from magpies and foxes')}</p></div></div>
    ${purse(s,t)}</div>${form(s,t)}`
}
function travelView(s,t){
  const list=range(towns.length,i=>{
    const local=towns[i][2]
    const note=i===s.at?t('지금 여기','You are here'):local===null?t('부엉이 은행','Owl Bank'):t(goods[local][0]+'이 싸요','Cheap '+goods[local][1].toLowerCase())
    return `<button type="button" data-pick="${i}" class="town" ${i===s.at?'disabled':''}>${place(i)}<span><b>${town(t,i)}</b><small>${note}</small></span></button>`
  })
  return `${sign(s,t,btn('back',t('‹ 장터로','‹ Market'),'return'))}
    <p class="ask">${s.day+1===DAYS?t('내일이 마지막 장날이에요. 팔지 못한 짐은 셈하지 않아요.','Tomorrow is the last market day. Unsold goods do not count.')
      :t(`어디로 갈까요? 떠나면 ${s.day+1}일째가 돼요.`,`Where to? You arrive on day ${s.day+1}.`)}</p>
    <div class="towns">${list}</div>`
}
function eventView(s,t){
  const e=s.event
  const [art,title,text,choices]=e.kind==='fox'?[fox,t('여우 패거리가 길을 막았어요!','The fox gang blocks the road!'),
    t('통행료는 지갑의 5분의 1이에요. 도망치다 잡히면 물건마다 3분의 1을 떨어뜨려요.','The toll is a fifth of your purse. If they catch you running, you drop a third of each good.'),
    btn('pay',t(`통행료 내기 · 도토리 ${fmt(e.toll)}개`,`Pay ${fmt(e.toll)} acorns`),'primary',s.cash<e.toll?'disabled':'')+btn('run',t('짐 들고 도망치기','Run for it'))]
    :[beaver,t('비버 목수가 큰 수레를 팔아요.','A beaver carpenter has a bigger cart.'),
      t(`짐칸이 ${EXTRA}칸 늘어나요. 지금 짐칸은 ${s.room}칸이에요.`,`It holds ${EXTRA} more goods. Your cart holds ${s.room} now.`),
      btn('take',t(`도토리 ${fmt(e.price)}개에 사기`,`Buy for ${fmt(e.price)} acorns`),'primary')+btn('skip',t('안 살래요','No thanks'))]
  return `${sign(s,t,`<span class="place">${t('길 위에서','On the road')}</span>`)}
    <div class="scene">${art}<p><b>${title}</b> ${text}</p></div>${purse(s,t)}<div class="choices">${choices}</div>`
}
function ledgerView(s,t){
  const left=held(s)
  const line=(label,value,cls='')=>`<div class="${cls}"><dt>${label}</dt><dd>${value}</dd></div>`
  return `${sign(s,t,`<span class="place">${t(DAYS+'일 장사 끝','The month is over')}</span>`)}
    <dl class="ledger">${line(t('지갑','Purse'),fmt(s.cash))}${line(t('은행','Bank'),'+ '+fmt(s.bank))}${line(t('빚','Debt'),'− '+fmt(s.debt))}
    ${worth(s)>=0?line(t('남은 도토리','Acorns left'),fmt(worth(s)),'total'):line(t('갚지 못한 빚','Unpaid debt'),fmt(-worth(s)),'total short')}</dl>
    <p class="ask">${left?t(`팔지 못한 짐 ${left}개는 셈하지 않았어요.`,`${left} unsold goods were not counted.`):t('짐을 모두 팔았어요.','You sold everything.')}</p>`
}

export default {
  create,move,
  views:true,
  aim:s=>s.focus,
  keep:s=>s.day>1,
  display(s,t){
    if(s.phase==='won') return acorns(t,s.score)
    if(s.phase==='lost') return t(`빚 ${fmt(-s.score)} 남음`,`${fmt(-s.score)} still owed`)
    return days(t,s)
  },
  units:(n,t)=>acorns(t,n),
  message(s,t){
    if(s.note) return t(...s.note)
    if(s.view==='event') return s.event.kind==='fox'?t('여우 패거리를 만났어요. 어떻게 할까요?','You met the fox gang. What will you do?')
      :t('비버 목수를 만났어요. 수레를 살까요?','You met a beaver carpenter. Buy the cart?')
    if(s.view==='travel') return t('마을을 고르세요. 하루가 지나면 빚은 10%, 맡긴 도토리는 5% 늘어요.','Choose a village. Each day your debt grows 10% and savings grow 5%.')
    if(s.view==='trade') return limit(s)?t('개수를 고른 뒤 아래 버튼을 누르세요.','Choose how many, then press the button below.')
      :s.side==='buy'?t('지금은 살 수 없어요. 팔기를 누르거나 장터로 돌아가세요.','You cannot buy any now. Try Sell or go back to the market.')
      :t('팔 물건이 없어요.','You have none to sell.')
    if(s.view==='bank') return s.debt?t('빚은 하루 10%씩 늘어요. 장사 밑천은 남겨 두세요.','Debt grows 10% a day. Keep enough to trade with.'):t('빚을 다 갚았어요. 남는 도토리는 맡겨도 돼요.','No debt left. Savings earn 5% a day.')
    const news=s.news.map(line=>t(...line)).join(' ')
    // The last-day warning never hides behind the day's news.
    if(s.day===DAYS) return (news?news+' ':'')+t('오늘이 마지막 장날이에요. 팔지 못한 짐은 셈하지 않아요.','Last market day. Unsold goods do not count.')
    if(news) return news
    // An empty purse and cart point to whatever the owl bank can still give.
    const least=Math.min(...s.prices.filter(p=>p!==null))
    if(!held(s)&&s.cash<least&&(s.bank||s.loan<LOAN)) return s.at===0?t('지갑이 비었어요. 부엉이 은행에서 빌리거나 맡긴 도토리를 찾으세요.','Your purse is empty. Borrow or withdraw at the Owl Bank.')
      :t('지갑이 비었어요. 참나무 언덕의 부엉이 은행에서 빌리거나 찾을 수 있어요.','Your purse is empty. Borrow or withdraw at the Owl Bank in Oak Hill.')
    if(s.day===1&&!held(s)) return t('물건을 눌러 싸게 사서 다른 마을에서 비싸게 파세요. 빚은 하루 10%씩 늘어요.','Tap a good to buy low, then sell high elsewhere. Your debt grows 10% a day.')
    if(s.day===DAYS-1) return t('내일이 마지막 장날이에요. 팔지 못한 짐은 셈하지 않아요.','Tomorrow is the last market day. Unsold goods do not count.')
    if(s.debt&&s.day>=DAYS-4){
      const rest=DAYS-s.day
      return t(`${rest}일 남았어요. 남은 빚은 마지막 날 도토리에서 빠져요. 미리 갚으면 이자를 아껴요.`,`${rest} days left. Any debt comes out of your acorns at the end; repaying early saves interest.`)
    }
    return t('물건을 누르면 사고팔 수 있어요. 다 했으면 다른 마을로 떠나요.','Tap a good to trade. When you are done, travel on.')
  },
  paint(s,t){
    const view={market:marketView,trade:tradeView,bank:bankView,travel:travelView,event:eventView,ledger:ledgerView}[s.view]
    return `<div class="peddler" data-view="${s.view}">${view(s,t)}</div>`
  }
}
