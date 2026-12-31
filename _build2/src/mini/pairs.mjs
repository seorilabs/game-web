import {range,shuffle} from './common-art.mjs'
const symbols=['✿','★','♣','♥','☀','☂','☾','♫']
const colors=['#b82e58','#ba620e','#1e754f','#c62a36','#af5c0d','#12669c','#6050af','#256682']

export default {
  lower:true,
  create:()=>({phase:'ready',deck:shuffle([...symbols.keys(),...symbols.keys()]),done:new Set(),up:[],delay:0,score:0}),
  move(s,a,i){
    if(s.delay||s.done.has(i)||s.up.includes(i)) return
    s.phase='running'
    s.up.push(i)
    if(s.up.length===1) return
    s.score++
    const [one,two]=s.up
    if(s.deck[one]!==s.deck[two]) { s.delay=.8; return }
    s.done.add(one).add(two)
    s.up=[]
    if(s.done.size===16) s.phase='won'
  },
  tick(s,dt){
    if (!s.delay) return false
    s.delay=Math.max(0,s.delay-dt)
    if(s.delay) return false
    s.up=[]
  },
  display:(s,t)=>s.done.size/2+t(' / 8쌍',' / 8 pairs')+' · '+s.score+t('회',s.score===1?' try':' tries'),
  units:(n,t)=>t(n+'회',n+' tries'),
  paint(s,t){
    return range(16,i=>{
      const id=s.deck[i],show=s.up.includes(i)||s.done.has(i)
      const label=show?t(['꽃','별','클로버','하트','해','우산','달','음표'][id],
        ['flower','star','clover','heart','sun','umbrella','moon','note'][id]):t('뒤집기','turn over')
      return `<button data-pick="${i}" class="pair ${show?'up':''} ${s.done.has(i)?'matched':''}"
        style="--face:${colors[id]}" aria-label="${i+1} · ${label}">${show?symbols[id]:'?'}</button>`
    })
  }
}
