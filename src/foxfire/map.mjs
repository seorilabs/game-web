// The map: only halls the fox has walked or lit, with the traps and doors it has seen there.
import {beside,cell,dirs,exits} from './maze.mjs'

export function chart(canvas,s,big=false){
  const pen=canvas.getContext('2d'),box=canvas.width,n=s.maze.size,pad=box*.05,u=(box-pad*2)/n,mid=i=>{ const {x,z}=cell(s.maze,i); return [pad+(x+.5)*u,pad+(z+.5)*u] }
  const dot=(i,color,r)=>{ const [x,y]=mid(i); pen.fillStyle=color; pen.beginPath(); pen.arc(x,y,r*u,0,7); pen.fill() }
  pen.clearRect(0,0,box,box)
  const w=u*.56
  for(const i of s.known){
    const [x,y]=mid(i)
    pen.fillStyle=s.seen.has(i)?'#b88a63':'#6b4f3c'
    pen.fillRect(x-w/2,y-w/2,w,w)
    // An open side shows even where the hall beyond is still dark.
    for(const d of exits(s.maze,i)){
      const [dx,dz]=dirs[d],far=s.known.has(beside(s.maze,i,d))?u/2+.5:s.seen.has(i)?u*.42:0
      if(far) pen.fillRect(dx<0?x-far:dx>0?x:x-w/2,dz<0?y-far:dz>0?y:y-w/2,dx?far:w,dz?far:w)
    }
  }
  for(const t of s.traps) for(const i of t.cells) if(s.known.has(i)){
    const [x,y]=mid(i),r=u*(t.kind==='boulder'?.1:.17)
    pen.fillStyle='#ff4a2e'
    if(t.kind==='boulder'){ pen.fillRect(x-r,y-r,r*2,r*2); continue }
    pen.beginPath()
    pen.moveTo(x,y-r*1.15)
    pen.lineTo(x+r*1.1,y+r*.85)
    pen.lineTo(x-r*1.1,y+r*.85)
    pen.fill()
  }
  s.maze.gems.forEach((i,k)=>{ if(s.known.has(i)&&!s.gems[k]) dot(i,'#5fe4ff',.17) })
  s.maze.chests.forEach((c,k)=>{ if(s.known.has(c.cell)&&!s.opened[k]) dot(c.cell,'#ffcf4a',.19) })
  if(!s.key&&s.known.has(s.maze.key)) {
    // The key is drawn as a key, so it is not taken for the door.
    const [x,y]=mid(s.maze.key)
    pen.strokeStyle='#c8f56a'
    pen.lineWidth=u*.11
    pen.beginPath()
    pen.arc(x-u*.13,y,u*.13,0,7)
    pen.moveTo(x,y)
    pen.lineTo(x+u*.3,y)
    pen.lineTo(x+u*.3,y+u*.15)
    pen.moveTo(x+u*.16,y)
    pen.lineTo(x+u*.16,y+u*.13)
    pen.stroke()
  }
  if(s.known.has(s.maze.door)){
    const [x,y]=mid(s.maze.door),[dx,dz]=dirs[s.maze.gate],l=u*.62,b=u*.17
    pen.fillStyle=s.key?'#7ff5e6':'#f2e3c4'
    pen.fillRect(x+dx*u*.36-(dx?b:l)/2,y+dz*u*.36-(dz?b:l)/2,dx?b:l,dz?b:l)
  }
  const [x,y]=[pad+(s.x+.5)*u,pad+(s.z+.5)*u],r=u*(big?.3:.4)
  pen.save()
  pen.translate(x,y)
  pen.rotate(s.angle*Math.PI/2)
  pen.fillStyle='#ff8a35'
  pen.strokeStyle='#1a0d08'
  pen.lineWidth=Math.max(1.5,u*.07)
  pen.beginPath()
  pen.moveTo(0,-r)
  pen.lineTo(r*.8,r*.8)
  pen.lineTo(0,r*.4)
  pen.lineTo(-r*.8,r*.8)
  pen.closePath()
  pen.stroke()
  pen.fill()
  pen.restore()
}
