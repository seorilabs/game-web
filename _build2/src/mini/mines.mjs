import {shuffle,range} from './common-art.mjs'
const cells=Array.from({length:49},(_,i)=>i)
const near=cells.map(i=>cells.filter(k=>
  k!==i && Math.abs(k%7-i%7)<=1 && Math.abs(Math.floor(k/7)-Math.floor(i/7))<=1))

function reveal(s,i) {
  if(s.open.has(i)||s.flags.has(i)) return
  s.open.add(i)
  if(!s.counts[i]) for(const n of near[i]) reveal(s,n)
}
const seconds = n=>String(Math.floor(n/60))+':'+String(n%60).padStart(2,'0')

export default {
  lower:true,
  create:()=>({phase:'ready',flags:new Set(),open:new Set(),mark:false,mines:null,elapsed:0,score:0}),
  move(s,a,i){
    if(a==='mode'){ s.mark=!s.mark; return }
    if(s.open.has(i)) return
    if(a==='flag'||s.mark){
      if(s.flags.has(i)) s.flags.delete(i)
      else if(s.flags.size<8) s.flags.add(i)
      return
    }
    if(s.flags.has(i)) return
    if(!s.mines){
      s.mines=new Set(shuffle(cells.filter(k=>k!==i&&!near[i].includes(k))).slice(0,8))
      s.counts=near.map(row=>row.filter(k=>s.mines.has(k)).length)
      s.phase='running'
    }
    if(s.mines.has(i)){
      s.hit=i
      s.phase='lost'
      return
    }
    reveal(s,i)
    if(s.open.size===41) s.phase='won'
  },
  tick(s,dt){
    s.elapsed+=dt
    const old=s.score
    s.score=Math.floor(s.elapsed)
    return old!==s.score
  },
  display:(s,t)=>t('깃발 ','Flags ')+s.flags.size+' / 8 · '+seconds(s.score),
  units:seconds,
  message(s,t){
    if(!s.mines&&!s.mark) return t('첫 칸과 이웃은 안전해요. 아무 칸이나 여세요.','Your first square and its neighbors are safe.')
    return s.mark?t('깃발 모드예요. 다시 누르면 깃발을 거둬요.','Flag mode. Tap a flag to remove it.')
      :t('숫자는 주변 여덟 칸의 지뢰 수예요.','Numbers count mines in the eight surrounding squares.')
  },
  paint(s,t){
    return range(49,i=>{
      const open=s.open.has(i),mine=s.phase==='lost'&&s.mines.has(i)
      const flag=s.flags.has(i),n=s.counts?.[i]
      const face=mine?'✹':flag?'⚑':open?(n||''):''
      const label=mine?t('지뢰','mine'):flag?t('깃발','flag'):open?t('열림 ','open ')+n:t('덮임','covered')
      return `<button class="square ${open?'open n'+n:flag?'flag':''} ${s.hit===i?'hit':''}"
        data-pick="${i}" aria-label="${Math.floor(i/7)+1}, ${i%7+1} · ${label}">${face}</button>`
    })
  }
}
