import {range} from './common-art.mjs'
import {kinds} from './life-ladder-art.mjs'

const SIZE=4,GOAL=kinds.length
const [LEFT,UP,RIGHT,DOWN]=[0,1,2,3]
const keys=new Map([['ArrowLeft',LEFT],['KeyA',LEFT],['ArrowUp',UP],['KeyW',UP],['ArrowRight',RIGHT],['KeyD',RIGHT],['ArrowDown',DOWN],['KeyS',DOWN]])
const ways=[['왼쪽으로','left','←'],['위로','up','↑'],['오른쪽으로','right','→'],['아래로','down','↓']]
// Tiles keep one number for the whole visit, so the board can follow each of them from slide to slide.
let serial=0

const kind=n=>kinds[n-1]
const name=(n,t)=>t(kind(n).ko,kind(n).en)
const empty=s=>Array.from({length:SIZE*SIZE},(_,at)=>at).filter(at=>!s.tiles.some(x=>x.at===at))
const points=(n,t)=>t(n.toLocaleString('en-US')+'점',n.toLocaleString('en-US')+(n===1?' pt':' pts'))
// The four spots of one row or column, starting from the wall the tiles move to.
const line=(dir,k)=>[0,1,2,3].map(j=>dir===LEFT?k*4+j:dir===RIGHT?k*4+3-j:dir===UP?j*4+k:(3-j)*4+k)

function add(s){
  const spots=empty(s)
  const at=spots[Math.floor(Math.random()*spots.length)]
  s.tiles.push({id:++serial,at,n:Math.random()<.9?1:2})
}
function slide(s,dir){
  const tiles=[],gone=[]
  let won=0,best=0,moved=false
  for(let k=0;k<SIZE;k++){
    const spots=line(dir,k)
    let last=null,slot=0
    for(const at of spots){
      const tile=s.tiles.find(x=>x.at===at)
      if(!tile) continue
      if(last?.n===tile.n){
        // The tile behind slides under the one in front, which turns into the next step. It joins only once a slide.
        last.n++
        gone.push({id:tile.id,at:last.at})
        won+=2**last.n
        best=Math.max(best,last.n)
        moved=true
        last=null
      } else {
        last={id:tile.id,at:spots[slot++],n:tile.n}
        tiles.push(last)
        moved||=last.at!==at
      }
    }
  }
  return moved&&{tiles,gone,won,best}
}
const over=s=>!empty(s).length&&![LEFT,UP].some(dir=>slide(s,dir))

const place=x=>`--x:${x.at%4};--y:${Math.floor(x.at/4)};--c:${kind(x.n).color}`
const picture=n=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#life-${n}"/></svg>`
const being=(x,cls='')=>`<div class="being${cls}" data-id="${x.id}" data-at="${x.at}" data-n="${x.n}" style="${place(x)}"><span>${picture(x.n)}</span></div>`
const rungs=s=>range(GOAL,i=>{
  const n=i+1
  if(n<=s.top) return `<i class="rung${n===s.top?' top':''}" style="--c:${kind(n).color}">${picture(n)}</i>`
  // The goal is no secret; the steps on the way are.
  return n===GOAL?`<i class="rung peak" style="--c:${kind(n).color}">${picture(n)}</i>`:'<i class="rung">?</i>'
})
const reached=(s,t)=>t(`${GOAL}단계 중 ${s.top}단계 ${name(s.top,t)}까지 열었어요. 마지막은 ${name(GOAL,t)}이에요.`,
  `Step ${s.top} of ${GOAL} open: ${name(s.top,t)}. The last step is the ${name(GOAL,t)}.`)
const rows=(s,t)=>range(SIZE,y=>'<li>'+t(`${y+1}줄: `,`Row ${y+1}: `)+[0,1,2,3].map(x=>{
  const tile=s.tiles.find(b=>b.at===y*4+x)
  return tile?name(tile.n,t):t('빈칸','empty')
}).join(', ')+'</li>')
const wayName=(i,t)=>t(ways[i][0]+' 밀기','Slide '+ways[i][1])

export default {
  // Arrow keys come through the common key hook that turn games opt into.
  slide:true,
  // A stroke on the tiles counts as one slide, and a lost round still keeps its points.
  swipe:'.field',
  points:true,
  // The round can end under a finger on the arrow buttons, so the result dialog waits out a quick second press.
  settle:600,
  hold:600,
  keep:s=>s.moves>=30,
  create(){
    const s={phase:'running',tiles:[],gone:[],score:0,moves:0,top:1,fresh:false,joined:0,stuck:null,nudge:0}
    add(s)
    add(s)
    s.top=Math.max(...s.tiles.map(x=>x.n))
    return s
  },
  key:e=>keys.get(e.code),
  move(s,a,dir){
    if(s.phase!=='running'||a!=='pick'||![LEFT,UP,RIGHT,DOWN].includes(dir)) return
    const next=slide(s,dir)
    s.joined=0
    if(!next){ s.stuck=dir; s.nudge++; return }
    s.stuck=null
    s.tiles=next.tiles
    s.gone=next.gone
    s.score+=next.won
    s.joined=next.best
    s.moves++
    s.fresh=next.best>s.top
    s.top=Math.max(s.top,next.best)
    if(s.top===GOAL){ s.phase='won'; return }
    add(s)
    s.top=Math.max(s.top,s.tiles.at(-1).n)
    if(over(s)) s.phase='lost'
  },
  // Joining rings higher the further the new step is up the ladder.
  note:s=>s.joined&&Math.round(330*2**(s.joined/6)),
  display:(s,t)=>points(s.score,t),
  units:points,
  // Two lines, so a narrow dialog never breaks the points in the middle.
  result:(s,t)=>t(`${name(s.top,t)}까지`,`Reached the ${name(s.top,t)}`)+'\n'+points(s.score,t),
  why:(s,t)=>s.phase==='lost'?t('빈칸도, 합칠 짝도 없어요.','No empty spot and no pair left to join.'):'',
  message(s,t){
    // Every other slide adds an invisible mark so the live hint is read again even when its words stay the same.
    const again=s.moves%2?'\u200b':''
    if(s.stuck!==null) return t(`${ways[s.stuck][0]}는 움직일 그림이 없어요. 다른 쪽으로 밀어 보세요.`,
      `Nothing can move ${ways[s.stuck][1]}. Try another direction.`)+(s.nudge%2?'':'\u200b')
    if(!s.moves){
      const fine=globalThis.matchMedia?.('(pointer:fine)').matches
      return fine?t('방향키를 누르거나 판을 끌어 보세요. 같은 그림 둘이 만나면 다음 단계가 돼요.','Press an arrow key or drag the board. When two matching pictures meet, they become the next step.')
        :t('판을 밀어 보세요. 같은 그림 둘이 만나면 다음 단계가 돼요.','Swipe the board. When two matching pictures meet, they become the next step.')
    }
    const n=empty(s).length
    if(!n) return t('빈칸이 없어요! 같은 그림 둘을 합쳐 자리를 만드세요. 합칠 짝도 없으면 끝나요.','No empty spots! Join a pair to make room. The round ends when no pair is left.')+again
    if(s.top===GOAL-1) return t(`${name(s.top,t)} 둘을 합치면 ${name(GOAL,t)}이에요!`,`Join two ${kind(s.top).many} to make the ${name(GOAL,t)}!`)+again
    if(s.fresh) return t(`새 단계: ${name(s.top,t)}! 둘을 합치면 무엇이 될까요?`,`New step: ${name(s.top,t)}! What will two of them make?`)+again
    return t(`${name(s.top,t)} 둘을 합치면 새 단계가 열려요 · 빈칸 ${n}개`,`Join two ${kind(s.top).many} to open a new step · ${n} empty spot${n===1?'':'s'}`)+again
  },
  paint(s,t){
    return `<div class="life">
      <svg class="defs" aria-hidden="true" width="0" height="0">${kinds.map((k,i)=>`<symbol id="life-${i+1}" viewBox="0 0 100 100">${k.art}</symbol>`).join('')}</svg>
      <div class="field">${range(SIZE*SIZE,()=>'<i class="spot"></i>')}${s.tiles.map(x=>being(x)).join('')}</div>
      <div class="ladder" role="img" data-top="${s.top}" aria-label="${reached(s,t)}">${rungs(s)}</div>
      <ol class="rows">${rows(s,t)}</ol>
      <div class="ways">${[LEFT,UP,DOWN,RIGHT].map(i=>`<button type="button" data-pick="${i}" aria-label="${wayName(i,t)}">${ways[i][2]}</button>`).join('')}</div>
    </div>`
  },
  // Move the tiles in place so they glide, and so a focused arrow button keeps focus.
  patch(board,s,t){
    const field=board.querySelector('.field')
    if(!field){ board.innerHTML=this.paint(s,t); return }
    const now=new Map(s.tiles.map(x=>[x.id,x])),under=new Map(s.gone.map(x=>[x.id,x]))
    for(const tile of field.querySelectorAll('.being')){
      const id=Number(tile.dataset.id),x=now.get(id)
      if(!x){
        // A joined tile glides under the one it joined and stays hidden there until the next slide.
        const to=!tile.classList.contains('gone')&&under.get(id)
        if(!to){ tile.remove(); continue }
        tile.classList.add('gone')
        tile.style.setProperty('--x',to.at%4)
        tile.style.setProperty('--y',Math.floor(to.at/4))
        continue
      }
      now.delete(id)
      if(tile.dataset.at===String(x.at)&&tile.dataset.n===String(x.n)) continue
      tile.style.cssText=place(x)
      tile.dataset.at=x.at
      if(tile.dataset.n===String(x.n)) continue
      tile.dataset.n=x.n
      tile.querySelector('use').setAttribute('href','#life-'+x.n)
      tile.classList.remove('fresh','grown')
      void tile.offsetWidth
      tile.classList.add('grown')
    }
    for(const x of now.values()) field.insertAdjacentHTML('beforeend',being(x,' fresh'))
    // A direction with nothing to move shakes the board, even when the hint is off screen.
    const nudge=s.stuck===null?'':String(s.nudge)
    if((field.dataset.nudge??'')!==nudge){
      field.dataset.nudge=nudge
      field.classList.remove('stuck')
      if(nudge){ void field.offsetWidth; field.classList.add('stuck') }
    }
    const ladder=board.querySelector('.ladder')
    if(ladder.dataset.top!==String(s.top)){ ladder.dataset.top=s.top; ladder.innerHTML=rungs(s) }
    ladder.setAttribute('aria-label',reached(s,t))
    board.querySelector('.rows').innerHTML=rows(s,t)
    for(const button of board.querySelectorAll('.ways button')) button.setAttribute('aria-label',wayName(Number(button.dataset.pick),t))
  }
}
