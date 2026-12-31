import {t} from '../../../assets/language.mjs'
import {range} from '../look.mjs'
import {object} from '../josa.mjs'
import ART from './pieces.mjs'

const STEP=45,WIDTH=STEP*8
const FILES='abcdefgh'
const NAMES={p:['폰','pawn'],n:['나이트','knight'],b:['비숍','bishop'],r:['룩','rook'],q:['퀸','queen'],k:['킹','king']}
const WORTH={p:1,n:3,b:3,r:5,q:9,k:0}
const kind=letter=>t(...NAMES[letter.toLowerCase()])
const side=n=>n?t('흑','Black'):t('백','White')
const sideOf=letter=>letter===letter.toLowerCase()?1:0
const place=at=>[FILES.indexOf(at[0])*STEP+STEP/2,(8-at[1])*STEP+STEP/2]
const man=(letter,x,y,size=STEP,cls='',style='')=>{ const n=sideOf(letter); return `<g class="${cls}" style="${style}"><g class="man ${n?'dark':''}" transform="translate(${x-size/2} ${y-size/2}) scale(${size/45})">${ART[letter.toLowerCase()+(n?'d':'l')]}</g></g>` }
const picture=letter=>`<svg viewBox="0 0 45 45" aria-hidden="true">${man(letter,22.5,22.5)}</svg>`
const squares=range(64,i=>`<rect x="${i%8*STEP}" y="${(i>>3)*STEP}" width="${STEP}" height="${STEP}" fill="${(i%8+(i>>3))%2?'#6b3f1fc4':'#fff1cf55'}"/>`)

function draw(state,{picked,free,fresh,flip}={}){
  const xy=at=>place(at).map(n=>flip?WIDTH-n:n)
  const paint=(at,color)=>{ const [x,y]=xy(at); return `<rect x="${x-STEP/2}" y="${y-STEP/2}" width="${STEP}" height="${STEP}" fill="${color}"/>` }
  let art=squares
  for(const at of state.last??[]) art+=paint(at,'#ffd95a88')
  if(picked) art+=paint(picked,'#e9b949cc')
  const king=state.check&&spots.find(at=>state.at(at)===(state.turn?'k':'K'))
  if(king) art+=paint(king,'#d0321fb0')
  // Letters and numbers sit in the corners of the squares nearest the player. The pieces stand a little higher to leave them room.
  art+=range(8,i=>{
    const file=FILES[flip?7-i:i],rank=flip?i+1:8-i,ink=dark=>dark?'#f3dfb6':'#5d3a1c'
    return `<text x="${(i+1)*STEP-2}" y="${WIDTH-2.5}" text-anchor="end" fill="${ink(i%2===0)}">${file}</text><text x="3" y="${i*STEP+11}" fill="${ink(i%2===1)}">${rank}</text>`
  })
  for(const at of spots){
    const letter=state.at(at)
    if(!letter) continue
    const [x,y]=xy(at),moved=fresh&&at===state.last?.[1],[a,b]=moved?xy(state.last[0]):[x,y]
    art+=man(letter,x,y-2.6,42,moved?'slide':'',moved?`--dx:${a-x}px;--dy:${b-y}px`:'')
  }
  for(const at of picked?free:[]){
    const [x,y]=xy(at)
    art+=state.at(at)?`<circle cx="${x}" cy="${y}" r="19.5" fill="none" stroke="#b23a2c" stroke-width="4"/>`:`<circle cx="${x}" cy="${y}" r="7" fill="#2b1708cc" stroke="#fff3c9" stroke-width="1.8"/>`
  }
  return `<g class="chess">${art}</g>`
}
const spots=Array.from({length:64},(_,i)=>FILES[i%8]+(8-(i>>3)))

export default {
  size:[WIDTH,WIDTH],columns:8,step:STEP,settings:{},flips:true,spots,place,draw,side,
  split:move=>[move.slice(0,2),move.slice(2,4)],
  own:(state,at)=>Boolean(state.at(at))&&sideOf(state.at(at))===state.turn,
  hero:()=>({moves:'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b4 c2c3 b4a5 d2d4'.split(' ')}),
  chip:n=>picture(n?'k':'K'),
  label:(state,at)=>{ const letter=state.at(at); return letter?`${side(sideOf(letter))} ${kind(letter)}`:t('빈칸','empty') },
  say:(before,text,after)=>{
    const [from,to]=[text.slice(0,2),text.slice(2,4)],name=kind(before.at(from))
    return [t(`${name} ${from}에서 ${to}`,`${name} ${from} to ${to}`),name===kind('k')&&Math.abs(FILES.indexOf(from[0])-FILES.indexOf(to[0]))>1&&t('캐슬링','castles'),after.taken.length>before.taken.length&&t(`${kind(after.taken.at(-1))} 잡음`,`takes the ${kind(after.taken.at(-1))}`),
      text[4]&&t(`${kind(text[4])} 승격`,`becomes a ${kind(text[4])}`),after.check&&t('체크','check')].filter(Boolean).join(', ')
  },
  // What this side has taken, and how far ahead that puts it.
  extra(state,side){
    const mine=state.taken.filter(letter=>sideOf(letter)!==side).sort((a,b)=>'qrbnp'.indexOf(a.toLowerCase())-'qrbnp'.indexOf(b.toLowerCase()))
    const total=n=>spots.reduce((sum,at)=>{ const letter=state.at(at); return sum+(letter&&sideOf(letter)===n?WORTH[letter.toLowerCase()]:0) },0),lead=total(side)-total(1-side)
    return mine.length||lead>0?`<span class="taken" role="img" aria-label="${t('잡은 말','Taken')}: ${mine.map(kind).join(', ')||t('없음','none')}${lead>0?`, +${lead}`:''}">${mine.length?`<span class="pile">${mine.map((letter,i)=>`<i${letter===mine[i+1]?' class="again"':''}>${picture(letter)}</i>`).join('')}</span>`:''}${lead>0?`<b>+${lead}</b>`:''}</span>`:''
  },
  promoted:(text,turn)=>`${picture(turn?text[4]:text[4].toUpperCase())}<span>${kind(text[4])}</span>`,
  hint:({state,picked,free})=>picked?free.size?t(`${object(kind(state.at(picked)))} 옮길 곳을 누르세요.`,`Choose where the ${kind(state.at(picked))} goes.`):t('이 말은 지금 움직일 수 없어요.','This piece cannot move now.')
    :state.check?t('체크예요! 킹을 지키세요.','Check! Protect your king.'):t('옮길 말을 누르세요.','Choose a piece to move.'),
  reason:({reason})=>({mate:t('체크메이트예요.','Checkmate.'),stalemate:t('둘 수 있는 수가 없어요. 스테일메이트예요.','Stalemate: no legal move is left.'),repetition:t('같은 국면이 세 번 나왔어요.','The same position came up three times.'),
    fifty:t('50수 동안 잡은 말도, 움직인 폰도 없어요.','Fifty moves passed without a capture or a pawn move.'),material:t('어느 쪽도 이길 수 있는 말이 없어요.','Neither side has enough pieces to win.')})[reason],
  rules:()=>[t('상대 킹이 피할 수 없게 공격하면 체크메이트로 이겨요. 백이 먼저 둬요.','Attack the enemy king so it cannot escape: checkmate. White goes first.'),
    t('룩은 가로와 세로, 비숍은 대각선, 퀸은 여덟 방향으로 끝까지 가요. 킹은 한 칸씩 가요.','Rooks move in straight lines, bishops diagonally, queens both ways. Kings move one square.'),
    t('나이트는 두 칸 가고 옆으로 한 칸 꺾어요. 다른 말을 뛰어넘어요.','Knights go two squares and one to the side, jumping over pieces.'),
    t('폰은 앞으로 한 칸(처음에는 두 칸까지) 가고 대각선 앞을 잡아요. 끝까지 가면 다른 말로 바뀌어요.','Pawns go one square forward, or two at first, and capture diagonally. At the far end they become another piece.'),
    t('킹과 룩이 안 움직였고 사이가 비었으면 킹을 두 칸 옮겨 캐슬링해요. 체크를 받고 있거나 킹이 지나는 칸이 공격받으면 못 해요.','Castle by moving the king two squares toward a rook, if neither has moved and the way is clear. Not while in check, or across an attacked square.'),
    t('옆으로 두 칸 지나온 폰은 바로 다음 수에만 지나간 칸에서 잡을 수 있어요. 앙파상이라고 해요.','A pawn that just moved two squares past yours can be taken on the square it skipped, on the very next move (en passant).'),
    t('둘 수가 없거나, 같은 국면이 세 번 나오거나, 50수 동안 변화가 없거나, 이길 말이 없으면 무승부예요.','No legal move, the same position three times, fifty quiet moves, or too few pieces to win is a draw.')],
  css:'.man{--light:#fbf3df;--dark:#33210f}.man.dark{--light:#e7cf9f;--dark:#22160d}text{font:700 9px sans-serif}'
}
