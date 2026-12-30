// Lizard faces. The eye is built from numbers, so every shape takes every pupil, lash and color.
import {CX,shape,stroke,dot,oval,star,heart,sparkle,flower,place,both,both0,pt,n} from '../closet/shape.mjs'
import {line,shade,lite,mix,lum,contrast} from '../closet/color.mjs'
import {N,NONE,EYE,HEADS,GOLD} from './body.mjs'

// w,h: half size. i,o: height of the inner and outer corner. tl,tr / bl,br: how full the upper and lower edge is on each side.
const E=(ko,en,w,h,i,o,t,b,x={})=>N(ko,en,{w,h,i,o,t,b,...x})
export const EYESHAPES=[
  E('초롱초롱','Sparkly',42,46,2,2,[1.28,1.28],[1.28,1.28]),
  E('왕방울','Extra large',48,52,2,2,[1.3,1.3],[1.3,1.3]),
  E('콩알 눈','Button',22,26,0,0,[1.32,1.32],[1.32,1.32],{bean:1}),
  E('아몬드','Almond',42,33,8,-4,[1.1,1.4],[1.35,1.1]),
  E('고양이 눈','Cat',41,37,12,-10,[1.05,1.32],[1.35,1.15]),
  E('강아지 눈','Puppy',40,40,-4,10,[1.36,1.16],[1.15,1.36]),
  E('졸린 눈','Sleepy',39,40,2,2,[1.28,1.28],[1.28,1.28],{lid:.46}),
  E('도도한 눈','Fierce',40,38,2,2,[1.28,1.28],[1.28,1.28],{lid:.3,slant:14}),
  E('울먹울먹','Teary',40,43,2,2,[1.28,1.28],[1.28,1.28],{lid:.2,slant:-14,tear:1}),
  E('놀란 눈','Surprised',40,45,0,0,[1.3,1.3],[1.3,1.3],{small:.58}),
  E('반달 웃음','Smiling',36,22,8,8,[0,0],[0,0],{closed:'smile'}),
  E('꿈나라','Asleep',36,20,-6,-6,[0,0],[0,0],{closed:'rest'}),
  E('윙크','Wink',42,46,2,2,[1.28,1.28],[1.28,1.28],{wink:'smile'}),
  E('찡긋 윙크','Squeezed wink',42,46,2,2,[1.28,1.28],[1.28,1.28],{wink:'squeeze'}),
  E('꼭 감은 눈','Squeezed shut',34,20,0,0,[0,0],[0,0],{closed:'squeeze'}),
  E('카멜레온 눈','Turret eyes',24,24,0,0,[1.32,1.32],[1.32,1.32],{turret:1}),
  E('데굴데굴','Googly',40,43,2,2,[1.3,1.3],[1.3,1.3],{googly:1}),
  E('짝짝이 눈','Odd pair',41,45,2,2,[1.28,1.28],[1.28,1.28],{odd:1}),
  E('곁눈질','Side-eye',40,40,2,2,[1.28,1.28],[1.28,1.28],{lid:.36,aside:12}),
  E('네모 눈','Boxy',37,36,2,2,[1.32,1.32],[1.32,1.32],{boxy:1})
]
// r is the iris radius. c is the eye color and ink the dark pupil.
const I=(ko,en,f)=>N(ko,en,{f})
export const IRISES=[
  I('세로 동공','Slit',(r,c,ink)=>shape(`M0 ${n(-r*.86)}Q${n(r*.42)} 0 0 ${n(r*.86)}Q${n(-r*.42)} 0 0 ${n(-r*.86)}Z`,ink)),
  I('동그란 동공','Round',(r,c,ink)=>dot(0,0,r*.52,ink)),
  I('커다란 동공','Wide open',(r,c,ink)=>dot(0,-r*.04,r*.76,ink)),
  I('도마뱀붙이 동공','Gecko pinholes',(r,c,ink)=>stroke(`M0 ${n(-r*.76)}V${n(r*.76)}`,ink,r*.13)+[-.62,-.2,.2,.62].map(y=>dot(0,y*r,r*.16,ink)).join('')),
  I('별 눈동자','Star',(r,c,ink)=>shape(star(0,0,r*.72),ink)),
  I('하트 눈동자','Heart',(r,c,ink)=>shape(heart(0,-r*.04,r*.56),ink)),
  I('꽃 눈동자','Flower',(r,c,ink)=>flower(0,0,r*.8,ink,lite(c,.6))),
  I('초승달','Crescent',(r,c,ink)=>shape(`M${n(r*.2)} ${n(-r*.62)}A${n(r*.64)} ${n(r*.64)} 0 1 0 ${n(r*.62)} ${n(r*.3)}Q${n(-r*.2)} ${n(r*.3)} ${n(r*.2)} ${n(-r*.62)}Z`,ink)),
  I('소용돌이','Swirl',(r,c,ink)=>stroke(`M0 0C${n(r*.2)} ${n(-r*.3)} ${n(r*.5)} 0 ${n(r*.24)} ${n(r*.3)}C${n(-r*.1)} ${n(r*.6)} ${n(-r*.6)} ${n(r*.2)} ${n(-r*.5)} ${n(-r*.2)}C${n(-r*.3)} ${n(-r*.72)} ${n(r*.4)} ${n(-r*.8)} ${n(r*.72)} ${n(-r*.2)}`,ink,r*.17)),
  I('은하수','Galaxy',(r,c,ink)=>dot(0,0,r*.7,ink)+shape(sparkle(-r*.2,-r*.1,r*.34),'#fff')+dot(r*.3,-r*.26,r*.07,'#ffe27a')+dot(r*.2,r*.32,r*.09,lite(c,.6))+dot(-r*.3,r*.34,r*.06,'#fff')),
  I('염소 동공','Goat',(r,c,ink)=>shape(`M${n(-r*.72)} ${n(-r*.2)}Q0 ${n(-r*.4)} ${n(r*.72)} ${n(-r*.2)}V${n(r*.2)}Q0 ${n(r*.4)} ${n(-r*.72)} ${n(r*.2)}Z`,ink)),
  I('무지개 고리','Rainbow ring',(r,c,ink)=>['#ff8f9c','#ffd97a','#8fe0a5','#8fc8ff'].map((v,i)=>`<circle r="${n(r*(.86-i*.13))}" fill="none" stroke="${v}" stroke-width="${n(r*.13)}"/>`).join('')+dot(0,0,r*.38,ink)),
  I('보석 눈','Gem',(r,c,ink)=>shape(`M0 ${n(-r*.78)}L${n(r*.6)} ${n(-r*.2)}L0 ${n(r*.8)}L${n(-r*.6)} ${n(-r*.2)}Z`,ink)+stroke(`M${n(-r*.6)} ${n(-r*.2)}H${n(r*.6)}M0 ${n(-r*.78)}L${n(-r*.2)} ${n(-r*.2)}L0 ${n(r*.8)}L${n(r*.2)} ${n(-r*.2)}Z`,lite(c,.4),r*.06)),
  I('불꽃 눈','Ember',(r,c,ink)=>shape(`M0 ${n(-r*.84)}C${n(r*.2)} ${n(-r*.4)} ${n(r*.62)} ${n(-r*.1)} ${n(r*.44)} ${n(r*.36)}Q0 ${n(r*.96)} ${n(-r*.44)} ${n(r*.36)}C${n(-r*.6)} 0 ${n(-r*.2)} ${n(-r*.3)} 0 ${n(-r*.84)}Z`,ink)+shape(`M0 ${n(-r*.1)}Q${n(r*.3)} ${n(r*.24)} 0 ${n(r*.52)}Q${n(-r*.3)} ${n(r*.24)} 0 ${n(-r*.1)}Z`,lite(c,.45))),
  I('해바라기','Sunburst',(r,c,ink)=>stroke([...Array(12).keys()].map(i=>{ const a=i*Math.PI/6; return `M${pt(Math.cos(a)*r*.46,Math.sin(a)*r*.46)}L${pt(Math.cos(a)*r*.84,Math.sin(a)*r*.84)}` }).join(''),ink,r*.1)+dot(0,0,r*.38,ink)),
  I('물방울','Droplet',(r,c,ink)=>shape(`M0 ${n(-r*.8)}C${n(r*.3)} ${n(-r*.3)} ${n(r*.56)} 0 ${n(r*.5)} ${n(r*.3)}A${n(r*.51)} ${n(r*.51)} 0 0 1 ${n(-r*.5)} ${n(r*.3)}C${n(-r*.56)} 0 ${n(-r*.3)} ${n(-r*.3)} 0 ${n(-r*.8)}Z`,ink)),
  I('유령 눈','Ghost white',(r,c)=>dot(0,0,r*.5,'#ffffff')),
  I('과녁','Target',(r,c,ink)=>`<circle r="${n(r*.62)}" fill="none" stroke="${ink}" stroke-width="${n(r*.15)}"/>`+dot(0,0,r*.28,ink))
]
const lashSet=(list,c,w=4.4)=>(E,s)=>list.map(([u,a,l])=>{ const q=(-90+s*u)*Math.PI/180, x=Math.cos(q)*E.w*1.01, y=Math.sin(q)*E.h*1.0, r=(-90+s*a)*Math.PI/180; return stroke(`M${pt(x,y)}q${pt(Math.cos(r)*l*.6+s*1.5,Math.sin(r)*l*.4)} ${pt(Math.cos(r)*l+s*2,Math.sin(r)*l)}`,c,w) }).join('')
const L=(ko,en,f)=>N(ko,en,{f})
export const LASHES=[
  NONE,
  L('볏 속눈썹','Crested lashes',(E,s,c)=>[-44,-20,4,28,52,74].map((u,i)=>{ const q=(-90+s*u)*Math.PI/180; return place(shape('M-6 4Q-3 -8 0 -17Q3 -8 6 4Z',c,line(c),1.8),Math.cos(q)*(E.w+3),Math.sin(q)*(E.h+2),s*u,.86+.05*i) }).join('')),
  L('끝만 살짝','Outer flick',(E,s,c)=>lashSet([[58,72,17],[74,88,15]],c)(E,s)),
  L('또렷한 속눈썹','Defined',(E,s,c)=>lashSet([[16,26,12],[36,48,15],[56,68,17],[74,88,15]],c)(E,s)),
  L('풍성한 속눈썹','Full',(E,s,c)=>lashSet([[-34,-30,10],[-14,-8,12],[6,14,14],[26,38,17],[46,60,19],[64,78,19],[80,96,15]],c,4.8)(E,s)),
  L('인형 속눈썹','Doll',(E,s,c)=>lashSet([[-20,-16,14],[8,14,18],[36,46,20],[62,76,20]],c,5.2)(E,s)),
  L('아래 속눈썹','Lower lashes',(E,s,c)=>lashSet([[110,122,11],[130,142,12],[150,158,10]],c,3.6)(E,s)+lashSet([[58,72,14]],c)(E,s)),
  L('별 속눈썹','Star lashes',(E,s,c)=>lashSet([[24,34,15],[50,62,18],[74,88,16]],c,3)(E,s)+[[24,34,19],[50,62,22],[74,88,20]].map(([u,a,l])=>{ const q=(-90+s*u)*Math.PI/180, r=(-90+s*a)*Math.PI/180; return shape(star(Math.cos(q)*E.w+Math.cos(r)*l,Math.sin(q)*E.h+Math.sin(r)*l,5.4),c) }).join('')),
  L('깃털 속눈썹','Feather lashes',(E,s,c)=>[30,50,70].map((u,i)=>{ const q=(-90+s*u)*Math.PI/180; return place(shape('M0 4C-8 -8 -6 -22 0 -30C6 -22 8 -8 0 4Z',c,line(c),1.6)+stroke('M0 2V-22',lite(c,.5),1.3),Math.cos(q)*(E.w+1),Math.sin(q)*(E.h+1),s*(u+8),.8+i*.1) }).join('')),
  L('꽃잎 속눈썹','Petal lashes',(E,s,c)=>[-6,20,46,70].map(u=>{ const q=(-90+s*u)*Math.PI/180; return place(shape('M0 3Q-8 -6 0 -17Q8 -6 0 3Z',c,line(c),1.5),Math.cos(q)*(E.w+2),Math.sin(q)*(E.h+2),s*u) }).join(''))
]
const B=(ko,en,f)=>N(ko,en,{f})
// Drawn in eye space above the eye, where x grows outward.
export const BROWS=[
  NONE,
  B('순한 눈썹','Gentle',c=>stroke('M-18 2Q0 -8 20 4',c,6)),
  B('일자 눈썹','Straight',c=>stroke('M-18 0H20',c,6.4)),
  B('화난 눈썹','Angry',c=>stroke('M-20 8L20 -5',c,7)),
  B('걱정 눈썹','Worried',c=>stroke('M-20 -6Q2 -6 20 7',c,6)),
  B('굵은 눈썹','Bold',c=>stroke('M-18 3Q0 -9 22 2',c,12)),
  B('점 눈썹','Dots',c=>oval(0,0,9,7,c)),
  B('한쪽만 쓱','One raised',(c,s)=>s>0?stroke('M-18 -8Q0 -20 20 -6',c,6.4):stroke('M-18 3Q0 0 20 5',c,6.4)),
  B('번개 눈썹','Bolt',c=>stroke('M-20 2L-6 -6L-2 3L22 -5',c,5.4)),
  B('더듬이 눈썹','Feelers',c=>stroke('M-14 6Q-6 -8 6 -14Q18 -18 22 -8',c,4.6)+dot(22,-8,4.6,c)),
  B('잎사귀 눈썹','Leaves',c=>shape('M-20 6Q-6 -14 22 -4Q2 12 -20 6Z',c,line(c),1.8)+stroke('M-14 4Q2 -2 14 -3',lite(c,.5),1.6))
]
// Small features are drawn at 1:1 and enlarged around their own middle, so they read on a thumbnail.
const grow=(s,x,y,k)=>`<g transform="translate(${n(x-x*k)} ${n(y-y*k)}) scale(${k})">${s}</g>`
const O=(ko,en,f)=>N(ko,en,{f})
export const NOSES=[
  O('콧구멍 둘','Two nostrils',c=>both(place(oval(0,0,4,5.6,c),316,322,24))),
  O('큰 콧구멍','Big nostrils',c=>both(place(oval(0,0,7,8.6,c)+oval(-2,-3,2,2.4,'#fff',' opacity=".35"'),320,322,20))),
  O('작은 콧구멍','Tiny dots',c=>both(dot(311,322,2.7,c))),
  O('쉼표 콧구멍','Commas',c=>both(stroke('M314 318Q322 318 321 326',c,4))),
  O('하트 코','Heart nose',(c,a)=>shape(heart(300,320,12),a,line(a),2.2)+oval(294,316,3,4,'#fff',' opacity=".7"')),
  O('동글 코','Button nose',(c,a)=>oval(300,320,14,10.4,a,` stroke="${line(a)}" stroke-width="2.2"`)+oval(295,316,4,3,'#fff',' opacity=".75"')),
  O('코뿔','Nose horn',(c,a)=>shape('M287 326Q292 300 303 284Q309 304 313 326Q300 332 287 326Z',a,line(a),2.4)+stroke('M292 316Q300 320 309 315',line(a),2)+both(dot(322,328,3,c))),
  O('코걸이','Nose ring',(c,a)=>both(place(oval(0,0,4,5.6,c),316,322,24))+`<circle cx="300" cy="332" r="9" fill="none" stroke="${line(a)}" stroke-width="5.4"/><circle cx="300" cy="332" r="9" fill="none" stroke="${a}" stroke-width="2.8"/>`),
  O('콧김 퐁퐁','Steam puffs',c=>both(place(oval(0,0,5,6.4,c),317,322,24)+`<path d="M338 318a7 7 0 0 1 8 -10a10 10 0 0 1 17 -2a8 8 0 0 1 9 13a6 6 0 0 1 -8 7h-20a5 5 0 0 1 -6 -8Z" fill="#fff" stroke="#b9aec4" stroke-width="2"/>`)),
  O('코 반창고','Bandaid',(c,a)=>place(shape('M-21 -7h42q5 0 5 7t-5 7h-42q-5 0 -5 -7t5 -7Z',a,line(a),2)+shape('M-8 -6h16v12h-16Z',lite(a,.5))+[-3,3].map(x=>dot(x,-2,1.2,line(a))+dot(x,3,1.2,line(a))).join(''),300,316,-8)+both(dot(313,332,3,c))),
  O('콧수염 코','Whisker pads',c=>both(place(oval(0,0,4,5,c),313,320,24)+dot(330,334,2.2,c)+dot(341,330,2.2,c)+dot(340,341,2.2,c)))
]
// ink: line color that shows on this skin. c: tongue and lips.
const teeth=(d,o='')=>shape(d,'#ffffff',null,0,o)
const big=(d,ink,c,extra='')=>shape(d,'#7b2038',ink,3)+extra
const U=(ko,en,f,o={})=>N(ko,en,{f,...o})
const SMILE='M236 350Q300 398 364 350', ticks=ink=>stroke('M228 344Q236 346 238 356M372 344Q364 346 362 356',ink,4)
const tongueOut=(x,y,c,s=1)=>place(shape('M-13 -4C-16 14 -12 30 0 32C12 30 16 14 13 -4Z',c,line(c),2.4)+stroke('M0 0V18',shade(c,.35),2),x,y,0,s)
export const MOUTHS=[
  U('방긋','Smile',(ink)=>stroke(SMILE,ink,4.4)+ticks(ink)),
  U('활짝 웃기','Big grin',(ink,c)=>big('M240 348Q300 366 360 348Q352 404 300 408Q248 404 240 348Z',ink,c,shape('M264 390Q300 366 336 390Q322 405 300 406Q278 405 264 390Z',c))+ticks(ink)),
  U('살짝 미소','Soft smile',ink=>stroke('M266 354Q300 376 334 354',ink,4.4)),
  U('새침한 입','Pout',ink=>stroke('M280 362Q300 350 320 362',ink,4.6)),
  U('일자 입','Straight',ink=>stroke('M244 360H356',ink,4.4)),
  U('고양이 입','Cat mouth',ink=>stroke('M258 350Q262 372 281 372Q300 372 300 352Q300 372 319 372Q338 372 342 350',ink,4.4)),
  U('송곳니','Fangs',ink=>stroke(SMILE,ink,4.4)+ticks(ink)+both(shape('M326 370L334 390L343 362Z','#fff',ink,2.2))),
  U('이빨 씨익','Toothy grin',ink=>shape('M242 346Q300 366 358 346Q352 390 300 394Q248 390 242 346Z','#fff',ink,3.2)+stroke('M250 370Q300 384 350 370M264 353V388M282 357V393M300 358V394M318 357V393M336 353V388',ink,1.9)),
  U('메롱','Tongue out',(ink,c)=>tongueOut(322,374,c,1.05)+stroke(SMILE,ink,4.4)+ticks(ink)),
  U('파란 혀','Blue tongue',ink=>big('M246 348Q300 362 354 348Q346 392 300 396Q254 392 246 348Z',ink)+place(shape('M-26 -4C-30 20 -18 42 0 43C18 42 30 20 26 -4Z','#4a7fe0','#1f3f8a',2.5)+stroke('M0 2V26','#2f5cba',2.6),300,378)),
  U('갈래 혀','Forked tongue',(ink,c)=>stroke('M300 376V410Q300 420 288 428M300 410Q300 420 312 428',line(c),9.4)+stroke('M300 376V410Q300 420 288 428M300 410Q300 420 312 428',c,5.4)+stroke(SMILE,ink,4.4)+ticks(ink)),
  U('벌레 낚는 혀','Bug catcher',(ink,c)=>big('M280 352Q300 344 320 352Q328 378 300 382Q272 378 280 352Z',ink)+stroke('M300 368C330 420 420 436 470 398C496 376 504 344 496 316',line(c),12)+stroke('M300 368C330 420 420 436 470 398C496 376 504 344 496 316',c,7.4)+dot(496,310,11,c,` stroke="${line(c)}" stroke-width="2.4"`)+place(oval(-9,-7,10,5.6,'#dff3ff',' stroke="#5d6378" stroke-width="1.7" transform="rotate(-28)"')+oval(9,-7,10,5.6,'#dff3ff',' stroke="#5d6378" stroke-width="1.7" transform="rotate(28)"')+oval(0,0,7,8.6,'#4a4458')+dot(-3.4,-6,2.6,'#e0245e')+dot(3.4,-6,2.6,'#e0245e'),496,294,0,1.3),{wide:1}),
  U('동그란 입','Oh!',(ink,c)=>big('M284 362C284 346 316 346 316 362C316 386 284 386 284 362Z',ink)+oval(300,376,9,5,c)),
  U('노래하는 입','Singing',(ink,c)=>big('M268 352Q300 338 332 352Q338 402 300 406Q262 402 268 352Z',ink,c,shape('M276 388Q300 372 324 388Q314 404 300 404Q286 404 276 388Z',c)+teeth('M276 352Q300 344 324 352L320 361Q300 354 280 361Z'))),
  U('하아암 하품','Yawn',(ink,c)=>big('M258 348Q300 326 342 348Q352 416 300 420Q248 416 258 348Z',ink,c,oval(300,403,26,13,c)+both(shape('M318 346L324 360L331 350Z','#fff')))),
  U('울상','Frown',ink=>stroke('M250 372Q300 338 350 372',ink,4.4)),
  U('물결 입','Wobbly',ink=>stroke('M246 362q13 -13 27 0t27 0t27 0t27 0',ink,4.4)),
  U('이 빠진 웃음','Gap tooth',(ink,c)=>big('M244 348Q300 364 356 348Q348 398 300 402Q252 398 244 348Z',ink,c,teeth('M268 354L288 357V372H268ZM312 357L332 354V372H312Z')+oval(300,393,24,8,c))+ticks(ink)),
  U('립스틱','Lipstick',(ink,c)=>shape('M262 358C274 346 290 344 300 351C310 344 326 346 338 358C324 378 276 378 262 358Z',c,line(c),2.6)+stroke('M268 358Q300 364 332 358',line(c),2.2)+oval(286,367,8,2.6,'#fff',' opacity=".6"')),
  U('사탕 물기','Lollipop',(ink,c)=>stroke('M314 362L374 398','#fff',6)+stroke('M314 362L374 398',ink,1.4,' opacity=".4"')+dot(304,358,13,c,` stroke="${line(c)}" stroke-width="2.4"`)+oval(299,353,4,3,'#fff',' opacity=".7"')+stroke('M256 352Q276 366 292 364M318 366Q334 364 346 352',ink,4.2)),
  U('잎사귀 냠냠','Leaf snack',ink=>place(shape('M0 0C14 -26 50 -30 70 -14C56 12 22 18 0 0Z','#7cc96a','#2f6b34',2.4)+stroke('M6 -2Q34 -10 58 -13M24 -8l6 -10M38 -10l8 -8','#2f6b34',2),318,370,14)+stroke(SMILE,ink,4.4)+ticks(ink)),
  U('장미 물기','Rose bite',(ink,c)=>stroke('M236 378Q300 356 366 366','#4f8f57',5)+shape('M260 372Q250 358 262 350Q274 358 260 372Z','#8fcf7f','#3f7f4f',1.7)+dot(382,366,15,c,` stroke="${line(c)}" stroke-width="2.4"`)+stroke('M374 364Q381 353 389 363Q389 372 381 371Q377 366 383 363M368 368Q378 378 394 370',line(c),1.9)+stroke('M250 354Q300 378 350 354',ink,4.2)),
  U('귀뚜라미 냠','Cricket crunch',ink=>place(oval(0,0,15,8,'#9a6a3a',' stroke="#4e3018" stroke-width="2"')+dot(16,-3,7,'#9a6a3a',' stroke="#4e3018" stroke-width="2"')+stroke('M20 -8Q30 -22 40 -18M-4 6L-14 20M4 6L8 20M-10 -4L-24 -14L-28 4','#4e3018',2.4)+dot(18,-4,1.6,'#24202c'),322,378,12)+stroke(SMILE,ink,4.4)+ticks(ink)),
  U('혀 날름','Lick',(ink,c)=>stroke(SMILE,ink,4.4)+ticks(ink)+shape('M334 368C346 372 370 356 372 338C366 326 352 330 350 342C348 354 338 358 334 368Z',c,line(c),2.4))
]
const K=(ko,en,f)=>N(ko,en,{f})
export const CHEEKS=[
  K('발그레','Soft blush',c=>both(oval(424,326,25,16,c,' opacity=".42"'))),
  NONE,
  K('동글 볼','Round',c=>both(dot(424,328,18,c,' opacity=".7"'))),
  K('사선 볼','Dashes',c=>both(stroke('M412 334L418 318M424 336L430 320M436 334L442 318',c,4.6))),
  K('하트 볼','Hearts',c=>both(shape(heart(424,326,14),c,line(c),2))),
  K('별 볼','Stars',c=>both(shape(star(424,328,17),c,line(c),2))),
  K('꽃 볼','Flowers',c=>both(flower(424,328,15,c,'#ffe27a',line(c)))),
  K('소용돌이 볼','Swirls',c=>both(stroke('M424 328C430 320 440 330 430 338C418 344 408 330 416 318C426 308 446 316 444 332',c,4))),
  K('주근깨','Freckles',c=>both([[408,322],[420,332],[432,322],[424,316],[440,334],[412,338]].map(([x,y])=>dot(x,y,3.1,c)).join(''))),
  K('반짝 볼','Shimmer',c=>both(oval(424,326,25,15,c,' opacity=".35"')+shape(sparkle(420,322,11),'#fff')+shape(sparkle(438,334,7),'#fff'))),
  K('물방울 볼','Droplets',c=>both(shape('M422 308C430 322 438 328 434 338A12 12 0 0 1 411 338C408 328 416 322 422 308Z',c,line(c),2)+oval(418,334,2.6,4,'#fff',' opacity=".8"'))),
  K('나비 볼','Butterflies',c=>both(place(both0(shape('M0 2C6 -18 26 -18 22 -4C20 4 10 4 0 2ZM0 2C10 4 18 10 12 18C6 20 2 12 0 2Z',c,line(c),1.8)),424,326,12))),
  K('연지 곤지','Festive dots',c=>both(dot(426,332,11,c))+dot(300,206,9,c))
]
const Y=(ko,en,f)=>N(ko,en,{f})
// Around the eye, below the eyeball. s: side, x grows outward.
export const SHADOWS=[
  NONE,
  Y('은은하게','Soft wash',(E,s,c)=>oval(0,-4,E.w+13,E.h+10,c,' opacity=".45"')),
  Y('스모키','Smoky',(E,s,c)=>oval(0,0,E.w+17,E.h+14,shade(c,.45),' opacity=".55"')+oval(0,0,E.w+9,E.h+7,shade(c,.6),' opacity=".55"')),
  Y('고양이 라인','Winged liner',(E,s,c)=>shape(`M${n(s*(E.w-14))} ${n(-E.h*.66)}Q${n(s*(E.w+10))} ${n(-E.h*.4)} ${n(s*(E.w+28))} ${n(-E.h*.72)}Q${n(s*(E.w+16))} ${n(-2)} ${n(s*(E.w-4))} 8Z`,c)),
  Y('반짝이','Glitter',(E,s,c)=>oval(0,-5,E.w+14,E.h+11,c,' opacity=".5"')+[[-.7,-.86],[-.25,-1.17],[.3,-1.15],[.78,-.86],[1.16,-.35]].map(([x,y],i)=>shape(sparkle(s*x*(E.w+5),y*(E.h+3),6+i%2*2),'#fff')).join('')),
  Y('눈물 보석','Gem tears',(E,s,c)=>[[-.4,1.16],[.05,1.24],[.5,1.14]].map(([x,y],i)=>place(shape('M0 -7L6 0L0 8L-6 0Z',c,line(c),1.8)+dot(-1.6,-1,1.5,'#fff'),s*x*E.w,y*E.h+4,0,1+(i===1?.25:0))).join('')),
  Y('무지개 눈매','Rainbow',(E,s)=>['#ff8f9c','#ffbf7a','#ffe98a','#a5e39a','#8fc8ff'].map((c,i)=>oval(0,0,E.w+21-i*4,E.h+18-i*4,c)).join('')),
  Y('나비 날개','Butterfly',(E,s,c)=>shape(`M${n(s*E.w*.5)} ${n(-E.h*.9)}C${n(s*(E.w+14))} ${n(-E.h-18)} ${n(s*(E.w+34))} ${n(-E.h*.4)} ${n(s*(E.w+4))} 2C${n(s*(E.w+26))} ${n(10)} ${n(s*(E.w+14))} ${n(E.h*.9)} ${n(s*E.w*.6)} ${n(E.h*.8)}Z`,c,line(c),2,' opacity=".85"')+dot(s*(E.w+11),-E.h*.5,3.6,'#fff')+dot(s*(E.w+8),E.h*.32,2.8,'#fff')),
  Y('아래 라인','Lower line',(E,s,c)=>stroke(`M${n(-s*E.w*.7)} ${n(E.h*.86)}Q0 ${n(E.h*1.34)} ${n(s*E.w*.96)} ${n(E.h*.5)}`,c,6)),
  Y('판다 눈','Panda',(E,s,c)=>place(oval(0,0,E.w+20,E.h+15,c),s*5,7,s*18)),
  Y('꽃잎 눈','Petals',(E,s,c)=>[-60,-30,0,30,60,90].map(a=>place(shape('M0 6Q-12 -8 0 -20Q12 -8 0 6Z',c,line(c),1.7),Math.sin(s*a*Math.PI/180)*(E.w+3),-Math.cos(a*Math.PI/180)*(E.h+3),s*a)).join('')),
  Y('해적 줄','War stripes',(E,s,c)=>[-13,0,13].map(x=>stroke(`M${x} ${n(E.h*.96)}V${n(E.h+24-Math.abs(x)*.4)}`,c,7)).join(''))
]
const Q=(ko,en,f,at)=>N(ko,en,{f:at?c=>grow(f(c),...at):f}), BROW=[300,204,1.4], SIDE=[446,322,1.45]
export const MARKS=[
  NONE,
  Q('눈물점','Beauty spot',c=>dot(424,300,4,c),SIDE),
  Q('하트 스티커','Heart sticker',c=>shape(heart(438,304,11),c,'#fff',3),SIDE),
  Q('별 스티커','Star stickers',c=>shape(star(438,302,13),c,'#fff',3)+shape(star(456,320,8),c,'#fff',2.4),SIDE),
  Q('볼 반창고','Cheek bandaid',c=>place(shape('M-20 -8h40q6 0 6 8t-6 8h-40q-6 0 -6 -8t6 -8Z',c,line(c),2)+shape('M-8 -7h16v14h-16Z',lite(c,.5)),424,336,-24),SIDE),
  Q('이마 보석','Forehead gem',c=>shape('M300 186L312 202L300 222L288 202Z',c,line(c),2.2)+stroke('M288 202H312',lite(c,.6),2)+dot(296,197,2.4,'#fff'),BROW),
  Q('이마 별','Forehead star',c=>shape(star(300,206,17),c,line(c),2.2),BROW),
  Q('이마 하트','Forehead heart',c=>shape(heart(300,204,15),c,line(c),2.2),BROW),
  Q('이마 초승달','Forehead moon',c=>shape('M306 186A20 20 0 1 0 318 214A17 17 0 0 1 306 186Z',c,line(c),2.2),BROW),
  Q('이마 해','Sun mark',c=>[...Array(8).keys()].map(i=>place(shape('M-4 -12L0 -23L4 -12Z',c,line(c),1.5),300,206,i*45)).join('')+dot(300,206,11,c,` stroke="${line(c)}" stroke-width="2"`),BROW),
  Q('전사 줄','Tribal lines',c=>stroke('M300 178V212M284 184L292 208M316 184L308 208',c,6)+both(stroke('M410 324L446 316M412 336L444 332',c,5))),
  Q('흉터','Scar',c=>stroke('M404 180L432 300',c,4.6)+stroke('M404 208L418 204M412 262L428 258M416 286L432 282',c,3.6)),
  Q('꽃 화관 무늬','Flower crown',c=>[[-46,196],[-24,186],[0,182],[24,186],[46,196]].map(([x,y],i)=>flower(300+x,y,i%2?9:12,i%2?lite(c,.4):c,'#ffe27a',line(c))).join(''),BROW),
  Q('번개','Bolt',c=>shape('M444 290L426 314H438L430 336L456 308H443L452 290Z',c,line(c),2),SIDE),
  Q('음표','Music note',c=>oval(430,328,8,6,c)+stroke('M437 327V300Q450 304 450 316',c,3.6),SIDE),
  Q('물결 문신','Wave tattoo',c=>both(stroke('M404 330q8 -11 15 0t15 0t15 0M410 342q7 -9 13 0t13 0',c,4))),
  Q('나뭇잎 스티커','Leaf sticker',c=>shape('M414 338C412 314 432 302 452 304C452 326 436 342 414 338Z',c,'#fff',3)+stroke('M418 334L442 312',lite(c,.6),2.2),SIDE),
  Q('이마 소용돌이','Swirl mark',c=>stroke('M300 206C306 198 316 208 306 216C292 222 282 206 292 194C304 184 324 194 320 212',c,5),BROW),
  Q('반짝 이마','Glitter brow',c=>[[-40,196,8],[-14,184,11],[16,186,8],[42,198,10],[0,208,6]].map(([x,y,r],i)=>shape(sparkle(300+x,y,r),i%2?'#fff':c)).join(''),BROW),
  Q('동전 이마','Lucky coin',c=>dot(300,204,18,GOLD,` stroke="${line(GOLD)}" stroke-width="2.4"`)+`<circle cx="300" cy="204" r="13" fill="none" stroke="${line(GOLD)}" stroke-width="1.6"/>`+shape('M295 199h10v10h-10Z',c,line(GOLD),1.6),BROW),
  Q('딸기 스티커','Berry sticker',c=>shape('M438 332C420 322 418 304 430 304Q438 300 446 304C458 304 456 322 438 332Z',c,'#fff',3)+shape('M428 305L438 296L448 305L438 311Z','#5fae5a')+dot(432,314,1.4,'#ffe27a')+dot(443,314,1.4,'#ffe27a')+dot(438,322,1.4,'#ffe27a'),SIDE)
]

let serial=0
function eye(g,s) {
  const l=g.look, E0=EYESHAPES[l.eye], k=E0.odd?(s>0?1.14:.78):1, E={...E0,w:E0.w*k,h:E0.h*k}, c=s>0?l.eyeR:l.eyeL, x=CX+s*EYE.x, y=EYE.y, closed=E.closed??(E.wink&&s>0?E.wink:null)
  const dark=lum(l.skinA)<.22, ink=dark?mix('#1a1420','#ffffff',.06):'#2c2036', rim=mix(ink,l.lashColor,.86)
  const under=SHADOWS[l.shadow].f?.(E,s,l.shadowColor)??'', lash=LASHES[l.lash].f
  let out=''
  if (closed) {
    const w=E.w-2, lineInk=contrast(l.skinA,rim)<1.6?lite(l.skinA,.7):rim
    out=closed==='squeeze'?stroke(`M${n(s*w*.9)} -15L${n(-s*w*.7)} 0L${n(s*w*.9)} 15`,lineInk,6.4):closed==='rest'?stroke(`M${n(-w)} 0Q0 24 ${n(w)} 0`,lineInk,6.4)+(lash?place(lash({w:w*.96,h:14},s,l.lashColor),0,4,0,[1,-1]):''):stroke(`M${n(-w)} 9Q0 -30 ${n(w)} 9`,lineInk,6.6)+(lash?lash({w:w*.98,h:13},s,l.lashColor):'')
    return place(under+out,x,y)
  }
  const id=g.id+'e'+(s>0?'r':'l'), {w,h}=E, xi=-s*w, xo=s*w, [t1,t2]=E.t, [b1,b2]=E.b, r=E.bean?0:Math.min(w,h)*(E.small??.94)
  const top=E.boxy?`M${n(xi)} ${n(E.i)}C${n(xi)} ${n(-h*1.02)} ${n(xi*.96)} ${n(-h)} 0 ${n(-h)}C${n(xo*.96)} ${n(-h)} ${n(xo)} ${n(-h*1.02)} ${n(xo)} ${n(E.o)}`:`M${n(xi)} ${n(E.i)}C${n(xi)} ${n(-h*t1)} ${n(xo)} ${n(-h*t2)} ${n(xo)} ${n(E.o)}`
  const d=top+(E.boxy?`C${n(xo)} ${n(h*1.02)} ${n(xo*.96)} ${n(h)} 0 ${n(h)}C${n(xi*.96)} ${n(h)} ${n(xi)} ${n(h*1.02)} ${n(xi)} ${n(E.i)}Z`:`C${n(xo)} ${n(h*b2)} ${n(xi)} ${n(h*b1)} ${n(xi)} ${n(E.i)}Z`)
  if (E.bean) return place(under+(lash?lash({w:w+1,h:h+1},s,l.lashColor):'')+shape(d,shade(c,.62),dark?lite(l.skinA,.5):null,2.4)+oval(-5,-8,5.4,6.6,'#fff')+dot(5,7,2.8,'#fff',' opacity=".8"'),x,y)
  const px=E.googly?s*9:E.aside?E.aside:-s*1.5, py=E.googly?(s>0?-8:10):0
  const iris=`<radialGradient id="${id}g" cx=".5" cy=".72" r=".78"><stop offset="0" stop-color="${lite(c,.45)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,.55)}"/></radialGradient>`
  const ball=`<g transform="translate(${n(px)} ${n(py)})">`+dot(0,0,r,`url(#${id}g)`,` stroke="${shade(c,.66)}" stroke-width="2.4"`)+IRISES[l.iris].f(r,c,shade(c,.86))+'</g>'
  const lidY=E.lid?-h+2*h*E.lid:0, slant=(E.slant??0)*s
  const lid=E.lid?shape(`M${n(-w-14)} ${n(-h-20)}H${n(w+14)}V${n(lidY-slant)}L${n(-w-14)} ${n(lidY+slant)}Z`,g.skin.plain)+stroke(`M${n(-w-10)} ${n(lidY+slant)}L${n(w+10)} ${n(lidY-slant)}`,rim,5.4):''
  const turret=E.turret?[52,43,34].map((q,i)=>dot(0,0,q,i%2?mix(l.skinA,l.skinB,.35):l.skinA,` stroke="${g.skin.edge}" stroke-width="2.4"`)).join(''):''
  out=`<clipPath id="${id}c"><path d="${d}"/></clipPath>`+iris+turret+(lash?lash(E,s,l.lashColor):'')+shape(d,l.sclera,rim,2.6)+`<g clip-path="url(#${id}c)">${ball}<path d="${top}" fill="none" stroke="#3a2050" stroke-width="15" opacity=".16"/>${lid}</g>`
    +(E.lid?stroke(d,rim,3):stroke(top,rim,6))
    +oval(-w*.3+px*.4,-h*(E.lid?.02:.36),w*.24,h*.24,'#fff')+dot(w*.3+px*.4,h*.32,w*.12,'#fff',' opacity=".9"')
    +(E.tear?shape(`M${n(-s*w*.2)} ${n(h*.62)}Q0 ${n(h*.4)} ${n(s*w*.5)} ${n(h*.62)}Q0 ${n(h*1.05)} ${n(-s*w*.2)} ${n(h*.62)}Z`,'#bfe6ff',null,0,' opacity=".85"')+place(shape('M0 -10C6 0 9 4 7 10A8 8 0 0 1 -7 10C-9 4 -6 0 0 -10Z','#bfe6ff','#5fa8d8',2),s*w*.62,h+8):'')
  return place(under+out,x,y)
}
export function features(g) {
  const l=g.look, base=[5,6].includes(l.muzzle)?l.skinA:l.belly, ink=contrast(base,line(base))<2.6?lite(base,.72):line(base), browInk=contrast(l.skinA,l.browColor)<1.25?mix(l.browColor,lum(l.skinA)>.5?'#1a1420':'#ffffff',.5):l.browColor
  const E=EYESHAPES[l.eye], brow=BROWS[l.brow].f
  const id=g.id+'h', skin=(CHEEKS[l.cheek].f?.(l.blush)??'')
  // Blush and stickers stay on the face, however narrow it is.
  return `<clipPath id="${id}"><path d="${HEADS[l.head].d}"/></clipPath>`+(skin?`<g clip-path="url(#${id})">${skin}</g>`:'')+eye(g,-1)+eye(g,1)
    +(brow?[-1,1].map(s=>place(brow(browInk,s),CX+s*(EYE.x-2),EYE.y-(E.closed?34:Math.min(46,E.h)+13),0,[s*1.2,1.2])).join(''):'')
    +grow(NOSES[l.nose].f(ink,l.noseColor),300,326,1.28)+MOUTHS[l.mouth].f(ink,l.tongue)+(MARKS[l.mark].f?`<g clip-path="url(#${id})">${MARKS[l.mark].f(l.markColor)}</g>`:'')
}
