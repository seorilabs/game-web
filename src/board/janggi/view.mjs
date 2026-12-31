import {t} from '../../../assets/language.mjs'
import {range} from '../look.mjs'
import {object} from '../josa.mjs'
import {spot} from './rules.mjs'

const STEP=42,EDGE=24,WIDTH=EDGE*2+STEP*8,HEIGHT=EDGE*2+STEP*9,INK='#5d4320'
const FILES='abcdefghi'
const NAMES={k:['궁','king'],a:['사','guard'],n:['마','horse'],b:['상','elephant'],r:['차','chariot'],c:['포','cannon'],p:['졸','soldier']}
const HANJA={k:'楚漢',a:'士士',n:'馬馬',b:'象象',r:'車車',c:'包包',p:'卒兵'}
// For players who do not read the letters. 32 x 32, one color.
const PICTURE={
  k:'<path d="M5 24h22l2-14-7 5-6-9-6 9-7-5z"/><path d="M6 26h20v3H6z"/>',
  a:'<path d="M16 3l11 4v9c0 7-5 11-11 14C10 27 5 23 5 16V7z"/><path d="M10 12l6 5 6-5M10 18l6 5 6-5" fill="none" stroke="#f6ecd6" stroke-width="2.4"/>',
  n:'<path d="M9 28c0-7 7-8 5-13l-5 4-4-3 6-9 1-4 4 3c8 1 12 9 11 22z"/><circle cx="14.6" cy="11" r="1.4" fill="#f6ecd6"/>',
  b:'<path d="M8 11C10 5 20 4 25 9c4 4 4 9 4 18h-5v-7h-6v7h-5v-9c-3 1-4 4-4 8 0 3-4 3-4 0 0-6-1-10 3-15z"/><path d="M13 9c5 0 6 3 5 8-4 0-6-3-5-8z" fill="none" stroke="#f6ecd6" stroke-width="1.6"/><circle cx="10.6" cy="12.6" r="1.1" fill="#f6ecd6"/>',
  r:'<circle cx="16" cy="16" r="10.6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M16 5v22M5 16h22M8.3 8.3l15.4 15.4M23.7 8.3L8.3 23.7" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="16" r="4"/>',
  c:'<path d="M5 17L23 6l5 8-18 10z"/><circle cx="11" cy="22" r="6.4"/><circle cx="11" cy="22" r="2.4" fill="#f6ecd6"/>',
  p:'<circle cx="13" cy="9" r="5"/><path d="M5 28c0-9 3-12 8-12s8 3 8 12z"/><path d="M24 28V7" stroke="currentColor" stroke-width="2.6"/><path d="M24 2l3.4 6h-6.8z"/>'}
const sideOf=letter=>letter===letter.toLowerCase()?1:0
const side=n=>n?t('한','Han'):t('초','Cho')
const kind=letter=>letter==='p'?t('병','soldier'):t(...NAMES[letter.toLowerCase()])
const at=n=>EDGE+n*STEP
const place=text=>[at(FILES.indexOf(text[0])),at(10-text.slice(1))]
const spots=Array.from({length:90},(_,i)=>FILES[i%9]+(10-Math.floor(i/9)))

const lines=range(9,i=>`<path d="M${at(i)} ${at(0)}V${at(9)}" stroke-width="${i%8?1.1:1.8}"/>`)+range(10,i=>`<path d="M${at(0)} ${at(i)}H${at(8)}" stroke-width="${i%9?1.1:1.8}"/>`)
  +[0,7].map(y=>`<path d="M${at(3)} ${at(y)}L${at(5)} ${at(y+2)}M${at(5)} ${at(y)}L${at(3)} ${at(y+2)}" stroke-width="1.1"/>`).join('')
// Eight-sided pieces, bigger for the king and smaller for guards and soldiers.
const shape=r=>{ const a=r*.67; return 'M'+[[-a,-r],[a,-r],[r,-a],[r,a],[a,r],[-a,r],[-r,a],[-r,-a]].map(point=>point.map(n=>n.toFixed(1)).join(' ')).join('L')+'Z' }
const SHAPE=Object.fromEntries([20.5,18.5,15.5].map(r=>[r,[shape(r),shape(r*.84)]]))
function token(letter,x,y,picture,cls='',style=''){
  const what=letter.toLowerCase(),n=sideOf(letter),r=what==='k'?20.5:'ap'.includes(what)?15.5:18.5,[edge,inner]=SHAPE[r]
  const mark=picture?`<g transform="scale(${(r/20.5).toFixed(3)}) translate(-16 -16)" fill="currentColor">${PICTURE[what]}</g>`
    :`<text y="${(r*.45).toFixed(1)}" font-size="${(r*1.3).toFixed(1)}" text-anchor="middle" fill="currentColor">${HANJA[what][n]}</text>`
  return `<g class="${cls}" style="${style}"><g transform="translate(${x} ${y})" color="${n?'#a12c22':'#0f5a57'}"><path d="${edge}" transform="translate(0 3.4)" fill="#0005"/><path d="${edge}" transform="translate(0 1.8)" fill="#a78e67" stroke="#6d5a40" stroke-width=".8"/><path d="${edge}" fill="url(#ivory)" stroke="#b8a17b" stroke-width=".8"/><path d="${inner}" fill="none" stroke="currentColor" stroke-opacity=".45"/>${mark}</g></g>`
}

function draw(state,{picked,free,fresh,flip,setting}={}){
  const xy=text=>{ const [x,y]=place(text); return flip?[WIDTH-x,HEIGHT-y]:[x,y] },picture=setting?.('mark')===1
  const glow=(text,color,r=23)=>{ const [x,y]=xy(text); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>` }
  let art=`<g stroke="${INK}" fill="none">${lines}</g>`
  if(state.last){
    const [x,y]=xy(state.last[0])
    art+=`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="4" fill="#ffd95a66" stroke="${INK}" stroke-dasharray="3 3"/>`+glow(state.last[1],'#ffd95a99')
  }
  const kings=['K','k'].map(letter=>spots.find(text=>state.at(text)===letter))
  if(state.check) art+=glow(kings[state.turn],'#d0321fb8',26)
  if(state.called){ const [[x,y],[,b]]=kings.map(xy); art+=`<path class="row" d="M${x} ${y}V${b}"/>` }
  if(picked) art+=glow(picked,'#f1c453')
  for(const text of spots){
    const letter=state.at(text)
    if(!letter) continue
    const [x,y]=xy(text),moved=fresh&&text===state.last?.[1],[a,b]=moved?xy(state.last[0]):[x,y]
    art+=token(letter,x,y,picture,moved?'slide':'',moved?`--dx:${a-x}px;--dy:${b-y}px`:'')
  }
  for(const text of picked?free:[]){
    const [x,y]=xy(text)
    art+=state.at(text)?`<circle cx="${x}" cy="${y}" r="22.5" fill="none" stroke="#b23a2c" stroke-width="3.6"/>`:`<circle cx="${x}" cy="${y}" r="7.5" fill="#2b1708" stroke="#fff8" stroke-width="1.5" opacity=".78"/>`
  }
  for(const text of picked?blocked(state,picked):[]){ const [x,y]=xy(text); art+=`<path d="M${x-7} ${y-7}l14 14m0-14l-14 14" stroke="#8a2f22" stroke-width="4" stroke-linecap="round"/>` }
  return `<g class="janggi">${art}</g>`
}
const split=move=>move.match(/[a-i]\d+/g)??['','']
const blocked=(state,from)=>state.barred.map(move=>[move&127,move>>7]).filter(([a])=>a===spot(from)).map(([,b])=>FILES[b%9]+(Math.floor(b/9)+1))

const SETUPS=['bnbn','nbnb','bnnb','nbbn']
const setupName=n=>[...SETUPS[n]].map(letter=>t(letter==='n'?'마':'상',letter==='n'?'H':'E')).join('')
// Read out in full: the short English letters mean nothing by ear.
const setupLong=n=>[...SETUPS[n]].map(letter=>t(...NAMES[letter])).join(t(' ',', '))
const small=(letter,picture)=>picture?`<svg viewBox="0 0 32 32" fill="currentColor">${PICTURE[letter].replaceAll('#f6ecd6','#1d110a')}</svg>`:`<i>${HANJA[letter][0]}</i>`
// The computer sets up first and shows it, so nobody has to guess.
let theirs=Math.floor(Math.random()*4)
const score=n=>Number.isInteger(n)?String(n):n.toFixed(1)
const marks=pick=>`<div class="picks">${pick('mark',0,t('한자','Characters'))}${pick('mark',1,t('그림','Pictures'))}</div>`

export default {
  size:[WIDTH,HEIGHT],columns:9,step:STEP,settings:{setup:4,other:4,mark:2},flips:true,spots,place,draw,side,split,blocked,
  defaults:name=>({mark:t(0,1),setup:3,other:3})[name],
  options:(setting,side,two)=>{
    const pair=[setting('setup'),two?setting('other'):theirs]
    theirs=Math.floor(Math.random()*4)
    return {setup:side?pair.reverse():pair}
  },
  own:(state,text)=>Boolean(state.at(text))&&sideOf(state.at(text))===state.turn,
  hero:({setting,side,two})=>({options:{setup:side?[theirs,setting('setup')]:[setting('setup'),two?setting('other'):theirs]},moves:[]}),
  chip:(n,setting)=>`<svg viewBox="-22 -22 44 46" aria-hidden="true"><g class="janggi">${token(n?'k':'K',0,0,setting('mark')===1)}</g></svg>`,
  label:(state,text)=>{ const letter=state.at(text); return letter?`${side(sideOf(letter))} ${kind(letter)}`:t('빈자리','empty') },
  say(before,text,after){
    const [from,to]=split(text),name=from&&kind(before.at(from)),taken=after.taken.length>before.taken.length&&kind(after.taken.at(-1))
    return [from?t(`${name} ${from}에서 ${to}`,`${name} ${from} to ${to}`):t('한수쉼','rests'),taken&&t(`${taken} 잡음`,`takes the ${taken}`),after.check&&t('장군','check'),after.called&&t('빅장','kings face each other')].filter(Boolean).join(', ')
  },
  extra:(state,n)=>`<span class="points">${`<b>${score(state.score[n])}</b><small>${t('점',' pts')}</small>`}</span>`,
  acts:({state,mine,button})=>button('rest',t('한수쉼','Rest'),{art:'pass',more:mine&&state.list.some(move=>move%129===0)?'':'disabled'}),
  choices:({setting,pick,two,foe})=>{
    const row=(name,title,more='')=>`<div class="line"><h2>${title}</h2>${more}</div><div class="setups">${SETUPS.map((letters,i)=>pick(name,i,`<span aria-hidden="true">${[...letters].map(letter=>small(letter,setting('mark')===1)).join('')}</span><small aria-hidden="true">${setupName(i)}</small><b class="unseen">${setupLong(i)}</b>`)).join('')}</div>`
    return (two?row('setup',t('초의 상차림','Cho’s setup'))+row('other',t('한의 상차림','Han’s setup'))
      :row('setup',t('내 상차림','Your setup'),`<p class="theirs">${t(`${foe} 상차림: ${setupName(theirs)}`,`${foe}’s setup: ${setupName(theirs)}`)}</p>`))+`<div class="line"><h2>${t('기물 표기','Pieces')}</h2>${marks(pick)}</div>`
  },
  menu:({pick})=>`<h3>${t('기물 표기','Pieces show')}</h3>${marks(pick)}`,
  hint({state,picked,free}){
    if(picked){
      if(blocked(state,picked).length) return t('× 자리는 같은 국면이 세 번째라 둘 수 없어요.','× would repeat the same position a third time, which is not allowed.')
      return free.size?t(`${object(kind(state.at(picked)))} 옮길 곳을 누르세요.`,`Choose where the ${kind(state.at(picked))} goes.`):t('이 말은 지금 움직일 수 없어요.','This piece cannot move now.')
    }
    if(state.check&&state.called) return t('장군이고 빅장이에요. 궁을 지키면서 마주 보지 않게 두세요. 안 그러면 점수로 끝나요.','Check, and the kings face each other. Protect your king and break the line too, or the game ends on points.')
    if(state.check) return t('장군이에요! 궁을 지키세요.','Check! Protect your king.')
    if(state.called) return t('빅장이에요. 이번에 피하지 않으면 점수로 끝나요.','The kings face each other. Break the line now, or the game ends on points.')
    if(state.rests) return t('상대가 쉬었어요. 나도 쉬면 점수로 끝나요.','Your opponent rested. If you rest too, the game ends on points.')
    return t('옮길 말을 누르세요.','Choose a piece to move.')
  },
  reason:({reason,score:points})=>reason==='mate'?t('외통이에요. 궁이 피할 곳이 없어요.','Checkmate: the king has no escape.')
    :`${({rests:t('두 쪽이 잇달아 쉬었어요.','Both sides rested.'),facing:t('빅장을 피하지 않았어요.','The kings stayed face to face.'),repetition:t('같은 국면이 세 번 나왔어요.','The same position came up three times.'),
      material:t('궁과 사만 남았어요.','Only kings and guards are left.'),quiet:t('50수씩 잡은 말이 없었어요.','Fifty moves each passed without a capture.')})[reason]} ${t(`초\u00a0${score(points[0])}점, 한\u00a0${score(points[1])}점이에요.`,`Cho\u00a0${score(points[0])}, Han\u00a0${score(points[1])}.`)}`,
  rules:()=>[t('상대 궁이 피할 수 없게 공격하면(외통) 이겨요. 초가 먼저 두고, 한은 1.5점을 더 받아요.','Attack the enemy king so it cannot escape. Cho goes first and Han gets 1.5 extra points.'),
    t('차는 곧게 끝까지, 포는 말 하나를 넘어서 가요. 포는 포를 넘거나 잡을 수 없어요.','Chariots go any distance in a line. Cannons do too, but only by jumping one piece. They cannot jump or capture another cannon.'),
    t('마는 한 칸 곧게, 한 칸 비스듬히 가요. 상은 한 칸 곧게, 두 칸 비스듬히 가요. 길이 막히면 못 가요.','Horses go one step straight, then one diagonally. Elephants go one straight, then two diagonally. Pieces in the way block them.'),
    t('졸과 병은 앞과 옆으로 한 칸씩 가요. 궁과 사는 궁성 안에서만 움직여요.','Soldiers step forward or sideways. The king and guards stay inside the palace.'),
    t('궁성 안의 대각선에서는 차, 포, 졸과 병도 그 선을 따라가요.','Inside a palace, chariots, cannons and soldiers can also follow the slanted lines.'),
    t('차 13점, 포 7점, 마 5점, 상과 사 3점, 졸과 병 2점이에요.','Chariot 13, cannon 7, horse 5, elephant and guard 3, soldier 2 points.'),
    t('한 수 쉴 수 있고, 두 쪽이 잇달아 쉬면 점수로 이긴 쪽을 가려요.','You may rest instead of moving. If both sides rest in a row, points decide.'),
    t('두 쪽 모두 말 점수가 30점이 안 될 때 궁이 마주 보면 빅장이에요. 한이 더 받는 1.5점은 빼고 세요. 다음 수에 피하지 않으면 점수로 끝나요.','When both sides have under 30 points of pieces, not counting Han’s extra 1.5, and the kings face each other, the next move must break the line or points decide.'),
    t('말을 옮겨 같은 국면을 세 번째 만들 수는 없어요. 두 쪽 모두 말 점수가 30점이 안 되면 대신 점수로 끝나요.','You cannot move a piece to make the same position a third time. If both sides have under 30 points of pieces, points decide instead.'),
    t('궁과 사만 남거나 50수씩 잡은 말이 없어도 점수로 끝나요.','Points also decide when only kings and guards are left, or after fifty moves each without a capture.')],
  css:'.janggi text{font-family:Hanja}'
}
