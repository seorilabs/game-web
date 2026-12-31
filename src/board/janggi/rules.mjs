// Janggi by the point rules of the Korea Janggi Association. Cho (0) starts, Han (1) gets 1.5 points for going second.
export const KING=1,GUARD=2,HORSE=3,ELEPHANT=4,CHARIOT=5,CANNON=6,SOLDIER=7,HAN=8
const LETTERS='.KANBRCP.kanbrcp'
export const POINTS=[0,0,3,5,3,13,7,2]
export const BONUS=1.5
// The four pieces between chariot and guard, seen from each player's own side.
export const SETUPS=['BNBN','NBNB','BNNB','NBBN']
const on=(x,y)=>x>=0&&x<9&&y>=0&&y<10
export const name=i=>'abcdefghi'[i%9]+(Math.floor(i/9)+1)
export const spot=text=>/^[a-i]([1-9]|10)$/.test(text)?(text.slice(1)-1)*9+text.charCodeAt(0)-97:-1

// Everything that depends only on the board: lines out of each point, the palace lines, and leaps with the points they need empty.
const each=make=>Array.from({length:90},(_,i)=>make(i%9,Math.floor(i/9),i))
const SIDES=[[0,1],[0,-1],[1,0],[-1,0]],SLANTS=[[1,1],[1,-1],[-1,1],[-1,-1]]
const ray=(x,y,[dx,dy],inside=on)=>{ const line=[]; for(let a=x+dx,b=y+dy;inside(a,b);a+=dx,b+=dy) line.push(b*9+a); return line }
const palace=(x,y)=>x>2&&x<6&&(y<3||y>6&&y<10)&&y>=0
const same=(a,b)=>(a<3)===(b<3)
const RAYS=each((x,y)=>SIDES.map(d=>ray(x,y,d)))
// Slanted lines join the palace's middle and corners.
const SLOPES=each((x,y)=>palace(x,y)&&(x+y%7)%2?SLANTS.map(d=>ray(x,y,d,(a,b)=>palace(a,b)&&same(b,y))).filter(line=>line.length):[])
const PALACE=each((x,y,i)=>palace(x,y)?[...RAYS[i],...SLOPES[i]].map(line=>line[0]).filter(to=>to!==undefined&&palace(to%9,Math.floor(to/9))&&same(Math.floor(to/9),y)):[])
const LEAPS=[1,2].map(far=>each((x,y)=>SIDES.flatMap(([dx,dy])=>[-1,1].map(s=>{
  const step=n=>[x+dx*(n+1)+(dx?0:s*n),y+dy*(n+1)+(dx?s*n:0)],path=Array.from({length:far+1},(_,n)=>n?step(n):[x+dx,y+dy])
  const [a,b]=path.at(-1)
  return on(a,b)?[b*9+a,...path.slice(0,-1).map(([c,d])=>d*9+c)]:null
}).filter(Boolean))))
const STEPS=[0,1].map(side=>each((x,y,i)=>[[x,y+(side?-1:1)],[x-1,y],[x+1,y]].filter(([a,b])=>on(a,b)).map(([a,b])=>b*9+a)
  .concat((side?y<3:y>6)?SLOPES[i].map(line=>line[0]).filter(to=>side?to<i:to>i):[])))
// Where a leap or a step could have come from.
const reverse=table=>{ const back=Array.from({length:90},()=>[]); table.forEach((list,from)=>list.forEach(leap=>{ const [to,...path]=[leap].flat(); back[to].push([from,...path]) })); return back }
const FROM_LEAPS=LEAPS.map(reverse),FROM_STEPS=STEPS.map(reverse)

export function inCheck(p,side=p.turn){
  const {b}=p,king=p.kings[side],foe=side?0:HAN
  for(const line of RAYS[king]){
    let screens=0
    for(const at of line){
      const piece=b[at]
      if(!piece) continue
      if(!screens&&piece===CHARIOT+foe||screens&&piece===CANNON+foe) return true
      if(screens||(piece&7)===CANNON) break
      screens=1
    }
  }
  for(const line of SLOPES[king]){
    const near=b[line[0]],far=line.length>1?b[line[1]]:0
    if(near===CHARIOT+foe||!near&&far===CHARIOT+foe||near&&(near&7)!==CANNON&&far===CANNON+foe) return true
  }
  for(const [from] of FROM_STEPS[1-side][king]) if(b[from]===SOLDIER+foe) return true
  for(const [from,leg] of FROM_LEAPS[0][king]) if(b[from]===HORSE+foe&&!b[leg]) return true
  for(const [from,leg,next] of FROM_LEAPS[1][king]) if(b[from]===ELEPHANT+foe&&!b[leg]&&!b[next]) return true
  return false
}

// A move is from + to*128. Resting is the king staying where it is.
export function candidates(p,captures=false){
  const {b,turn}=p,list=[],own=turn?HAN:0
  for(let from=0;from<90;from++){
    const piece=b[from]
    if(!piece||(piece&HAN)!==own) continue
    const kind=piece&7
    const add=to=>{ const target=b[to]; if(target?(target&HAN)!==own&&(target&7)!==KING:!captures) list.push(from+to*128) }
    if(kind===KING||kind===GUARD) PALACE[from].forEach(add)
    else if(kind===SOLDIER) STEPS[turn][from].forEach(add)
    else if(kind===HORSE) for(const [to,leg] of LEAPS[0][from]){ if(!b[leg]) add(to) }
    else if(kind===ELEPHANT) for(const [to,leg,next] of LEAPS[1][from]){ if(!b[leg]&&!b[next]) add(to) }
    else for(const lines of [RAYS[from],SLOPES[from]]) for(const line of lines){
      let over=kind===CHARIOT
      for(const to of line){
        const target=b[to]
        if(over){ if(kind===CHARIOT||(target&7)!==CANNON) add(to); if(target) break }
        else if(target){ if((target&7)===CANNON) break; over=true }
      }
    }
  }
  if(!captures) list.push(p.kings[turn]*129)
  return list
}
export function make(p,move){
  const from=move&127,to=move>>7,past={move,taken:0,half:p.half}
  if(from!==to){
    past.taken=p.b[to]
    p.b[to]=p.b[from]; p.b[from]=0
    if((p.b[to]&7)===KING) p.kings[p.turn]=to
  }
  p.half=past.taken?0:p.half+1
  p.turn=1-p.turn
  return past
}
export function unmake(p,past){
  const from=past.move&127,to=past.move>>7
  p.turn=1-p.turn
  p.half=past.half
  if(from===to) return
  p.b[from]=p.b[to]; p.b[to]=past.taken
  if((p.b[from]&7)===KING) p.kings[p.turn]=from
}
// Resting is only for a side that is not in check.
export function legal(p){
  const check=inCheck(p)
  return candidates(p).filter(move=>{
    if(move%129===0) return !check
    const past=make(p,move),safe=!inCheck(p,1-p.turn)
    unmake(p,past)
    return safe
  })
}
export const copy=p=>({...p,b:p.b.slice(),kings:[...p.kings]})
export const write=move=>move%129?name(move&127)+name(move>>7):'rest'
export const points=({b})=>b.reduce((sum,piece)=>{ sum[piece>>3]+=POINTS[piece&7]; return sum },[0,0])
export const facing=({b,kings:[a,c]})=>a%9===c%9&&RAYS[a][0].find(at=>b[at])===c

const key=p=>String.fromCharCode(...p.b)+p.turn
function view(p,seen,more){
  const check=inCheck(p),k=key(p),times=(seen.get(k)??0)+1,next=new Map(seen).set(k,times)
  const [cho,han]=points(p),low=cho<30&&han<30,face=facing(p),score=[cho,han+BONUS]
  const all=legal(p)
  // The same position may not be made a third time, unless both sides are low on points or it answers a check.
  const again=move=>{ const past=make(p,move),n=next.get(key(p))??0; unmake(p,past); return n>1 }
  const barred=low||check||![...next.values()].some(n=>n>1)?[]:all.filter(move=>move%129&&again(move)),list=all.filter(move=>!barred.includes(move))
  const byPoints=reason=>({winner:score[0]>score[1]?0:1,reason,score})
  const end=!all.length?{winner:1-p.turn,reason:'mate'}
    :more.rests>1?byPoints('rests')
    :more.called&&face&&low?byPoints('facing')
    :low&&times>2?byPoints('repetition')
    :!p.b.some(piece=>(piece&7)>GUARD)?byPoints('material')
    :p.half>=100?byPoints('quiet'):null
  return {...more,p,seen:next,check,end,score,turn:p.turn,list:end?[]:list,barred:end?[]:barred,called:!end&&face&&low,at:text=>LETTERS[p.b[spot(text)]].replace('.','')}
}
const fresh={rests:0,called:false,taken:[],last:null}
// The rows and the side to move, then how many moves have passed without a capture.
export function load(fen){
  const [rows,turn,half=0]=fen.split(' '),p={b:new Uint8Array(90),turn:turn==='b'?1:0,half:Number(half),kings:[0,0]}
  rows.split('/').forEach((row,y)=>{
    let x=0
    for(const c of row){
      if(c>'0'&&c<='9'){ x+=Number(c); continue }
      const at=(9-y)*9+x++
      p.b[at]=LETTERS.indexOf(c)
      if('Kk'.includes(c)) p.kings[c==='K'?0:1]=at
    }
  })
  return view(p,new Map(),fresh)
}
export function start({setup}={}){
  if(!Array.isArray(setup)||setup.length!==2||!setup.every(n=>Number.isInteger(n)&&SETUPS[n])) throw Error('bad setup')
  const own=SETUPS[setup[0]],theirs=[...SETUPS[setup[1]]].reverse().join('').toLowerCase() // Han looks from the other side.
  return load(`r${theirs.slice(0,2)}a1a${theirs.slice(2)}r/4k4/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/4K4/R${own.slice(0,2)}A1A${own.slice(2)}R w`)
}
export const moves=state=>state.list.map(write)
export const barred=state=>state.barred.map(write)
export const result=state=>state.end
export function play(state,text){
  const move=state.list.find(m=>write(m)===text)
  if(move===undefined) throw Error('bad move '+text)
  const p=copy(state.p),past=make(p,move),rest=text==='rest'
  return view(p,past.taken?new Map():state.seen,{rests:rest?state.rests+1:0,called:state.called,taken:past.taken?[...state.taken,LETTERS[past.taken]]:state.taken,
    last:rest?null:[name(move&127),name(move>>7)]})
}
