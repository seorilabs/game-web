// Looks ahead for chess and janggi: deeper and deeper until time runs out, then the best move so far.
// game: moves(captures), make(move) which says whether it was allowed, unmake(), pass(), check(), value(), gain(move), hash(), repeat().
// bias(move) is taken off the score of a first move.
export const MATE=30000
const STOP=Symbol('time')
const BITS=17,SLOTS=1<<BITS
const [EXACT,AT_LEAST,AT_MOST]=[1,2,3]

export function search(game,root,{limit,depth:deepest=40,bias=()=>0,now=()=>performance.now()}){
  const end=now()+limit
  const keys=new Int32Array(SLOTS),best=new Int32Array(SLOTS),facts=new Int32Array(SLOTS) // score, depth and kind together
  const killers=new Int32Array(256),history=new Int32Array(1<<14),trail=[]
  let nodes=0
  const tick=()=>{ if((++nodes&127)===0&&now()>end) throw STOP }

  function sorted(list,first,ply){
    const order=list.map(m=>m===first?1e9:game.gain(m)*1e5||(m===killers[ply]?9e4:Math.min(history[m&16383],8e4)))
    // Insertion sort: short lists, and nothing to allocate.
    for(let i=1;i<list.length;i++){
      const move=list[i],score=order[i]
      let j=i-1
      for(;j>=0&&order[j]<score;j--){ list[j+1]=list[j]; order[j+1]=order[j] }
      list[j+1]=move; order[j+1]=score
    }
    return list
  }
  // Only captures, so a trade is never judged halfway.
  function settle(low,high,ply){
    tick()
    const still=game.value()
    if(still>=high||ply>60) return still
    if(still>low) low=still
    for(const move of sorted(game.moves(true),0,ply)){
      if(!game.make(move)) continue
      let score
      try { score=-settle(-high,-low,ply+1) } finally { game.unmake() }
      if(score>low) low=score
      if(low>=high) break
    }
    return low
  }
  function look(depth,low,high,ply,skipped){
    tick()
    const key=game.hash(),slot=(key[0]>>>0)&(SLOTS-1),check=game.check()
    // Coming back to an earlier position gains nothing.
    if(ply&&trail.includes(key[1])) return game.repeat()
    if(check&&ply<50) depth++
    if(depth<=0) return settle(low,high,ply)
    let first=0
    if(keys[slot]===key[1]){
      first=best[slot]
      const fact=facts[slot],kind=fact&3,score=(fact>>10)
      if(ply&&(fact>>2&255)>=depth&&Math.abs(score)<MATE-200&&(kind===EXACT||kind===AT_LEAST&&score>=high||kind===AT_MOST&&score<=low)) return score
    }
    trail.push(key[1])
    try{
      // If passing is already good enough, a real move is too.
      if(!check&&!skipped&&depth>2&&high-low===1&&game.value()>=high&&game.pass()){
        let score
        try { score=-look(depth-3,-high,1-high,ply+1,true) } finally { game.unmake() }
        if(score>=high) return Math.abs(score)<MATE-200?score:high
      }
      const from=low
      let top=-MATE,move0=0,n=0
      for(const move of sorted(game.moves(false),first,ply)){
        const loud=game.gain(move)>0
        if(!game.make(move)) continue
        n++
        let score
        try{
          const less=n>4&&depth>2&&!loud&&!check?n>12?2:1:0
          score=n===1?-look(depth-1,-high,-low,ply+1):-look(depth-1-less,-low-1,-low,ply+1)
          if(n>1&&score>low&&(less||score<high)) score=-look(depth-1,-high,-low,ply+1)
        }finally{ game.unmake() }
        if(score>top){ top=score; move0=move }
        if(score>low) low=score
        if(low>=high){ if(!loud){ killers[ply]=move; history[move&16383]+=depth*depth } break }
      }
      if(!n) return check?ply-MATE:0
      keys[slot]=key[1]; best[slot]=move0
      facts[slot]=top*1024+(Math.min(depth,255)<<2)+(top>=high?AT_LEAST:top>from?EXACT:AT_MOST)
      return top
    }finally{ trail.pop() }
  }

  // Every move with its score, best first. With exact set, each score is its own and not just a bound.
  let list=root.map(move=>[move,0]),depth=0
  trail.push(game.hash()[1])
  try{
    for(depth=1;depth<=deepest;depth++){
      const seen=[]
      let low=-MATE
      for(const [move] of list){
        game.make(move)
        let score
        try{
          score=!seen.length||deepest<5?-look(depth-1,-MATE,deepest<5?MATE:-low,1):-look(depth-1,-low-1,-low,1)
          if(seen.length&&deepest>4&&score>low) score=-look(depth-1,-MATE,-low,1)
        }finally{ game.unmake() }
        score-=bias(move)
        seen.push([move,score])
        if(score>low){
          low=score
          // Good even if time runs out before the rest of this depth is done.
          if(seen.length>1) list=[seen.at(-1),...list.filter(([m])=>m!==move)]
          else list[0]=seen[0]
        }
      }
      list=deepest<5?seen.sort((a,b)=>b[1]-a[1]):[list[0],...seen.filter(([m])=>m!==list[0][0]).sort((a,b)=>b[1]-a[1])]
      if(root.length===1||Math.abs(low)>MATE-100) break
    }
  }catch(stop){ if(stop!==STOP) throw stop }
  return {list,depth,nodes}
}

// Random numbers for telling positions apart, the same on every device.
export function noise(size,seed){
  const out=new Int32Array(size)
  for(let i=0;i<size;i++){ seed=Math.imul(seed^seed>>>15,seed|1)^i*0x9e3779b1; seed^=seed+Math.imul(seed^seed>>>7,seed|61); out[i]=seed^seed>>>14 }
  return out
}
