// Hair is drawn in three layers (behind the body, over the shoulders, over the face) from curves,
// so any fringe, side lock and back style can be worn together and dyed together.
import {CX,Strip,shape,stroke,dot,oval,through,pt,n,both,mirror,half,heart,star,bow,union,place} from '../studio/shape.mjs'
import {HATS,PINS} from './extras.mjs'
import {line,shade,lite,mix,crease,spin,lum} from './color.mjs'

// Locks between valleys and tips. Points run in drawing order; bend>0 makes the falling side round.
function edge(p, bend=.5) {
  let d=''
  for (let i=1;i<p.length;i++) {
    const [x1,y1]=p[i-1], [x2,y2,b=bend]=p[i], down=y2>y1
    const u=down?.5-b*.42:.5+b*.18, v=down?.5+b*.36:.5-b*.1
    d+='Q'+pt(x1+(x2-x1)*u,y1+(y2-y1)*v)+' '+pt(x2,y2)
  }
  return d
}
const flip = p => p.map(([x,y,...r])=>[600-x,y,...r]).reverse()
const sym = p => [...p,...flip(p).slice(p.at(-1)[0]===300?1:0)]

// Fringe outlines, right to left. The first and last point end the hair beside the ears.
const F = (ko,en,pts,extra={}) => ({name:[ko,en],pts,...extra})
export const BANGS = [
  F('이마 드러내기','Swept back',sym([[414,238],[398,196],[372,158],[300,142]]),{open:1}),
  F('일자 뱅','Blunt',[[414,262],[397,214],[384,224,.1],[366,221,.1],[350,226,.1],[332,222,.1],[316,227,.1],[298,223,.1],[282,227,.1],[264,222,.1],[248,226,.1],[232,221,.1],[216,224,.1],[203,214],[186,262]]),
  F('시스루 뱅','See-through',[[414,262],[396,186],[374,164],[362,222],[352,170],[336,166],[326,224],[317,168],[302,164],[292,226],[284,168],[266,165],[258,223],[248,172],[230,166],[222,220],[206,186],[186,262]],{airy:1}),
  F('5:5 가르마','Center part',sym([[415,276],[396,226],[378,252],[352,196],[324,158],[300,132]])),
  F('6:4 가르마','Side part',[[415,270],[397,222],[384,244],[362,192],[334,142],[300,190],[276,226],[262,198],[236,240],[218,206],[204,252],[196,222],[185,272]]),
  F('옆으로 넘긴 뱅','Side swept',[[415,262],[398,206],[386,176],[372,146],[338,196],[318,222],[306,200],[280,236],[266,208],[240,246],[226,216],[206,260],[196,230],[184,276]]),
  F('처피뱅','Choppy',[[414,256],[398,196],[382,184,.2],[374,194],[358,182,.2],[348,195],[334,180,.2],[322,193],[306,180,.2],[296,195],[282,181,.2],[270,193],[256,181,.2],[246,195],[230,183,.2],[218,192],[202,196],[186,256]]),
  F('둥근 뱅','Rounded',[[414,268],[400,222],[388,238,.2],[370,222,.2],[358,230,.2],[340,214,.2],[322,222,.2],[300,210,.2],[278,222,.2],[260,214,.2],[242,230,.2],[230,222,.2],[212,238,.2],[200,222],[186,268]]),
  F('가운데 한 가닥','Center strand',sym([[415,268],[397,218],[384,244],[366,200],[344,232],[328,176],[312,190],[300,250]])),
  F('쉼표 머리','Comma',[[414,258],[397,206],[380,170],[352,138],[330,172],[350,206],[318,214],[292,168],[262,204],[238,222],[230,196],[210,236],[200,206],[186,258]],{comma:1}),
  F('커튼 뱅','Curtain',sym([[416,290],[398,232],[388,274],[366,212],[334,176],[312,150],[300,136]])),
  F('한쪽 눈 가리기','Eye cover',[[415,262],[398,208],[386,180],[366,146],[340,196],[322,234],[308,216],[284,284],[262,250],[236,296],[218,252],[204,290],[196,246],[184,290]]),
  F('부스스 애즈펌','Tousled',[[416,270],[402,232],[390,250,.9],[380,218],[362,240,.9],[350,206],[330,234,.9],[320,204],[298,236,.9],[288,206],[266,240,.9],[254,208],[236,246,.9],[222,216],[208,254,.9],[198,230],[184,270]]),
  F('곱슬 뱅','Curly',[[416,270],[404,226],[392,246,1.5],[378,222,1.4],[362,240,1.5],[346,214,1.4],[328,234,1.5],[312,210,1.4],[292,234,1.5],[276,212,1.4],[256,238,1.5],[240,216,1.4],[222,244,1.5],[204,222,1.4],[184,270]]),
  F('뾰족뾰족','Spiky',[[418,282],[398,214],[380,262],[366,196],[342,254],[330,186],[306,262],[292,188],[266,256],[250,192],[228,260],[212,206],[200,268],[194,226],[182,286]]),
  F('업 스타일','Quiff',[[413,232],[399,190],[378,150],[340,130],[300,136],[262,128],[230,146],[203,188],[187,232]],{open:1,quiff:1}),
  F('히메 뱅','Princess cut',sym([[414,262],[398,206],[392,230,.1],[366,228,.1],[340,230,.1],[320,228,.1],[300,230,.1]])),
  F('갈라진 M 뱅','M shape',sym([[415,264],[397,214],[382,238],[362,196],[334,246],[318,188],[300,172]])),
  F('꽃잎 뱅','Petal fringe',sym([[416,272],[392,192],[377,230,1.3],[347,181],[333,220,1.2],[300,166]])),
  F('지그재그 뱅','Zigzag crop',[[415,264],[392,202],[370,220,.1],[351,179],[316,222,.1],[327,170],[271,214,.1],[282,164],[220,228,.1],[226,188],[185,264]]),
  F('구름 뱅','Cloud bangs',sym([[415,256],[398,192],[373,207,2],[352,184],[330,207,2],[300,190]])),
  F('파도 뱅','Tidal swoop',[[416,276],[383,178],[363,152],[348,206,1.2],[293,232,1.5],[317,188],[257,224,1.1],[280,174],[227,207],[187,270]])
]
const CAP='C178 148 226 88 300 88C374 88 422 148'
const frontPath = b => `M${pt(...b.pts.at(-1))}${CAP} ${pt(...b.pts[0])}${edge(b.pts)}Z`

// A tapering lock with strand lines. w: half width along the lock.
function lock(P, pts, w, {fill=P.front,point=true,lines=2,t0=0,shine=.22,edgeColor=P.edge,round=false}={}) {
  const s=new Strip(pts), f=typeof w==='function'?w:t=>w*(1-t**2.4*.86)*Math.min(1,.55+t*4)
  const d=s.path(f,t0,1,{point,round,steps:22})
  // Streaks run down the middle of a tail. They follow the lock, so they never hang loose.
  let out=shape(d,fill,edgeColor,2.6)+(P.streak&&lines===3?shape(s.path(t=>f(t)*.3,Math.max(t0,.04),.86,{point:true,steps:16}),P.streak):'')
  const strand=k=>{ const a=[]; for (let i=0;i<=8;i++) { const t=.06+i/8*.8; a.push(s.side(t,f(t)*k*(1-t*.3))) } return through(a) }
  if (lines) out+=stroke((lines===1?[.1]:lines===2?[-.35,.35]:[-.5,0,.5]).map(strand).join(''),P.crease,1.8,' opacity=".75"')
  if (shine) { const a=s.side(shine,f(shine)*.72), b=s.side(shine,-f(shine)*.72), c=s.side(shine+.09,-f(shine)*.5), m=s.at(shine+.05), e=s.side(shine+.1,f(shine)*.5)
    out+=shape(`M${pt(...a)}L${pt(...b)}L${pt(...c)}L${pt(m.x,m.y)}L${pt(...e)}Z`,P.shine,null,0,' opacity=".55"') }
  return out
}
const wave = (x,y0,y1,amp,turns,drift=0,k=9) => Array.from({length:k},(_,i)=>{ const t=i/(k-1); return [x+drift*t+Math.sin(t*turns*Math.PI*2)*amp*(.4+t*.6),y0+(y1-y0)*t] })

const S = (ko,en,f) => ({name:[ko,en],f})
export const SIDES = [
  S('없음','None',()=>''),
  S('짧은 귀옆머리','Short',P=>both(lock(P,[[396,178],[411,240],[403,292]],11,{lines:1,shine:0}))),
  S('턱선 애교머리','Chin length',P=>both(lock(P,[[392,172],[413,250],[408,310],[394,352]],15,{lines:1}))),
  S('긴 옆머리','Long',P=>both(lock(P,[[392,170],[415,260],[414,350],[404,440]],17))),
  S('일자 옆머리','Hime cut',P=>both(shape('M392 190C410 220 420 270 420 330L384 334C392 290 396 240 392 190Z',P.front,P.edge)+stroke('M404 232Q410 280 408 326M398 230Q402 280 397 328',P.crease,1.8,' opacity=".7"'))),
  S('물결 옆머리','Wavy',P=>both(lock(P,[[390,168],...wave(406,206,470,11,1.5,4)],t=>16*(1-t**3*.8)))),
  S('한쪽만 길게','One side',P=>lock(P,[[392,170],[416,262],[412,360],[420,450]],17)+mirror(lock(P,[[396,178],[411,240],[403,288]],11,{lines:1,shine:0}))),
  S('귀 뒤로 넘기기','Tucked',P=>both(stroke('M398 196Q414 212 412 236',P.edge,9)+stroke('M398 196Q414 212 412 236',P.a,5))),
  S('잔머리','Wisps',P=>both(stroke('M400 206C410 250 404 290 414 330M396 210C402 250 394 284 398 312',P.edge,4.6)+stroke('M400 206C410 250 404 290 414 330M396 210C402 250 394 284 398 312',P.a,2.4))),
  S('땋은 옆머리','Braided',P=>both(braid(P,[[404,200],[416,270],[414,350],[410,430]],12,9))),
  S('씨컬 옆머리','C-curl',P=>both(lock(P,[[392,172],[418,250],[418,312],[388,346],[368,334]],t=>15*(1-t**2*.8),{lines:1}))),
  S('뻗친 옆머리','Flicked out',P=>both(lock(P,[[392,172],[412,250],[418,300],[446,330]],15,{lines:1}))),
  S('장미 덩굴','Rose curls',P=>both(lock(P,[[395,172],[412,245],[393,300],[426,350],[401,382],[387,361]],t=>16-9*t))),
  S('번개 옆머리','Lightning tips',P=>both(lock(P,[[390,176],[405,239],[397,257],[419,238],[399,312]],t=>14-10*t))),
  S('바람 갈래','Windswept',P=>both(lock(P,[[390,180],[407,250],[435,286],[462,282]],13)+lock(P,[[392,202],[405,266],[430,314]],9))),
  S('인어 가닥','Sea tendrils',P=>both(lock(P,[[392,167],[405,243],[387,292],[410,380],[385,452]],t=>15-8*t)+lock(P,[[402,189],[416,240],[407,316],[429,363]],8)))
]

function braid(P, pts, w, count, {fill=P.front,tie=P.tie}={}) {
  const s=new Strip(pts)
  let out=''
  for (let i=count-1;i>=0;i--) {
    const t=i/count, p=s.at(t+.5/count), r=w*(1-t*.28), l=s.total/count
    out+=place(shape(`M0 ${n(-l*.75)}C${n(r*1.5)} ${n(-l*.8)} ${n(r*1.35)} ${n(l*.3)} 0 ${n(l*.72)}C${n(-r*1.35)} ${n(l*.3)} ${n(-r*1.5)} ${n(-l*.8)} 0 ${n(-l*.75)}Z`,fill,P.edge,2.2)+stroke(`M0 ${n(-l*.6)}Q${n(r*.3)} 0 0 ${n(l*.62)}`,P.crease,1.7),p.x,p.y,p.angle-90)
  }
  const e=s.at(1)
  return place(shape('M-7 0C-12 12 -8 22 0 32C8 22 12 12 7 0Z',fill,P.edge,2.2)+shape('M-9 -4H9V5H-9Z',tie,line(tie),2),e.x,e.y,e.angle-90)+out
}

// Big back shapes: side points [y,width], then hem locks toward the middle.
function mass(P, side, hem, {fill=P.back,strands=1}={}) {
  const r=[[CX+60,96],...side.map(([y,w])=>[CX+w,y])]
  const d='M300 88'+through([[CX,88],...r]).slice(through([[CX,88]]).length)+edge([r.at(-1),...hem],.4)
  const left=[...hem].reverse().map(([x,y,b])=>[600-x,y,b]), l=[...r].reverse().map(([x,y])=>[600-x,y])
  const all=d+edge([hem.at(-1),...left.slice(hem.at(-1)[0]===300?1:0),l[0]],.4)+through([...l,[CX,88]]).replace(/^M[^LQ]*/,'')+'Z'
  const lowest=Math.max(...hem.map(p=>p[1]))
  const lines=strands&&lowest>360?both(hem.filter((p,i)=>i%2===1).map(([x,y])=>`M${pt(x,y-12)}Q${pt(x+(x-300)*.06,(y+300)/2)} ${pt(300+(x-300)*.92,330)}`).map(q=>stroke(q,P.crease,2,' opacity=".5"')).join('')):''
  return P.under(shape(all,fill,P.edge,2.8)+lines)
}
const bun = (P,x,y,r,s=1) => shape(blob(x,y,r),P.front,P.edge,2.8)+stroke(`M${pt(x-s*r*.55,y+r*.3)}C${pt(x-s*r*.7,y-r*.7)} ${pt(x+s*r*.7,y-r*.7)} ${pt(x+s*r*.5,y+r*.1)}C${pt(x+s*r*.3,y+r*.6)} ${pt(x-s*r*.3,y+r*.35)} ${pt(x-s*r*.1,y-r*.05)}`,P.crease,2.2)+shape(`M${pt(x-r*.45,y-r*.62)}Q${pt(x,y-r*.92)} ${pt(x+r*.45,y-r*.62)}Q${pt(x,y-r*.6)} ${pt(x-r*.45,y-r*.62)}Z`,P.shine,null,0,' opacity=".6"')
// A hat that sits over the crown leaves no room for a bun on top.
const topBun = (P,...at) => P.pressed?'':bun(P,...at)
const blob = (x,y,r) => { const a=[]; for (let i=0;i<9;i++) { const t=i*40*Math.PI/180, q=r*(1+(i%2?.05:-.03)); a.push([x+Math.cos(t)*q,y+Math.sin(t)*q]) } let d=''; for (let i=0;i<9;i++) { const p=a[i],q=a[(i+1)%9],m=[(p[0]+q[0])/2,(p[1]+q[1])/2]; d+=i?'Q'+pt(...p)+' '+pt(...m):'M'+pt(...m) } const m=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2]; return d+'Q'+pt(...a[0])+' '+pt(...m)+'Z' }
const puffs = (P,list,fill=P.back) => union(list.map(([x,y,r])=>blob(x,y,r)),fill,P.edge,2.8)
const tie = (P,x,y,r=9) => oval(x,y,r,r*.8,P.tie,` stroke="${line(P.tie)}" stroke-width="2.2"`)
const nape = P => mass(P,[[200,114],[270,110],[320,88]],[[372,346],[352,330],[334,350],[318,334],[300,350]])
const twin = (P,pts,w,opt) => both(lock(P,pts,w,{lines:3,...opt}))

// back: behind the body. over: in front of the shoulders. top: behind the head but above the back mass.
const K = (ko,en,end,back,over) => ({name:[ko,en],end,back,over})
export const BACKS = [
  K('짧은 머리','Short',330,P=>mass(P,[[200,116],[262,112],[304,96]],[[386,326],[374,308],[356,334],[344,318]].concat([[300,322]]))),
  K('단발 보브','Bob',360,P=>mass(P,[[190,124],[270,132],[330,122]],[[402,356,.2],[372,358,.2],[340,352,.2],[300,356,.2]])),
  K('바깥 말림 단발','Flipped bob',390,P=>mass(P,[[190,122],[280,126],[340,122],[372,146]],[[440,392],[410,376],[396,394],[372,374],[354,390],[336,372],[300,384]])),
  K('중단발','Medium',450,P=>mass(P,[[190,122],[290,128],[380,124],[430,112]],[[404,458],[388,440],[372,464],[352,444],[334,462],[318,446],[300,460]])),
  K('긴 생머리','Long straight',650,P=>mass(P,[[190,124],[300,132],[440,138],[580,134]],[[428,652],[408,628],[388,664],[366,634],[346,668],[326,638],[300,664]])),
  K('긴 웨이브','Long waves',640,P=>mass(P,[[190,124],[260,140],[330,128],[400,152],[470,134],[540,160],[600,142]],[[444,648],[418,622],[396,660],[370,630],[346,664],[322,634],[300,660]])),
  K('굵은 컬','Big curls',600,P=>P.under(puffs(P,[[300,190,118],[196,300,44],[404,300,44],[178,370,46],[422,370,46],[186,446,46],[414,446,46],[200,520,42],[400,520,42],[224,580,32],[376,580,32],[300,360,110],[300,470,96]]))+both(stroke('M410 280Q440 310 412 336M430 350Q456 386 424 408M420 430Q446 466 412 486M404 506Q424 540 392 558',P.crease,2.4,' opacity=".8"'))),
  K('히메컷','Hime',660,P=>mass(P,[[190,124],[300,134],[460,140],[640,140]],[[440,660,.1],[400,662,.1],[360,660,.1],[330,662,.1],[300,660,.1]])),
  K('낮은 양갈래','Low twin tails',560,nape,P=>twin(P,[[396,326],[410,390],[398,470],[408,566]],t=>21*(1+.35*Math.sin(t*Math.PI))*(1-t**4*.9))+both(tie(P,397,334))),
  K('높은 양갈래','High twin tails',590,P=>nape(P)+twin(P,[[404,152],[470,176],[494,300],[474,440],[492,590]],t=>30*(1+.35*Math.sin(t*Math.PI))*(1-t**3*.92))+both(tie(P,409,152,12))),
  K('곱슬 양갈래','Curly twin tails',560,P=>nape(P)+both(puffs(P,[[440,170,36],[468,226,42],[476,296,44],[472,366,44],[474,434,40],[470,494,34],[476,542,24]],P.front)+stroke('M462 196Q496 222 466 248M476 270Q510 302 470 326M470 344Q506 374 468 398M472 414Q500 444 466 464M468 480Q492 504 466 520',P.crease,2.6)+tie(P,409,154,12))),
  K('땋은 양갈래','Braided pigtails',580,nape,P=>both(braid(P,[[394,332],[410,400],[402,480],[406,560]],19,8))),
  K('높은 포니테일','High ponytail',560,P=>nape(P)+lock(P,[[312,96],[384,48],[466,108],[472,262],[446,420],[476,560]],t=>38*(.62+.5*Math.sin(t*Math.PI*.9))*(1-t**4*.9),{lines:3})+tie(P,322,88,16)),
  K('옆 포니테일','Side ponytail',570,nape,P=>lock(P,[[398,316],[424,390],[404,480],[418,576]],t=>29*(1+.3*Math.sin(t*Math.PI))*(1-t**4*.9),{lines:3})+tie(P,401,322,12)),
  K('똥머리','Top bun',330,P=>nape(P)+topBun(P,300,72,50)+(P.pressed?'':shape('M262 104Q300 118 338 104L336 114Q300 128 264 114Z',P.tie,line(P.tie),2))),
  K('양쪽 만두머리','Space buns',330,P=>nape(P)+bun(P,196,112,44,1)+bun(P,404,112,44,-1)),
  K('만두머리와 꼬리','Buns with tails',540,P=>nape(P)+twin(P,[[414,130],[456,220],[448,360],[466,540]],t=>17*(1-t**3*.9),{lines:2})+bun(P,196,112,42,1)+bun(P,404,112,42,-1)),
  K('반묶음','Half up',640,P=>mass(P,[[190,124],[300,132],[440,140],[570,132]],[[426,640],[404,616],[386,652],[362,622],[342,656],[322,626],[300,650]])+topBun(P,300,80,36)),
  K('울프컷','Wolf cut',440,P=>mass(P,[[180,128],[250,138],[290,126]],[[452,330],[414,318],[440,390],[404,372],[414,446],[386,410],[374,456],[354,420],[336,452],[318,424],[300,448]],{strands:0})),
  K('뽀글머리','Afro',330,P=>puffs(P,[[300,150,124],[188,170,58],[412,170,58],[172,240,56],[428,240,56],[196,304,50],[404,304,50],[222,96,56],[378,96,56],[300,64,58]])+both(stroke('M420 130Q444 144 432 168M446 214Q466 236 446 258M414 290Q434 306 414 328M372 66Q398 72 396 98',P.crease,2.6))),
  K('한쪽 땋은 머리','Side braid',580,nape,P=>braid(P,[[392,322],[412,392],[392,480],[384,566]],25,8)),
  K('버블 양갈래','Bubble tails',560,P=>nape(P)+both([[432,178,30],[456,244,32],[462,316,32],[458,388,31],[462,458,29]].map(([x,y,r],i)=>shape(blob(x,y,r),P.front,P.edge,2.6)+stroke(`M${x-10} ${y-r*.6}Q${x-16} ${y} ${x-8} ${y+r*.6}M${x+10} ${y-r*.6}Q${x+16} ${y} ${x+8} ${y+r*.6}`,P.crease,1.8)+tie(P,x-(i?2:14),y-r-3,9)).reverse().join('')+lock(P,[[462,484],[470,516],[462,556]],16,{lines:1,shine:0}))),
  K('고리 머리','Loops',470,P=>nape(P)+both(`<path d="M404 160C520 130 520 400 410 330" fill="none" stroke="${P.edge}" stroke-width="35" stroke-linecap="round"/><path d="M404 160C520 130 520 400 410 330" fill="none" stroke="${P.a}" stroke-width="29.5" stroke-linecap="round"/>`+stroke('M424 164C500 160 500 350 424 330',P.crease,2)+tie(P,410,166,13))),
  K('레게 머리','Box braids',600,P=>mass(P,[[190,118],[300,120],[340,112]],[[404,380],[300,384]])+[-128,-104,-80,-54,-28,0,28,54,80,104,128].map((x,i)=>braid(P,[[300+x*.86,300],[300+x*1.02,400],[300+x*1.08,500],[300+x*(1.06+(i%2)*.06),580-(i%3)*18]],8.5,13,{fill:P.streak&&i%4===1?P.streak:P.back})).join('')),
  K('뾰족 머리','Spiky',340,P=>shape('M300 84L330 40L344 78L392 44L390 92L446 82L424 130L474 144L432 184L482 214L432 234L472 282L424 280L446 334L414 326L398 354L356 336L300 348L244 336L202 354L186 326L154 334L176 280L128 282L168 234L118 214L168 184L126 144L176 130L154 82L210 92L208 44L256 78L270 40Z',P.back,P.edge,3)),
  K('낮은 포니테일','Low ponytail',610,P=>nape(P)+lock(P,[[318,336],[372,430],[352,520],[384,620]],t=>27*(1+.3*Math.sin(t*Math.PI))*(1-t**4*.9),{lines:3,fill:P.back})),
  K('꼬불꼬불 라면머리','Ringlets',600,P=>[-122,-92,-60,-28,28,60,92,122].map((x,i)=>lock(P,wave(300+x,300,596-(i%2)*24,9,3.5,x*.08,16),t=>15*(1-t**4*.6),{lines:1,shine:.4,fill:P.streak&&i%5===1?P.streak:P.back})).join('')+mass(P,[[190,124],[290,132],[340,136]],[[432,352],[410,384],[388,360],[366,390],[344,362],[322,390],[300,366]],{strands:0}))
]
// Hair that falls free behind the shoulders, so a streak has something to lie on.
for (const i of [2,3,4,5,6,7,17,18]) BACKS[i].loose=1
for (const i of [14,17]) BACKS[i].up=1

const T = (ko,en,f) => ({name:[ko,en],f})
export const TOPS_HAIR = [
  T('없음','None',()=>''),
  T('더듬이','Ahoge',P=>shape('M298 94C286 56 318 34 344 52C322 50 306 66 312 94Z',P.front,P.edge,2.6)),
  T('더듬이 두 개','Double ahoge',P=>shape('M296 94C270 60 244 56 228 74C252 66 272 78 282 98ZM304 94C314 52 342 40 362 56C338 54 324 70 320 96Z',P.front,P.edge,2.6)),
  T('하트 더듬이','Heart ahoge',P=>`<path d="M300 94C286 76 262 62 270 44C278 32 294 38 300 52C306 38 322 32 330 44C338 62 314 76 300 94Z" fill="none" stroke="${P.edge}" stroke-width="9"/><path d="M300 94C286 76 262 62 270 44C278 32 294 38 300 52C306 38 322 32 330 44C338 62 314 76 300 94Z" fill="none" stroke="${P.a}" stroke-width="4.4"/>`),
  T('사과머리','Sprout tie',P=>shape('M288 92C262 70 262 46 276 30C282 50 290 56 296 60C294 44 300 30 312 22C312 42 316 50 314 60C322 50 334 46 344 34C348 58 334 78 312 92Z',P.front,P.edge,2.6)+tie(P,300,92,14)),
  T('뻗친 새집머리','Bedhead',P=>shape('M236 112C214 96 204 76 208 60C224 74 240 82 254 100ZM352 100C362 78 380 66 398 66C390 82 384 98 372 114ZM296 92C292 70 300 54 314 46C314 62 318 76 318 92Z',P.front,P.edge,2.6)),
  T('앞머리 볼륨','Volume',P=>shape('M214 138C224 92 268 74 300 78C340 72 380 96 388 140C352 108 320 104 300 106C276 104 240 112 214 138Z',P.front,P.edge,2.6)+stroke('M262 92Q280 86 296 88M322 88Q346 92 362 106',P.shine,4,' opacity=".6"')),
  T('양쪽 미니 땋기','Mini braids',P=>both(braid(P,[[336,108],[372,140],[396,186]],8,7,{tie:P.tie})))
]
// The ones that stand up, which a hat presses down.
for (const i of [1,2,3,4,5]) TOPS_HAIR[i].up=1

export const DYES = [['한 가지 색','One color'],['끝으로 갈수록','Ombre'],['반반','Split'],['안쪽 컬러','Inner color'],['앞머리만','Fringe only'],['브릿지','Streaks'],['뿌리 컬러','Roots'],['무지개','Rainbow'],['끝만 콕','Dipped ends']].map(name=>({name}))

function paint(look, id) {
  const a=look.hairA, b=look.hairB, k=look.dye, end=BACKS[look.back].end
  const grad=(key,stops,x2,y1,y2)=>`<linearGradient id="${id}${key}" gradientUnits="userSpaceOnUse" x1="${x2?180:0}" y1="${x2?0:y1}" x2="${x2?420:0}" y2="${x2?0:y2}">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
  const dark=c=>shade(c,.13)
  let front=a, back=dark(a), defs=''
  const use=(sf,sb,x,y1=150,y2=end)=>{ defs=grad('hf',sf,x,y1,y2)+grad('hb',sb.map(([o,c])=>[o,dark(c)]),x,y1,y2); front=`url(#${id}hf)`; back=`url(#${id}hb)` }
  if (k===1) { const s=[[0,a],[.3,a],[.85,b]]; use(s,s,0,150,Math.max(end,330)) }
  if (k===2) { const s=[[0,a],[.5,a],[.5,b],[1,b]]; use(s,s,1) }
  if (k===3) back=dark(b)
  if (k===4) front=b
  if (k===6) { const s=[[0,b],[.12,b],[.42,a],[1,a]]; use(s,s,0,84,300) }
  if (k===7) { const s=[0,45,110,170,220,280].map((d,i)=>[i/5,spin(a,d)]); use(s,s,0,110,Math.max(end,380)) }
  if (k===8) { const e=Math.max(end,330), s=[[0,a],[.8,a],[.8,b],[1,b]]; use(s,s,0,90,e+10) }
  return {a,b,front,back,defs,edge:line(a),crease:crease(a),shine:lite(a,lum(a)>.72?.8:.5),tie:look.hairTie,streak:look.dye===5?shade(b,.1):null}
}

export function hair(look, id) {
  const P=paint(look,id), b=BANGS[look.bangs], K=BACKS[look.back], d=frontPath(b), u=id+'hc', hat=HATS[look.hat]
  P.pressed=Boolean(hat.cap)
  const top=TOPS_HAIR[(hat.cap||PINS[look.pin].cap)&&TOPS_HAIR[look.hairTop].up?0:look.hairTop], under=P.under=s=>hat.brim?`<g clip-path="url(#${id}br)">${s}</g>`:s
  const side=k=>SIDES[look.side].f(k)
  // Strand lines climb from each valley toward the crown.
  const crown=b.pts.reduce((m,p)=>p[1]<m[1]?p:m,[300,999]), root=[b.open?300:300+(crown[0]-300)*.8,100]
  const strands=b.pts.slice(1,-1).filter((p,i,l)=>(i===0||l[i-1][1]>p[1])&&(i===l.length-1||l[i+1][1]>p[1])&&p[1]>150)
    .map(([x,y])=>{ const t=.42+((x*7)%5)*.05, ex=x+(root[0]-x)*t, ey=y+(root[1]-y)*t; return `M${pt(x,y)}Q${pt(x+(x-300)*.07,(y+ey)/2-4)} ${pt(ex+(x-300)*.12,ey)}` }).join('')
  const back=b.open?'M232 150Q240 112 286 94M368 150Q360 112 314 94M262 142Q268 114 294 94M338 142Q332 114 306 94M206 188Q206 140 250 104M394 188Q394 140 350 104':strands
  const ring='M210 192C218 146 256 124 300 124C344 124 382 146 390 192L381 178L377 190L366 163L358 176L345 151L334 164L319 143L307 157L300 141L293 157L281 143L266 164L255 151L242 176L234 163L223 190L219 178Z'
  const streaks=look.dye===5?`<g clip-path="url(#${u})">${stroke('M318 88C352 130 368 190 366 270M282 88C248 130 232 190 234 270',P.b,13)}</g>`:''
  const streakBack=P.streak&&K.loose?both(stroke(`M392 250C410 330 410 430 ${n(400)} ${K.end-30}`,P.streak,13)):''
  const front=top.f(P)+`<defs><clipPath id="${u}"><path d="${d}"/></clipPath><linearGradient id="${id}hs" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="270"><stop offset="0" stop-color="${shade(P.a,.5)}" stop-opacity="0"/><stop offset="1" stop-color="${shade(P.a,.5)}" stop-opacity=".34"/></linearGradient></defs>`
    +shape(d,P.front,P.edge,2.8)+streaks+`<g clip-path="url(#${u})"><path d="${d}" fill="url(#${id}hs)"/>${shape(ring,P.shine,null,0,' opacity=".42"')}</g>`+stroke(back,P.crease,2,' opacity=".75"')
  return {
    defs:`<defs>${P.defs}${hat.brim?`<clipPath id="${id}br"><path d="M-300 1200V${hat.brim}H150Q300 ${hat.brim-47} 450 ${hat.brim}H900V1200Z"/></clipPath>`:''}</defs>`, under,
    back:K.back(P)+streakBack, over:K.over?.(P)??'', side:side(P), front:under(front),
    shadow:`<g clip-path="url(#${id}f)"><path d="${d}" transform="translate(0 9)" fill="${mix(look.skin,'#b0405e',.32)}" opacity=".5"/></g>`
  }
}
