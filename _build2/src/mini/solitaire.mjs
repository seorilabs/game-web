import {range,shuffle} from './common-art.mjs'

// Cards 0..51, four runs of A..K. Alternate colors by suit index.
const suit = n=>Math.floor(n/13)
const rank = n=>n%13
const glyphs='♠♥♣♦'
const face = n=>'A23456789TJQK'[rank(n)].replace('T','10')
export const legal = (card,top)=>top===undefined ? rank(card)===12
  : suit(card)%2!==suit(top)%2 && rank(card)+1===rank(top)

function deal(){
  const stock=shuffle(Array.from({length:52},(_,i)=>i))
  const hidden=Array.from({length:7},(_,i)=>i)
  return {phase:'ready',stock,waste:[],hidden,columns:hidden.map(i=>stock.splice(0,i+1)),
    homes:[[],[],[],[]],score:0,history:[],choice:null,tip:null}
}
// Play a copy by the hints alone. This always ends: hints never move a stack
// back, and suggest the deck only for a card that fits.
function winnable(dealt){
  const s=structuredClone(dealt)
  while(s.phase!=='won'){
    const tip=hint(s)
    if(!tip.length) return false
    for(const id of tip) move(s,id==='draw'?'draw':'pick',id)
    s.history=[]
  }
  return true
}
// Shuffle again until the hints can finish the deal, about one in four, so a
// stuck player can always undo to a winning line.
function create(){
  let s=deal()
  while(!winnable(s)) s=deal()
  return s
}

function pile(s,id){
  if(id==='w') return s.waste
  if(id[0]==='h') return s.homes[+id[1]]
  return s.columns[+id[1]]
}
function stack(s,id){
  const cards=pile(s,id)
  if(id[0]!=='c') return cards.slice(-1)
  const index=Number(id.split(':')[1])
  if(index<s.hidden[+id[1]]) return []
  return cards.slice(index)
}
function allowed(s,from,to){
  if(to==='w'||pile(s,from)===pile(s,to)) return false
  const cards=stack(s,from)
  if(!cards.length) return false
  if(to[0]==='h') return cards.length===1 && suit(cards[0])===+to[1] && rank(cards[0])===pile(s,to).length
  return legal(cards[0],pile(s,to).at(-1))
}
function draw(s){
  if(s.stock.length) s.waste.push(s.stock.pop())
  else { s.stock=s.waste.reverse(); s.waste=[] }
}
function remember(s){
  const {stock,waste,hidden,columns,homes,score}=s
  s.history.push(structuredClone({stock,waste,hidden,columns,homes,score}))
  s.score++
}

export function hint(s){
  const sources=['w']
  for(const [col,cards] of s.columns.entries()){
    for(let j=s.hidden[col];j<cards.length;j++) sources.push('c'+col+':'+j)
  }
  for(const from of sources){
    const first=stack(s,from)[0]
    if(first!==undefined && allowed(s,from,'h'+suit(first))) return [from,'h'+suit(first)]
  }
  for(const from of sources){
    // Don't keep shuttling a stack between two equal ranks. Exposing a
    // face-up card is useful when it can be collected immediately.
    if(from!=='w'){
      const index=Number(from.split(':')[1])
      const below=pile(s,from)[index-1]
      if(index>s.hidden[+from[1]] && rank(below)!==s.homes[suit(below)].length) continue
    }
    for(const [col,cards] of s.columns.entries()){
      if(!cards.length && from.endsWith(':0')) continue
      const to='c'+col+':'+Math.max(0,cards.length-1)
      if(allowed(s,from,to)) return [from,to]
    }
  }
  // Suggest the deck only when one full turn, recycle included, brings up a
  // card that fits. Otherwise the hint would ask for draws forever.
  const spots=[...s.homes.map((_,i)=>'h'+i),...s.columns.map((_,i)=>'c'+i)]
  const turn={...s,stock:[...s.stock],waste:[...s.waste]}
  for(let left=s.stock.length+s.waste.length+1;left>0;left--){
    draw(turn)
    if(spots.some(to=>allowed(turn,'w',to))) return ['draw']
  }
  return []
}

function move(s,action,id){
  s.tip=null
  if(action==='undo'){
    if(s.history.length) Object.assign(s,s.history.pop())
    s.choice=null
    return
  }
  if(action==='hint'){ s.choice=null; s.tip=hint(s); return }
  if(action==='draw'){
    s.choice=null
    if(!s.stock.length&&!s.waste.length) return
    remember(s)
    draw(s)
    return
  }
  if(id===s.choice){ s.choice=null; return }
  if(!s.choice||!allowed(s,s.choice,id)){
    s.choice=stack(s,id).length ? id : null
    return
  }
  remember(s)
  const from=s.choice,src=pile(s,from)
  pile(s,id).push(...src.splice(-stack(s,from).length))
  if(from[0]==='c'){
    const col=+from[1]
    if(s.hidden[col] && src.length===s.hidden[col]) s.hidden[col]--
  }
  s.choice=null
  if(s.homes.every(p=>p.length===13)) s.phase='won'
}

function paint(s,t){
  function card(id,n,empty=''){
    const selected=s.choice===id
    const tip=s.tip?.indexOf(id)??-1
    const good=s.choice&&id!=='draw'&&allowed(s,s.choice,id)
    const kind=id==='draw'?'data-act="draw"':`data-pick="${id}"`
    const num=n===undefined?'':face(n),sign=n===undefined?empty:glyphs[suit(n)]
    const zone=id==='draw'?t('뽑기','Draw'):id==='w'?t('뽑은 카드','Waste'):
      id[0]==='h'?t('모으기','Foundation'):t('줄 ','Column ')+(+id[1]+1)
    const style=id==='draw'&&s.stock.length?'back':n===undefined?'empty':suit(n)%2?'red':''
    return `<button ${kind} class="card ${style} ${selected?'chosen':''} ${tip>=0?'suggest':''} ${good?'legal':''}"
      aria-label="${zone} ${num} ${sign}" aria-pressed="${selected}"><span>${num}</span><b>${sign}</b>${tip<0?'':'<i>'+(tip+1)+'</i>'}</button>`
  }
  return `<div class="rack">${card('draw',undefined,s.stock.length?'✦':'↻')}${card('w',s.waste.at(-1))}
    <small>${s.stock.length}</small>${range(4,j=>card('h'+j,s.homes[j].at(-1),glyphs[j]))}</div>
    <div class="rack columns">${range(7,i=>{
      const cards=s.columns[i]
      const backs=range(s.hidden[i],()=>'<div class="back cover"></div>')
      const faces=cards.slice(s.hidden[i]).map((n,k)=>card('c'+i+':'+(s.hidden[i]+k),n)).join('')
      return `<div class="stack">${backs}${faces||card('c'+i+':0',undefined,'K')}</div>`
    })}</div>`
}

export default {create,move,paint,lower:true,
  display:(s,t)=>s.homes.flat().length+' / 52 · '+s.score+t('수',s.score===1?' move':' moves'),
  units:(n,t)=>n+t('수',' moves'),
  message(s,t){
    if(s.tip?.length===0) return t('추천할 수를 찾지 못했어요. 막히면 한 수 되돌려 보세요.','No hint available. If you’re stuck, try Undo.')
    if(s.tip?.[0]==='draw') return t('왼쪽 위 더미를 누르세요.','Tap the deck at the top left.')
    if(s.tip) return t('표시한 1번을 누른 뒤 2번을 누르세요.','Tap marker 1, then marker 2.')
    if(s.choice) return t('놓을 곳을 고르세요. 같은 카드를 누르면 취소해요.','Choose a destination. Tap the card again to cancel.')
    return t('아래는 다른 색으로 1씩 낮게, 빈 줄에는 K를 놓아요.','Build down in alternating colors. Only kings fill empty columns.')
  }
}
