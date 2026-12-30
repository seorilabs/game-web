// Face parts. The eye is built from numbers, so every shape takes every iris, lash and color.
import {CX,shape,stroke,dot,oval,half,star,heart,sparkle,flower,place,both,mirror,pt} from '../studio/shape.mjs'
import {line,shade,lite,mix,skinShade,lum,contrast} from './color.mjs'

export const EYE_Y = 248
const EX = 50

export const FACES = [
  {name:['동글동글','Round'],d:half([['M',0,112],['C',66,112,106,160,106,224],['C',106,290,66,346,0,346]]),chin:346},
  {name:['갸름하게','Oval'],d:half([['M',0,112],['C',66,112,104,160,104,222],['C',104,282,58,350,0,350]]),chin:350},
  {name:['브이라인','V-line'],d:half([['M',0,112],['C',66,112,104,160,104,220],['C',104,272,76,304,38,334],['Q',16,352,0,352]]),chin:352},
  {name:['통통 볼살','Chubby'],d:half([['M',0,114],['C',64,114,102,160,103,214],['C',104,234,114,246,112,274],['C',108,322,58,344,0,344]]),chin:344},
  {name:['각진 턱','Defined jaw'],d:half([['M',0,112],['C',66,112,104,160,104,220],['C',104,262,98,284,84,304],['C',64,332,34,350,0,350]]),chin:350}
]

// w,h: half size. in/out: corner heights. top/bot: curve controls. ir: iris radius and offset.
const E = (ko,en,w,h,i,o,top,bot,extra={}) => ({name:[ko,en],w,h,i,o,top,bot,...extra})
export const EYESHAPES = [
  E('초롱초롱','Sparkly',25,27,6,2,[-.96,-1.05,.62,-1.28],[.92,.96,-.5,1.12]),
  E('동그란 눈','Round',24,28,3,3,[-.98,-1.18,.98,-1.18],[.98,1.08,-.98,1.08]),
  E('고양이 눈','Cat',27,23,9,-6,[-.8,-1.02,.55,-1.42],[.86,.95,-.5,1.12],{wing:7}),
  E('강아지 눈','Puppy',26,25,-1,9,[-.72,-1.3,.8,-1.05],[.7,1.12,-.8,.98]),
  E('아몬드','Almond',28,21,6,0,[-.6,-1.28,.52,-1.32],[.6,1.05,-.45,1.16]),
  E('무쌍','Monolid',27,18,5,1,[-.75,-1.15,.7,-1.2],[.7,1.1,-.6,1.1],{fold:0}),
  E('나른한 눈','Sleepy',27,24,1,4,[-.8,-.52,.8,-.52],[.8,1.1,-.8,1.1],{lid:1}),
  E('도도한 눈','Fierce',28,20,9,-8,[-.5,-.72,.45,-1.42],[.8,.92,-.3,1.15],{wing:9}),
  E('왕눈이','Extra large',28,32,5,3,[-1,-1.14,.8,-1.26],[1,1.06,-.8,1.12]),
  E('반달눈','Half moon',27,21,8,6,[-.85,-1.5,.85,-1.5],[.6,.62,-.6,.62]),
  E('또렷한 눈','Bold',26,25,5,0,[-.9,-1.02,.7,-1.22],[.9,1,-.6,1.08],{thick:7.6}),
  E('여우 눈','Fox',30,18,9,-7,[-.4,-1.25,.4,-1.5],[.7,.72,-.2,1.25],{wing:11}),
  E('실눈','Narrow',27,11,2,0,[-.6,-1.35,.6,-1.35],[.6,1.1,-.6,1.1],{fold:0}),
  E('콩알 눈','Button',12,14,0,0,[-1,-1.32,1,-1.32],[1,1.32,-1,1.32],{bean:1}),
  E('활짝 웃는 눈','Smiling',25,14,6,6,[0,0,0,0],[0,0,0,0],{closed:'smile'}),
  E('감은 눈','Closed',25,14,-2,-2,[0,0,0,0],[0,0,0,0],{closed:'rest'}),
  E('윙크','Wink',25,27,6,2,[-.96,-1.05,.62,-1.28],[.92,.96,-.5,1.12],{wink:1}),
  E('찡긋 윙크','Squeezed wink',26,25,5,0,[-.9,-1.02,.7,-1.22],[.9,1,-.6,1.08],{wink:2}),
  E('놀란 눈','Surprised',25,29,2,2,[-1.02,-1.3,1.02,-1.3],[1.02,1.22,-1.02,1.22],{small:1}),
  E('처진 졸린 눈','Droopy',28,22,-3,9,[-.6,-.95,.75,-.8],[.7,1.12,-.8,.96],{lid:1})
]
export const IRISES = [
  ['반짝','Glossy'],['맑은','Clear'],['별','Star'],['하트','Heart'],['고양이','Slit'],['꽃','Flower'],['링','Ring'],['은하수','Galaxy'],['무광','Matte'],['십자 반짝','Cross glint'],['달','Moon'],['다이아','Gem']
].map(name=>({name}))
export const LASHES = [
  ['기본','Natural'],['아이라인','Liner'],['풍성하게','Full'],['뾰족뾰족','Spiky'],['인형 속눈썹','Doll'],['아래도 풍성','Lower lashes'],['없음','None']
].map(name=>({name}))

export function eye(s, look, id) {
  const e=EYESHAPES[look.eye], c=s>0?look.eyeR:look.eyeL, ink=look.lashColor, u=id+'e'+(s>0?'r':'l')
  const X=CX+s*EX, Y=EYE_Y, q=(x,y)=>pt(X+s*x,Y+y)
  const wink=e.wink && s>0
  if (e.closed || wink) {
    if (e.wink===2 && wink) return stroke(`M${q(-20,-12)}L${q(12,2)}L${q(-18,14)}`,ink,5)
    const up=(e.closed??'smile')==='smile'
    const arc=up?`M${q(-25,9)}C${q(-14,-13)} ${q(12,-15)} ${q(26,6)}`:`M${q(-25,-2)}C${q(-12,15)} ${q(12,15)} ${q(26,-3)}`
    let out=stroke(arc,ink,5)
    if (look.lash!==6) out+=stroke(up?`M${q(25,5)}L${q(33,-1)}M${q(20,-2)}L${q(27,-9)}`:`M${q(24,0)}L${q(32,6)}M${q(17,6)}L${q(23,13)}M${q(8,10)}L${q(11,18)}`,ink,3)
    return out
  }
  const {w,h}=e, top=`C${q(e.top[0]*w,e.top[1]*h)} ${q(e.top[2]*w,e.top[3]*h)} ${q(w,e.o)}`
  const contour=`M${q(-w,e.i)}${top}C${q(e.bot[0]*w,e.bot[1]*h)} ${q(e.bot[2]*w,e.bot[3]*h)} ${q(-w,e.i)}Z`
  if (e.bean) return oval(X,Y+4,11,14,mix(c,'#1c1020',.45))+oval(X-4,Y-2,4,4.6,'#fff')+oval(X+4,Y+10,2.2,2.4,'#fff')
  const k=e.small?.62:1, rx=Math.min(19.5,w*.76)*k, ry=Math.min(27,Math.max(18,h*.98))*k, iy=Y+(e.lid?3:0)
  const deep=mix(c,'#170b26',.62), light=lite(c,lum(c)>.8?.2:.5)
  const kind=look.iris
  let iris=oval(X,iy,rx,ry,`url(#${u})`,` stroke="${mix(c,'#170b26',.55)}" stroke-width="2"`)
  iris+=oval(X,iy+ry*.52,rx*.68,ry*.34,light,' opacity=".6"')
  if (kind===2) iris+=shape(star(X,iy+1,rx*.62),deep)+shape(star(X,iy+1,rx*.3),light)
  else if (kind===3) iris+=shape(heart(X,iy,rx*.52),deep)+shape(heart(X,iy+1,rx*.24),light)
  else if (kind===4) iris+=oval(X,iy,rx*.2,ry*.66,deep)
  else if (kind===5) iris+=flower(X,iy+1,rx*.66,deep,light)
  else if (kind===6) iris+=oval(X,iy,rx*.66,ry*.66,'none',` stroke="${light}" stroke-width="2.4"`)+oval(X,iy,rx*.34,ry*.36,deep)
  else if (kind===7) iris+=oval(X,iy,rx*.4,ry*.44,deep)+[[-9,6],[7,11],[10,-3],[-3,16],[2,-14]].map(([a,b],i)=>dot(X+a*k,iy+b*k,i%2?1.6:2.3,'#fff',' opacity=".9"')).join('')
  else if (kind===10) iris+=dot(X,iy,rx*.5,light)+dot(X+rx*.24,iy-rx*.12,rx*.44,deep)
  else if (kind===11) iris+=shape(star(X,iy,rx*.7,.7,4),deep)+shape(star(X,iy,rx*.38,.7,4),light)
  else iris+=oval(X,iy-1,rx*.46,ry*.48,deep)
  if (kind!==8) {
    const big=kind===0||kind===9?1.18:1
    iris+=oval(X-rx*.36,iy-ry*.42,rx*.34*big,ry*.27*big,'#fff')+oval(X+rx*.4,iy+ry*.36,rx*.18*big,ry*.14*big,'#fff',' opacity=".95"')
    if (kind===0) iris+=dot(X+rx*.42,iy-ry*.32,rx*.12,'#fff')+oval(X-rx*.34,iy+ry*.5,rx*.1,ry*.08,'#fff',' opacity=".8"')
    if (kind===9) iris+=shape(sparkle(X+rx*.34,iy+ry*.26,rx*.62),'#fff')
  }
  const white=lum(ink)>.5?'#fffdfb':'#fff'
  let out=`<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c,'#170b26',.58)}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${light}"/></linearGradient><clipPath id="${u}c"><path d="${contour}"/></clipPath></defs>`
  out+=shape(contour,white)+`<g clip-path="url(#${u}c)">${iris}${stroke(`M${q(-w,e.i)}${top}`,'#5a4a78',11,' opacity=".2"')}</g>`
  if (e.lid) out+=`<g clip-path="url(#${u}c)">${stroke(`M${q(-w,e.i)}${top}`,look.skin,13)}</g>`+stroke(`M${q(-w,e.i+4)}C${q(e.top[0]*w,e.top[1]*h+7)} ${q(e.top[2]*w,e.top[3]*h+7)} ${q(w,e.o+4)}`,ink,4.6)
  // Upper line gets thicker toward the outer corner, with an optional wing.
  const th=(e.thick??5)*(look.lash===1?1.3:look.lash===6?.7:1), wing=(e.wing??3)+(look.lash===1?8:0)
  if (!e.lid) out+=shape(`M${q(-w-1,e.i+1)}${top}L${q(w+wing,e.o-wing*.72)}C${q(w*.8,e.o-th*1.2)} ${q(e.top[2]*w,e.top[3]*h-th*1.35)} ${q(w*.06,(e.top[1]+e.top[3])/2*h*.76-th*.72)}C${q(e.top[0]*w*.66,e.top[1]*h*.86-th*.4)} ${q(-w*.95,e.i-6)} ${q(-w-1,e.i+1)}Z`,ink,ink,1.6)
  const lash=[]
  const at=t=>{ const p=[-w,e.i],a=[e.top[0]*w,e.top[1]*h],b=[e.top[2]*w,e.top[3]*h],z=[w,e.o],v=1-t; return [0,1].map(i=>v*v*v*p[i]+3*v*v*t*a[i]+3*v*t*t*b[i]+t*t*t*z[i]) }
  const spikes=(ts,l)=>ts.forEach(t=>{ const [x,y]=at(t); lash.push(`M${q(x,y)}Q${q(x+(t-.35)*l*.5,y-l*.7)} ${q(x+(t-.35)*l*1.35,y-l*(1.05-t*.35))}`) })
  if (look.lash===0) spikes([.9,.99],8)
  if (look.lash===2) spikes([.35,.5,.64,.78,.9,1],10)
  if (look.lash===3) spikes([.72,.86,1],14)
  if (look.lash===4) spikes([.2,.36,.52,.68,.84,1],13)
  if (look.lash===5) { spikes([.88,1],9); for (const x of [.35,.6,.82]) lash.push(`M${q(w*x,h*(.92-x*.3))}L${q(w*x+3,h*(.92-x*.3)+7)}`) }
  if (lash.length) out+=stroke(lash.join(''),ink,2.6)
  out+=stroke(`M${q(-w*.5,h*.9+(e.bot[3]-1)*6)}Q${q(w*.25,h*(e.bot[1]*.75+.2))} ${q(w*.8,h*.42+e.o*.4)}`,mix(ink,look.skin,.42),1.8)
  if (e.fold!==0) out+=stroke(`M${q(-w*.72,e.i+e.top[1]*h*.72-9)}C${q(-w*.3,e.top[1]*h*.86-10)} ${q(w*.5,e.top[3]*h*.86-10)} ${q(w*.98,e.o+e.top[3]*h*.36-8)}`,mix(line(look.skin),look.skin,.35),1.8)
  return out
}

const B = (ko,en,d,w=5) => ({name:[ko,en],d,w})
export const BROWS = [
  B('자연스럽게','Natural','M-18 4Q2 -7 22 2'),B('일자','Straight','M-18 0L22 -1',6),B('아치형','Arched','M-18 7Q6 -14 24 4',4.4),B('축 처진','Worried','M-18 -5Q4 -5 22 7'),
  B('당당하게','Confident','M-18 8Q2 0 22 -7'),B('가늘게','Thin','M-18 4Q4 -9 24 3',2.6),B('도톰하게','Thick','M-17 3Q2 -5 20 1',8.5),B('짧고 동그랗게','Dots','M-5 0L6 0',9),
  B('스크래치','Slit','M-18 4Q-8 -2 4 -3M11 -2L23 2',5.4),B('화난','Angry','M-18 9Q0 2 22 -9',6),B('없음','None','',0),B('갈매기','Winged','M-19 5Q-2 -8 8 -6Q16 -4 25 5',4)
]
export const brows = look => {
  const b=BROWS[look.brow]
  return b.d ? both(place(stroke(b.d,look.browColor,b.w,' opacity=".92"'),CX+EX,EYE_Y-46)) : ''
}

const NC=s=>skinShade(skinShade(s))
export const NOSES = [
  {name:['콕','Dot'],f:s=>oval(CX,281,3.2,2.2,NC(s))},
  {name:['오똑','Pointed'],f:s=>stroke(`M302 270Q307 281 300 283`,NC(s),2.4)},
  {name:['동글','Button'],f:s=>stroke('M294 280Q300 286 306 280',NC(s),2.6)},
  {name:['하이라이트','Glow'],f:s=>oval(CX,281,4,2.4,NC(s))+oval(CX-1,272,2.6,4,'#fff',' opacity=".75"')},
  {name:['없음','None'],f:()=>''}
]

const M = (ko,en,f) => ({name:[ko,en],f})
const inside='#8d2440', tongue='#ff8b95'
// A mouth that is one line has to read on every skin: the first tone that stands out enough, or the one that does so best.
const lipLine=(c,skin)=>{ const tones=[mix(c,'#4a1030',.45),mix(c,'#2a0818',.7),lite(c,.2),lite(c,.5)], far=t=>contrast(t,skin); return tones.find(t=>far(t)>=2.8)??tones.reduce((a,b)=>far(b)>far(a)?b:a) }
export const MOUTHS = [
  M('살짝 미소','Soft smile',(c,l)=>stroke('M-13 -2Q0 9 13 -2',l,3.2)),
  M('활짝 웃음','Big smile',(c,l)=>shape('M-18 -5Q0 1 18 -5Q17 19 0 19Q-17 19 -18 -5Z',inside,l,2.8)+shape('M-9 14Q0 6 9 14Q4 18 0 18Q-4 18 -9 14Z',tongue)+shape('M-14 -3Q0 2 14 -3L12 2Q0 6 -12 2Z','#fff')),
  M('송곳니 미소','Fang',(c,l)=>shape('M-16 -4Q0 1 16 -4Q14 14 0 14Q-14 14 -16 -4Z',inside,l,2.8)+shape('M5 -2L12 -3L9 5Z','#fff')+shape('M-7 11Q0 5 7 11Q0 14 -7 11Z',tongue)),
  M('도톰 입술','Full lips',(c,l)=>shape('M-14 0Q-7 -8 0 -4Q7 -8 14 0Q7 10 0 10Q-7 10 -14 0Z',c,l,1.8)+stroke('M-13 0Q0 5 13 0',l,2)+oval(-3,5,4,1.7,'#fff',' opacity=".6"')),
  M('작은 입술','Small lips',(c,l)=>shape('M-9 0Q-4 -6 0 -3Q4 -6 9 0Q4 7 0 7Q-4 7 -9 0Z',c,l,1.6)+stroke('M-8 0Q0 3 8 0',l,1.7)),
  M('시크하게','Cool',(c,l)=>stroke('M-12 1Q2 0 12 -3',l,3.2)),
  M('무표정','Neutral',(c,l)=>stroke('M-10 0H10',l,3.2)),
  M('뾰로통','Pout',(c,l)=>stroke('M-10 4Q0 -6 10 4',l,3.2)),
  M('오물오물','Cat mouth',(c,l)=>stroke('M-14 -3Q-12 6 -6 5Q0 4 0 -2Q0 4 6 5Q12 6 14 -3',l,3)),
  M('놀람','Surprised',(c,l)=>oval(0,4,7,9,inside,` stroke="${l}" stroke-width="2.8"`)+oval(0,9,4,3,tongue)),
  M('노래하는 입','Singing',(c,l)=>oval(0,4,12,13,inside,` stroke="${l}" stroke-width="2.8"`)+shape('M-8 -5Q0 -9 8 -5L7 -1Q0 -3 -7 -1Z','#fff')+oval(0,12,7,4,tongue)),
  M('메롱','Tongue out',(c,l)=>stroke('M-13 -3Q0 6 13 -3',l,3)+shape('M-1 3Q-2 15 5 15Q12 14 10 0Z',tongue,'#c4475c',2)+stroke('M5 5V10','#c4475c',1.5)),
  M('쪽','Kiss',(c,l)=>shape('M-5 -6Q3 -7 1 -1Q7 -1 5 4Q3 8 -5 7Q-1 3 -3 1Q-1 -2 -5 -6Z',c,l,2)+shape(heart(20,-8,6),'#ff6f96')),
  M('이 보이며 씩','Grin',(c,l)=>shape('M-17 -4Q0 2 17 -4Q14 11 0 11Q-14 11 -17 -4Z','#fff',l,2.8)+stroke('M-14 3Q0 7 14 3M-6 0V9M6 0V9','#c9b7c9',1.3)),
  M('한쪽 미소','Smirk',(c,l)=>stroke('M-11 3Q2 5 13 -5M13 -5Q16 -5 16 -2',l,3.2)),
  M('울먹울먹','Wobbly',(c,l)=>stroke('M-13 2Q-9 -4 -4 1Q0 5 4 1Q9 -4 13 2',l,3)),
  M('막대사탕','Lollipop',(c,l)=>stroke('M-8 0Q0 5 8 0',l,3)+stroke('M7 2L30 14','#fff',4)+stroke('M7 2L30 14','#cbb7cf',1.2)+dot(5,1,8,'#ff7fa6',' stroke="#b3123c" stroke-width="2"')+stroke('M1 -1Q5 -5 9 0','#fff',2)),
  M('딸기 냠','Berry bite',(c,l)=>shape('M-9 0Q-12 13 0 19Q12 13 9 0Q0 -5 -9 0Z','#f0405f','#96173a',2.2)+stroke('M-8 0L-3 4L0 -1L4 4L8 0','#4fae5a',3.4)+dot(-4,8,1.1,'#ffe9a8')+dot(3,9,1.1,'#ffe9a8')+dot(0,14,1.1,'#ffe9a8'))
]
export const mouth = look => place(MOUTHS[look.mouth].f(look.lip,lipLine(look.lip,look.skin)),CX,303)

export const CHEEKS = [
  {name:['발그레','Soft blush'],f:c=>both(oval(CX+72,284,22,14,`url(#ID)`))},
  {name:['빗금','Hatched'],f:c=>both(oval(CX+72,284,20,12,c,' opacity=".28"')+stroke('M362 289L368 279M371 290L377 280M380 289L386 279',c,2.4,' opacity=".85"'))},
  {name:['동글 볼터치','Round dots'],f:c=>both(dot(CX+74,284,14,c,' opacity=".62"')+oval(CX+69,279,4,2.6,'#fff',' opacity=".7"'))},
  {name:['눈 밑 홍조','Under-eye'],f:c=>both(oval(CX+58,274,32,9,c,' opacity=".34"'))},
  {name:['코까지 홍조','Sunkissed'],f:c=>oval(CX,276,84,11,c,' opacity=".32"')+both(oval(CX+66,280,20,11,c,' opacity=".25"'))},
  {name:['하트 볼','Heart cheeks'],f:c=>both(shape(heart(CX+74,283,11),c,null,0,' opacity=".75"'))},
  {name:['별 볼','Star cheeks'],f:c=>both(shape(star(CX+74,284,12),c,null,0,' opacity=".78"'))},
  {name:['없음','None'],f:()=>''}
]
export function cheeks(look,id) {
  const c=look.blush
  return `<defs><radialGradient id="${id}ch"><stop offset="0" stop-color="${c}" stop-opacity=".72"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`+CHEEKS[look.cheek].f(c).replaceAll('#ID','#'+id+'ch')
}

export const SHADOWS = [['없음','None'],['은은하게','Soft'],['또렷하게','Bold'],['눈꼬리','Outer corner'],['눈 밑 글리터','Under glitter'],['그래픽 라인','Graphic'],['무대 메이크업','Stage']].map(name=>({name}))
export function eyeshadow(look) {
  const c=look.shadowColor, k=look.shadow, Y=EYE_Y, soft=' opacity=".42"'
  if (!k) return ''
  if (k===1) return both(oval(CX+EX+2,Y-15,33,21,c,' opacity=".32"'))
  if (k===2) return both(oval(CX+EX+4,Y-14,35,24,c,' opacity=".6"'))
  if (k===3) return both(shape(`M356 ${Y-26}Q386 ${Y-30} 396 ${Y-12}Q386 ${Y+8} 368 ${Y+10}Z`,c,null,0,soft))
  if (k===4) return both([[-20,28],[-8,33],[5,35],[17,32],[28,25],[-2,28],[12,28]].map(([x,y],i)=>i%2?dot(CX+EX+x,Y+y,2.2,c):shape(sparkle(CX+EX+x,Y+y,5.5),c)).join(''))
  if (k===5) return both(stroke(`M322 ${Y-34}Q350 ${Y-50} 392 ${Y-18}M372 ${Y+16}L394 ${Y+6}`,c,3.4))
  return both(oval(CX+EX+4,Y-13,35,24,c,' opacity=".55"')+shape(`M366 ${Y-30}L406 ${Y-34}L384 ${Y-8}Z`,c,null,0,' opacity=".7"')+[[-16,30],[0,35],[16,33],[30,24]].map(([x,y])=>dot(CX+EX+x,Y+y,2.4,'#fff',` stroke="${c}" stroke-width="1"`)).join(''))
}

export const MARKS = [
  {name:['없음','None'],f:()=>''},
  {name:['주근깨','Freckles'],own:1,f:(c,s)=>both([[60,274],[70,269],[80,275],[66,281],[76,284]].map(([x,y])=>dot(CX+x,y,1.9,NC(s))).join(''))+dot(CX-7,275,1.7,NC(s))+dot(CX+8,276,1.7,NC(s))},
  {name:['눈물점','Beauty mark'],own:1,f:()=>dot(376,284,2.8,'#4a2838')},
  {name:['입가 점','Lip mark'],own:1,f:()=>dot(322,315,2.6,'#4a2838')},
  {name:['하트 스티커','Heart sticker'],f:c=>shape(heart(380,284,9),c,'#fff',2.4)},
  {name:['별 스티커','Star stickers'],f:c=>shape(star(382,282,10),c,'#fff',2.2)+shape(star(366,294,6),c,'#fff',1.8)},
  {name:['큐빅','Rhinestones'],f:c=>both([[20,280,3.4],[36,287,2.6],[50,290,2.2]].map(([x,y,r])=>dot(CX+x+10,y,r,c,' stroke="#fff" stroke-width="1.4"')).join(''))},
  {name:['반창고','Bandage'],own:1,f:()=>place(shape('M-16 -6H16Q20 0 16 6H-16Q-20 0 -16 -6Z','#f3c79c','#a8744c',2)+shape('M-6 -6H6V6H-6Z','#ffe3c2')+dot(-11,0,1.2,'#a8744c')+dot(11,0,1.2,'#a8744c'),222,288,-14)},
  {name:['고양이 수염','Whiskers'],f:c=>both(stroke('M372 282L404 276M372 291L404 293',c,2.4))},
  {name:['응원 페인트','Face paint'],f:c=>both(stroke('M362 280L386 276M362 289L386 286',c,5))},
  {name:['꽃잎','Petals'],f:c=>place(flower(0,0,11,c,'#ffe27a','#fff'),380,284)+place(flower(0,0,6,c,'#ffe27a','#fff'),364,297)},
  {name:['번개','Lightning'],f:c=>shape('M384 262L370 284H380L372 304L394 278H383L392 262Z',c,'#fff',2.2)},
  {name:['눈물방울','Teardrop'],f:c=>shape('M356 282Q366 296 356 301Q346 296 356 282Z',c,'#fff',2)},
  {name:['반짝이','Glitter'],f:c=>both([[56,284,7],[70,276,5],[82,286,8],[68,294,5]].map(([x,y,r])=>shape(sparkle(CX+x,y,r),c)).join(''))},
  {name:['초승달','Crescent'],f:c=>shape('M388 272Q372 282 386 298Q364 294 370 278Q376 268 388 272Z',c,'#fff',2)},
  {name:['코 반창고','Nose strip'],own:1,f:()=>shape('M280 270H320Q324 276 320 282H280Q276 276 280 270Z','#fff','#a99fb8',2)+stroke('M292 271V281M308 271V281','#d3c9de',1.4)},
  {name:['이슬 꽃잎','Petal trail'],f:c=>flower(365,280,6,c,'#fff',line(c))+dot(377,275,2.6,c)+dot(355,285,2,c)},
  {name:['네온 줄무늬','Neon slashes'],f:c=>both(stroke('M357 285l7 -9m2 10l9 -12m1 9l6 -8',c,3.6))},
  {name:['우표 하트','Heart stamp'],f:c=>shape('M361 273l20 4 -4 17 -20 -4Z','#fff',line(c),1.7,' stroke-dasharray="2 2"')+shape(heart(369,283,6),c)},
  {name:['진주 별자리','Pearl cluster'],f:c=>both(shape(sparkle(377,269,6),c)+dot(368,275,3,c)+dot(360,278,2,c)+dot(377,269,1.8,'#fff'))}
]
export const mark = look => MARKS[look.mark].f(look.markColor,look.skin)

export function head(look,id) {
  const f=FACES[look.face], s=look.skin
  const ear=both(oval(CX+105,240,13,18,s,` stroke="${line(s)}" stroke-width="2.4"`)+stroke('M403 232Q412 238 404 250',skinShade(s),2.6))
  return ear+`<defs><clipPath id="${id}f"><path d="${f.d}"/></clipPath></defs>`+shape(f.d,s,line(s),2.6)
    +`<g clip-path="url(#${id}f)">${stroke(f.d,skinShade(s),12,' opacity=".32"')}</g>`
}
export const features = (look,id) => cheeks(look,id)+eyeshadow(look)+eye(1,look,id)+eye(-1,look,id)+brows(look)+NOSES[look.nose].f(look.skin)+mouth(look)+mark(look)
