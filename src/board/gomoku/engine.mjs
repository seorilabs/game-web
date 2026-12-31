// Scores every empty spot by the shape a stone there would make, then looks ahead over the best spots.
import {SIZE,WAYS,name} from './rules.mjs'

const NAMES=['none','one','two','open2','three','open3','four','open4','five']
const [NONE,ONE,TWO,OPEN2,THREE,OPEN3,FOUR,OPEN4,FIVE]=NAMES.keys()
const WORTH=[0,1,6,20,22,120,130,2000,100000]

// Four spots on each side of the stone: 0 empty, 1 mine, 2 blocked. Everything that includes the stone is in these nine.
const POW=Array.from({length:8},(_,i)=>3**i)
const SHAPES=new Uint8Array(3**8).fill(255)
function shapeOf(code){
  if(SHAPES[code]!==255) return SHAPES[code]
  const row=POW.map(p=>Math.floor(code/p)%3)
  row.splice(4,0,1)
  let kind=NONE
  if([0,1,2,3,4].some(i=>row.slice(i,i+5).every(c=>c===1))) kind=FIVE
  else{
    const next=row.flatMap((c,i)=>c?[]:[shapeOf(code+POW[i<4?i:i-1])]),most=Math.max(NONE,...next)
    // Two spots that finish five cannot both be blocked. One can.
    if(most===FIVE) kind=next.filter(n=>n===FIVE).length>1?OPEN4:FOUR
    else if(most===OPEN4) kind=OPEN3
    else if(most===FOUR) kind=THREE
    else if(most===OPEN3) kind=OPEN2
    else if(most===THREE) kind=TWO
    else if([0,1,2,3,4].some(i=>row.slice(i,i+5).every(c=>c<2))) kind=ONE
  }
  return SHAPES[code]=kind
}
for(let code=0;code<SHAPES.length;code++) shapeOf(code)
export const shape=row=>NAMES[SHAPES[[...row].filter((_,i)=>i!==4).reduce((sum,c,i)=>sum+'.X#'.indexOf(c)*POW[i],0)]]

const CELLS=SIZE*SIZE
// AROUND[way][spot] lists the eight neighbours on that row, or -1 past the edge.
const AROUND=WAYS.map(([dx,dy])=>Array.from({length:CELLS},(_,i)=>[-4,-3,-2,-1,1,2,3,4].map(k=>{
  const x=i%SIZE+dx*k,y=Math.floor(i/SIZE)+dy*k
  return x<0||y<0||x>=SIZE||y>=SIZE?-1:y*SIZE+x
})))

function table(board){
  const codes=[1,2].map(side=>WAYS.map((_,way)=>Int32Array.from({length:CELLS},(_,i)=>
    AROUND[way][i].reduce((sum,j,k)=>sum+(j<0?2:!board[j]?0:board[j]===side?1:2)*POW[k],0))))
  const scores=[new Int32Array(CELLS),new Int32Array(CELLS)]
  // How many stones are within two spots. A stone far from all others does nothing.
  const near=new Uint8Array(CELLS)
  const crowd=(i,by)=>{ for(let y=Math.max(0,Math.floor(i/SIZE)-2);y<=Math.min(SIZE-1,Math.floor(i/SIZE)+2);y++) for(let x=Math.max(0,i%SIZE-2);x<=Math.min(SIZE-1,i%SIZE+2);x++) near[y*SIZE+x]+=by }
  board.forEach((c,i)=>{ if(c) crowd(i,1) })
  const tops=[new Uint8Array(CELLS),new Uint8Array(CELLS)]
  function score(s,i){
    let sum=0,top=0,fours=0,threes=0
    for(let way=0;way<4;way++){
      const kind=SHAPES[codes[s][way][i]]
      sum+=WORTH[kind]
      if(kind>top) top=kind
      if(kind===FOUR) fours++
      if(kind===OPEN3) threes++
    }
    // Two threats at once cannot both be answered.
    if(top<OPEN4&&(fours>1||fours&&threes)) { top=OPEN4; sum+=WORTH[OPEN4]*.8 }
    else if(threes>1) sum+=600
    scores[s][i]=sum; tops[s][i]=top
  }
  for(let i=0;i<CELLS;i++) for(const s of [0,1]) score(s,i)
  function put(i,side){
    const was=board[i]
    board[i]=side
    crowd(i,side?1:-1)
    for(let way=0;way<4;way++) for(let k=0;k<8;k++){
      const j=AROUND[way][i][7-k] // Seen from j, this spot is on the opposite side.
      if(j<0) continue
      for(const s of [0,1]){
        const value=c=>!c?0:c===s+1?1:2
        codes[s][way][j]+=(value(side)-value(was))*POW[k]
        if(!board[j]) score(s,j)
      }
    }
    if(!side) for(const s of [0,1]) score(s,i)
  }
  return {board,scores,tops,near,put}
}

const WIN=1e6
const STOP=Symbol('time')

export function think(state,level,{random=Math.random,now=()=>performance.now(),limit=1400}={}){
  const {board,scores,tops,near,put}=table(state.board.slice()),me=state.turn
  if(!state.count) return name(112)
  const end=now()+(level>1?limit:limit/3)
  let nodes=0

  // The most promising empty spots for s, counting both what they build and what they stop.
  function spots(s,most){
    const list=[]
    let mine=NONE,theirs=NONE
    for(let i=0;i<CELLS;i++) if(!board[i]){
      if(tops[s][i]>mine) mine=tops[s][i]
      if(tops[1-s][i]>theirs) theirs=tops[1-s][i]
    }
    for(let i=0;i<CELLS;i++) if(!board[i]&&near[i]){
      const a=tops[s][i],b=tops[1-s][i]
      if(mine===FIVE?a<FIVE:theirs===FIVE?b<FIVE:mine===OPEN4?a<OPEN4:theirs===OPEN4&&b<THREE&&a<FOUR) continue
      list.push([i,scores[s][i]*1.1+scores[1-s][i]])
    }
    return {mine,theirs,list:list.sort((a,b)=>b[1]-a[1]).slice(0,most)}
  }

  // Wins by fours only: each one has a single answer, so this can look far ahead.
  function fours(s,depth){
    if((++nodes&7)===0&&now()>end) throw STOP
    let their=-1
    for(let i=0;i<CELLS;i++) if(!board[i]){
      if(tops[s][i]===FIVE) return i
      if(tops[1-s][i]===FIVE) { if(their>=0) return -1; their=i }
    }
    if(!depth) return -1
    for(let i=0;i<CELLS;i++) if(!board[i]&&(their<0||i===their)&&tops[s][i]>=FOUR){
      put(i,s+1)
      let answer=-1,wins=0
      for(let j=0;j<CELLS;j++) if(!board[j]&&tops[s][j]===FIVE) { answer=j; wins++ }
      let won=wins>1&&!tops[1-s].some((kind,j)=>!board[j]&&kind===FIVE)
      if(!won&&wins&&!tops[1-s].some((kind,j)=>!board[j]&&kind===FIVE&&j!==answer)){
        put(answer,2-s)
        try { won=fours(s,depth-1)>=0 } finally { put(answer,0) }
      }
      put(i,0)
      if(won) return i
    }
    return -1
  }

  const value=s=>{
    let sum=0
    for(let i=0;i<CELLS;i++) if(!board[i]) sum+=scores[s][i]*1.15-scores[1-s][i]
    return sum
  }
  function look(s,depth,low,high,ply){
    if((++nodes&7)===0&&now()>end) throw STOP
    const {mine,theirs,list}=spots(s,ply<2?14:9)
    if(mine===FIVE) return WIN-ply
    if(!list.length) return 0
    if(theirs===FIVE&&list.length>1) return ply+2-WIN
    if(mine===OPEN4&&theirs<FIVE) return WIN-ply-2
    // A forced answer does not use up depth, up to a point.
    if(depth<=0&&(theirs<FIVE||ply>14)) return value(s)
    for(const [i] of list){
      put(i,s+1)
      let score
      try { score=-look(1-s,depth-(theirs===FIVE?0:1),-high,-low,ply+1) } finally { put(i,0) }
      if(score>low) low=score
      if(low>=high) break
    }
    return low
  }

  if(!level){
    // Easy builds its own rows and often overlooks yours. It always finishes five.
    const seen=[]
    for(let i=0;i<CELLS;i++) if(!board[i]&&near[i]) seen.push([i,tops[me][i]===FIVE?WIN:
      Math.min(scores[me][i],900)*(.5+random()*.5)+Math.min(scores[1-me][i],900)*random()**2+random()*30])
    return name(seen.sort((a,b)=>b[1]-a[1])[0]?.[0]??state.board.indexOf(0))
  }
  const {mine,theirs,list}=spots(me,16)
  if(!list.length) return name(state.board.indexOf(0))
  if(mine===FIVE||list.length===1) return name(list[0][0])
  let best=list[0][0]
  try{
    if(level>1&&theirs<FIVE) for(const depth of [2,5,9]){
      const i=fours(me,depth)
      if(i>=0) return name(i)
    }
    for(let depth=1,order=list;depth<=(level>1?12:4);depth++){
      const seen=[]
      let low=-Infinity
      for(const [i] of order){
        put(i,me+1)
        let score
        try { score=-look(1-me,depth-1,-Infinity,-low,1) } finally { put(i,0) }
        if(level<2) score+=(random()-.5)*60
        seen.push([i,score])
        if(score>low) { low=score; best=i }
      }
      order=seen.sort((a,b)=>b[1]-a[1])
      if(low>WIN/2||low<-WIN/2) break
    }
  }catch(stop){ if(stop!==STOP) throw stop }
  return name(best)
}
