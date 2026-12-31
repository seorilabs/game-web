const W=7,CELLS=W*W
// Five yards from easy to hard: # bush, . hole, $ acorn, @ squirrel. Every one was checked breadth first in tests/mini.test.mjs.
const YARDS=[
`#######
#    .#
#     #
# @$  #
#     #
#     #
#######`,
`#######
##   ##
#. $  #
#@# # #
#  $ .#
##   ##
#######`,
`#######
#  .  #
# $#$ #
# .@. #
#  $  #
#     #
#######`,
`#######
#     #
#.$.  #
#$  $ #
#@.# ##
## # ##
#######`,
`#######
##   .#
#     #
#@$# ##
# $ . #
##. $ #
#######`]
// The fewest moves each yard needs.
const PARS=[6,16,20,30,37]
const dirs=['left','up','right','down']
const steps={left:-1,up:-W,right:1,down:W}
const ways={left:['왼쪽','left'],up:['위쪽','up'],right:['오른쪽','right'],down:['아래쪽','down']}
const keys=new Map([['ArrowLeft','left'],['KeyA','left'],['ArrowUp','up'],['KeyW','up'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowDown','down'],['KeyS','down'],['Backspace','undo'],['Delete','undo'],['KeyZ','undo']])
// A quick second tap on the spot that just finished a yard must not move the squirrel in the next one.
const CALM=400
const now=()=>globalThis.performance?.now()??Date.now()

function read(k){
  const cells=[...YARDS[k].split('\n').map(r=>r.padEnd(W)).join('')]
  const find=chars=>cells.flatMap((c,i)=>chars.includes(c)?[i]:[])
  return {walls:cells.map(c=>c==='#'),holes:find('.*+'),acorns:find('$*'),me:find('@+')[0]}
}
function open(s,k){
  const y=read(k)
  return Object.assign(s,{yard:k,walls:y.walls,holes:y.holes,acorns:y.acorns,me:y.me,trail:[],moves:0,par:PARS[k],score:s.total})
}
const home=s=>s.acorns.filter(i=>s.holes.includes(i)).length
// An acorn off its hole that lies flat against bushes, all along a stretch with no hole, can never reach a hole again.
// A corner is the shortest such stretch; a first yard's acorn pushed down onto the bottom row is a long one (review 1).
function flat(s,i){
  for(const [side,along] of [[-W,1],[W,1],[-1,W],[1,W]]){
    if(!s.walls[i+side]) continue
    let open=false
    for(const dir of [along,-along]) for(let j=i;!s.walls[j];j+=dir) if(!s.walls[j+side]||s.holes.includes(j)) open=true
    if(!open) return true
  }
  return false
}
const corner=s=>s.phase==='running'&&s.acorns.some(i=>!s.holes.includes(i)&&flat(s,i))
const moves=(n,t)=>t(n+'번',n+(n===1?' move':' moves'))
const spot=(i,t)=>t(`${Math.floor(i/W)+1}줄 ${i%W+1}칸`,`Row ${Math.floor(i/W)+1}, spot ${i%W+1}`)
// Yard 3 is 삼 and takes 은; 2, 4 and 5 end in a vowel and take 는.
const topic=k=>k===3?'은':'는'
const object=k=>[1,3].includes(k)?'을':'를'

const art={
  bush:`<g fill="#4f9a4a" stroke="#1f5a2a" stroke-width="2"><circle cx="15" cy="28" r="11"/><circle cx="33" cy="28" r="11"/><circle cx="24" cy="18" r="12"/></g>
    <g fill="#7cc35b"><circle cx="20" cy="14" r="3"/><circle cx="31" cy="24" r="2.5"/><circle cx="12" cy="26" r="2.2"/></g>`,
  hole:`<ellipse cx="24" cy="27" rx="15" ry="11" fill="#5a3b1c" stroke="#2f1d0a" stroke-width="2"/><ellipse cx="24" cy="29.5" rx="10.5" ry="6.5" fill="#2f1d0a"/>`,
  acorn:`<g stroke="#4a2a0a" stroke-width="2" stroke-linejoin="round"><path d="M14 22C14 33 18.5 40 24 42C29.5 40 34 33 34 22Z" fill="#c9852e"/>
    <path d="M11 22C11 13 17 9.5 24 9.5C31 9.5 37 13 37 22Z" fill="#7a4a1e"/><path d="M24 9.5V5" stroke-linecap="round"/></g>
    <path d="M17 19L20 13M23 19L25 12M29 19L30.5 13" stroke="#5c3510" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="19.5" cy="29" rx="2" ry="4.5" fill="#e9b468"/>`,
  // The squirrel faces where it last went: drawn facing left, it turns around after a step right.
  squirrel:`<path d="M30 40C44 40 46 24 40 14C36 8 28 10 30 16C33 24 26 28 30 40Z" fill="#d98a3d" stroke="#6b3a12" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="22" cy="31" rx="10" ry="10" fill="#e9a457" stroke="#6b3a12" stroke-width="2"/><ellipse cx="22" cy="33" rx="5.5" ry="6" fill="#fbe2bb"/>
    <circle cx="17" cy="18" r="8.5" fill="#e9a457" stroke="#6b3a12" stroke-width="2"/><path d="M12 12L12.5 6.5L16.5 10.5M19 10L21.5 5.5L23 11" fill="#e9a457" stroke="#6b3a12" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="14" cy="17" r="1.8" fill="#2a1606"/><circle cx="9.3" cy="20" r="1.5" fill="#2a1606"/>`
}

function label(s,i,t){
  const what=s.walls[i]?t('덤불','bush'):i===s.me?t('다람쥐','squirrel'):s.acorns.includes(i)
    ?s.holes.includes(i)?t('구멍에 든 도토리','acorn in a hole'):t('도토리','acorn')
    :s.holes.includes(i)?t('구멍','hole'):t('빈 땅','open ground')
  return spot(i,t)+' · '+what+(i===s.me&&s.holes.includes(i)?t(', 구멍 위',', on a hole'):'')
}
function square(s,i,t){
  const wall=s.walls[i],hole=s.holes.includes(i),acorn=s.acorns.includes(i),me=i===s.me
  const flip=me&&s.face!=='left'?' transform="matrix(-1 0 0 1 48 0)"':''
  const picture=wall?art.bush:(hole?art.hole:'')+(acorn?art.acorn:'')+(me?`<g class="squirrel"><g${flip}>${art.squirrel}</g></g>`:'')
  const cls='spot'+(wall?' bush':'')+(hole?' hole':'')+(acorn?' acorn':'')+(acorn&&hole?' home':'')+(me?' me':'')
  return `<button type="button" data-pick="${i}" class="${cls}" tabindex="-1" aria-label="${label(s,i,t)}"${s.phase!=='running'?' disabled':''}>
    <svg viewBox="0 0 48 48" aria-hidden="true">${picture}</svg></button>`
}
// Undo and start over are drawn, so they look the same on every system font.
const icons={
  undo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10L9 15M4 10H14A6 6 0 0 1 14 22H10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  reset:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12A7 7 0 1 0 8 6.3M8 1.5V6.5H3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
const pad=(act,sign,name,t,off)=>`<button type="button" data-act="${act}" class="${dirs.includes(act)?'way':'fix'}" aria-label="${name}" title="${name}"${off?' disabled':''}>${sign}</button>`

export default {
  lower:true,
  // Arrow keys, WASD and undo keys come through the common key hook that turn games opt into.
  slide:true,
  // The last push can end under a finger or a held Enter, so the result dialog waits out a quick second press.
  settle:600,
  hold:600,
  yards:YARDS,
  pars:PARS,
  corner,
  // New game asks first once anything would be lost: past yards cannot be taken back (review 2).
  keep:s=>s.score>0,
  create(){
    return open({phase:'running',total:0,score:0,note:'',nudge:0,face:'right',cleared:null,since:-Infinity,start:null},0)
  },
  key:e=>keys.get(e.code),
  move(s,a,c){
    if(s.phase!=='running') return
    if(a==='pick'&&(c==='undo'||c==='reset')) a=c
    // Arrow buttons sit under a finger like the spots do, so they wait out a quick second press after a yard too (review 2).
    const button=dirs.includes(a)
    if(button){ c=a; a='pick' }
    const note=n=>{ s.note=n; s.nudge++ }
    if(a==='undo'||a==='reset'){
      if(!s.trail.length) return note('none')
      const back=a==='undo'?s.trail.pop():s.trail[0]
      if(a==='reset') s.trail=[]
      s.me=back.me
      s.acorns=[...back.acorns]
      s.moves=s.trail.length
      s.score=s.total+s.moves
      return note(a)
    }
    if(a!=='pick') return
    let way
    if(dirs.includes(c)){
      if(button&&now()-s.since<CALM) return
      way=c
    } else {
      if(!Number.isInteger(c)||c<0||c>=CELLS) return
      if(now()-s.since<CALM) return
      const x=c%W,y=Math.floor(c/W),mx=s.me%W,my=Math.floor(s.me/W)
      if(c===s.me) return note('here')
      if(x!==mx&&y!==my) return note('far')
      way=x<mx?'left':x>mx?'right':y<my?'up':'down'
    }
    s.face=way==='left'||way==='right'?way:s.face
    s.way=way
    const n=s.me+steps[way]
    if(s.walls[n]) return note('wall')
    let pushed=false
    if(s.acorns.includes(n)){
      const b=n+steps[way]
      if(s.walls[b]||s.acorns.includes(b)) return note('blocked')
      s.trail.push({me:s.me,acorns:[...s.acorns]})
      s.acorns=s.acorns.map(i=>i===n?b:i)
      pushed=true
    } else s.trail.push({me:s.me,acorns:[...s.acorns]})
    s.me=n
    s.moves=s.trail.length
    s.score=s.total+s.moves
    note(pushed?'pushed':'walked')
    if(home(s)<s.acorns.length) return
    s.total+=s.moves
    s.score=s.total
    s.cleared={yard:s.yard,moves:s.moves,par:s.par}
    if(s.yard===YARDS.length-1){ s.phase='won'; return }
    open(s,s.yard+1)
    s.face='right'
    s.since=now()
    s.note='cleared'
  },
  // The badge counts every yard so far; the line above the yard counts this yard only (review 1).
  // The English badge stays on one line at 320px, so the yard never moves when it grows (review 2).
  display:(s,t)=>t(`마당 ${s.yard+1}/${YARDS.length} · 모두 ${s.score}번`,`Yard ${s.yard+1}/${YARDS.length} · ${s.score} total`),
  units:moves,
  result:(s,t)=>t(`모두 ${s.score}번 움직였어요\n최소 ${PARS.reduce((a,b)=>a+b)}번`,`${moves(s.score,t)} in all\nFewest ${PARS.reduce((a,b)=>a+b)}`),
  message(s,t){
    // Every other note adds an invisible mark so the live hint is read again when its words stay the same.
    const again=s.nudge%2?'':'\u200b'
    const filled=t(` · 구멍에 든 도토리 ${home(s)}/${s.acorns.length}`,` · ${home(s)}/${s.acorns.length} acorns in holes`)
    if(s.note==='cleared'){
      const c=s.cleared,k=s.yard
      return t(`마당 ${k} 끝! ${c.moves}번(최소 ${c.par}번). 마당 ${k+1}${topic(k+1)} 최소 ${s.par}번이에요.`,
        `Yard ${k} done! ${moves(c.moves,t)} (fewest ${c.par}). Yard ${k+1} takes at least ${s.par}.`)
    }
    if(corner(s)) return t('도토리가 구석이나 덤불 가에 붙어 구멍까지 갈 수 없어요. ↶ 되돌리기나 ⟲ 처음부터를 누르세요.',
      'An acorn is stuck in a corner or against a bush and can’t reach a hole. Press ↶ Undo or ⟲ Start over.')+again
    if(s.note==='wall') return t(`${ways[s.way][0]}은 덤불이라 못 가요.`,`A bush blocks the way ${ways[s.way][1]}.`)+again
    if(s.note==='blocked') return t('도토리 뒤가 막혀 밀 수 없어요. 도토리는 한 번에 하나만, 빈 땅이나 구멍으로 밀려요.',
      'That acorn can’t move: something is behind it. You push one acorn at a time onto open ground or a hole.')+again
    if(s.note==='far') return t('다람쥐와 같은 줄이나 같은 세로줄을 누르면 그쪽으로 한 칸 가요.','Tap a spot in the squirrel’s row or column to step one spot that way.')+again
    if(s.note==='here') return t('다람쥐가 있는 칸이에요. 옆 칸을 누르면 그쪽으로 가요.','That is the squirrel. Tap a spot beside it to step there.')+again
    if(s.note==='none') return t('되돌릴 움직임이 없어요.','Nothing to undo yet.')+again
    if(s.note==='undo') return t('한 번 되돌렸어요','Took back one move')+filled+again
    if(s.note==='reset') return t(`마당 ${s.yard+1}${object(s.yard+1)} 처음부터 다시 해요.`,`Yard ${s.yard+1} starts over.`)+again
    if(s.note==='pushed') return t(`도토리를 밀었어요. 다람쥐는 ${spot(s.me,t)}에 있어요`,`Pushed an acorn. The squirrel is at ${spot(s.me,t).replace('Row','row')}`)+filled+again
    if(s.note==='walked') return t(`다람쥐가 ${spot(s.me,t)}으로 갔어요`,`The squirrel went to ${spot(s.me,t).replace('Row','row')}`)+filled+again
    const fine=globalThis.matchMedia?.('(pointer:fine)').matches
    // Short enough that the help stays on a 720px desktop screen in English too (review 1).
    return t('다람쥐로 도토리를 밀어 구멍에 넣으세요. 당길 수는 없어요. ','Push the acorns into the holes. The squirrel never pulls. ')+
      (fine?t('방향키로 움직이고 ⌫로 되돌려요.','Arrow keys move, ⌫ undoes.'):t('다람쥐 옆 칸이나 아래 화살표를 누르세요.','Tap a spot beside it or the arrows below.'))
  },
  paint(s,t){
    const done=s.phase!=='running'
    const head=t(`마당 ${s.yard+1} / ${YARDS.length} · 구멍 ${home(s)}/${s.acorns.length} · ${s.moves}번 · 최소 ${s.par}번`,
      `Yard ${s.yard+1}/${YARDS.length} · holes\u00a0${home(s)}/${s.acorns.length} · ${moves(s.moves,t).replace(' ','\u00a0')} · par\u00a0${s.par}`)
    return `<div class="yard" data-yard="${s.yard}" data-me="${s.me}" data-acorns="${[...s.acorns].sort((a,b)=>a-b).join(',')}"
      data-holes="${s.holes.join(',')}" data-walls="${s.walls.map(w=>w?1:0).join('')}">
      <p class="nudge-head">${head}</p>
      <div class="ground">${Array.from({length:CELLS},(_,i)=>square(s,i,t)).join('')}</div>
      <div class="pad">${pad('undo',icons.undo,t('되돌리기','Undo'),t,done||!s.trail.length)}${pad('left','←',t('왼쪽','Left'),t,done)}${pad('up','↑',t('위','Up'),t,done)}${
        pad('down','↓',t('아래','Down'),t,done)}${pad('right','→',t('오른쪽','Right'),t,done)}${pad('reset',icons.reset,t('처음부터','Start over'),t,done||!s.trail.length)}</div>
    </div>`
  }
}
