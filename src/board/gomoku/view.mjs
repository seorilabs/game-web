import {t} from '../../../assets/language.mjs'
import {range} from '../look.mjs'
import {SIZE,name,spot} from './rules.mjs'

const STEP=24,EDGE=20,WIDTH=EDGE*2+STEP*(SIZE-1),INK='#5d4320'
const place=move=>{ const i=spot(move); return [EDGE+i%SIZE*STEP,EDGE+(SIZE-1-Math.floor(i/SIZE))*STEP] }
const at=n=>EDGE+n*STEP
const lines=range(SIZE,i=>`<path d="M${at(i)} ${at(0)}V${at(14)}M${at(0)} ${at(i)}H${at(14)}" stroke="${INK}" stroke-width="${i%14?1:1.8}"/>`)
  +range(9,i=>`<circle cx="${at(3+i%3*4)}" cy="${at(3+Math.floor(i/3)*4)}" r="2.8" fill="${INK}"/>`)
const stone=(x,y,side,cls='')=>`<g class="${cls}"><ellipse cx="${x+.8}" cy="${y+2.4}" rx="11" ry="10.8" fill="#3a220a66"/><circle cx="${x}" cy="${y}" r="10.9" fill="url(#${side?'white':'black'})"/></g>`

function draw({board,last,turn},{picked,fresh,end}={}){
  let art=lines
  for(const [i,side] of board.entries()) if(side) art+=stone(...place(name(i)),side-1,i===last&&fresh?'drop':'')
  if(end?.line){
    const [[a,b],[c,d]]=[end.line[0],end.line.at(-1)].map(place)
    art+=`<path class="row" d="M${a} ${b}L${c} ${d}"/>`
  }else if(last>=0){ const [x,y]=place(name(last)); art+=`<circle cx="${x}" cy="${y}" r="4" fill="#b23a2c"/>` }
  if(picked){
    const [x,y]=place(picked)
    art+=`<path class="guide" d="M${x} ${at(0)}V${at(14)}M${at(0)} ${y}H${at(14)}"/>${stone(x,y,turn,'ghost')}<circle class="ring" cx="${x}" cy="${y}" r="14"/>`
  }
  return art
}
const side=n=>n?t('백','White'):t('흑','Black')

export default {
  size:[WIDTH,WIDTH],columns:SIZE,step:STEP,settings:{},
  spots:Array.from({length:SIZE*SIZE},(_,i)=>name((SIZE-1-Math.floor(i/SIZE))*SIZE+i%SIZE)),
  place,draw,side,
  hero:()=>({moves:'h8 i9 h9 h10 i8 g8 j9 i10 k10 h7 j8 k8 j10'.split(' ')}),
  chip:n=>`<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="url(#${n?'white':'black'})"/></svg>`,
  label:({board},at)=>{ const c=board[spot(at)]; return c?t(side(c-1)+' 돌',side(c-1)+' stone'):t('빈자리','empty') },
  say:(_,move)=>move,
  hint:({picked,touch})=>picked?t('고른 자리가 맞으면 ‘두기’를 누르세요.','If this is the spot, press Place.'):touch?t('놓을 자리를 누르세요.','Tap a spot for your stone.'):t('놓을 자리를 고르세요.','Choose a spot for your stone.'),
  reason:({reason})=>reason==='five'?t('다섯 개를 먼저 이었어요.','Five in a row.'):t('판이 가득 찼어요.','The board is full.'),
  rules:()=>[t('흑이 먼저 두고, 번갈아 한 개씩 놓아요.','Black goes first. Take turns placing one stone.'),
    t('가로, 세로, 대각선으로 다섯 개 이상을 먼저 이으면 이겨요.','Five or more in a row wins, in any direction.'),
    t('흑이 둘 수 없는 자리(금지 수)는 없어요. 판이 가득 차면 무승부예요.','There are no forbidden moves. A full board is a draw.')]
}
