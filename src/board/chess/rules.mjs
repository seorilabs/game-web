// Chess by the FIDE rules. Repetition, fifty moves and too little material end the game without a claim.
export const PAWN=1,KNIGHT=2,BISHOP=3,ROOK=4,QUEEN=5,KING=6,BLACK=8
const LETTERS='.PNBRQK..pnbrqk'
// Squares are rank*16+file, so any step off the board sets a bit of 0x88.
export const name=i=>'abcdefgh'[i&7]+((i>>4)+1)
export const spot=text=>/^[a-h][1-8]$/.test(text)?(text[1]-1)*16+text.charCodeAt(0)-97:-1
const LINES=[-17,-15,15,17,-16,-1,1,16],JUMPS=[-33,-31,-18,-14,14,18,31,33]
const STEPS=[,,JUMPS,LINES.slice(0,4),LINES.slice(4),LINES,LINES] // By kind of piece.
const CORNER=new Uint8Array(128)
Object.entries({0:1,7:2,112:4,119:8}).forEach(([at,right])=>{ CORNER[at]=right }) // Castling rights by the rook's corner: white long, white short, black long, black short.

export function attacked(b,at,by){
  const side=by*BLACK
  for(const d of by?[15,17]:[-17,-15]) if(!((at+d)&0x88)&&b[at+d]===PAWN+side) return true
  for(const d of JUMPS) if(!((at+d)&0x88)&&b[at+d]===KNIGHT+side) return true
  for(let n=0;n<8;n++){
    const d=LINES[n]
    let to=at+d
    if(!(to&0x88)&&b[to]===KING+side) return true
    while(!(to&0x88)){
      const piece=b[to]
      if(piece){ if(piece===QUEEN+side||piece===(n<4?BISHOP:ROOK)+side) return true; break }
      to+=d
    }
  }
  return false
}
export const inCheck=(p,side=p.turn)=>attacked(p.b,p.kings[side],1-side)

// A move is from + to*128 + promotion*16384. Moves that leave the king in check are still in here.
export function candidates(p,captures=false){
  const {b,turn}=p,list=[],own=turn*BLACK
  const add=(from,to)=>list.push(from+to*128)
  for(let from=0;from<120;from++){
    if(from&0x88){ from+=7; continue }
    const piece=b[from]
    if(!piece||(piece&8)!==own) continue
    const kind=piece&7
    if(kind===PAWN){
      const up=turn?-16:16,last=turn?0:7
      const pawn=to=>{ if(to>>4===last) for(const k of [QUEEN,KNIGHT,ROOK,BISHOP]) list.push(from+to*128+k*16384); else add(from,to) }
      for(const d of [up-1,up+1]){ const to=from+d; if(!(to&0x88)&&(b[to]?(b[to]&8)!==own:to===p.ep)) pawn(to) }
      const to=from+up
      if(!b[to]&&(!captures||to>>4===last)){ pawn(to); if(from>>4===(turn?6:1)&&!b[to+up]) add(from,to+up) }
      continue
    }
    const slides=kind===BISHOP||kind===ROOK||kind===QUEEN
    for(const d of STEPS[kind]){
      for(let to=from+d;!(to&0x88);to+=d){
        if(b[to]){ if((b[to]&8)!==own) add(from,to); break }
        if(!captures) add(from,to)
        if(!slides) break
      }
    }
    if(kind===KING&&!captures&&p.castle&(turn?12:3)&&!inCheck(p)){
      if(p.castle&(turn?8:2)&&!b[from+1]&&!b[from+2]&&!attacked(b,from+1,1-turn)) add(from,from+2)
      if(p.castle&(turn?4:1)&&!b[from-1]&&!b[from-2]&&!b[from-3]&&!attacked(b,from-1,1-turn)) add(from,from-2)
    }
  }
  return list
}

// Changes the position and says how to change it back.
export function make(p,move){
  const {b}=p,from=move&127,to=move>>7&127,promoted=move>>14,piece=b[from],kind=piece&7
  const past={move,piece,taken:b[to],castle:p.castle,ep:p.ep,half:p.half}
  b[to]=promoted?promoted+(piece&8):piece
  b[from]=0
  if(kind===PAWN&&to===p.ep){ const at=to+(p.turn?16:-16); past.taken=b[at]; past.passed=at; b[at]=0 }
  if(kind===KING){
    p.kings[p.turn]=to
    if(to-from===2){ b[to-1]=b[to+1]; b[to+1]=0 }
    if(from-to===2){ b[to+1]=b[to-2]; b[to-2]=0 }
    p.castle&=p.turn?3:12
  }
  p.castle&=~(CORNER[from]|CORNER[to])
  p.ep=kind===PAWN&&Math.abs(to-from)===32?(from+to)/2:-1
  p.half=kind===PAWN||past.taken?0:p.half+1
  p.turn=1-p.turn
  return past
}
export function unmake(p,past){
  const {b}=p,from=past.move&127,to=past.move>>7&127
  p.turn=1-p.turn
  p.castle=past.castle; p.ep=past.ep; p.half=past.half
  b[from]=past.piece
  b[to]=past.passed===undefined?past.taken:0
  if(past.passed!==undefined) b[past.passed]=past.taken
  if((past.piece&7)===KING){
    p.kings[p.turn]=from
    if(to-from===2){ b[to+1]=b[to-1]; b[to-1]=0 }
    if(from-to===2){ b[to-2]=b[to+1]; b[to+1]=0 }
  }
}
export function legal(p){
  return candidates(p).filter(move=>{ const past=make(p,move),safe=!inCheck(p,1-p.turn); unmake(p,past); return safe })
}
export const copy=p=>({...p,b:p.b.slice(),kings:[...p.kings]})
export const write=move=>name(move&127)+name(move>>7&127)+(move>>14?'..nbrq'[move>>14]:'')

// Two positions are the same when the same moves are possible, so en passant counts only if it can be played.
function key(p){
  const ep=p.ep>=0&&legal(p).some(m=>(m>>7&127)===p.ep&&(p.b[m&127]&7)===PAWN)?p.ep:-1
  return String.fromCharCode(...p.b,p.turn,p.castle,ep+1)
}
function weak({b}){
  const colors=new Set()
  let minor=0
  for(let i=0;i<120;i++) if(!(i&0x88)&&b[i]){
    const kind=b[i]&7
    if(kind===KING) continue
    if(kind!==KNIGHT&&kind!==BISHOP) return false
    minor++
    colors.add(kind===KNIGHT?'knight':(i>>4)+(i&7)&1)
  }
  return minor<2||colors.size===1&&!colors.has('knight')
}

// A state never changes, so the page and the computer can keep old ones.
function view(p,seen,taken,last){
  const list=legal(p),check=inCheck(p),k=key(p),times=(seen.get(k)??0)+1
  const next=new Map(seen).set(k,times)
  const end=!list.length?check?{winner:1-p.turn,reason:'mate'}:{winner:null,reason:'stalemate'}
    :weak(p)?{winner:null,reason:'material'}:times>2?{winner:null,reason:'repetition'}:p.half>=100?{winner:null,reason:'fifty'}:null
  return {p,seen:next,taken,last,check,end,turn:p.turn,list:end?[]:list,at:text=>LETTERS[p.b[spot(text)]].replace('.','')}
}
export function load(fen){
  const [rows,turn,castle,ep,half]=fen.split(' '),p={b:new Uint8Array(128),turn:turn==='b'?1:0,castle:0,ep:spot(ep),half:Number(half),kings:[0,0]}
  rows.split('/').forEach((row,y)=>{
    let x=0
    for(const c of row){
      if(c>'0'&&c<'9'){ x+=Number(c); continue }
      const at=(7-y)*16+x++
      p.b[at]=LETTERS.indexOf(c)
      if('Kk'.includes(c)) p.kings[c==='K'?0:1]=at
    }
  })
  for(const [i,c] of [...'QKqk'].entries()) if(castle.includes(c)) p.castle|=1<<i
  return view(p,new Map(),[],null)
}
export const start=()=>load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
export const moves=state=>state.list.map(write)
export const result=state=>state.end
export function play(state,text){
  const move=state.list.find(m=>write(m)===text)
  if(move===undefined) throw Error('bad move '+text)
  const p=copy(state.p),past=make(p,move)
  // Nothing from before a capture or a pawn move can come back.
  return view(p,p.half?state.seen:new Map(),past.taken?[...state.taken,LETTERS[past.taken]]:state.taken,[text.slice(0,2),text.slice(2,4)])
}
export function count(state,depth){
  const p=copy(state.p)
  const walk=n=>{
    const list=legal(p)
    return n<2?list.length:list.reduce((sum,move)=>{ const past=make(p,move),all=walk(n-1); unmake(p,past); return sum+all },0)
  }
  return walk(depth)
}
