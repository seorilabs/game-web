// Brief non-musical UI effects. Sound is optional on browsers that block audio.
let audio
export function tone(action){
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const freq={select:480,deploy:280,promote:980,march:160,hit:115,win:720,lose:100}[action]
  const gain=audio.createGain(),osc=audio.createOscillator(),now=audio.currentTime
  osc.type=action==='hit'?'triangle':'sine'
  osc.frequency.setValueAtTime(freq,now)
  osc.frequency.exponentialRampToValueAtTime(freq*.56,now+.1)
  gain.gain.setValueAtTime(.05,now)
  gain.gain.exponentialRampToValueAtTime(.0001,now+.13)
  osc.connect(gain).connect(audio.destination)
  osc.start();osc.stop(now+.14)
 }catch{}
}
export function animate(board,previous,current,{speed,reduced}){
 const width=board.clientWidth/10,height=board.clientHeight/10
 const dx=(a,b)=>(a%10-b%10)*width,dy=(a,b)=>(Math.floor(a/10)-Math.floor(b/10))*height
 const duration=320/speed
 current.forEach((p,i)=>{
  const last=previous[i]
  if(!last.hp)return
  const tile=board.children[p.pos],figure=tile.querySelector('.figure')
  if(p.change||!p.hp){
   const tag=document.createElement('strong')
   tag.className=p.change>0?'heal':'loss'
   tag.textContent=p.hp?(p.change>0?'+':'')+p.change:'×'
   tile.append(tag)
   if(!reduced)tag.animate([{transform:'translateY(0)'},{transform:'translateY(-50%)'}],{duration,fill:'forwards'})
  }
  if(!figure||reduced)return
  if(p.pos!==last.pos){
   figure.animate([{translate:`${dx(last.pos,p.pos)}px ${dy(last.pos,p.pos)}px`},{translate:'0 0'}],{duration,easing:'ease-out'})
  }else if(p.action==='attack'){
   const to=previous[p.target].pos,x=dx(to,p.pos),y=dy(to,p.pos)
   const scale=.35/Math.max(1,Math.abs(x/width),Math.abs(y/height))
   figure.animate([{translate:'0 0'},{translate:`${x*scale}px ${y*scale}px`},{translate:'0 0'}],{duration})
   const bolt=document.createElement('i')
   bolt.className=p.skill?'bolt special':'bolt'
   bolt.style.rotate=Math.atan2(y,x)+'rad'
   tile.append(bolt)
   bolt.animate([{translate:'0 0',opacity:1},{translate:`${x}px ${y}px`,opacity:.9},{translate:`${x}px ${y}px`,opacity:0}],{duration,fill:'forwards'})
  }
 })
}
