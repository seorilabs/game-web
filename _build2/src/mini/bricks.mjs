import {range,rect,dot,svg} from './common-art.mjs'
const colors=['#ff747b','#ffb653','#89d695','#5db4e5']
const sky=rect(0,0,360,300,'#29475b',0)+range(40,k=>dot(k*83%359,k*37%299,k%2+1,'#ffffff70'))
const serve=()=>({phase:'ready',x:180,y:249,pad:180,vx:118,vy:-183})
export default {
  action:true,
  create:()=>({...serve(),lives:3,score:0,blocks:Array.from({length:32},(_,i)=>({
    x:14+i%8*42,y:26+Math.floor(i/8)*24,color:colors[i%4]
  }))}),
  move(s,a,x){
    if(a==='start') s.phase='running'
    if(a==='pad'||a==='left'||a==='right'){
      s.pad=Math.max(44,Math.min(316,a==='pad'?x:s.pad+(a==='left'?-19:19)))
      if(s.phase==='ready') s.x=s.pad
    }
  },
  tick(s,dt){
    const oldY=s.y
    s.x+=s.vx*dt
    s.y+=s.vy*dt
    if(s.x<=8||s.x>=352) {
      s.x=Math.max(8,Math.min(352,s.x))
      s.vx=-s.vx
    }
    if(s.y<=8){ s.y=8; s.vy=Math.abs(s.vy) }
    const distance=s.x-s.pad
    if(s.vy>0 && oldY<=251 && s.y>=251 && Math.abs(distance)<=49){
      const angle=distance/49*1.14,speed=220+s.score*2
      s.vx=speed*Math.sin(angle)
      s.vy=-speed*Math.cos(angle)
      s.y=250.99
    }
    if(s.y>308){
      if(--s.lives) Object.assign(s,serve())
      else s.phase='lost'
      return
    }
    const i=s.blocks.findIndex(b=>s.x>b.x-8 && s.x<b.x+46 && s.y>b.y-8 && s.y<b.y+26)
    if(i<0) return
    const [b]=s.blocks.splice(i,1)
    // Separate the ball from the whole row before the next substep.
    if(oldY<=b.y-8||oldY>=b.y+26){
      s.y=oldY<=b.y-8?b.y-8:b.y+26
      s.vy*=-1
    } else {
      s.x=s.vx>0?b.x-8:b.x+46
      s.vx*=-1
    }
    s.score++
    if(s.blocks.length===0) s.phase='won'
  },
  display:(s,t)=>t('기회 '+s.lives+'번',s.lives+(s.lives===1?' life':' lives'))+' · '+s.score+' / 32',
  units:(n,t)=>t(n+'개',n+(n===1?' block':' blocks')),
  paint(s){
    const bricks=s.blocks.map(b=>rect(b.x,b.y+3,38,18,'#132538')+
      rect(b.x,b.y,38,18,b.color,5)+rect(b.x+4,b.y+2,30,3,'#ffffff88')).join('')
    const aim=s.phase==='ready'?range(7,k=>dot(s.x+10+k*7,231-k*11,2.6,'#ffffffaa')):''
    return svg(sky+bricks+aim+rect(s.pad-44,262,88,14,'#d79943')+
      rect(s.pad-44,259,88,14,'#ffefac')+dot(s.x,s.y,8,'#fff'))
  }
}
