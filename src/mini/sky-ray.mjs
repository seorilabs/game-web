import {range,rect,dot,star,svg} from './common-art.mjs'

const sky=rect(0,0,360,300,'#8cdded',0)+range(26,k=>dot(k*83%360,k*37%300,k%3+1,'#ffffff80'))
const cloud=(x,top)=>`<g transform="translate(${x} ${top})">
  ${rect(-36,24,72,292,'#f7f2df')}
  ${range(5,k=>dot((k-2)*13,21+Math.abs(k-2)*6,21,'#fffbed'))}
  ${range(5,k=>dot((k-2)*14,45+Math.abs(k-2)*4,19,'#e4f4f4'))}</g>`
const wing=`<path d="M-36 18Q-15 5 -22 -24Q-3 -6 12 -9Q33 -2 12 7L-15 21L-10 7Z" fill="#3882c9" stroke="#255087" stroke-width="2"/>
  <path d="M-9 6Q10 14 20 -2Q8 5 -9 6" fill="#deffff"/>${dot(13,-3,2.4,'#142348')}`

export default {
  action:true,
  create:()=>({phase:'ready',y:150,v:0,clouds:[{x:314,y:150}],score:0}),
  move(s,a){
    if(a==='start'||a==='flap') { s.v=-182; s.phase='running' }
  },
  tick(s,dt){
    s.v+=510*dt
    s.y+=s.v*dt
    if(s.y<8||s.y>292){ s.phase='lost'; return }
    for (const gate of s.clouds){
      gate.x-=(89+Math.min(44,s.score*1.5))*dt
      const dy=Math.abs(s.y-gate.y),dx=gate.x-90
      if(Math.abs(dx)<40 && dy>=66) { s.phase='lost'; return }
      if(!gate.star && Math.hypot(dx,dy)<22){ gate.star=true; s.score++ }
      if(!gate.passed && dx<=0){ gate.passed=true; s.score++ }
    }
    if(s.clouds[0].x < -54) s.clouds.shift()
    const last=s.clouds.at(-1)
    if(last.x<217) s.clouds.push({x:last.x+191,y:Math.max(98,Math.min(202,last.y+Math.random()*140-70))})
  },
  display:(s,t)=>t(s.score+'점',s.score+(s.score===1?' pt':' pts')),
  units:(n,t)=>t(n+'점',n+(n===1?' pt':' pts')),
  paint(s){
    return svg(sky+s.clouds.map(c=>cloud(c.x,c.y+66)+
      `<g transform="translate(0 ${c.y-66}) scale(1 -1)">${cloud(c.x,0)}</g>`+
      (c.star?'':star(c.x,c.y,16))).join('')+
      `<g transform="translate(90 ${s.y}) rotate(${s.v*.08})">${wing}</g>`)
  }
}
