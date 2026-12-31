import {range,rect,dot,svg} from './common-art.mjs'

const direction = {right:1,left:-1,up:-12,down:12}
const meadow = range(120,k=>rect(k%12*30,Math.floor(k/12)*30,30,30,
  (k%12+Math.floor(k/12))%2?'#c7e99a':'#bde48e',0))
const xy = i => [(i%12)*30+15,Math.floor(i/12)*30+15]

function berry(i) {
  if (i===null) return ''
  const [x,y]=xy(i)
  return `<g transform="translate(${x} ${y})">
    <path d="M0 14Q-25 -13 0 -10Q25 -13 0 14" stroke="#a4364b" stroke-width="2" fill="#ff5d61"/>
    <path d="M-2 -8l-10 -9 10 3 7 -7 -1 9 10 1 -9 5" fill="#368354"/>
    ${dot(-5,-4,1.7,'#fff6d6')}${dot(4,-2,1.7,'#fff6d6')}${dot(-1,4,1.7,'#fff6d6')}</g>`
}

export default {
  action:true,
  create:()=>({phase:'ready',body:[53,52,51,39,27],food:56,dir:1,queue:[],time:0,score:0}),
  move(s,action){
    if (action==='start') s.phase='running'
    const next=direction[action]
    const last=s.queue.at(-1)??s.dir
    if (!next || next===-last) return
    s.phase='running'
    if (next!==last && s.queue.length<2) s.queue.push(next)
  },
  tick(s,dt){
    s.time+=dt
    const interval=Math.max(.105,.33-.012*s.score)
    if(s.time<interval) return false
    s.time-=interval
    s.dir=s.queue.shift()??s.dir
    const head=s.body[0],next=head+s.dir
    const eats=next===s.food
    if(next<0 || next>=120 || Math.abs(next%12-head%12)>1 ||
      s.body.slice(0,eats?s.body.length:-1).includes(next)){
      s.phase='lost'
      return
    }
    s.body.unshift(next)
    if (!eats) { s.body.pop(); return }
    s.score++
    const free=Array.from({length:120},(_,i)=>i).filter(i=>!s.body.includes(i))
    s.food=free[Math.floor(Math.random()*free.length)]??null
    if (!free.length) s.phase='won'
  },
  display:(s,t)=>t('딸기 '+s.score+'개',s.score+(s.score===1?' berry':' berries')),
  units:(n,t)=>t(n+'개',String(n)),
  paint(s){
    const [x,y]=xy(s.body[0])
    const angle={1:0,'-1':180,12:90,'-12':-90}[s.dir]
    const body=s.body.slice(1).reverse().map((pos,k)=>{
      const [a,b]=xy(pos)
      return rect(a-14,b-12,28,28,'#15574d',10)+rect(a-14,b-15,28,28,k%2?'#19735d':'#339b74',10)
    }).join('')
    return svg(meadow+berry(s.food)+body+`<g transform="translate(${x} ${y}) rotate(${angle})">
      <path d="M14 0h7l4 -3m-4 3 4 3" stroke="#ed4b5d" fill="none" stroke-width="2.4"/>
      ${rect(-16,-14,33,30,'#135749',12)}${rect(-16,-16,33,29,'#19735d',12)}
      ${[-8,6].map(v=>dot(6,v,5,'white')+dot(8,v,2.6,'#183844')).join('')}</g>`)
  }
}
