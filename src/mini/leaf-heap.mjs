const W=6,H=9,KINDS=4,BONUS=100
const names=[['단풍잎','maple'],['은행잎','ginkgo'],['떡갈잎','oak'],['버들잎','willow']]
const keys=new Map([['ArrowLeft','left'],['KeyA','left'],['ArrowUp','up'],['KeyW','up'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowDown','down'],['KeyS','down']])
const steps={left:[-1,0],up:[0,-1],right:[1,0],down:[0,1]}
// Each kind has its own shape and color, so the leaves still differ without color.
const art=[
  ['#d8432a','#6e1a0c','M24 4L28.5 14.5L38.5 10.5L35 20.5L44 24.5L34 28.5L36.5 38L26.5 33.5L24 42L21.5 33.5L11.5 38L14 28.5L4 24.5L13 20.5L9.5 10.5L19.5 14.5Z'],
  ['#f2bd25','#7a5600','M24 32C13 31 5 21 6 9.5Q15 5 21.5 9.5L24 16L26.5 9.5Q33 5 42 9.5C43 21 35 31 24 32Z'],
  ['#b0743a','#4f2e10','M24 5C30 5 31 11 28.5 12.5C35 11 37 18 31.5 20C38 20 39 27.5 32.5 28.5C38 31 35.5 38 28.5 35.5L26 40H22L19.5 35.5C12.5 38 10 31 15.5 28.5C9 27.5 10 20 16.5 20C11 18 13 11 19.5 12.5C17 11 18 5 24 5Z'],
  ['#4f9e45','#1b4f1d','M24 4C37 13 38 30 24 41C10 30 11 13 24 4Z']]

const at=(x,y)=>y*W+x
const count=leaves=>leaves.filter(n=>n>=0).length
// Every leaf joined to i through touching leaves of its kind; corners do not join.
function group(leaves,i){
  const kind=leaves[i]
  if(!Number.isInteger(i)||kind===undefined||kind<0) return []
  const seen=new Set([i]),queue=[i]
  for(const here of queue){
    const x=here%W,y=Math.floor(here/W)
    for(const [dx,dy] of Object.values(steps)){
      const nx=x+dx,ny=y+dy,n=at(nx,ny)
      if(nx>=0&&nx<W&&ny>=0&&ny<H&&!seen.has(n)&&leaves[n]===kind){ seen.add(n); queue.push(n) }
    }
  }
  return [...seen]
}
const live=leaves=>leaves.some((n,i)=>n>=0&&group(leaves,i).length>1)
// Leaves fall to the bottom of their column, and columns with no leaves close up to the left.
function fall(leaves){
  const cols=[]
  for(let x=0;x<W;x++){
    const col=[]
    for(let y=0;y<H;y++) if(leaves[at(x,y)]>=0) col.push(leaves[at(x,y)])
    if(col.length) cols.push(col)
  }
  const out=Array(W*H).fill(-1)
  cols.forEach((col,x)=>col.forEach((n,k)=>{ out[at(x,H-col.length+k)]=n }))
  return out
}
// One leaf, not one leaves, in English (review 1).
const leftover=n=>n+(n===1?' leaf left':' leaves left')
const points=(n,t)=>t(n.toLocaleString('en-US')+'점',n.toLocaleString('en-US')+(n===1?' pt':' pts'))
const spot=(i,t)=>t(`${Math.floor(i/W)+1}줄 ${i%W+1}칸`,`Row ${Math.floor(i/W)+1}, spot ${i%W+1}`)
const kind=(k,t)=>t(...names[k])
// The leaf nearest to i, for the picker once the leaf under it is swept away.
function nearest(leaves,i){
  let best=i,far=Infinity
  leaves.forEach((n,j)=>{
    const d=Math.abs(j%W-i%W)+Math.abs(Math.floor(j/W)-Math.floor(i/W))
    if(n>=0&&d<far){ far=d; best=j }
  })
  return best
}

function label(s,i,t){
  const n=s.leaves[i]
  if(n<0) return spot(i,t)+t(' · 빈자리',' · empty')
  const size=group(s.leaves,i).length
  return spot(i,t)+' · '+kind(n,t)+(size>1?t(` · ${size}장 무리, `,` · group of ${size}, `)+points(size*(size-1),t):t(' · 혼자예요',' · on its own'))
}
function leaf(s,i,t,lit){
  const n=s.leaves[i],done=s.phase!=='running'
  const [fill,line,d]=n>=0?art[n]:[]
  const picture=n<0?'':`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 ${n===1?44:45}V${n===1?17:12}" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/></svg>`
  const cls='leaf'+(n<0?' none':' k'+n)+(i===s.cursor?' pick':'')+(lit.has(i)?' grp':'')+(s.fell.includes(i)?' fell':'')
  return `<button type="button" data-pick="${i}" class="${cls}" tabindex="${i===s.cursor?0:-1}" aria-label="${label(s,i,t)}"${done?' disabled':''}>${picture}</button>`
}

export default {
  // A higher score is better, and a round that ends with leaves left still keeps its points.
  points:true,
  // Arrow keys and WASD come through the common key hook that turn games opt into.
  slide:true,
  // The last sweep can end under a finger or a held Enter, so the result dialog waits out a quick second press.
  settle:600,
  hold:600,
  cols:W,
  rows:H,
  group,
  live,
  fall,
  left:count,
  create(){
    let leaves
    for(let tries=0;tries<50;tries++){
      leaves=Array.from({length:W*H},()=>Math.floor(Math.random()*KINDS))
      if(live(leaves)) break
    }
    // Fifty heaps without one pair do not happen in practice, but the first move must always exist.
    if(!live(leaves)) leaves[1]=leaves[0]
    return {phase:'running',leaves,score:0,bonus:0,sweeps:0,cursor:at(0,H-1),note:'',nudge:0,last:null,fell:[]}
  },
  // Keys count only while the heap has focus: the arrows pick a leaf, Enter or Space on the heap itself sweeps.
  key(e){
    const target=e.target??{}
    if(target.closest&&!target.closest('#mini-board')) return
    if(keys.has(e.code)) return keys.get(e.code)
    if((e.key==='Enter'||e.key===' ')&&target.id==='mini-board') return 'here'
  },
  aim:s=>`[data-pick="${s.cursor}"]`,
  move(s,a,c){
    if(s.phase!=='running'||a!=='pick') return
    const note=n=>{ s.note=n; s.nudge++ }
    if(steps[c]){
      const [dx,dy]=steps[c],x=s.cursor%W+dx,y=Math.floor(s.cursor/W)+dy
      if(x>=0&&x<W&&y>=0&&y<H) s.cursor=at(x,y)
      s.note=''
      s.fell=[]
      return
    }
    if(c==='here') c=s.cursor
    if(!Number.isInteger(c)||c<0||c>=W*H) return
    s.cursor=c
    s.fell=[]
    if(s.leaves[c]<0) return note('empty')
    const swept=group(s.leaves,c)
    if(swept.length<2) return note('alone')
    const gone=s.leaves.map((n,i)=>swept.includes(i)?-1:n)
    // Remember where each leaf came from, so the ones that moved can settle into place.
    const from=fall(gone.map((n,i)=>n<0?-1:i))
    s.leaves=fall(gone)
    s.fell=from.flatMap((j,i)=>j>=0&&j!==i?[i]:[])
    const gain=swept.length*(swept.length-1)
    s.score+=gain
    s.sweeps++
    s.last={n:swept.length,gain}
    if(s.leaves[s.cursor]<0) s.cursor=nearest(s.leaves,s.cursor)
    note('swept')
    if(live(s.leaves)) return
    s.bonus=count(s.leaves)?0:BONUS
    s.score+=s.bonus
    s.phase=s.bonus?'won':'lost'
  },
  display:(s,t)=>points(s.score,t)+t(' · 남은 잎 ',' · ')+count(s.leaves)+t('',' left'),
  units:points,
  // Two lines, so a narrow dialog never breaks the points in the middle.
  result:(s,t)=>(s.bonus?t(`낙엽을 모두 쓸었어요! 보너스 ${BONUS}점`,`Every leaf swept! ${BONUS} bonus`)
    :t(`남은 잎 ${count(s.leaves)}장`,leftover(count(s.leaves))))+'\n'+points(s.score,t),
  why:(s,t)=>s.phase==='lost'?t('붙은 같은 잎이 더 없어요.','No touching matching leaves are left.'):'',
  message(s,t){
    // Every other note adds an invisible mark so the live hint is read again when its words stay the same.
    const again=s.nudge%2?'':'\u200b'
    const n=s.leaves[s.cursor]
    if(s.note==='alone') return t(`이 ${kind(n,t)}은 붙은 같은 잎이 없어요. 같은 잎이 2장 이상 붙은 무리를 누르세요.`,
      `This ${kind(n,t)} leaf has no matching leaf touching it. Tap a group of two or more.`)+again
    if(s.note==='empty') return t('빈자리예요. 잎을 누르세요.','That spot is empty. Tap a leaf.')+again
    if(s.note==='swept'){
      const {n:size,gain}=s.last
      return t(`${size}장을 쓸어 ${points(gain,t)}! `,`Swept ${size} for ${points(gain,t)}! `)+(s.sweeps===1
        ?t('위의 잎은 내려오고 빈 줄은 왼쪽으로 붙어요.','Leaves above fall and empty columns close to the left.')
        :t(`남은 잎 ${count(s.leaves)}장`,leftover(count(s.leaves))))+again
    }
    if(!s.sweeps){
      const fine=globalThis.matchMedia?.('(pointer:fine)').matches
      return t('같은 잎이 2장 이상 붙은 무리를 누르면 쓸려 나가요. 한 번에 많이 쓸수록 점수가 커요.',
        'Tap a group of two or more touching matching leaves to sweep it. Bigger groups score far more.')+
        (fine?t(' (방향키로 고르고 Enter)',' (arrow keys, then Enter)'):'')
    }
    const groups=new Set(s.leaves.map((_,i)=>group(s.leaves,i)).filter(g=>g.length>1).map(g=>Math.min(...g))).size
    return t(`남은 잎 ${count(s.leaves)}장 · 쓸 수 있는 무리 ${groups}개`,`${leftover(count(s.leaves))} · ${groups} group${groups===1?'':'s'} to sweep`)
  },
  paint(s,t){
    // The picker's group lights up while a leaf has keyboard focus (CSS :has), so arrow keys show what Enter sweeps.
    const lit=new Set(s.phase==='running'&&s.leaves[s.cursor]>=0?group(s.leaves,s.cursor):[])
    if(lit.size<2) lit.clear()
    return `<div class="heap" data-leaves="${s.leaves.join(',')}" data-cursor="${s.cursor}">${
      Array.from({length:W*H},(_,i)=>leaf(s,i,t,lit)).join('')}</div>`
  },
  // Keep keyboard focus on the picked leaf when the heap is drawn again.
  patch(board,s,t){
    const inside=board.contains(document.activeElement)
    board.innerHTML=this.paint(s,t)
    if(inside&&s.phase==='running') board.querySelector(`[data-pick="${s.cursor}"]`)?.focus({preventScroll:true})
  }
}
