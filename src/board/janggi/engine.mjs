import {candidates,make,unmake,inCheck,copy,write,play,result,moves,points,HORSE,ELEPHANT,CHARIOT,SOLDIER,HAN,POINTS} from './rules.mjs'
import {search,noise} from '../search.mjs'

const WORTH=POINTS.map(n=>n*100)
// What a piece gains by where it stands, from Cho's side: x is the file and y the rank, both from 0.
const middle=x=>4-Math.abs(x-4)
const PLACE=[()=>0,
  (x,y)=>[30,12,-25][y]+(x===4?8:0),
  (x,y)=>[16,20,-4][y],
  (x,y)=>middle(x)*9+Math.min(y,7)*7,
  (x,y)=>middle(x)*6+(y>1&&y<6?16:0),
  (x,y)=>middle(x)*4+Math.min(y,8)*4,
  (x,y)=>middle(x)*7+(y<4?10:0),
  (x,y)=>middle(x)*6+(y<8?(y-3)*13:20)]
const TABLE=Array.from({length:16},(_,piece)=>Int16Array.from({length:90},(_,i)=>{
  const kind=piece&7,y=Math.floor(i/9),home=piece&HAN?9-y:y
  if(!kind) return 0
  return WORTH[kind]+Math.round(PLACE[kind](i%9,home)||0)
}))
const CODES=[noise(16*90,0x1b873593),noise(16*90,0x4cf5ad43)]

function value(p){
  const {b}=p
  let sum=0
  for(let i=0;i<90;i++){
    const piece=b[i]
    if(!piece) continue
    const kind=piece&7,sign=piece&HAN?-1:1
    let worth=TABLE[piece][i]
    if(kind===SOLDIER&&i%9<8&&b[i+1]===piece) worth+=22 // Side by side, they guard each other.
    if(kind===CHARIOT) for(const d of [1,-1,9,-9]) for(let at=i+d,n=0;at>=0&&at<90&&n<6&&!(Math.abs(d)===1&&Math.floor(at/9)!==Math.floor((at-d)/9))&&!b[at];at+=d,n++) worth+=3
    if(kind===HORSE||kind===ELEPHANT) for(const d of [1,-1,9,-9]) if(i+d>=0&&i+d<90&&b[i+d]) worth-=6
    sum+=sign*worth
  }
  // Points decide long games, so the bonus counts too.
  sum-=80
  return (p.turn?-sum:sum)+6
}

function table(p){
  const undo=[]
  const attempt=move=>{
    undo.push(make(p,move))
    if(!inCheck(p,1-p.turn)) return true
    unmake(p,undo.pop())
    return false
  }
  return {
    moves:captures=>candidates(p,captures),
    make:attempt,
    unmake(){ unmake(p,undo.pop()) },
    pass:()=>attempt(p.kings[p.turn]*129),
    check:()=>inCheck(p),
    value:()=>value(p),
    repeat:()=>value(p),
    gain(move){ const taken=move%129&&p.b[move>>7]&7; return taken?WORTH[taken]*10-WORTH[p.b[move&127]&7]/10+1000:0 },
    hash(){
      let a=p.turn?0x5bd1e995:0,b=a
      for(let i=0;i<90;i++){ const piece=p.b[i]; if(piece){ a^=CODES[0][piece*90+i]; b^=CODES[1][piece*90+i] } }
      return [a,b]
    }
  }
}

export function think(state,level,{random=Math.random,limit=1400,now}={}){
  // Resting right after the other side ends the game on points. That waits until both sides are down to a few pieces.
  const me=state.turn,early=state.rests&&points(state.p).some(n=>n>=30)
  const ends=new Map(moves(state).filter(text=>!early||text!=='rest').map(text=>[text,result(play(state,text))]))
  const won=[...ends].find(([,end])=>end?.winner===me)
  if(won&&(level||random()<.7)) return won[0]
  const root=state.list.filter(move=>ends.get(write(move))===null)
  if(!root.length) return write(state.list[0])
  if(root.length===1) return write(root[0])
  // Resting is dull, and when behind on points it lets the other side end the game by resting too.
  const behind=state.score[me]<state.score[1-me],rest=behind?400:60
  const {list}=search(table(copy(state.p)),root,{limit,depth:[1,3,40][level],bias:move=>move%129?0:rest,...(now&&{now})})
  if(level>1) return write(list[0][0])
  // Easy misjudges by up to a few points now and then. Normal is only a little unsure.
  const blur=level?60:360
  return write(list.map(([move,score])=>[move,Math.abs(score)>29000&&level?score:score+(random()-.5)*blur*(level||random()<.8?1:3)]).sort((a,b)=>b[1]-a[1])[0][0])
}
