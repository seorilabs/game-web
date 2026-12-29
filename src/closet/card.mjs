// Places members on a scene and turns the result into files: photo card, group poster, cut-out PNG and paper doll sheet.
import {prepare} from './backdrops.mjs'
import {doll} from './doll.mjs'
import {SCENES,EFFECTS,FRAMES} from './scene.mjs'
import {n} from './shape.mjs'
import {line} from './color.mjs'
import {letters} from './look.mjs'

// Offsets in figure units: [x, how far back, size]. Farther members are drawn first.
const LINES=[
  (i,c)=>[(i-(c-1)/2)*250,(i+(c%2?1:0))%2*132,1],
  (i,c)=>[(i-(c-1)/2)*300,0,1],
  (i,c)=>{ const d=Math.abs(i-(c-1)/2); return [(i-(c-1)/2)*250,Math.floor(d+.1)*74,1.06-d*.05] },
  (i,c)=>{ const back=c>4?2:c>2?1:0, front=c-back; return i<back?[(i-(back-1)/2)*300,240,1]:[(i-back-(front-1)/2)*300,0,1] },
  (i,c)=>[(i-(c-1)/2)*200,(i%2)*204,1]
]
// Shoes rest at y 818 and the tallest ears reach y -30, so that span is what has to fit above the floor line.
const GROUND=818, TALL=850
export function spots(count, formation, w, h, foot=.93, side=0) {
  const raw=[...Array(count).keys()].map(i=>count>1?LINES[formation](i,count):[0,0,1]), high=Math.max(...raw.map(r=>r[1]+TALL*r[2])), wide=Math.max(...raw.map(r=>Math.abs(r[0])*2+(count===1?560:480)*r[2]))
  const s=Math.min((w-side*2)/wide,h*(foot-.012)/high)
  return raw.map(([x,back,k],i)=>({i,back,s:s*k,x:w/2+x*s-300*s*k,y:h*foot-back*s-GROUND*s*k})).sort((a,b)=>b.back-a.back)
}

const safe=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
const FONT="system-ui,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif"
const wide=s=>letters(s).reduce((k,c)=>k+(c.codePointAt(0)>0x2e7f?1:.62),0)
function plate(w,h,frame,set,name,group) {
  if (!name&&!group) return ''
  const ink=frame.ink??line(set.frameA), u=Math.min(w,h*.75), room=w*.8
  const text=(s,y,max,weight)=>{ const size=Math.min(max,room/wide(s)); return `<text x="${n(w/2)}" y="${n(y)}" text-anchor="middle" font-family="${FONT}" font-weight="${weight}" font-size="${n(size)}" fill="${ink}"${frame.ink?'':` stroke="#ffffff" stroke-width="${n(size*.24)}" stroke-linejoin="round" paint-order="stroke"`}>${safe(s)}</text>` }
  const y=h-u*(frame.ink?.045:.062)
  return name&&group ? text(group,y-u*.076,u*.036,700)+text(name,y,u*.07,850) : text(name||group,y,u*.07,850)
}

// opt: w, h, id, all (every member), frame (card border and names), foot (where the shoes stand, as a share of the height), side (space kept free left and right)
export function compose(show, {w,h,id,all=false,frame=false,foot,side,bare=false}) {
  const s=show.set, people=all?show.members:[show.members[show.at]], at=spots(people.length,all?s.formation:0,w,h,foot,side)
  const faces=at.map(p=>[p.x+300*p.s,p.y+240*p.s,132*p.s]), fx=EFFECTS[s.effect], card=FRAMES[s.frame]
  const glow=bare?'':fx.f(w,h,s.effectA,s.effectB,faces), edge=frame?card.f(w,h,s.frameA,s.frameB,id+'f',Math.min(w,h*.75)):''
  const cast=at.map(p=>`<g transform="translate(${n(p.x)} ${n(p.y)}) scale(${p.s.toFixed(4)})">${doll(people[p.i].look,{id:id+'m'+p.i})}</g>`).join('')
  return {at,svg:(bare?'':SCENES[s.scene].f(w,h,s.sceneA,s.sceneB,id+'s'))+(fx.behind?glow:'')+(card.under?edge:'')+cast+(fx.behind?'':glow)+(card.under?'':edge)
    +(frame?plate(w,h,card,s,all?'':people[0].name,show.group):'')}
}
export const sheet = (vw,vh,inner,w,h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(vw)} ${n(vh)}"${w?` width="${w}" height="${h}"`:''}>${inner}</svg>`

// Card sizes follow a real 55 × 85 mm photo card; the poster is 4:3 so it fits a feed and an A4 print.
export const FORMATS = {
  card:{vw:648,vh:1001,w:1080,h:1668},
  poster:{vw:1440,vh:1080,w:1920,h:1440},
  cut:{vw:640,vh:920,w:1280,h:1840}
}
// Shoes stand clear of the names and of a frame with a deep lower edge, so two lines of text lift the figure a little.
export const footOf = (show, kind) => kind==='cut'?.97:Math.min(FRAMES[show.set.frame].floor??1,kind==='card'&&show.group&&show.members[show.at].name?.868:.9)
export function cardSvg(show, kind, id='c') {
  const f=FORMATS[kind], all=kind==='poster', bare=kind==='cut'
  return sheet(f.vw,f.vh,compose(show,{w:f.vw,h:f.vh,id,all,frame:!bare,bare,foot:footOf(show,kind)}).svg,f.w,f.h)
}

export async function picture(svg) {
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})), img=new Image()
  try { img.src=url; await img.decode(); return img } finally { setTimeout(()=>URL.revokeObjectURL(url),4000) }
}
// How many pixels differ between two looks, drawn small. The head is measured closer, as its parts are.
let slate
export async function changed(a, b, item) {
  const [x,y,w,h]=item.box[3]<=360&&item.box[1]<220?[130,-20,340,380]:[-90,-50,780,960], k=200/w, g=slate??=canvas(200,260).getContext('2d',{willReadFrequently:true})
  const [p,q]=await Promise.all([a,b].map(async(l,i)=>picture(sheet(w,h,`<g transform="translate(${-x} ${-y})">${doll(l,{id:'z'+i})}</g>`,w*k,h*k))))
  const read=img=>{ g.clearRect(0,0,200,260); g.drawImage(img,0,0,w*k,h*k); return g.getImageData(0,0,200,260).data }, c=read(p), d=read(q)
  let n=0
  for (let i=0;i<c.length;i+=4) if (Math.abs(c[i]-d[i])+Math.abs(c[i+1]-d[i+1])+Math.abs(c[i+2]-d[i+2])+Math.abs(c[i+3]-d[i+3])>40) n++
  return n
}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.round(w),height:Math.round(h)})
const blob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('png')),'image/png'))
export async function cardPng(show, kind) {
  if (kind!=='cut') await prepare(SCENES[show.set.scene].art)
  const f=FORMATS[kind], img=await picture(cardSvg(show,kind)), c=canvas(f.w,f.h)
  c.getContext('2d').drawImage(img,0,0,f.w,f.h)
  return blob(c)
}

// ---------- paper doll ----------
const off=(look,keys)=>({...look,...Object.fromEntries(keys.map(k=>[k,0]))})
const HEADWEAR=['hat','pin','ears','glasses'], BACK=['wing','tail'], HAND=['itemR','itemL','bag'], NECK=['neck','belt'], TINY=['earring','glove']
export function pieces(look) {
  const plain={...look,arm:0,leg:0,tilt:0}, all=[...HEADWEAR,...BACK,...HAND,...NECK,...TINY], keep=g=>off(plain,all.filter(k=>!g.includes(k)))
  const some=g=>g.some(k=>look[k])
  return [
    // Earrings and gloves are too small to cut out, so they are printed on the body.
    {key:'body',look:{...off(plain,all.filter(k=>!TINY.includes(k))),top:0,bottom:0,outer:0,sock:0,shoe:0},parts:['body','hair','shoes','extra']},
    look.top&&{key:'top',look:plain,parts:['top']},
    look.bottom&&{key:'bottom',look:plain,parts:['bottom']},
    look.outer&&{key:'outer',look:plain,parts:['outer']},
    (look.shoe||look.sock)&&{key:'shoes',look:plain,parts:['shoes']},
    ...[HEADWEAR,BACK,HAND,NECK].map((g,i)=>some(g)&&{key:['head','back','hand','neck'][i],look:keep(g),parts:['extra']})
  ].filter(Boolean)
}
const PAGE=[1654,2339], CUT='#9a8fae', MARGIN=60, SPREAD=260
// Bounding box of what was actually drawn, in figure units, so any part can be packed without a size table.
async function measure(p) {
  const k=.4, w=600+SPREAD*2, h=900+SPREAD*2, img=await picture(sheet(w,h,`<g transform="translate(${SPREAD} ${SPREAD})">${doll(p.look,{id:'q'+p.key,parts:p.parts})}</g>`,w*k,h*k)), c=canvas(w*k,h*k), g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(img,0,0,c.width,c.height)
  const d=g.getImageData(0,0,c.width,c.height).data, on=(x,y)=>d[(y*c.width+x)*4+3]>90
  let x0=1e9,y0=1e9,x1=-1,y1=-1
  for (let y=0;y<c.height;y++) for (let x=0;x<c.width;x++) if (on(x,y)) { x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y) }
  if (x1<0) return null
  const top=f=>{ const x=Math.round(x0+(x1-x0)*f); for (let y=y0;y<=y1;y++) if (on(x,y)) return [x/k-SPREAD,y/k-SPREAD]; return null }
  return {...p,x:x0/k-SPREAD,y:y0/k-SPREAD,w:(x1-x0)/k,h:(y1-y0)/k,tabs:p.key==='body'?[]:[top(.3),top(.7)].filter(Boolean)}
}
// Shelf packing beside and below the body. The scale drops until everything fits one page.
export function pack(list, s, [W,H]=PAGE, head=170) {
  const gap=54, body=list[0], out=[{...body,px:MARGIN+20,py:head}], bw=body.w*s+gap*2+20, bottom=head+(body.h+50)*s+gap
  let x=MARGIN+bw,y=head+20,row=0,left=x,beside=true
  for (const p of [...list.slice(1)].sort((a,b)=>b.h-a.h)) {
    const w=p.w*s,h=(p.h+30)*s
    if (x+w>W-MARGIN) { x=left; y+=row+gap; row=0 }
    // Beside the body until that column is full, then full-width rows below it.
    if (beside&&(y+h>bottom||x+w>W-MARGIN)) { beside=false; left=x=MARGIN+20; y=Math.max(y+row,bottom); row=0 }
    if (x+w>W-MARGIN||y+h>H-MARGIN) return null
    out.push({...p,px:x,py:y+30*s}); x+=w+gap; row=Math.max(row,h)
  }
  return out
}
export async function paperPng(show, words) {
  const m=show.members[show.at], list=(await Promise.all(pieces(m.look).map(measure))).filter(Boolean)
  let s=2.1, plan
  while (!(plan=pack(list,s))&&s>.5) s-=.05
  const page=canvas(...PAGE), g=page.getContext('2d')
  g.fillStyle='#ffffff'; g.fillRect(0,0,...PAGE)
  g.fillStyle='#3a2f45'; g.textBaseline='alphabetic'
  g.font=`800 46px ${FONT}`; g.fillText([show.group,m.name].filter(Boolean).join(' · ')||words.title,MARGIN,86)
  g.font=`500 25px ${FONT}`; g.fillStyle='#6d6280'; g.fillText(words.how,MARGIN,128)
  for (const p of plan) {
    const e=34, w=p.w*s+e*2, h=(p.h+90)*s+e*2, ox=e-p.x*s, oy=e+30*s-p.y*s
    const img=await picture(sheet(w,h,`<g transform="translate(${n(ox)} ${n(oy)}) scale(${s})">${doll(p.look,{id:'p'+p.key,parts:p.parts})}</g>`,Math.round(w),Math.round(h)))
    const base=canvas(w,h), b=base.getContext('2d')
    b.drawImage(img,0,0,base.width,base.height)
    b.fillStyle='#000'
    for (const [x,y] of p.tabs) b.fillRect(ox+x*s-15*s,oy+y*s-22*s,30*s,34*s)
    if (p.key==='body') b.fillRect(ox+214*s,oy+(p.y+p.h-8)*s,172*s,46*s)
    const ring=(r,color)=>{ const c=canvas(w,h), t=c.getContext('2d'); for (let i=0;i<28;i++) t.drawImage(base,Math.cos(i*Math.PI/14)*r,Math.sin(i*Math.PI/14)*r); t.drawImage(base,0,0); t.globalCompositeOperation='source-in'; t.fillStyle=color; t.fillRect(0,0,w,h); return c }
    const dx=Math.round(p.px-e), dy=Math.round(p.py-e-30*s)
    g.drawImage(ring(11,CUT),dx,dy); g.drawImage(ring(8.6,'#ffffff'),dx,dy); g.drawImage(img,dx,dy)
    if (p.key==='body') { g.strokeStyle=CUT; g.lineWidth=2; g.setLineDash([9,7]); g.beginPath(); g.moveTo(dx+ox+212*s,dy+oy+(p.y+p.h+4)*s); g.lineTo(dx+ox+388*s,dy+oy+(p.y+p.h+4)*s); g.stroke(); g.setLineDash([]) }
  }
  g.font=`500 22px ${FONT}`; g.fillStyle='#8a7f9a'; g.textAlign='right'; g.fillText('Debut Closet · game.seorilabs.com',PAGE[0]-MARGIN,PAGE[1]-34)
  return blob(page)
}
