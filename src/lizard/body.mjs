// The lizard under the clothes: skeleton, skin, head, crest, tail, hands and feet in one 600×900 space, feet on y 786.
import {CX,Strip,shape,stroke,half,through,oval,dot,n,pt,place,both,star,heart,sparkle,flower,union,both0} from '../closet/shape.mjs'
import {line,shade,lite,mix,lum,crease} from '../closet/color.mjs'

export const N = (ko,en,o={}) => ({name:[ko,en],...o})
export const NONE = N('없음','None',{none:1})
export const GOLD='#f0c24b', SILVER='#d5d9e6', LEAF='#6fbf6a'
export const EYE={x:90,y:252}
// Half width of the trunk at a height, so clothes fit without repeating the outline.
const TRUNK=[[424,46],[446,66],[476,81],[520,94],[566,105],[610,109],[652,104],[684,89],[712,54]]
export const wide=y=>{ let i=1; while (i<TRUNK.length-1&&TRUNK[i][0]<y) i++; const [a,p]=TRUNK[i-1],[b,q]=TRUNK[i]; return p+(q-p)*Math.max(0,Math.min(1,(y-a)/(b-a))) }

// ---------- pose ----------
// arm: [elbow, wrist] offsets for the right side of the screen. front: drawn over the head. behind: under the trunk.
// A hand that is hidden or on the hip cannot hold anything.
export const busy=hand=>hand==='hide'||hand==='hip'
const rest={p:[[114,526],[128,576]],hand:'relax'}
const A=(ex,ey,wx,wy,hand,o={})=>({p:[[ex,ey],[wx,wy]],hand,...o}), P=(ko,en,r,l=rest,o={})=>N(ko,en,{r,l,...o})
export const ARMS=[
  P('편안하게','Relaxed',rest),
  P('손 인사','Wave',A(124,486,172,428,'open',{front:1})),
  P('만세','Hooray',A(126,474,180,412,'open',{front:1}),A(126,474,180,412,'open',{front:1})),
  P('양손 활짝','Ta-da',A(120,516,172,498,'open'),A(120,516,172,498,'open')),
  P('배 위에 손','Hands on belly',A(120,536,46,562,'cup',{front:1}),A(120,536,46,562,'cup',{front:1})),
  P('한 손 허리','Hand on hip',A(136,526,100,574,'hip'),rest),
  P('양손 허리','Hands on hips',A(136,526,100,574,'hip'),A(136,526,100,574,'hip')),
  P('볼에 손','Hands on cheeks',A(128,478,122,398,'cup',{front:1}),A(128,478,122,398,'cup',{front:1})),
  P('뒷짐','Hands behind',A(104,526,70,580,'hide',{behind:1}),A(104,526,70,580,'hide',{behind:1})),
  P('콕 가리키기','Pointing',A(122,490,178,452,'point',{front:1}),A(136,526,100,574,'hip')),
  P('노래하기','Singing',A(120,500,76,440,'fist',{front:1,tilt:-26})),
  P('춤추기','Dance',A(124,480,174,424,'open',{front:1}),A(124,526,176,550,'open')),
  P('살금살금','Tiptoe paws',A(127,504,152,452,'drop',{front:1}),A(127,504,152,452,'drop',{front:1})),
  P('응원하기','Cheer',A(126,474,172,408,'fist',{front:1,tilt:12}),A(120,508,132,452,'fist',{front:1,tilt:-8})),
  P('하트 만들기','Hand heart',A(120,530,24,520,'curve',{front:1}),A(120,530,24,520,'curve',{front:1}),{heart:1}),
  P('쭉 뻗기','Wide stretch',A(128,474,188,476,'open'),A(128,474,188,476,'open')),
  P('꾸벅 인사','Curtsy',A(126,524,150,574,'relax',{turn:-24}),A(126,524,150,574,'relax',{turn:-24})),
  P('치즈!','Peace',A(124,486,166,424,'peace',{front:1}),rest)
]
const stand=[[62,704],[64,742],0]
export const LEGS=[
  N('바르게','Straight',{r:stand,l:stand}),
  N('벌려 서기','Wide',{r:[[76,702],[90,742],-6],l:[[76,702],[90,742],-6]}),
  N('발끝 모으기','Toes in',{r:[[58,704],[54,742],10],l:[[58,704],[54,742],10]}),
  N('한 발 들기','One foot up',{r:[[92,690],[126,710],-34],l:[[54,704],[52,742],0]}),
  N('옆으로 스텝','Side step',{r:[[92,696],[128,738],-16],l:[[58,704],[58,742],0]}),
  N('한 발 앞으로','Step forward',{r:[[66,706],[72,750],-4],l:[[60,696],[60,728],4]})
]
export const TILTS=[N('똑바로','Upright',{a:0}),N('오른쪽 갸웃','Tilt right',{a:7}),N('왼쪽 갸웃','Tilt left',{a:-7}),N('많이 오른쪽','Far right',{a:13}),N('많이 왼쪽','Far left',{a:-13})]
const T1=[[312,656],[414,740],[512,722],[550,636],[522,556]]
export const TAILWAYS=[
  N('오른쪽으로','To the right',{p:T1}),
  N('왼쪽으로','To the left',{p:T1,flip:1}),
  N('번쩍 들기','Held high',{p:[[312,652],[416,712],[500,670],[538,566],[530,446]]}),
  N('바닥에 길게','Along the floor',{p:[[310,656],[390,728],[474,764],[556,762],[624,730]]}),
  N('왼쪽으로 번쩍','High on the left',{p:[[312,652],[416,712],[500,670],[538,566],[530,446]],flip:1})
]

export function skeleton(look) {
  const pose=ARMS[look.arm], legs=LEGS[look.leg], way=TAILWAYS[look.tailway], limb={}
  for (const s of [1,-1]) {
    const a=s>0?pose.r:pose.l, l=s>0?legs.r:legs.l, x=o=>CX+s*o, [[ex,ey],[wx,wy]]=a.p, up=Math.hypot(ex-62,ey-474), low=Math.hypot(wx-ex,wy-ey)
    limb[s]={...a,s,elbow:up/(up+low),bend:((ex-62)*(wx-ex)+(ey-474)*(wy-ey))/(up*low),
      strip:new Strip([[x(62),474],[x(ex),ey],[x(wx),wy]]),
      leg:new Strip([[x(54),652],[x(l[0][0]),l[0][1]],[x(l[1][0]),l[1][1]]]),
      foot:{x:x(l[1][0]),y:l[1][1]+15,turn:s*l[2],s}}
  }
  return {pose,1:limb[1],[-1]:limb[-1],tail:new Strip(way.p.map(([x,y])=>[way.flip?600-x:x,y])),side:way.flip?-1:1}
}

// ---------- skin ----------
// A morph is painted once on a tile as large as the figure. Head, trunk, limbs and tail all show their own part of it.
// f: small repeating tile. art: drawn in place on head and trunk. bands: rings that follow the tail and limbs.
const spots=(list,c,o='')=>list.map(([x,y,r,q=r])=>oval(x,y,r,q,c,o)).join('')
const M=(ko,en,o={})=>N(ko,en,o)
const HEADSPOTS=[[232,186,9],[262,206,7],[300,190,10],[340,208,8],[368,184,8],[210,300,8],[180,268,7],[392,302,8],[420,272,7],[280,232,6],[322,236,7],[300,268,6],[250,280,5],[352,284,5]]
const BODYSPOTS=[[236,470,9],[262,456,6],[222,508,8],[214,556,10],[208,604,9],[212,650,10],[226,694,8],[364,470,9],[338,456,6],[378,508,8],[386,556,10],[392,604,9],[388,650,10],[374,694,8]]
export const MORPHS=[
  M('민무늬','Plain'),
  M('표범 점','Leopard spots',{art:(a,b)=>spots([...HEADSPOTS,...BODYSPOTS],b),bands:5,ring:.5}),
  M('촘촘한 점','Dalmatian',{f:[46,46,(a,b)=>dot(10,12,4.6,b)+dot(32,8,2.6,b)+dot(26,30,5.4,b)+dot(6,36,2.8,b)+dot(42,38,3.4,b)]}),
  M('호랑이 띠','Tiger bands',{art:(a,b)=>both(shape('M300 158L322 156L316 214L300 222ZM340 150L362 150L344 206L330 200ZM470 262L416 274L420 284L472 280ZM468 316L420 312L424 322L464 334Z',b)+[472,516,562,610,658,704].map(y=>shape(`M${n(300+wide(y)+6)} ${y-8}Q${n(300+wide(y)*.6)} ${y-4} ${n(300+wide(y)*.36)} ${y+8}Q${n(300+wide(y)*.7)} ${y+9} ${n(300+wide(y)+6)} ${y+7}Z`,b)).join('')),bands:7,ring:.45}),
  M('할리퀸','Harlequin',{art:(a,b)=>shape('M196 146Q250 150 300 172Q350 150 404 146Q420 200 372 206Q352 238 318 226Q300 250 282 226Q248 238 228 206Q180 200 196 146Z',b)+both(shape('M412 476Q366 470 366 500Q340 520 372 540Q346 566 376 582Q350 610 380 624Q356 654 384 664Q370 700 404 704Z',b)),bands:6,ring:.6,wavy:1}),
  M('핀스트라이프','Pinstripe',{art:(a,b)=>both(stroke('M312 148Q322 200 314 262M366 150Q336 210 332 290',b,7)+stroke('M340 440Q372 540 366 748M322 432Q344 540 340 750',b,7)),along:1}),
  M('불꽃 등','Flame back',{art:(a,b)=>shape('M214 146L236 200L250 168L270 226L286 178L300 262L314 178L330 226L350 168L364 200L386 146Z',b)+both(shape('M412 456L368 476L392 498L354 520L390 544L348 570L392 594L350 620L394 644L356 668L396 690L370 716L420 730Z',b)),bands:8,ring:.5}),
  M('노을 그라데이션','Sunset fade',{blend:1}),
  M('반반','Half and half',{split:1}),
  M('얼룩소','Cow patches',{art:(a,b)=>shape('M128 200Q150 140 214 146Q240 180 210 212Q196 260 150 262ZM340 168Q382 160 392 196Q372 226 342 214Q322 190 340 168ZM420 296Q470 268 480 330Q450 372 416 352Q396 322 420 296ZM188 470Q236 440 252 482Q250 530 206 540Q168 510 188 470ZM352 560Q400 530 420 580Q418 640 366 640Q330 600 352 560ZM196 636Q240 620 252 668Q244 720 204 712Q172 676 196 636Z',b),bands:4,ring:.55}),
  M('별 무늬','Stars',{f:[58,58,(a,b)=>shape(star(16,16,9),b)+shape(star(44,42,6.6),b)+dot(42,12,2,b)+dot(14,44,2,b)]}),
  M('하트 무늬','Hearts',{f:[52,52,(a,b)=>shape(heart(14,14,7.6),b)+shape(heart(39,39,5.6),b)]}),
  M('수박','Watermelon',{art:(a,b)=>both([[318,12],[352,13],[392,14],[432,12]].map(([x,w],i)=>shape(`M${x} 144Q${x+w} 180 ${x-4} 214Q${x+w+4} 250 ${x+2} 290Q${x+w} 320 ${x} 352L${x+w} 352Q${x+w*2} 320 ${x+w} 290Q${x+w*2+2} 250 ${x+w-4} 214Q${x+w*2} 180 ${x+w} 144Z`,b)).join('')+[[316,10],[348,12],[380,12]].map(([x,w])=>shape(`M${x} 430Q${x+w} 480 ${x} 530Q${x+w+4} 580 ${x} 640Q${x+w} 700 ${x} 756L${x+w} 756Q${x+w*2} 700 ${x+w} 640Q${x+w*2+4} 580 ${x+w} 530Q${x+w*2} 480 ${x+w} 430Z`,b)).join('')),along:1}),
  M('딸기 씨','Strawberry',{f:[34,40,(a,b)=>shape('M9 6Q13 12 9 16Q5 12 9 6ZM26 26Q30 32 26 36Q22 32 26 26Z',b)]}),
  M('꿀벌 줄','Bumble bee',{f:[60,54,(a,b)=>`<rect y="6" width="60" height="22" fill="${b}"/>`]}),
  M('무당벌레','Ladybug',{art:(a,b)=>stroke('M300 140V330M300 430V760',b,5)+both(spots([[338,190,15],[386,290,13],[346,282,10],[424,316,12],[346,490,15],[384,556,14],[340,590,12],[380,652,16],[342,706,13]],b)),bands:4,ring:.35}),
  M('구름','Clouds',{f:[78,58,(a,b)=>`<path d="M10 24a8 8 0 0 1 8-11a11 11 0 0 1 19 0a8 8 0 0 1 6 11ZM48 52a6 6 0 0 1 6-9a9 9 0 0 1 15 0a6 6 0 0 1 5 9Z" fill="${b}"/>`]}),
  M('물결 비단','Waves',{f:[44,26,(a,b)=>stroke('M0 8q11 -10 22 0t22 0M0 21q11 -10 22 0t22 0',b,4)]}),
  M('번개','Lightning',{art:(a,b)=>shape('M286 146L330 146L308 196L332 196L280 282L296 218L272 218Z',b)+both(shape('M410 480L362 512L384 520L340 566L380 556L350 610L412 548L386 544L420 500Z',b)),bands:5,ring:.4,wavy:1}),
  M('꽃밭','Blossoms',{f:[66,66,(a,b)=>flower(18,18,13,b,'#ffe27a')+flower(50,50,9,mix(b,'#ffffff',.4),'#ffe27a')+dot(50,14,2.4,b)+dot(14,50,2.4,b)]}),
  M('은하수','Galaxy',{art:(a,b)=>[120,88,58,30].map(w=>stroke('M90 424Q210 400 296 250T520 128M170 770Q250 700 300 596T450 440',b,w,' opacity=".17"')).join('')+[[170,190,9],[250,170,6],[352,176,10],[430,220,6],[214,300,6],[400,320,9],[300,226,5],[236,480,8],[370,500,6],[214,590,6],[384,610,9],[250,690,7],[350,704,5],[324,560,5]].map(([x,y,r])=>shape(sparkle(x,y,r*1.6),lite(b,.65))).join('')+[[200,230],[280,190],[380,250],[330,300],[240,540],[360,560],[230,640],[372,668]].map(([x,y])=>dot(x,y,2.2,'#fff')).join(''),bands:3,ring:.3}),
  M('카모','Camo',{f:[88,88,(a,b)=>`<path d="M6 12Q26 -3 38 15T68 20Q59 41 35 35T6 12Z" fill="${b}"/><path d="M50 50Q70 41 85 59T65 82Q44 79 50 50Z" fill="${mix(a,b,.5)}"/><path d="M3 56Q20 47 29 64T9 82Q-6 73 3 56Z" fill="${shade(b,.3)}"/>`]}),
  M('마름모','Diamonds',{f:[40,56,(a,b)=>`<path d="M20 6L34 28L20 50L6 28Z" fill="${b}"/><path d="M20 18L27 28L20 38L13 28Z" fill="${a}"/>`]}),
  M('얼음 결정','Frost',{f:[64,64,(a,b)=>place(stroke('M0 -13V13M-11 -6.5L11 6.5M-11 6.5L11 -6.5M-4 -10L0 -6L4 -10M-4 10L0 6L4 10',b,2.6),18,20)+place(stroke('M0 -9V9M-7.6 -4.4L7.6 4.4M-7.6 4.4L7.6 -4.4',b,2.4),48,50)]}),
  M('물감 튀김','Paint splash',{art:(a,b)=>{ const c=['#ff7aa8','#ffd34d','#5fc7e8',b]; return [[214,190,16],[356,176,13],[410,262,11],[182,290,12],[300,216,9],[240,500,14],[370,480,12],[384,590,16],[214,600,13],[250,690,12],[356,694,15],[318,540,8]].map(([x,y,r],i)=>dot(x,y,r,c[i%4])+dot(x+r*1.3,y-r*.7,r*.36,c[i%4])+dot(x-r*1.1,y+r*.9,r*.28,c[i%4])).join('') },bands:4,ring:.3}),
  M('아기 공룡 등판','Dino plates',{art:(a,b)=>both([[318,176,16],[352,162,14],[390,160,13],[430,196,14]].map(([x,y,r])=>shape(`M${x-r} ${y}Q${x} ${y-r*1.3} ${x+r} ${y}Q${x} ${y+r*1.3} ${x-r} ${y}Z`,b)).join('')+[462,508,554,600,646,692].map(y=>shape(`M${n(300+wide(y)-26)} ${y}Q${n(300+wide(y)-6)} ${y-20} ${n(300+wide(y)+10)} ${y}Q${n(300+wide(y)-6)} ${y+20} ${n(300+wide(y)-26)} ${y}Z`,b)).join('')),bands:6,ring:.35}),
  M('체크','Gingham',{f:[40,40,(a,b)=>`<rect width="20" height="40" fill="${b}" opacity=".5"/><rect width="40" height="20" fill="${b}" opacity=".5"/>`]}),
  M('용암 균열','Lava cracks',{art:(a,b)=>stroke('M196 160L230 204L212 246L246 282M392 160L364 196L388 236M300 150L292 206L316 238M442 300L408 318L420 350M150 306L184 322',b,5.4)+stroke('M214 480L248 516L226 560L262 604L230 650L254 702M392 486L352 520L378 566L340 602L380 652L350 706',b,5.4),bands:5,ring:.22,wavy:1}),
  M('공작 눈꽃','Peacock eyes',{f:[60,56,(a,b)=>oval(16,16,11,13,b)+oval(16,18,6.4,8,lite(b,.55))+dot(16,20,3.4,shade(b,.5))+oval(46,44,11,13,b)+oval(46,46,6.4,8,lite(b,.55))+dot(46,48,3.4,shade(b,.5))]}),
  M('눈송이 점','Snowfall',{f:[50,50,(a,b)=>dot(9,9,3.6,lite(b,.3))+dot(30,18,2.4,b)+dot(42,40,4,lite(b,.3))+dot(16,36,2.6,b)]}),
  M('조각보','Patchwork',{f:[72,72,(a,b)=>`<rect width="36" height="36" fill="${b}"/><rect x="36" y="36" width="36" height="36" fill="${mix(a,b,.5)}"/>`+stroke('M36 0V72M0 36H72',lite(a,.75),2.6,' stroke-dasharray="7 6"')]}),
  M('나뭇결','Bark',{f:[46,70,(a,b)=>stroke('M8 0Q14 18 8 35T8 70M24 0Q18 18 26 35T24 70M40 0Q46 20 38 35T40 70',b,3.2)+oval(25,34,3.4,7,b)]})
]
export const SCALES=[
  N('매끈매끈','Smooth'),
  N('잔비늘','Fine scales',{f:[18,16,'M0 4Q4.5 11 9 4Q13.5 11 18 4M-9 12Q-4.5 19 0 12Q4.5 19 9 12Q13.5 19 18 12Q22.5 19 27 12']}),
  N('큰 비늘','Large scales',{f:[36,32,'M0 8Q9 22 18 8Q27 22 36 8M-18 24Q-9 38 0 24Q9 38 18 24Q27 38 36 24Q45 38 54 24M-18 -8Q-9 6 0 -8Q9 6 18 -8Q27 6 36 -8']}),
  N('육각 비늘','Hex scales',{f:[26,45,'M13 0L26 7.5V22.5L13 30L0 22.5V7.5ZM13 30V45M0 7.5V0M26 7.5V0M0 22.5L0 22.5']}),
  N('구슬 비늘','Beaded',{f:[20,20,'',(c)=>dot(5,5,3.2,c)+dot(15,15,3.2,c)]}),
  N('반짝 가루','Glitter',{f:[46,46,'',(c)=>shape(sparkle(10,12,6),'#fff')+shape(sparkle(34,32,4.4),'#fff')+dot(30,10,1.4,'#fff')+dot(12,36,1.4,'#fff')],white:1}),
  N('벨벳 털','Velvet',{f:[16,14,'M3 3l1.4 4M11 9l1.4 4']}),
  N('마른 땅','Dry earth',{f:[54,50,'M0 14L16 8L26 20L44 14L54 14M16 8L18 0M26 20L22 36L6 42L0 38M22 36L38 44L54 38M38 44L36 50M44 14L46 0M6 42L8 50']})
]
export function skin(look,id) {
  const m=MORPHS[look.morph], s=SCALES[look.scale], a=look.skinA, b=look.skinB, e=lum(a)<.26?lite(a,.3):shade(a,.42)
  let def='', fill=a, plain=a
  const veil=s.f?`<rect width="700" height="900" fill="url(#${id}s)"/>`:''
  if (s.f) { const [w,h,d,f]=s.f; def+=`<pattern id="${id}s" patternUnits="userSpaceOnUse" width="${w}" height="${h}"><g opacity="${s.white?.85:.5}">${f?f(e):stroke(d,e,1.7)}</g></pattern>` }
  const tile=(key,inner)=>{ def+=`<pattern id="${id+key}" patternUnits="userSpaceOnUse" width="700" height="900">${inner}</pattern>`; return `url(#${id+key})` }
  const ground=c=>`<rect width="700" height="900" fill="${c}"/>`
  if (m.blend) { def+=`<linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="190" x2="0" y2="770"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; fill=plain=s.f?tile('w',ground(`url(#${id}b)`)+veil):`url(#${id}b)` }
  else {
    if (m.f) { const [w,h,f]=m.f; def+=`<pattern id="${id}m" patternUnits="userSpaceOnUse" width="${w}" height="${h}">${f(a,b)}</pattern>` }
    const over=m.f?ground(`url(#${id}m)`):m.split?`<rect x="300" width="400" height="900" fill="${b}"/>`:m.art?m.art(a,b):''
    if (over||veil) fill=tile('w',ground(a)+over+veil)
    plain=m.art?(veil?tile('p',ground(a)+veil):a):fill
  }
  return {def,fill,plain,base:a,mark:b,edge:line(a),morph:m,limb:plain}
}
// Soft volume inside a skin shape, clipped to it.
export function flesh(g,d,fill,base,inner='',w=2.8) {
  const id=g.id+'s'+(g.n++), dark=lum(base)<.2
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`+shape(d,fill)+`<g clip-path="url(#${id})">${inner}<path d="${d}" fill="none" stroke="${dark?'#000':shade(base,.6)}" stroke-width="22" opacity="${dark?.28:.15}" transform="translate(-5 -5)"/><path d="${d}" fill="none" stroke="#fff" stroke-width="9" opacity="${dark?.1:.2}" transform="translate(4 5)"/></g>`+stroke(d,line(base),w)
}

// ---------- head ----------
// seat: where a hat rests. low: the same once a hat covers a tall casque. reach: how far it sticks out from the middle, for a helmet. flat: hardly a dip between the eyes.
// jaw: the lowest point of the chin. back: drawn behind the head, over: on top of the skin.
const H=(ko,en,cmds,o={})=>N(ko,en,{d:half(cmds),seat:164,jaw:432,...o})
const bulge=[['M',0,160],['C',26,158,48,147,78,150],['C',124,155,154,190,156,232]]
const thorns=(list,c)=>list.map(([x,y,a,s=1])=>place(shape('M-9 5Q-4 -10 0 -25Q4 -10 9 5Q0 9 -9 5Z',c,line(c),2.3),CX+x,y,a,s)).join('')
export const HEADS=[
  H('둥글 게코','Round gecko',[...bulge,['C',157,250,164,258,168,286],['C',176,344,142,400,88,420],['C',58,431,30,433,0,433]]),
  H('볏도마뱀붙이','Crested gecko',[['M',0,166],['C',22,164,44,150,74,150],['C',122,152,158,188,160,234],['C',162,266,154,286,146,306],['C',130,350,98,420,40,430],['Q',20,434,0,434]],{over:(g,c)=>both([[62,150,-14],[84,146,0],[106,152,14],[126,166,30],[142,186,46],[152,210,62]].map(([x,y,a],i)=>place(shape('M-6 5Q-4 -8 0 -17Q4 -8 6 5Z',c,line(c),2.1),CX+x,y+4,a,1-i*.04)).join(''))}),
  H('통통 볼살','Chubby cheeks',[...bulge,['C',157,252,184,270,186,316],['C',188,384,132,424,66,430],['Q',30,434,0,434]]),
  H('카멜레온 투구','Chameleon casque',[...bulge,['C',157,252,150,280,146,310],['C',138,370,96,424,44,432],['Q',20,435,0,435]],{seat:128,low:162,reach:222,back:(g,c)=>shape('M196 236C190 150 236 84 300 62C364 84 410 150 404 236Z',g.skin.fill,g.skin.edge,2.8)+stroke('M300 70V176M300 74C262 100 236 150 232 190M300 74C338 100 364 150 368 190',crease(g.skin.base),2.6,' opacity=".7"')+both([[8,62,10],[34,74,30],[60,94,44],[82,122,58],[96,154,68]].map(([x,y,a])=>place(shape('M-7 5Q0 -16 7 5Z',c,line(c),2),CX+x,y,a)).join(''))}),
  H('턱수염 드래곤','Bearded dragon',[...bulge,['C',157,252,170,266,172,296],['C',174,346,138,396,84,416],['C',56,428,30,431,0,431]],{reach:226,back:(g,c)=>both(shape('M448 270C492 300 500 356 470 392L482 408L454 412L452 430L426 424L416 444L392 430L374 450L300 440V330Z',mix(g.skin.base,c,.45),line(g.skin.base),2.8)+stroke('M456 330Q466 360 450 390M432 356Q438 386 420 408',crease(g.skin.base),2.4,' opacity=".6"')),over:(g,c)=>both(thorns([[170,274,74,.8],[175,300,86,.9],[172,328,98,.95],[162,356,112,.9],[146,380,128,.85]],lite(g.skin.base,.35)))}),
  H('이구아나','Iguana',[['M',0,158],['C',24,156,46,146,76,149],['C',122,154,152,188,154,232],['C',155,264,160,280,160,308],['C',158,366,122,418,54,430],['Q',24,434,0,434]],{back:(g,c)=>shape('M252 410C244 456 262 500 300 506C338 500 356 456 348 410Z',g.skin.plain,g.skin.edge,2.8)+stroke('M276 440Q300 462 324 440M282 466Q300 480 318 466',crease(g.skin.base),2.2,' opacity=".6"'),over:(g,c)=>both(dot(434,356,15,lite(g.skin.base,.45),` stroke="${g.skin.edge}" stroke-width="2.4"`)+dot(430,351,5,'#fff',' opacity=".6"')+dot(408,380,8,lite(g.skin.base,.3),` stroke="${g.skin.edge}" stroke-width="2"`)),late:1}),
  H('목도리도마뱀','Frilled lizard',[...bulge,['C',157,252,158,268,158,296],['C',156,350,116,412,52,428],['Q',24,433,0,433]],{reach:240,back:(g,c)=>{ let rim='', ribs=''; const at=(a,r)=>[300+Math.cos(a)*r,300+Math.sin(a)*r*.94]
    for (let i=0;i<=18;i++) { const t=(i/18*280-230)*Math.PI/180, [x,y]=at(t,i%2?236:214); rim+=(i?'L':'M')+pt(x,y); if (i%2) ribs+=`M${pt(...at(t,150))}L${pt(...at(t,222))}` }
    return shape(rim+'L380 440L220 440Z',c,line(c),3)+stroke(ribs,crease(c),3.4,' opacity=".7"')+shape((()=>{ let d=''; for (let i=0;i<=18;i++) { const t=(i/18*280-230)*Math.PI/180; d+=(i?'L':'M')+pt(...at(t,186)) } return d+'L360 420L240 420Z' })(),mix(c,g.skin.base,.55),null,0,' opacity=".8"') }}),
  H('뿔도마뱀','Horned lizard',[...bulge,['C',157,252,178,268,180,302],['C',180,360,140,410,72,424],['C',46,431,24,432,0,432]],{reach:226,back:(g,c)=>both(thorns([[128,176,34,2.3],[152,212,52,1.9],[172,256,70,1.6]],c)),over:(g,c)=>both(thorns([[180,300,88,1],[176,334,102,1],[162,366,120,1]],c))}),
  H('파란혀 스킨크','Blue-tongue skink',[['M',0,154],['C',34,150,64,150,92,160],['C',134,174,158,206,158,248],['C',158,290,158,330,142,366],['C',122,408,76,430,0,432]],{seat:158,flat:1}),
  H('바다이구아나','Marine iguana',[...bulge,['C',157,254,166,276,166,306],['C',164,364,128,412,64,428],['Q',28,433,0,433]],{over:(g,c)=>[[0,196,0,1.1],[-24,202,-16,.9],[24,202,16,.9],[-12,220,-8,.8],[12,220,8,.8]].map(([x,y,a,s])=>place(shape('M-9 6Q-6 -12 0 -20Q6 -12 9 6Q0 11 -9 6Z',lite(g.skin.base,.35),g.skin.edge,2.2),300+x,y,a,s)).join('')}),
  H('날도마뱀','Flying dragon',[...bulge,['C',157,252,152,276,150,300],['C',146,350,110,410,44,430],['Q',20,434,0,434]],{back:(g,c)=>shape('M264 404C240 460 262 540 300 566C338 540 360 460 336 404Z',c,line(c),2.6)+stroke('M300 420V548M282 430Q276 480 292 530M318 430Q324 480 308 530',crease(c),2.2,' opacity=".6"'),late:1}),
  H('꼬마 용','Baby dragon',[...bulge,['C',157,252,170,268,172,298],['C',172,352,136,404,80,422],['C',54,431,28,432,0,432]],{reach:266,back:(g,c)=>both(shape('M424 196C452 164 470 118 462 74C500 116 498 184 452 236Z',c,line(c),2.6)+stroke('M466 118Q476 122 484 118M464 146Q476 152 488 146M452 176Q466 184 480 176',crease(c),2.4)+shape('M456 250C500 234 528 246 544 268C526 270 520 280 518 296C500 288 484 294 474 306Z',g.skin.plain,g.skin.edge,2.6)+shape('M466 262Q500 252 522 266Q500 274 488 288Z',c,null,0,' opacity=".7"'))})
]
export const headBack=g=>{ const h=HEADS[g.look.head]; return h.back&&!h.late?h.back(g,g.look.crestA):'' }
export const throat=g=>{ const h=HEADS[g.look.head]; return h.back&&h.late?h.back(g,g.look.crestA):'' }
export function head(g) {
  const h=HEADS[g.look.head], c=g.look.belly
  // The paler snout, and a light patch where the forehead catches the light.
  const muzzle=shape('M110 470C104 386 140 330 196 322C236 316 262 298 300 298C338 298 364 316 404 322C460 330 496 386 490 470Z',c)
  return flesh(g,h.d,g.skin.fill,g.skin.base,(g.look.muzzle?MUZZLES[g.look.muzzle].f(c,g):muzzle)+oval(300,206,46,13,'#fff',' opacity=".18"'),3)
}
export const MUZZLES=[
  N('넓은 주둥이','Wide snout'),
  N('작은 주둥이','Small snout',{f:c=>oval(300,366,92,58,c)}),
  N('하트 얼굴','Heart face',{f:c=>shape('M300 470C160 420 140 330 196 300C240 280 284 290 300 322C316 290 360 280 404 300C460 330 440 420 300 470Z',c)}),
  N('콧등 줄','Blaze',{f:c=>shape('M284 140H316C312 230 324 284 356 310C440 320 490 380 484 470H116C110 380 160 320 244 310C276 284 288 230 284 140Z',c)}),
  N('안경 무늬','Goggles',{f:c=>both(oval(388,250,66,68,c))+oval(300,376,96,56,c)}),
  N('무늬 그대로','No patch',{f:()=>''}),
  N('턱만 하얗게','Chin only',{f:c=>shape('M130 470V400Q300 372 470 400V470Z',c)}),
  N('콧수염','Mustache',{f:c=>shape('M300 330C330 312 372 320 392 342C416 368 444 366 456 352C458 388 420 408 384 400C350 394 322 380 300 360C278 380 250 394 216 400C180 408 142 388 144 352C156 366 184 368 208 342C228 320 270 312 300 330Z',c)})
]

// ---------- crest ----------
const row=(list,f)=>list.map(v=>f(...v)).join('')
const CR=(ko,en,f,o={})=>N(ko,en,{f,...o})
// seat y is added by the caller: 0,0 is the crown.
export const CRESTS=[
  NONE,
  CR('등지느러미','Fin crest',(a,b)=>shape('M-40 10C-38 -16 -28 -44 4 -70Q8 -60 6 -52Q16 -54 22 -48Q20 -40 18 -34Q28 -34 34 -26Q30 -18 28 -12Q36 -10 40 -2Q38 6 34 10Q0 18 -40 10Z',a,line(a),2.5)+stroke('M-26 4Q-20 -30 0 -54M-10 6Q-4 -20 14 -40M8 6Q12 -8 26 -22M22 6L32 -2',b,3)),
  CR('가시 볏','Spiky crest',(a,b)=>row([[-44,2,-30,.8],[44,2,30,.8],[-23,-4,-15,1],[23,-4,15,1],[0,-8,0,1.25]],(x,y,r,s)=>place(shape('M-10 8Q-6 -20 0 -36Q6 -20 10 8Q0 12 -10 8Z',a,line(a),2.3)+stroke('M0 0V-20',b,2.6),x,y,r,s))),
  CR('모히칸','Mohawk',(a,b)=>shape('M-18 10C-34 -20 -30 -40 -18 -50C-18 -40 -12 -34 -8 -34C-12 -56 -2 -74 12 -84C8 -66 12 -56 18 -52C22 -58 30 -60 36 -58C26 -42 30 -20 18 10Q0 16 -18 10Z',a,line(a),2.6)+stroke('M-8 4Q-16 -14 -14 -28M2 4Q-4 -30 6 -58M10 4Q14 -20 20 -36',b,3)),
  CR('동글 돌기','Bumps',(a,b)=>row([[-46,6,8],[46,6,8],[-24,-2,11],[24,-2,11],[0,-6,14]],(x,y,r)=>dot(x,y,r,a,` stroke="${line(a)}" stroke-width="2.3"`)+dot(x-r*.3,y-r*.35,r*.3,lite(b,.3)))),
  CR('작은 뿔 둘','Little horns',(a,b)=>row([[-34,1],[34,-1]],(x,s)=>place(shape('M-13 8C-14 -14 -6 -34 8 -46C10 -26 14 -8 13 8Q0 14 -13 8Z',a,line(a),2.4)+stroke('M-9 -8Q0 -4 11 -8M-5 -22Q2 -18 10 -22',b,2.8),x,4,0,[-s,1]))),
  CR('굽은 뿔','Ram horns',(a,b)=>both0(shape('M34 8C40 -30 82 -44 104 -16C120 8 104 36 82 32C70 28 70 12 82 10C78 -6 58 -2 58 18Z',a,line(a),2.5)+stroke('M50 -10L62 0M72 -26L76 -10M98 -14L86 -2M106 10L92 12',b,3))),
  CR('유니콘 뿔','Unicorn horn',(a,b)=>shape('M-14 8L2 -76L14 8Q0 14 -14 8Z',a,line(a),2.4)+stroke('M-11 -6L12 -12M-8 -24L9 -30M-5 -42L7 -47',b,3.6)),
  CR('사슴 뿔','Antlers',(a,b)=>both0(stroke('M26 8C30 -20 44 -34 46 -66M38 -26C52 -32 62 -34 72 -50M45 -44C40 -54 34 -58 30 -68',line(a),12)+stroke('M26 8C30 -20 44 -34 46 -66M38 -26C52 -32 62 -34 72 -50M45 -44C40 -54 34 -58 30 -68',a,7.6))+both0(dot(46,-66,4,b)+dot(72,-50,4,b)+dot(30,-68,4,b))),
  CR('더듬이','Antennae',(a,b)=>both0(stroke('M14 4C18 -30 34 -48 52 -56',line(a),7.4)+stroke('M14 4C18 -30 34 -48 52 -56',a,4)+dot(54,-58,10,b,` stroke="${line(b)}" stroke-width="2.3"`)+dot(51,-61,3,'#fff'))),
  CR('새싹','Sprout',(a,b)=>stroke('M0 8Q-2 -14 0 -30',line(a),7)+stroke('M0 8Q-2 -14 0 -30',a,4)+both0(shape('M0 -28C10 -54 40 -58 54 -46C44 -24 18 -18 0 -28Z',a,line(a),2.4)+stroke('M8 -30Q28 -42 44 -44',b,2.4))),
  CR('깃털 볏','Feathers',(a,b)=>row([[-20,-26,.9,b],[20,26,.9,b],[0,0,1.15,a]],(x,r,s,c)=>place(shape('M0 10C-18 -14 -14 -48 0 -66C14 -48 18 -14 0 10Z',c,line(c),2.3)+stroke('M0 8V-50M0 -12L-8 -22M0 -12L8 -22M0 -28L-7 -38M0 -28L7 -38',crease(c),1.8),x,2,r,s))),
  CR('구름 머리','Cloud puff',(a,b)=>union([[-36,-2,18],[36,-2,18],[-16,-20,22],[18,-22,21],[0,0,22]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),a,line(a),2.4)+stroke('M-24 -26Q-14 -36 -2 -30M14 -34Q26 -36 30 -24',b,3)),
  CR('불꽃','Flame',(a,b)=>shape('M-26 8C-44 -20 -24 -36 -22 -58C-8 -50 -6 -40 -4 -34C-4 -58 6 -74 20 -88C18 -62 44 -44 34 -10Q30 6 22 10Q0 16 -26 8Z',a,line(a),2.6)+shape('M-10 8C-20 -10 -6 -22 0 -38C6 -22 22 -14 14 8Q2 12 -10 8Z',b)),
  CR('선인장 꽃','Cactus bloom',(a,b)=>row([[-30,4,-20],[30,4,20],[0,0,0]],(x,y,r)=>place(shape('M-11 10C-14 -10 -10 -26 0 -28C10 -26 14 -10 11 10Z',a,line(a),2.3)+stroke('M-4 2V-14M4 2V-14',lite(a,.5),2),x,y,r))+flower(0,-38,15,b,'#ffe27a',line(b))),
  CR('산호 볏','Coral crest',(a,b)=>stroke('M0 10V-54M0 -14Q-22 -16 -26 -44M0 -28Q22 -30 24 -58M-22 -30Q-36 -32 -40 -46M20 -42Q36 -42 40 -52',line(a),14)+stroke('M0 10V-54M0 -14Q-22 -16 -26 -44M0 -28Q22 -30 24 -58M-22 -30Q-36 -32 -40 -46M20 -42Q36 -42 40 -52',a,9)+row([[0,-54],[-26,-44],[24,-58],[-40,-46],[40,-52]],(x,y)=>dot(x,y,3,b))),
  CR('곱슬 앞머리','Curly tuft',(a,b)=>stroke('M-18 6C-34 -14 -20 -34 -4 -26C8 -18 0 -4 -8 -10M4 6C-4 -30 20 -50 34 -34C42 -20 28 -10 22 -20',line(a),13)+stroke('M-18 6C-34 -14 -20 -34 -4 -26C8 -18 0 -4 -8 -10M4 6C-4 -30 20 -50 34 -34C42 -20 28 -10 22 -20',a,8)+stroke('M-22 -10Q-20 -22 -8 -22M10 -24Q18 -38 28 -34',b,2.6)),
  CR('수정 뿔','Crystals',(a,b)=>row([[-30,6,-24,.8],[30,6,24,.8],[0,2,0,1.1]],(x,y,r,s)=>place(shape('M-12 8L-14 -24L0 -46L14 -24L12 8Z',a,line(a),2.3)+shape('M0 -46L14 -24L12 8L2 8Z',b,null,0,' opacity=".6"')+stroke('M-7 0L-8 -20',lite(a,.75),3),x,y,r,s))),
  CR('해파리 갓','Jelly cap',(a,b)=>`<g opacity=".86">${shape('M-52 8C-54 -36 -26 -56 0 -56C26 -56 54 -36 52 8Q40 -4 26 8Q13 -4 0 8Q-13 -4 -26 8Q-40 -4 -52 8Z',a,line(a),2.4)}</g>`+row([[-24,-22,6],[6,-34,7],[26,-14,5]],(x,y,r)=>dot(x,y,r,b))+stroke('M-36 -20Q-30 -38 -14 -44',lite(a,.8),4)),
  CR('꽃잎 볏','Petal crest',(a,b)=>row([[-50],[-25],[0],[25],[50]].map(([r])=>[r]),r=>place(shape('M0 6C-16 -10 -14 -36 0 -48C14 -36 16 -10 0 6Z',Math.abs(r)===25?b:a,line(a),2.2),r*.5,4,r))+dot(0,2,9,GOLD,` stroke="${line(GOLD)}" stroke-width="2"`))
]

// ---------- tail ----------
// w: half width along the tail. tip: extra shape at the end. Fine for any path, because everything hangs on the strip.
const TW=t=>40*(1-t)**.8+5
const tip=(k,s,scale=1,turn=90)=>{ const e=k.at(1); return place(s,e.x,e.y,e.angle+turn,scale) }
const TL=(ko,en,o={})=>N(ko,en,{w:TW,...o})
export const TAILS=[
  TL('긴 꼬리','Long tail'),
  TL('통통 꼬리','Plump tail',{w:t=>32+20*Math.sin(Math.PI*Math.min(1,t*1.15))-30*t**5,t1:.8,round:1}),
  TL('돌돌 말린 꼬리','Curled tail',{curl:1,w:t=>34*(1-t)**.75+8}),
  TL('잎사귀 꼬리','Leaf tail',{w:t=>t<.3?30-34*t:20+38*Math.sin(Math.PI*Math.min(1,(t-.3)/.7))**.9-20*((t-.3)/.7)**3,t1:.98,point:1,vein:1}),
  TL('가시 꼬리','Spiny tail',{w:t=>38-24*t,t1:.9,round:1,spikes:1}),
  TL('두 갈래 꼬리','Forked tail',{t1:.7,w:t=>36-14*t,fork:1}),
  TL('짧은 꼬리','Stubby tail',{t1:.4,near:.52,w:t=>40-16*t,round:1}),
  TL('물고기 꼬리','Fish tail',{t1:.8,w:t=>36-24*t,at:.8,tip:(a,b,s)=>shape('M-8 10C-40 -6 -54 -40 -44 -62C-26 -50 -10 -40 0 -26C10 -40 26 -50 44 -62C54 -40 40 -6 8 10Q0 14 -8 10Z',b,line(b),2.6)+stroke('M-4 -2Q-22 -20 -32 -46M4 -2Q22 -20 32 -46',crease(b),2.2)}),
  TL('용 꼬리','Dragon tail',{t1:.92,w:t=>38-28*t,ridge:1,at:.92,tip:(a,b)=>shape('M0 14L-22 -14L-10 -14L0 -44L10 -14L22 -14Z',b,line(b),2.5)}),
  TL('하트 꼬리','Heart tail',{t1:.9,w:t=>34-26*t,at:.9,tip:(a,b)=>shape(heart(0,-14,25),b,line(b),2.5)+oval(-11,-22,4.4,6.6,'#fff',' opacity=".6" transform="rotate(28 -11 -22)"')}),
  TL('별 꼬리','Star tail',{t1:.9,w:t=>34-26*t,at:.9,tip:(a,b)=>shape(star(0,-20,27),b,line(b),2.5)}),
  TL('솜뭉치 꼬리','Pompom tail',{t1:.88,w:t=>34-25*t,at:.88,tip:(a,b)=>union([[-13,-10,14],[13,-10,14],[-11,-30,14],[11,-30,14],[0,-20,17]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),b,line(b),2.4)}),
  TL('불꽃 꼬리','Flame tail',{t1:.86,w:t=>36-24*t,at:.86,tip:(a,b)=>shape('M-14 10C-34 -12 -20 -28 -20 -46C-8 -40 -6 -32 -4 -26C-4 -44 6 -60 16 -68C14 -48 34 -34 24 -8Q20 10 0 13Q-8 13 -14 10Z',b,line(b),2.5)+shape('M-6 6C-12 -8 -2 -16 2 -28C6 -16 16 -10 10 6Q2 9 -6 6Z','#ffe27a')}),
  TL('방울뱀 꼬리','Rattle tail',{t1:.8,w:t=>36-24*t,at:.8,tip:(a,b)=>[0,1,2,3].map(i=>oval(0,2-i*11,13-i*2.2,8.4-i,b,` stroke="${line(b)}" stroke-width="2.3"`)).reverse().join('')}),
  TL('깃털 꼬리','Feather tail',{t1:.8,w:t=>34-22*t,at:.8,tip:(a,b)=>[-34,34,0].map((r,i)=>place(shape('M0 10C-15 -12 -12 -42 0 -60C12 -42 15 -12 0 10Z',i===2?b:lite(b,.35),line(b),2.3)+stroke('M0 6V-44',crease(b),1.8),0,0,r)).join('')}),
  TL('꽃봉오리 꼬리','Blossom tail',{t1:.88,w:t=>32-24*t,at:.88,tip:(a,b)=>flower(0,-14,27,b,'#ffe27a',line(b))}),
  TL('번개 꼬리','Bolt tail',{t1:.62,w:t=>36-22*t,at:.62,tip:(a,b)=>shape('M-14 10L-20 -26L-2 -20L-12 -58L34 -86L18 -50L38 -44L10 -20L18 6Z',b,line(b),2.6)}),
  TL('구름 꼬리','Cloud tail',{cloud:1}),
  TL('여우 꼬리','Bushy tail',{w:t=>t<.5?18+44*Math.sin(Math.PI*t)**.8:62*(1-((t-.5)/.5)**1.7)**.8,t1:1,point:1,dip:1}),
  TL('상어 꼬리','Shark tail',{t1:.84,w:t=>38-24*t,fin:1,at:.84,tip:(a,b)=>shape('M-10 12C-22 -20 -30 -48 -42 -66C-18 -56 -4 -42 4 -24C16 -34 28 -38 40 -38C32 -18 22 2 10 12Z',a,line(a),2.6)})
]
export function tailPath(g) {
  const T=TAILS[g.look.tail]
  if (!T.curl) return {k:g.sk.tail,t1:T.t1??1,w:T.w,near:T.near}
  // A chameleon's spiral, wound from the last stretch of whatever way the tail goes.
  const k=g.sk.tail, e=k.at(.56), s=g.sk.side, a0=e.angle*Math.PI/180, turn=-s, cx=e.x+Math.cos(a0+turn*Math.PI/2)*50, cy=e.y+Math.sin(a0+turn*Math.PI/2)*50, pts=[0,.14,.28,.42].map(t=>{ const p=k.at(t); return [p.x,p.y] })
  for (let i=0;i<=13;i++) { const a=a0-turn*Math.PI/2+turn*i*.62, r=50*(1-i/13)**.8+6; pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]) }
  return {k:new Strip(pts,90),t1:1,w:T.w,steps:60}
}
export function tail(g) {
  const T=TAILS[g.look.tail], m=g.skin.morph, a=g.skin.base, b=g.look.crestA, edge=g.skin.edge, {k,t1,w,steps=24}=tailPath(g), at=u=>w(u)
  if (T.cloud) return union([...Array(15).keys()].map(i=>{ const r=i>13?34:33-i*.9, [x,y]=k.side(.06+i*.064,i>13?0:(i%2?1:-1)*(19-i*.5)); return `M${n(x-r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2*r)} 0Z` }),g.skin.plain,edge,2.6)+[.2,.45,.7].map(t=>{ const p=k.at(t); return stroke(`M${n(p.x-12)} ${n(p.y-8)}q10 -12 22 -4`,crease(a),2.4,' opacity=".6"') }).join('')
  const d=k.path(at,0,t1,{round:T.round,point:T.point,steps}), inner=[]
  // The morph runs along the tail instead of being cut off by it.
  if (m.bands) { const c=m.bands; for (let i=1;i<=c;i++) { const t=.12+(t1-.14)*(i-.5)/c, size=k.total*t1/c*(m.ring??.5)*.8; inner.push(shape(k.band(at(t/t1)+3,t,size,m.wavy?.9:.3),g.skin.mark)) } }
  if (m.along) for (const s of [-.45,.45]) inner.push(stroke(through([...Array(12).keys()].map(i=>{ const u=i/11; return k.side(u*t1,s*at(u)) })),g.skin.mark,6))
  // A paler underside keeps the tail round.
  const low=[...Array(14).keys()].map(i=>.3+.7*i/13)
  inner.push(shape(through(low.map(u=>k.side(u*t1,g.sk.side*at(u)*1.1)))+'L'+through(low.reverse().map(u=>k.side(u*t1,g.sk.side*at(u)*(1.1-.55*Math.min(1,(u-.3)/.25))))).slice(1)+'Z',g.look.belly,null,0,' opacity=".75"'))
  if (T.dip) inner.push(shape(k.path(u=>at(.66+u*.34)+4,.66,1,{point:1}),g.look.belly))
  let under='', over=''
  if (T.spikes) for (let i=0;i<7;i++) for (const s of [-1,1]) { const t=.12+i*.11, p=k.side(t,s*(at(t/t1)-3)), e=k.at(t); under+=place(shape('M-9 5Q-3 -10 0 -22Q3 -10 9 5Z',b,line(b),2.2),...p,e.angle+(s>0?180:0)-s*-20,1.15-i*.08) }
  if (T.ridge||T.fin) for (let i=0;i<(T.fin?1:6);i++) { const t=T.fin?.42:.14+i*.12, p=k.side(t,-g.sk.side*(at(t/t1)-4)), e=k.at(t), up=g.sk.side>0?0:180; under+=place(T.fin?shape('M-26 8Q-6 -8 6 -44Q20 -18 24 8Z',a,line(a),2.5):shape('M-12 6Q-4 -10 2 -24Q8 -10 12 6Z',b,line(b),2.3),...p,e.angle+up,T.fin?1:1.15-i*.1) }
  if (T.vein) over+=stroke(through([.3,.5,.7,.9].map(t=>{ const p=k.at(t); return [p.x,p.y] })),crease(a),2.6,' opacity=".7"')+[.42,.56,.7,.82].map(t=>[-1,1].map(s=>{ const p=k.at(t), q=k.side(t+.09,s*at(t)*.7); return stroke(`M${pt(p.x,p.y)}L${pt(...q)}`,crease(a),2,' opacity=".6"') }).join('')).join('')
  if (T.fork) for (const s of [-1,1]) { const e=k.at(t1), dx=e.dx, dy=e.dy, q=new Strip([[e.x-dx*26,e.y-dy*26],[e.x+dx*26-dy*s*16,e.y+dy*26+dx*s*16],[e.x+dx*62-dy*s*46,e.y+dy*62+dx*s*46]]); under+=shape(q.path(u=>20-15*u,0,1,{round:1}),g.skin.plain,edge,2.8) }
  if (T.tip) { const e=k.at(T.at); under+=place(T.tip(a,b),e.x,e.y,e.angle+90,1.3) }
  const base=T.fork?under+flesh(g,d,g.skin.plain,a,inner.join(''),0):under+flesh(g,d,m.bands||m.along?g.skin.plain:g.skin.fill,a,inner.join(''))
  if (T.fork) return under+shape(d,g.skin.plain,edge,2.8)+shape(k.path(u=>at(.8+u*.2)-1.4,.8*t1,t1*1.03),g.skin.plain)
  return base+over
}

// ---------- trunk, limbs ----------
export const TRUNKD=half([['M',0,416],['L',44,416],['C',52,436,68,444,78,464],['C',94,496,109,556,109,608],['C',109,664,92,708,46,716],['Q',22,720,0,720]])
export const BELLIES=[
  N('줄무늬 배','Ribbed belly',{f:(c,g)=>shape(half([['M',0,444],['C',40,450,73,512,75,594],['C',77,664,52,710,0,712]]),c)+stroke([498,528,558,588,618,648,678].map(y=>{ const w=y<600?34+(y-444)*.27:76-(y-600)*.3; return `M${n(300-w+8)} ${y}Q300 ${y+10} ${n(300+w-8)} ${y}` }).join(''),shade(c,.28),2.6,' opacity=".6"')}),
  N('매끈한 배','Smooth belly',{f:c=>shape(half([['M',0,444],['C',40,450,73,512,75,594],['C',77,664,52,710,0,712]]),c)}),
  N('동그란 배','Round belly',{f:c=>oval(300,612,74,76,c)}),
  N('하트 배','Heart belly',{f:c=>shape(heart(300,598,74),c)}),
  N('배 무늬 없음','No belly patch',{f:()=>''}),
  N('별 배','Star belly',{f:c=>shape(star(300,602,80,.5),c)}),
  N('뽀글 배','Fluffy belly',{f:c=>shape('M300 450Q324 448 330 470Q356 474 352 502Q376 514 366 540Q388 560 374 586Q392 612 370 634Q378 664 350 676Q342 706 300 710Q258 706 250 676Q222 664 230 634Q208 612 226 586Q212 560 234 540Q224 514 248 502Q244 474 270 470Q276 448 300 450Z',c)}),
  N('점박이 배','Dotted belly',{f:(c,g)=>shape(half([['M',0,444],['C',40,450,73,512,75,594],['C',77,664,52,710,0,712]]),c)+spots([[284,500,5],[322,526,6],[278,560,6],[314,588,5],[340,618,6],[270,622,7],[302,652,6],[332,684,6],[276,692,5]],g.skin.mark)})
]
export const trunk=g=>flesh(g,TRUNKD,g.skin.fill,g.skin.base,BELLIES[g.look.tummy].f(g.look.belly,g))
const rings=(g,k,w,ts)=>g.skin.morph.bands?ts.map(t=>shape(k.band(w(t)+.5,t,9),g.skin.mark)).join(''):''
export const ARMW=t=>21-4.5*t
export function armSkin(g,arm) {
  const {strip:k,s}=arm, a=k.setIn(s,ARMW,1,[CX+s*68,452],[CX+s*70,510])
  return shape(a.d,g.skin.limb)+rings(g,k,ARMW,[.52,.76])+stroke(through(a.out),g.skin.edge,2.8)+stroke(through(a.inn),g.skin.edge,2.8)
}
export function forearm(g,arm) {
  const k=arm.strip, at=s=>[.56,.67,.78,.89,1].map(t=>k.side(t,s*ARMW(t))), a=at(1), b=at(-1)
  return shape(through(a)+'L'+through(b.slice().reverse()).slice(1)+'Z',g.skin.limb)+rings(g,k,ARMW,[.76])+stroke(through(a),g.skin.edge,2.8)+stroke(through(b),g.skin.edge,2.8)
}
export const LEGW=t=>36-7*t
export const legSkin=(g,k)=>shape(k.leg.path(LEGW,-.05,1.04),g.skin.limb,g.skin.edge,2.8)+rings(g,k.leg,LEGW,[.6])

// ---------- hands and feet ----------
// A toe is a finger with a pad: d is how far it reaches, r how round it is. The list is shared by hands and feet.
export const TOES=[
  N('동글 발판','Round pads',{r:8.4,pad:1}),
  N('뾰족 발톱','Claws',{r:6.4,claw:1}),
  N('물갈퀴','Webbed',{r:6.6,web:1}),
  N('하트 젤리','Heart beans',{r:8.4,bean:1}),
  N('왕발판','Jumbo pads',{r:10.6,pad:1}),
  N('몽당 발','Mittens',{r:7.4,short:1}),
  N('발톱 매니큐어','Painted nails',{r:7.6,nail:1}),
  N('별 발끝','Star tips',{r:7.6,star:1})
]
const HANDS={relax:[-46,-16,14,44],open:[-62,-21,20,60],fist:[-40,-14,12,38],cup:[-38,-13,12,36],hip:[-46,-16,14,44],drop:[-34,-12,11,32],curve:[-30,-8,14,36],point:[-6,40,64,88],peace:[-20,16,66,92],hide:[]}
function finger(g,t,a,len,wid,foot=false) {
  const c=g.skin.base, e=g.skin.edge, r=foot?t.r*1.38:t.r, q=a*Math.PI/180, x=Math.sin(q)*len, y=Math.cos(q)*len
  const inkBack=stroke(`M0 0L${pt(x,y)}`,e,wid+5.4)+dot(x,y,r+2.7,e), skinTop=stroke(`M0 0L${pt(x,y)}`,c,wid)+dot(x,y,r,c)
  const tipIn=t.pad?oval(x*1.02,y*1.02,r*.56,r*.5,g.look.belly,' opacity=".9"'):t.bean?place(shape(heart(0,-r*.05,r*.52),g.look.crestA),x,y,-a):t.nail?place(oval(0,r*.42,r*.52,r*.44,g.look.crestA,` stroke="${line(g.look.crestA)}" stroke-width="1.3"`),x,y,-a):t.star?place(shape(star(0,0,r*.9),g.look.crestA,line(g.look.crestA),1.4),x,y,-a):''
  const claw=t.claw?place(shape(`M${n(-r*.55)} ${n(r*.5)}L0 ${n(r*2.1)}L${n(r*.55)} ${n(r*.5)}Q0 ${n(r*.9)} ${n(-r*.55)} ${n(r*.5)}Z`,'#fff7e6','#7d6a55',1.8),x,y,-a):''
  return {back:claw+inkBack,front:skinTop+tipIn}
}
const web=(g,list,len,k)=>shape('M0 0L'+list.map(a=>pt(Math.sin(a*Math.PI/180)*len,Math.cos(a*Math.PI/180)*len)).join(`Q${0} ${n(len*k)} `).replace(/Q0 [\d.-]+ /g,'L')+'Z',mix(g.skin.base,g.look.belly,.45),g.skin.edge,2.4)
export function paw(g,arm,holding,glove) {
  if (arm.hand==='hide') return ''
  const t=TOES[g.look.toe], e=arm.strip.at(1), kind=holding?'fist':arm.hand, turn=e.angle-90+(arm.turn??0)*arm.s, len=(t.short?15:21)*(kind==='fist'||kind==='cup'||kind==='hip'||kind==='curve'?.8:1)
  if (glove) return place(glove(kind),e.x,e.y,turn,[arm.s*-1,1])
  const f=HANDS[kind].map((a,i)=>finger(g,t,a,(kind==='peace'||kind==='point')&&i>(kind==='peace'?1:0)?len*.62:kind==='point'||kind==='peace'?len*1.25:len,8.6))
  return place((t.web?web(g,HANDS[kind],len+1,.8):'')+f.map(v=>v.back).join('')+oval(0,3,16.4,14,g.skin.edge)+f.map(v=>v.front).join('')+oval(0,3,13.8,11.4,g.skin.base),e.x,e.y,turn,[arm.s*-1,1])
}
const FEET=[-64,-23,19,60]
export function foot(g,k) {
  const t=TOES[g.look.toe], f=FEET.map(a=>finger(g,t,a,t.short?24:31,13,true))
  return place(`<g transform="scale(1 .62)">${(t.web?web(g,FEET,33,.85):'')+f.map(v=>v.back).join('')+oval(0,0,33,28,g.skin.edge)+f.map(v=>v.front).join('')+oval(0,0,30,25,g.skin.base)}</g>`,k.foot.x,k.foot.y,k.foot.turn,[k.s,1])
}
export function heartHands(g) {
  const c=g.skin.base
  return shape(heart(CX,508,36),c,line(c),2.6)+shape(heart(CX,507,20),'#ff4f7d','#b3123c',2)
}
