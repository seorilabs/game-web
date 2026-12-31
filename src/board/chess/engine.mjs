import {candidates,make,unmake,inCheck,copy,write,PAWN,KNIGHT,BISHOP,ROOK,KING} from './rules.mjs'
import {search,noise} from '../search.mjs'

const WORTH=[0,100,320,330,500,900,0]
// Where each piece likes to stand, from White's side with the last rank on top. The king's list has an ending of its own.
const PLACES=[,
`0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 20 20 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0`,
`-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 10 15 15 10 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50`,
`-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20`,
`0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0`,
`-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20`,
`-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 30 10 0 0 10 30 20`,
`-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50`]
  .map(row=>row.split(' ').map(Number))
// By piece and square, with White's gains positive. Row 7 and 15 are the kings in the ending.
const TABLE=Array.from({length:16},(_,piece)=>Int16Array.from({length:128},(_,at)=>{
  const kind=piece&7,sign=piece&8?-1:1
  if(!kind||at&0x88) return 0
  return sign*((WORTH[kind]??0)+PLACES[kind][(piece&8?at>>4:7-(at>>4))*8+(at&7)])
}))
const CODES=[noise(16*128,0x2545f491),noise(16*128,0x6c078965)]
const edge=at=>Math.max(Math.abs((at&7)*2-7),Math.abs((at>>4)*2-7))
const PASSED=[0,5,10,20,40,70,120,0]

function value(p){
  const {b,kings}=p,files=[new Uint8Array(10),new Uint8Array(10)],pawns=[]
  let sum=0,force=0,bishops=0
  const left=[0,0]
  for(let i=0;i<120;i++){
    if(i&8){ i+=7; continue }
    const piece=b[i],kind=piece&7
    if(!kind||kind===KING) continue
    sum+=TABLE[piece][i]
    if(kind===PAWN){ files[piece>>3][(i&7)+1]++; pawns.push(i) }
    else{ force+=WORTH[kind]; left[piece>>3]+=WORTH[kind]; if(kind===BISHOP) bishops+=piece&8?-1:16 }
  }
  sum+=((bishops+8>>4)>1?30:0)-(((bishops+8>>4)*16-bishops)>1?30:0)
  const late=Math.max(0,1-force/5200)
  for(const [side,king] of [[1,kings[0]],[-1,kings[1]]]){ const piece=side>0?KING:KING+8; sum+=TABLE[piece][king]*(1-late)+TABLE[piece+1][king]*late }
  for(const at of pawns){
    const side=b[at]>>3,sign=side?-1:1,file=(at&7)+1,mine=files[side],theirs=files[1-side]
    if(mine[file]>1) sum-=sign*8
    if(!mine[file-1]&&!mine[file+1]) sum-=sign*12
    if(!theirs[file-1]&&!theirs[file]&&!theirs[file+1]) sum+=sign*PASSED[side?7-(at>>4):at>>4]*(.6+late)
  }
  for(let i=0;i<120;i++){ if(i&8){ i+=7; continue } if((b[i]&7)===ROOK&&!files[b[i]>>3][(i&7)+1]) sum+=(b[i]&8?-1:1)*(files[1-(b[i]>>3)][(i&7)+1]?12:22) }
  // With nothing left on the other side, drive the king to the edge and bring yours closer.
  for(const side of [0,1]) if(!left[1-side]&&left[side]>=500&&!files[1-side].some(Boolean)){
    const [k,q]=[kings[side],kings[1-side]]
    sum+=(side?-1:1)*(edge(q)*14-10*Math.max(Math.abs((k&7)-(q&7)),Math.abs((k>>4)-(q>>4))))
  }
  return Math.round(p.turn?-sum:sum)+8
}

function table(p){
  const undo=[]
  return {
    moves:captures=>candidates(p,captures),
    make(move){
      undo.push(make(p,move))
      if(!inCheck(p,1-p.turn)) return true
      unmake(p,undo.pop())
      return false
    },
    unmake(){ const past=undo.pop(); if(past.move) unmake(p,past); else { p.turn=1-p.turn; p.ep=past.ep } },
    pass(){
      // Near the end, having to move can be a disadvantage, so passing proves nothing.
      const own=p.turn*8
      if(!p.b.some((piece,i)=>!(i&0x88)&&piece&&(piece&8)===own&&(piece&7)>PAWN&&(piece&7)<KING)) return false
      undo.push({move:0,ep:p.ep})
      p.turn=1-p.turn; p.ep=-1
      return true
    },
    check:()=>inCheck(p),
    value:()=>value(p),
    gain(move){ const taken=p.b[move>>7&127]&7; return taken?WORTH[taken]*10-WORTH[p.b[move&127]&7]/10+1000:move>>14===5?9000:(move>>7&127)===p.ep&&(p.b[move&127]&7)===PAWN?1990:0 },
    hash(){
      let a=p.turn?0x5bd1e995:0,b=a
      for(let i=0;i<120;i++){ if(i&8){ i+=7; continue } const piece=p.b[i]; if(piece){ a^=CODES[0][piece*128+i]; b^=CODES[1][piece*128+i] } }
      return [a^CODES[0][p.castle]^CODES[0][p.ep+130],b^CODES[1][p.castle]^CODES[1][p.ep+130]]
    }
  }
}

export function think(state,level,{random=Math.random,limit=1400,now}={}){
  const game=table(copy(state.p)),past=[]
  const {list}=search(game,[...state.list],{limit,depth:[1,3,40][level],past,...(now&&{now})})
  if(level>1) return write(list[0][0])
  // Easy misjudges by up to a piece now and then. Normal is only a little unsure.
  const blur=level?40:220
  return write(list.map(([move,score])=>[move,Math.abs(score)>29000?score*(level||random()<.7?1:0):score+(random()-.5)*blur*(level||random()<.8?1:3)]).sort((a,b)=>b[1]-a[1])[0][0])
}
