// What every stage is built from: backdrop pieces, effects and photo card frames. All of it fills any width and height.
// EFFECTS and FRAMES are append-only. A game that uses only some of them picks by number, never the whole list.
import {shape,stroke,dot,oval,n,star,heart,sparkle,flower,bow,rect,place} from './shape.mjs'
import {line,shade,lite,mix} from './color.mjs'

// A small fixed sequence keeps scattered details in the same place on every redraw.
export const seeded=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
export const fill=(w,h,c)=>`<rect width="${w}" height="${h}" fill="${c}"/>`
export const ramp=(id,a,b,x2=0,y2=1)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
export const sky=(w,h,a,b,id)=>ramp(id,a,b)+fill(w,h,`url(#${id})`)
export const scatter=(k,seed,f)=>{ const r=seeded(seed); return [...Array(k).keys()].map(i=>f(r(),r(),i,r)).join('') }
// Effects fall in front of the members but never on a face, so the make-up stays visible.
export const drift=(w,h,k,seed,f,faces)=>scatter(k,seed,(x,y,i,r)=>{ const s=f(x,y,i,r); return faces.some(([cx,cy,q])=>Math.hypot(x*w-cx,y*h-cy)<q)?'':s })
export const cloud=(x,y,s,c,o=1)=>`<path transform="translate(${n(x)} ${n(y)}) scale(${s})" d="M-60 20a22 22 0 0 1 6 -43a34 34 0 0 1 62 -9a26 26 0 0 1 44 20a17 17 0 0 1 2 32Z" fill="${c}" opacity="${o}"/>`
export const floor=(w,h,y,c,edge)=>`<rect y="${y}" width="${w}" height="${h-y}" fill="${c}"/>${edge?`<rect y="${y}" width="${w}" height="4" fill="${edge}"/>`:''}`
export const beam=(x,a,l,c,o=.3)=>`<path transform="translate(${n(x)} -20) rotate(${a})" d="M-10 0H10L${n(l*.2)} ${l}H${n(-l*.2)}Z" fill="${c}" opacity="${o}"/>`
export const twin=(w,s)=>s+`<g transform="matrix(-1 0 0 1 ${w} 0)">${s}</g>`

const E = (ko,en,f,o={}) => ({name:[ko,en],f,...o})
export const EFFECTS = [
  E('없음','None',()=>''),
  E('색종이','Confetti',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/9000),43,(x,y,i,r)=>`<rect x="${n(x*w)}" y="${n(y*h)}" width="${n(6+r()*8)}" height="${n(10+r()*8)}" rx="2" fill="${[a,b,'#ffe27a','#7fdcd8','#ffffff'][i%5]}" transform="rotate(${n(r()*180)} ${n(x*w)} ${n(y*h)})"/>`,faces)),
  E('하트 비','Hearts',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/17000),47,(x,y,i,r)=>place(shape(heart(0,0,8+r()*13),i%2?a:b,'#ffffff',2),x*w,y*h,r()*50-25),faces)),
  E('반짝반짝','Sparkles',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/13000),53,(x,y,i,r)=>shape(sparkle(x*w,y*h,8+r()*17),i%3?'#ffffff':i%2?a:b),faces)),
  E('꽃잎','Petals',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/12000),59,(x,y,i,r)=>place(shape('M0 -10C10 -6 10 6 0 11C-10 6 -10 -6 0 -10Z',i%2?a:b,'#ffffff',1.4),x*w,y*h,r()*180,.7+r()*.7),faces)),
  E('눈송이','Snow',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/7000),61,(x,y,i,r)=>i%4?dot(x*w,y*h,2.4+r()*5,'#ffffff',' opacity=".9"'):place(stroke('M0 -11V11M-9.5 -5.5L9.5 5.5M-9.5 5.5L9.5 -5.5','#ffffff',2.6),x*w,y*h,r()*60),faces)),
  E('비눗방울','Bubbles',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/19000),67,(x,y,i,r)=>{ const q=9+r()*22; return dot(x*w,y*h,q,'#ffffff',' opacity=".28"')+`<circle cx="${n(x*w)}" cy="${n(y*h)}" r="${n(q)}" fill="none" stroke="${i%2?a:b}" stroke-width="2.4" opacity=".8"/>`+oval(x*w-q*.35,y*h-q*.4,q*.22,q*.14,'#fff') },faces)),
  E('별 가루','Stars',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/14000),71,(x,y,i,r)=>place(shape(star(0,0,7+r()*12),i%2?a:b,'#ffffff',2),x*w,y*h,r()*70),faces)),
  E('무대 조명','Spotlights',(w,h,a,b)=>beam(w*.12,-20,h*1.1,a,.3)+beam(w*.5,0,h*1.1,'#ffffff',.22)+beam(w*.88,20,h*1.1,b,.3),{behind:1}),
  E('불꽃놀이','Fireworks',(w,h,a,b)=>[[.16,.16,a],[.84,.12,b],[.7,.34,'#ffe27a'],[.24,.4,'#7fdcd8']].map(([x,y,c],i)=>place([...Array(12).keys()].map(k=>place(stroke(`M0 -16V${-42-(k%2)*12}`,c,4)+dot(0,-50-(k%2)*12,3.4,'#ffffff'),0,0,k*30)).join(''),w*x,h*y,0,1.2-i*.12)).join(''),{behind:1}),
  E('음표','Music notes',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/26000),73,(x,y,i,r)=>place(i%2?oval(-8,8,7,5.4,a)+oval(14,4,7,5.4,a)+stroke('M-2 8V-18L20 -22V4',a,4)+stroke('M-2 -14L20 -18',a,6):oval(-4,10,8,6,b)+stroke('M3 9V-20Q16 -14 14 -2',b,4),x*w,y*h,r()*40-20,.8+r()*.6),faces)),
  E('비','Rain',(w,h,a,b,faces)=>drift(w,h,Math.round(w*h/9000),79,(x,y,i,r)=>stroke(`M${n(x*w)} ${n(y*h)}l-5 ${n(18+r()*16)}`,'#d5ecff',3,' opacity=".75"'),faces)),
  E('빈티지 필름','Film grain',(w,h)=>fill(w,h,'#ffcf8a').replace('/>',' opacity=".17"/>')+scatter(30,83,(x,y,i,r)=>stroke(`M${n(x*w)} ${n(y*h)}q6 ${n(r()*20-10)} 14 4`,'#ffffff',1.4,' opacity=".5"'))+`<rect width="${w}" height="${h}" fill="none" stroke="#3a2010" stroke-width="${n(w*.05)}" opacity=".14"/>`),
  E('반딧불','Fireflies',(w,h,a,b,faces)=>drift(w,h,38,81,(x,y,i)=>dot(x*w,y*h,14,a,' opacity=".3"')+dot(x*w,y*h,5,b)+dot(x*w,y*h,3,'#fff'),faces)),
  E('빛의 궤적','Laser trails',(w,h,a,b)=>twin(w,[0,1,2].map(i=>stroke('M0 '+h*(.4+i*.13)+'L'+w*.38+' '+h,i%2?b:a,9,' opacity=".68"')).join('')),{behind:1}),
  E('편지 비행','Flying mail',(w,h,a,b,faces)=>drift(w,h,14,55,(x,y,i)=>place(shape(rect(-21,-14,42,28,3),i%2?a:b,line(a))+stroke('M-19 -12L0 2 19 -12',line(a),2)+shape(heart(0,1,6),i%2?b:a),x*w,y*h,x*90-45),faces)),
  E('바다 햇살','Sea light',(w,h,a,b)=>scatter(11,17,(x,y,i)=>beam(w*x,18+y*18,h*1.5,i%2?a:b,.18))+scatter(34,9,(x,y,i)=>dot(w*x,h*y,i%6+2,'#fff',' opacity=".7"')),{behind:1})
]

// Card frames are drawn over a W×H card. u keeps borders and ornaments the same size on tall cards and wide posters.
const R = (ko,en,f,o={}) => ({name:[ko,en],f,...o})
export const FRAMES = [
  R('없음','None',()=>''),
  R('기본 포토카드','Classic card',(w,h,a,b,id,u)=>hollow(w,h,u*.035,u*.05,'#ffffff')+`<rect x="${u*.035}" y="${u*.035}" width="${w-u*.07}" height="${h-u*.07}" rx="${u*.05}" fill="none" stroke="${a}" stroke-width="4"/>`),
  R('컬러 테두리','Color border',(w,h,a,b,id,u)=>hollow(w,h,u*.045,u*.06,a)+`<rect x="${u*.045}" y="${u*.045}" width="${w-u*.09}" height="${h-u*.09}" rx="${u*.06}" fill="none" stroke="${b}" stroke-width="7"/>`),
  R('하트 모서리','Heart corners',(w,h,a,b,id,u)=>hollow(w,h,u*.035,u*.04,lite(a,.55))+corners(w,h,u*.055,shape(heart(0,0,u*.055),a,line(a),3)+shape(heart(u*.07,-u*.012,u*.026),b,line(b),2.4))),
  R('별 모서리','Star corners',(w,h,a,b,id,u)=>hollow(w,h,u*.035,u*.04,lite(b,.5))+corners(w,h,u*.055,shape(star(0,0,u*.065),a,line(a),3)+shape(star(u*.09,-u*.012,u*.03),b,line(b),2.4))),
  R('레이스','Lace',(w,h,a,b,id,u)=>hollow(w,h,u*.03,u*.03,'#ffffff')+lace(w,h,'#ffffff',a,u)),
  R('홀로그램','Hologram',(w,h,a,b,id,u)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${['#ffb3e6','#c9b3ff','#b3e0ff','#b3ffe0','#fff5b3','#ffb3c9'].map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`+hollow(w,h,u*.05,u*.045,`url(#${id})`)+`<rect width="${w}" height="${h}" fill="url(#${id})" opacity=".13"/>`+scatter(20,89,(x,y,i,r)=>shape(sparkle(i%2?x*w:i%4?u*.026:w-u*.026,i%2?(i%4===1?u*.026:h-u*.026):y*h,u*.016+r()*u*.02),'#ffffff'))),
  R('폴라로이드','Polaroid',(w,h,a,b,id,u)=>hollow(w,h,u*.05,2,'#fffdf8',h*.13)+`<rect x="${u*.05}" y="${u*.05}" width="${w-u*.1}" height="${h*.87-u*.05}" fill="none" stroke="#00000018" stroke-width="4"/>`,{plate:'#fffdf8',ink:'#3a2f45',floor:.852}),
  R('필름','Film strip',(w,h,a,b,id,u)=>`<rect width="${u*.085}" height="${h}" fill="#1c1822"/><rect x="${w-u*.085}" width="${u*.085}" height="${h}" fill="#1c1822"/>`+[...Array(14).keys()].map(i=>[u*.022,w-u*.063].map(x=>`<rect x="${x}" y="${h*(i/14)+h*.018}" width="${u*.041}" height="${h*.036}" rx="5" fill="#fffdf8"/>`).join('')).join('')),
  R('리본','Ribbon',(w,h,a,b,id,u)=>hollow(w,h,u*.03,u*.05,lite(a,.4))+bow(w/2,u*.07,u*.09,a,line(a),shade(a,.35))),
  R('응원봉 물결','Light stick sea',(w,h,a,b,id,u)=>[...Array(Math.round(w/u*15)).keys()].map(i=>{ const x=w*(i+.5)/Math.round(w/u*15), y=h*(.955-(i%2)*.018), c=i%3?a:b; return stroke(`M${n(x)} ${h}V${n(y)}`,'#ffffff',u*.012)+dot(x,y-u*.022,u*.042,c,' opacity=".3"')+shape(i%2?star(x,y-u*.022,u*.03):heart(x,y-u*.022,u*.025),c,'#ffffff',3) }).join('')),
  R('잡지 표지','Magazine',(w,h,a,b,id,u)=>`<text x="${w/2}" y="${u*.165}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${u*.2}" letter-spacing="${u*.01}" fill="${a}" stroke="#ffffff" stroke-width="7" paint-order="stroke">DEBUT</text><rect x="${u*.04}" y="${u*.04}" width="${w-u*.08}" height="${h-u*.08}" fill="none" stroke="#ffffff" stroke-width="5"/>`,{under:1}),
  R('티켓','Ticket',(w,h,a,b,id,u)=>hollow(w,h,u*.04,u*.02,b)+[0,w].map(x=>dot(x,h*.8,u*.05,b)).join('')+stroke(`M${u*.07} ${h*.8}H${w-u*.07}`,'#ffffff',6,' stroke-dasharray="4 18"')),
  R('장미 액자','Rose trellis',(w,h,a,b,id,u)=>hollow(w,h,u*.022,u*.07,a)+twin(w,[0,1].map(i=>place(flower(0,0,u*.043,b,'#ffce67',line(a))+flower(u*.056,0,u*.029,a,b,line(b)),u*.053,i?h-u*.05:u*.05)).join(''))),
  R('네온 라인','Neon glow',(w,h,a,b,id,u)=>[a,b,'#fff'].map((c,i)=>{const s=u*(.014+.014*i);return shape(rect(s,s,w-2*s,h-2*s,u*.05),'none',c,u*(i?.009:.025))}).join('')+twin(w,shape(star(u*.06,u*.06,u*.054),b,a,4))),
  R('항공 우표','Air mail',(w,h,a,b,id,u)=>hollow(w,h,u*.03,0,'#fff')+shape(rect(8,8,w-16,h-16),'none',a,15,' stroke-dasharray="35 55"')+shape(rect(8,8,w-16,h-16),'none',b,15,' stroke-dasharray="35 55" stroke-dashoffset="45"')),
  R('진주 커튼','Pearl drape',(w,h,a,b,id,u)=>twin(w,shape('M0 0H'+w*.39+'Q'+w*.18+' '+u*.12+' 0 '+u*.26+'Z',a,line(a))+[0,1,2,3,4,5,6,7].map(i=>dot(w*.02+i*w*.025,u*(.26-i*.019),u*.011,b,' stroke="#ffffff" stroke-width="3"')).join('')+shape(star(.06*u,h-.06*u,.056*u,.52),b,line(b))))
]
export const hollow=(w,h,m,r,c,foot=0)=>`<path fill-rule="evenodd" fill="${c}" d="M0 0H${n(w)}V${n(h)}H0Z${rect(m,m,w-2*m,h-2*m-(foot?foot-m:0),r)}"/>`
export const corners=(w,h,k,s)=>[[k,k,1],[w-k,k,-1],[k,h-k,1],[w-k,h-k,-1]].map(([x,y,p])=>place(s,x,y,0,[p,1])).join('')
export function lace(w,h,c,edge,u) {
  const r=u*.028, nx=Math.round(w/(r*2)), ny=Math.round(h/(r*2)), p=[]
  for (let i=0;i<=nx;i++) p.push([i*w/nx,u*.034],[i*w/nx,h-u*.034])
  for (let i=0;i<=ny;i++) p.push([u*.034,i*h/ny],[w-u*.034,i*h/ny])
  return p.map(([x,y])=>dot(x,y,r,c,` stroke="${lite(edge,.3)}" stroke-width="3"`)).join('')+hollow(w,h,u*.034,0,c)+p.map(([x,y])=>dot(x,y,r*.3,lite(edge,.2))).join('')
}
