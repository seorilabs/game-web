// The cat under the clothes: skeleton poses, build, paws, ears and tails. One 600 wide space, middle at 300, feet at 760.
import {CX,Strip,shape,stroke,half,dot,oval,place,heart,both,pt,through,n} from '../studio/shape.mjs'
import {mix,lum,line,lite,shade} from '../studio/color.mjs'

export const GROUND=694, NECK=352
// Everything under the chest is shorter than it was first drawn: a big head on a small body reads as a kitten.
export const low=y=>y<430?y:430+(y-430)*.8
// Dark fur gets a lighter rim, so an arm still shows on a black cat.
export const rim = c => lum(c)<.26 ? mix(c,'#ffffff',.26) : line(c)

// arm: [elbow, paw] offsets for the right side of the screen. front: over the head, behind: under the body, pad: shows the beans.
const rest={p:[[98,448],[106,500]]}
const A = (ex,ey,wx,wy,o={}) => ({p:[[ex,ey],[wx,wy]],...o})
const P = (ko,en,r,l=rest,o={}) => ({name:[ko,en],r,l,...o})
const up=A(126,418,140,326,{front:1,pad:1}), hip=A(128,446,82,494,{hold:0}), cheek=A(122,420,104,336,{front:1}), belly=A(104,462,44,498)
export const ARMS = [
  P('편안하게','Relaxed',rest),
  P('복 부르는 앞발','Lucky paw',A(128,420,132,318,{front:1,bend:1})),
  P('만세','Hooray',up,up),
  P('볼 감싸기','Cupped cheeks',cheek,cheek),
  P('주세요','Pretty please',A(92,456,24,430,{late:1}),A(92,456,24,430,{late:1})),
  P('한 발 허리','Paw on hip',hip),
  P('양발 허리','Paws on hips',hip,hip),
  P('안녕','Wave',A(130,432,158,352,{front:1,pad:1})),
  P('냥펀치','Cat punch',A(122,434,172,404,{front:1}),A(100,446,58,404,{late:1})),
  P('배부른 앞발','Full tummy',belly,belly),
  P('뒷짐','Behind the back',A(86,452,48,508,{behind:1,hide:1}),A(86,452,48,508,{behind:1,hide:1})),
  P('저기 봐','Over there',A(128,428,176,376,{front:1})),
  P('춤추기','Dance',up,A(124,436,168,470,{pad:1})),
  P('비행기','Airplane',A(120,404,176,410),A(120,404,176,410)),
  P('쉿','Shush',A(108,440,30,352,{front:1})),
  P('기지개','Big stretch',A(116,396,112,296,{front:1}),A(116,396,112,296,{front:1})),
  P('세수하기','Face wash',A(118,424,80,300,{front:1}),A(96,452,62,470)),
  P('하트','Heart',A(96,452,22,424,{late:1,hide:0}),A(96,452,22,424,{late:1}),{heart:1})
]
// leg: [knee, ankle, foot turn]. drop lowers the whole cat until it rests on the floor.
const stand=[[46,660],[48,722],0]
const L = (ko,en,r,l=r,o={}) => ({name:[ko,en],r,l,drop:0,...o})
export const LEGS = [
  L('바르게','Straight',stand),
  L('안짱다리','Toes in',[[44,660],[34,722],9]),
  L('벌려 서기','Wide',[[60,656],[72,720],-9]),
  L('한 발 들기','One foot up',[[76,642],[106,686],-42],[[42,660],[38,722],0]),
  L('사뿐사뿐','Strolling',[[58,654],[80,712],-16],[[40,660],[30,722],4]),
  L('앉기','Sitting',[[76,640],[104,680],-22],undefined,{drop:46,sole:1}),
  L('폴짝','Hop',[[64,640],[86,690],-34],undefined,{drop:-34,air:1}),
  L('다리 꼬기','Crossed',[[36,660],[8,722],6],[[42,660],[28,720],-4])
]
export const TILTS = [
  {name:['똑바로','Upright'],a:0},{name:['오른쪽 갸웃','Tilt right'],a:7},{name:['왼쪽 갸웃','Tilt left'],a:-7},
  {name:['많이 오른쪽','Far right'],a:13},{name:['많이 왼쪽','Far left'],a:-13}
]
// Everything below the head is stretched together, clothes included, so one wardrobe fits every build.
export const BUILDS = [
  {name:['보통','Regular'],s:[1,1]},{name:['날씬','Slim'],s:[.88,1.02]},{name:['통통','Chubby'],s:[1.13,1]},
  {name:['뚱냥이','Round'],s:[1.26,.97]},{name:['아기','Kitten'],s:[.86,.8]},{name:['짧은 다리','Stubby legs'],s:[1.06,.88]}
]

export function skeleton(look) {
  const pose=ARMS[look.arm], legs=LEGS[look.leg], limb={}
  for (const s of [1,-1]) {
    const a=s>0?pose.r:pose.l, l=s>0?legs.r:legs.l, x=o=>CX+s*o, [[ex,ey],[wx,wy]]=a.p, upper=Math.hypot(ex-62,ey-398), fore=Math.hypot(wx-ex,wy-ey)
    limb[s]={...a,s,strip:new Strip([[x(58),392],[x(ex),ey],[x(wx),wy]]),
      elbow:upper/(upper+fore),bend:((ex-62)*(wx-ex)+(ey-398)*(wy-ey))/(upper*fore),
      leg:new Strip([[x(46),548],[x(l[0][0]),low(l[0][1])],[x(l[1][0]),low(l[1][1])]]),foot:{x:x(l[1][0]),y:low(l[1][1])+8,turn:s*l[2]}}
  }
  return {pose,legs,1:limb[1],[-1]:limb[-1]}
}

export const TORSO=half([['M',0,336],['L',44,338],['C',62,352,74,378,82,412],['C',92,448,102,488,100,528],['C',98,576,70,600,0,602]])
export const armWidth=t=>25+2*Math.max(0,t-.6)*2.5, legWidth=t=>36-4*t

// A piece of fur: base color, coat marks inside it, soft shade along one side, rim.
// open: a limb whose first edge lies inside the body has no line there, so it grows out of it.
export function pelt(id, d, c, marks='', w=3, open=false) {
  const edge=open?d.slice(0,-1):d
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`+shape(d,c)+`<g clip-path="url(#${id})">${marks}<path d="${edge}" fill="none" stroke="${lum(c)<.26?'#000':shade(c,.75)}" stroke-width="18" opacity=".1" transform="translate(-5 -5)"/></g>`+stroke(edge,rim(c),w)
}

// Toes and beans of a paw whose middle is at 0 0, pointing down.
export function paw(c, pad, beans, w=3) {
  const toes=stroke('M-9 14V22M9 14V22',rim(c),w*.8)
  return pad?shape('M-11 2C-13 -8 13 -8 11 2C9 11 -9 11 -11 2Z',beans)+[[-15,9],[-5.5,16],[5.5,16],[15,9]].map(([x,y])=>oval(x,y,4.4,5.2,beans)).join(''):toes
}
export function foot(id, f, s, c, mark, sole, beans) {
  const d='M-30 -16C-44 -8 -48 12 -34 20C-18 28 18 28 34 20C48 12 44 -8 30 -16Z'
  return `<g transform="translate(${n(f.x)} ${n(f.y)}) rotate(${f.turn}) scale(${s} 1)">`+(sole
    ?pelt(id,'M0 -34C26 -34 38 -16 37 4C36 26 20 36 0 36C-20 36 -36 26 -37 4C-38 -16 -26 -34 0 -34Z',c,mark?shape('M-50 -50H50V50H-50Z',mark):'')+oval(0,10,17,13,beans)+[[-22,-10],[-8,-19],[8,-19],[22,-10]].map(([x,y])=>oval(x,y,6,7,beans)).join('')
    :pelt(id,d,c,mark?shape('M-60 -4Q0 -14 60 -4V40H-60Z',mark):'')+stroke('M-11 12V21M11 12V21',rim(mark??c),2.6))+'</g>'
}

// ---------- ears ----------
// d: right ear, i: the pink inside, f: a fold drawn over it, h: how far it reaches up. Left ears are mirrored unless l is given.
const E = (ko,en,d,i,o={}) => ({name:[ko,en],d,i,...o})
const pointy='M322 134C338 92 372 48 410 34C424 30 434 40 436 56C440 104 438 160 432 208Z', pink='M350 128C364 96 386 70 406 60C416 58 420 66 420 78C422 112 420 140 416 168Z'
export const EARS = [
  E('쫑긋','Pointy',pointy,pink),
  E('왕귀','Extra large','M312 138C326 78 372 14 422 4C440 0 452 14 456 36C464 96 456 164 438 218Z','M344 128C358 82 390 38 418 30C430 28 434 40 438 56C442 104 436 142 424 176Z'),
  E('접힌 귀','Folded','M326 132C344 96 384 82 412 92C436 104 442 140 436 196Z','',{f:'M330 128C352 96 390 86 414 94C430 112 426 146 408 160C386 160 350 148 330 128Z'}),
  E('뒤로 말린 귀','Curled','M326 136C332 96 352 62 384 48C404 42 422 50 414 62C432 84 442 140 434 206Z','M352 130C358 100 372 76 390 66C404 72 418 110 416 164Z',{f:'M384 48C404 40 426 48 418 66C408 62 396 60 384 48Z'}),
  E('동글 귀','Round','M330 134C336 84 366 56 398 60C434 66 444 116 434 196Z','M354 130C360 98 378 80 398 84C416 90 422 126 416 162Z'),
  E('술 달린 귀','Tufted',pointy,pink,{over:(a,b)=>shape('M398 42C404 22 414 6 430 -6C428 10 432 26 426 42Z',b,rim(b),2.4)}),
  E('마징가 귀','Airplane','M336 140C372 108 424 96 470 104C484 108 484 122 474 130C456 150 446 178 436 214Z','M372 138C400 120 436 114 460 118C446 136 432 154 424 178Z'),
  E('한쪽 접힌 귀','One folded',pointy,pink,{l:2}),
  E('널찍한 귀','Wide set','M340 142C362 104 402 66 446 58C460 58 464 70 460 86C456 132 448 180 438 220Z','M368 140C386 114 414 92 438 84C446 90 444 108 440 126C436 150 430 168 424 184Z'),
  E('길쭉한 귀','Tall','M334 130C336 84 350 26 378 -4C390 -12 400 -4 406 10C426 62 438 140 434 204Z','M356 124C358 84 368 44 384 22C402 54 416 112 414 164Z'),
  E('귀 끝 살짝','Tipped ear',pointy,pink,{cut:'M394 40C408 36 428 34 438 60L440 20H390Z'}),
  E('속털 복슬','Fluffy inside',pointy,pink,{over:(a,b,c)=>shape('M350 134C352 112 358 100 366 92C366 102 368 108 372 112C374 98 382 86 392 80C390 92 392 100 396 106C402 98 408 94 414 92C412 118 414 142 414 168Z',c,rim(c),1.8)}),
  E('하트 귀','Heart','M330 138C322 86 342 48 370 50C382 52 388 60 392 68C400 58 414 52 426 60C450 78 448 140 434 204Z','M350 130C346 96 356 72 370 74C380 76 386 86 390 94C398 82 410 78 418 86C430 102 424 140 416 168Z'),
  E('여우 귀','Foxy','M318 138C338 84 386 24 432 10C446 8 452 22 452 40C454 100 448 158 436 214Z','M346 130C364 92 398 52 428 38C436 40 436 54 436 66C436 110 430 144 422 172Z',{over:(a,b)=>shape('M404 28C414 18 424 12 432 10C446 8 452 22 452 40L452 62C436 56 418 44 404 28Z',b)})
]
export function ears(id, look, coat, hide) {
  if (hide) return ''
  const one=(e,s)=>{ const c=coat.ear?.(look,s)??look.furA, inner=lum(look.furA)<.26?mix('#f2a6b4',look.furA,.3):mix('#ffb3bf',look.furA,.18)
    const svg=pelt(id+'ear'+(s>0?'r':'l'),e.d,c,(e.i?shape(e.i,inner):'')+(coat.earTip?.(look,s)??'')+(e.cut&&s>0?'':''))+(e.over?.(c,look.furB,look.furC)??'')+(e.f?shape(e.f,lum(c)<.26?lite(c,.1):lite(c,.18),rim(c),3):'')
    return s>0?svg:`<g transform="matrix(-1 0 0 1 600 0)">${svg}</g>` }
  const e=EARS[look.ear], cut=e.cut?{...e,d:'M322 134C338 92 366 58 392 46L434 58C440 104 438 160 432 208Z'}:e
  return one(cut,1)+one(e.l!=null?EARS[e.l]:e,-1)
}

// ---------- tails ----------
// p: points from the hip, w: half width along it, front: lies over the feet
const T = (ko,en,p,w=()=>20,o={}) => ({name:[ko,en],p,w,...o})
export const TAILS = [
  T('물음표','Question mark',[[362,586],[444,600],[492,540],[478,462],[436,440],[424,476]]),
  T('꼿꼿이','Straight up',[[362,586],[436,582],[466,510],[472,390]]),
  T('축 늘어진','Hanging low',[[362,590],[430,622],[470,690],[532,724]]),
  T('발을 감싼','Wrapped around',[[372,600],[466,628],[470,722],[400,752],[318,748]],()=>19,{front:1}),
  T('풍성한','Plume',[[362,586],[446,606],[500,540],[492,430]],t=>18+24*Math.sin(Math.PI*Math.min(1,t*.86+.08)),{fluff:1}),
  T('뭉툭한','Bobtail',[[366,580],[404,570],[424,548]],()=>24),
  T('꼬리 없음','No tail',null),
  T('번개','Zigzag',[[362,588],[446,592],[430,522],[496,500],[478,416]],t=>21-5*t,{sharp:1}),
  T('하트 끝','Heart tip',[[362,586],[440,600],[484,540],[474,452]],()=>15,{end:(e,a)=>shape(heart(e.x,e.y-22,40),a,rim(a),3)}),
  T('S자','S curve',[[362,590],[448,612],[486,556],[448,500],[468,432],[522,414]],t=>21-4*t),
  T('놀란 꼬리','Startled',[[362,586],[440,586],[470,510],[478,392]],t=>18+22*t,{spiky:1}),
  T('두 갈래','Twin tails',[[362,586],[444,604],[494,540],[486,430]],t=>19-2*t,{twin:[[362,582],[424,570],[446,480],[420,392]]}),
  T('돌돌 말린','Curled up',[[362,586],[446,604],[506,560],[500,490],[448,474],[426,516],[458,540],[474,520]],t=>17-4*t),
  T('사자 꼬리','Lion tuft',[[362,586],[444,604],[494,548],[500,462]],()=>12,{end:(e,a,b)=>shape(`M${pt(e.x-6,e.y+16)}C${pt(e.x-40,e.y-6)} ${pt(e.x-26,e.y-46)} ${pt(e.x+4,e.y-66)}C${pt(e.x+36,e.y-44)} ${pt(e.x+40,e.y-4)} ${pt(e.x+6,e.y+16)}Z`,b,rim(b),3)}),
  T('짧고 통통','Short and thick',[[362,586],[426,594],[464,548],[462,490]],t=>22+8*t)
]
export function tail(id, look, coat, front) {
  const t=TAILS[look.tail]
  if (!t.p||!!t.front!==!!front) return ''
  const one=(p,k)=>{ const s=new Strip(p.map(([x,y])=>[x,low(y)]),48), c=coat.tailBase?.(look)??look.furA, e=s.at(1)
    let d=s.path(t.w,0,1,{round:true,steps:t.sharp?26:22})
    if (t.fluff||t.spiky) { const a=[],b=[],m=t.fluff?9:14; for (let i=0;i<=m;i++) { const u=i/m, w=t.w(u), x=i%2?(t.fluff?6:9):0; a.push(s.side(u,w+x)); b.push(s.side(u,-w-x)) }
      const tip=[e.x+e.dx*34,e.y+e.dy*34]; d=t.fluff?through([...a,tip,...b.reverse()])+'Z':'M'+[...a,tip,...b.reverse()].map(q=>pt(...q)).join('L')+'Z' }
    return pelt(id+k,d,c,coat.tail?.(s,t.w,look)??'')+(t.end?.(e,c,look.furB)??'') }
  return one(t.p,'t')+(t.twin?one(t.twin,'u'):'')
}
