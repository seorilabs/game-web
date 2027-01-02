import {shuffle} from './common-art.mjs'

// The cloth is 12 by 8 half-tiles; a tile takes 2 by 2. Each layer sits half a tile off the one under it,
// so a tile lower down stays partly in view until every tile on it is taken.
const W=12,H=8,SLOTS=7
const spots=[]
for(const [z,xs,ys] of [[0,[0,2,4,6,8,10],[0,2,4,6]],[1,[1,3,5,7,9],[1,3,5]],[2,[3,5,7],[2,4]]])
  for(const y of ys) for(const x of xs) spots.push({x,y,z})
const TOTAL=spots.length,TRIOS=TOTAL/3
// Korean name, English name, English plural, Korean object particle.
const names=[['딸기','strawberry','strawberries','를'],['도토리','acorn','acorns','를'],['잎','leaf','leaves','을'],
  ['블루베리','blueberry','blueberries','를'],['꽃','flower','flowers','을'],['레몬','lemon','lemons','을'],
  ['포도','grape bunch','grape bunches','를'],['당근','carrot','carrots','을']]
// Each picture has its own shape and color, so they still differ without color.
const art=[
  `<path d="M20 35C10 29 6 19 9 13Q14 9 20 11Q26 9 31 13C34 19 30 29 20 35Z" fill="#e2413a" stroke="#8e1d18" stroke-width="1.8"/>
   <path d="M12 11L16 6L20 10L24 6L28 11L20 13Z" fill="#4f9e45" stroke="#1b4f1d" stroke-width="1.4" stroke-linejoin="round"/>
   <g fill="#ffe8a0"><circle cx="15" cy="18" r="1.2"/><circle cx="21" cy="17" r="1.2"/><circle cx="26" cy="19" r="1.2"/><circle cx="17" cy="24" r="1.2"/><circle cx="23" cy="25" r="1.2"/><circle cx="20" cy="30" r="1.2"/></g>`,
  `<path d="M11 18H29V21C29 29 24 34 20 36C16 34 11 29 11 21Z" fill="#d79a52" stroke="#6b3f12" stroke-width="1.8"/>
   <path d="M8 18C8 11 13 8 20 8C27 8 32 11 32 18Z" fill="#7a4a1e" stroke="#3f230a" stroke-width="1.8"/>
   <path d="M20 8V4" stroke="#3f230a" stroke-width="2.4" stroke-linecap="round"/><path d="M12 13H28M11 16H29" stroke="#a8743c" stroke-width="1.2"/>`,
  `<path d="M20 4C33 12 34 28 20 37C6 28 7 12 20 4Z" fill="#4f9e45" stroke="#1b4f1d" stroke-width="1.8"/>
   <path d="M20 8V36M20 17L13 12M20 17L27 12M20 25L12 20M20 25L28 20" stroke="#1b4f1d" stroke-width="1.5" stroke-linecap="round"/>`,
  `<circle cx="20" cy="21" r="14" fill="#4a68c8" stroke="#1d2f6e" stroke-width="1.8"/>
   <path d="M15 13L18 15L20 11L22 15L25 13L24 18H16Z" fill="#1d2f6e"/><circle cx="14" cy="24" r="3" fill="#8ea6ee" opacity=".8"/>`,
  `<g fill="#f48bbf" stroke="#9b2766" stroke-width="1.6"><circle cx="20" cy="9" r="7"/><circle cx="31" cy="17" r="7"/><circle cx="27" cy="30" r="7"/><circle cx="13" cy="30" r="7"/><circle cx="9" cy="17" r="7"/></g>
   <circle cx="20" cy="21" r="6" fill="#ffd955" stroke="#c98a12" stroke-width="1.6"/>`,
  `<path d="M4 21C7 12 14 8 20 8C26 8 33 12 36 21C33 30 26 34 20 34C14 34 7 30 4 21Z" fill="#f6d33a" stroke="#8a6a00" stroke-width="1.8"/>
   <path d="M11 17Q15 12 21 12" stroke="#fff6c2" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  `<g fill="#8a4fc0" stroke="#3f1c63" stroke-width="1.4"><circle cx="13" cy="13" r="5"/><circle cx="23" cy="13" r="5"/><circle cx="18" cy="21" r="5"/><circle cx="28" cy="21" r="5"/><circle cx="12" cy="23" r="5"/><circle cx="23" cy="29" r="5"/><circle cx="16" cy="32" r="4.5"/></g>
   <path d="M20 9L25 3" stroke="#6b3f12" stroke-width="2.4" stroke-linecap="round"/>`,
  `<path d="M14 12H27L21 37Q19 38 18 36Z" fill="#f08a24" stroke="#8a4100" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M17 18H22M18 25H21" stroke="#8a4100" stroke-width="1.4" stroke-linecap="round"/>
   <path d="M20 12L15 3M20 12L21 2M21 12L27 4" stroke="#3f8a35" stroke-width="2.8" stroke-linecap="round"/>`]
const picture=k=>`<svg viewBox="0 0 40 40" aria-hidden="true">${art[k]}</svg>`
// A tile that the last pick uncovered waits this long, so a quick second tap on the same spot takes nothing (review 2).
const GUARD=350
const now=()=>globalThis.performance?.now?.()??Date.now()
const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}

// A tile higher up lies on a lower tile when they overlap; tiles that only touch at an edge do not.
const covers=(a,b)=>spots[a].z>spots[b].z&&Math.abs(spots[a].x-spots[b].x)<2&&Math.abs(spots[a].y-spots[b].y)<2
const free=(s,i)=>Number.isInteger(i)&&i>=0&&i<TOTAL&&!s.gone[i]&&spots.every((_,j)=>j===i||s.gone[j]||!covers(j,i))
const opened=s=>spots.map((_,i)=>i).filter(i=>free(s,i))
const left=s=>s.gone.filter(g=>!g).length
const name=(k,t)=>t(names[k][0],names[k][1])
const trios=(n,t)=>t(n+'묶음',n+(n===1?' trio':' trios'))
// The free tile nearest to a spot, for the keyboard once the tile there is taken. Tiles that were free before
// come first, so a quick second Enter is not held back by the guard for tiles just uncovered (review 2).
function nearest(s,from){
  let best=null,far=Infinity
  for(const i of opened(s)){
    const d=Math.abs(spots[i].x-spots[from].x)+Math.abs(spots[i].y-spots[from].y)+spots[from].z-spots[i].z+(s.freed?.includes(i)?100:0)
    if(d<far){ far=d; best=i }
  }
  return best
}
function label(s,i,t){
  const same=s.tray.filter(k=>k===s.kinds[i]).length
  return name(s.kinds[i],t)+(same?t(` · 바구니에 같은 그림 ${same}개`,` · ${same} like it in the basket`)+
    (same===2?t(', 담으면 셋',', a third makes a trio'):''):'')
}
function basket(s,t){
  const count=new Map()
  for(const k of s.tray) count.set(k,(count.get(k)||0)+1)
  const list=[...count].map(([k,n])=>name(k,t)+' '+n).join(', ')||t('비어 있음','empty')
  return t(`바구니 ${s.tray.length}/${SLOTS}칸: `,`Basket ${s.tray.length}/${SLOTS}: `)+list
}

export default {
  // A higher count is better, and a round that ends with a full basket keeps its trios.
  points:true,
  // Arrow keys come through the common key hook that turn games opt into; this game moves focus itself.
  slide:true,
  // The last tile can end the round under a finger, so the result dialog waits out a quick second tap.
  settle:600,
  spots,
  names,
  covers,
  free,
  create(){
    // Take tiles off a full cloth in a random order, only ever taking a free one, and give every three
    // in a row one picture. Playing that order back clears the cloth, so every cloth can be cleared.
    const gone=Array(TOTAL).fill(false),order=[]
    const s={gone}
    while(order.length<TOTAL){
      const open=opened(s)
      const i=open[Math.min(open.length-1,Math.floor(Math.random()*open.length))]
      gone[i]=true
      order.push(i)
    }
    // Every picture at least once, then a second trio for seven of the eight.
    const kinds=Array(TOTAL)
    const pics=shuffle([...names.keys()])
    const trio=[...pics,...shuffle([...names.keys()]).slice(0,TRIOS-names.length)]
    order.forEach((i,n)=>{ kinds[i]=trio[Math.floor(n/3)] })
    const state={phase:'running',kinds,gone:Array(TOTAL).fill(false),tray:[],score:0,order,note:'',last:null,nudge:0,cursor:null}
    state.cursor=nearest(state,order[0])
    return state
  },
  // Where an arrow key moves focus from a tile. Left and right step through the free tiles in reading order,
  // top row first, so every free tile can be reached (review 1); up and down go to the nearest free tile that way.
  // At either end the focus stays.
  walk(s,from,code){
    const d=keys[code]
    if(!d) return
    const open=opened(s)
    if(from===null||from===undefined||!open.includes(from)) return s.cursor!==null&&open.includes(s.cursor)?s.cursor:open[0]
    if(d[0]){
      const line=[...open].sort((a,b)=>spots[a].y-spots[b].y||spots[a].x-spots[b].x||spots[b].z-spots[a].z)
      const at=line.indexOf(from)+d[0]
      return line[Math.max(0,Math.min(line.length-1,at))]
    }
    let best=from,far=Infinity
    for(const i of open){
      const dx=spots[i].x-spots[from].x,dy=spots[i].y-spots[from].y
      const ahead=dy*d[1],aside=Math.abs(dx)
      if(ahead<=0) continue
      const score=ahead+aside*2
      if(score<far){ far=score; best=i }
    }
    return best
  },
  key(e,s){
    const board=e.target?.closest?.('#mini-board')
    if(!board||!keys[e.code]||!s) return
    const pick=e.target.dataset?.pick
    const next=this.walk(s,pick===undefined?null:Number(pick),e.code)
    e.preventDefault()
    if(next===undefined||next===null) return
    s.cursor=next
    for(const b of board.querySelectorAll('[data-pick]')) b.tabIndex=Number(b.dataset.pick)===next?0:-1
    board.querySelector(`[data-pick="${next}"]`)?.focus()
  },
  aim:s=>s.phase==='running'&&s.cursor!==null?`#mini-board [data-pick="${s.cursor}"]`:null,
  move(s,a,i){
    if(s.phase!=='running'||a!=='pick'||!free(s,i)) return
    if(s.freed?.includes(i)&&now()-s.at<GUARD) return
    const k=s.kinds[i]
    const before=new Set(opened(s))
    s.gone[i]=true
    s.freed=opened(s).filter(j=>!before.has(j))
    s.at=now()
    const at=s.tray.lastIndexOf(k)
    if(at<0) s.tray.push(k)
    else s.tray.splice(at+1,0,k)
    s.last=k
    s.nudge++
    if(s.tray.filter(n=>n===k).length===3){
      s.tray=s.tray.filter(n=>n!==k)
      s.score++
      s.note='trio'
    } else s.note='put'
    s.cursor=nearest(s,i)
    if(!left(s)) s.phase='won'
    else if(s.tray.length>=SLOTS) s.phase='lost'
  },
  display:(s,t)=>t(`${s.score}/${TRIOS} 묶음`,`${s.score}/${TRIOS} trios`),
  units:trios,
  // Two lines, so a narrow dialog never breaks the count in the middle.
  result:(s,t)=>(s.phase==='won'?t('소풍 보자기를 다 비웠어요!','The picnic cloth is clear!')
    :t(`남은 그림 ${left(s)}개`,`${left(s)} ${left(s)===1?'picture':'pictures'} left`))+'\n'+trios(s.score,t),
  why:(s,t)=>s.phase==='lost'?t('바구니 일곱 칸이 가득 찼어요.','All seven basket spots are full.'):'',
  message(s,t){
    // Every other note adds an invisible mark so the live hint is read again when its words stay the same.
    const again=s.nudge%2?'':'\u200b'
    const room=SLOTS-s.tray.length
    const warn=room===1?t(' 한 칸 남았어요!',' One spot left!'):room===2?t(' 두 칸 남았어요.',' Two spots left.'):''
    if(s.note==='trio') return t(`${names[s.last][0]} 셋을 모았어요! ${s.score}/${TRIOS}묶음.`,
      `Three ${names[s.last][2]} cleared! ${s.score}/${TRIOS} trios.`)+warn+again
    if(s.note==='put') return t(`${names[s.last][0]}${names[s.last][3]} 담았어요. 바구니 ${s.tray.length}/${SLOTS}칸.`,
      `${name(s.last,t)[0].toUpperCase()+name(s.last,t).slice(1)} in the basket. ${s.tray.length}/${SLOTS} spots.`)+warn+again
    const fine=globalThis.matchMedia?.('(pointer:fine)').matches
    return t('위에 드러난 그림을 눌러 바구니에 담으세요. 같은 그림 셋이 모이면 사라져요.',
      'Tap a picture on top to put it in the basket. Three of a kind vanish.')+
      (fine?t(' (방향키로 고르고 Enter)',' (arrow keys, then Enter)'):'')
  },
  paint(s,t){
    const done=s.phase!=='running'
    const open=new Set(opened(s))
    const stop=s.cursor!==null&&open.has(s.cursor)?s.cursor:[...open][0]
    const tiles=spots.map((p,i)=>{
      if(s.gone[i]) return ''
      const where=`data-at="${i}" data-x="${p.x}" data-y="${p.y}" data-z="${p.z}" style="left:${p.x/W*100}%;top:${p.y/H*100}%;z-index:${p.z+1}"`
      return open.has(i)
        ? `<button type="button" data-pick="${i}" class="tile k${s.kinds[i]}" ${where} tabindex="${i===stop?0:-1}" aria-label="${label(s,i,t)}"${done?' disabled':''}>${picture(s.kinds[i])}</button>`
        : `<span class="tile under k${s.kinds[i]}" ${where} aria-hidden="true">${picture(s.kinds[i])}</span>`
    }).join('')
    const slots=Array.from({length:SLOTS},(_,n)=>{
      const k=s.tray[n]
      return k===undefined?'<i class="slot"></i>':`<i class="slot full${n===s.tray.lastIndexOf(s.last)&&s.note==='put'?' new':''}">${picture(k)}</i>`
    }).join('')
    return `<div class="picnic" data-phase="${s.phase}" data-kinds="${s.kinds.join(',')}" data-gone="${s.gone.map(g=>g?1:0).join('')}" data-tray="${s.tray.join(',')}">
      <div class="cloth">${tiles}</div>
      <div class="tray${SLOTS-s.tray.length===1?' tight':''}" role="img" aria-label="${basket(s,t)}">${slots}</div></div>`
  }
}
