// Head shapes, fur lengths and everything on the face. The head is about 300 wide around 300 236.
import {CX,shape,stroke,dot,oval,place,heart,star,sparkle,flower,both,mirror,n,pt} from '../studio/shape.mjs'
import {mix,lum,lite,shade,line,contrast} from '../studio/color.mjs'
import {rim,pelt} from './body.mjs'
import {WHITES} from './coat.mjs'

const N = (ko,en,o={}) => ({name:[ko,en],...o})
// w: half width, mid: height of the widest point, jaw: how full the cheeks are, top and chin
export const HEADS = [
  N('동글동글','Round',{w:148,mid:238,jaw:98,top:118,chin:354}),N('찐빵','Dumpling',{w:158,mid:258,jaw:124,top:124,chin:354}),N('갸름','Slender',{w:138,mid:226,jaw:66,top:116,chin:356}),
  N('납작','Flat',{w:162,mid:240,jaw:112,top:134,chin:352}),N('하트','Heart',{w:150,mid:220,jaw:48,top:118,chin:358}),N('듬직','Sturdy',{w:152,mid:250,jaw:138,top:116,chin:356})
]
// jaw: outward tufts from the cheek down to the chin [out, down]; chest and brow fluff; curl and skin folds are drawn inside.
export const FURS = [
  N('짧은 털','Short'),N('볼 복슬','Fluffy cheeks',{jaw:[[24,34],[16,30],[4,22]],}),N('긴 털','Long',{jaw:[[30,36],[26,34],[16,30],[6,16]],chest:2,leg:1}),N('가슴 복슬','Fluffy chest',{chest:1}),
  N('곱슬','Curly',{curl:1}),N('삐죽','Spiky',{jaw:[[34,20],[30,26],[20,28]],chest:1,sharp:1}),N('민둥','Hairless',{fold:1}),N('사자 갈기','Mane',{mane:1,chest:2})
]
export function headPath(look) {
  const h=HEADS[look.head], f=FURS[look.fur], out=[], go=s=>{
    const x=v=>pt(CX+s*v[0],v[1]), c=(...p)=>'C'+p.map(x).join(' ')
    let d='M'+x([0,h.top])+c([h.w*.52,h.top],[h.w*.97,h.top+(h.mid-h.top)*.3],[h.w,h.mid])
    if (f.jaw) {
      // The tufts share out the cheek: each one leaves the jaw line, points out and comes back a little lower.
      const k=f.jaw.length, jaw=t=>{ const u=1-t, a=[h.w,h.mid],b=[h.w*1.03,h.mid+(h.chin-h.mid)*.72],e=[h.jaw,h.chin],g=[0,h.chin]; return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*e[i]+t*t*t*g[i]) }
      f.jaw.forEach(([o,down],i)=>{ const a=jaw(.08+i*.62/k), b=jaw(.08+(i+1)*.62/k), tip=[a[0]+o,(a[1]+b[1])/2+down*.6]; if (!i) d+='L'+x(a); d+=f.sharp?'L'+x(tip)+'L'+x(b):`Q${x([a[0]+o*.7,a[1]+4])} ${x(tip)}Q${x([b[0]+o*.2,b[1]+2])} ${x(b)}` })
      return d+c([h.jaw*.55,h.chin],[h.jaw*.3,h.chin],[0,h.chin])
    }
    return d+c([h.w*1.03,h.mid+(h.chin-h.mid)*.72],[h.jaw,h.chin],[0,h.chin])
  }
  // Two halves that meet on the center line; the seam is hidden by drawing them as one path.
  return go(1)+'L'+pt(CX,h.top)+'Z'+go(-1)+'L'+pt(CX,h.top)+'Z'
}
const curls=(list,c)=>list.map(([x,y,r])=>stroke(`M${n(x-r)} ${n(y)}A${r} ${r} 0 1 1 ${n(x+r*.7)} ${n(y+r*.7)}A${n(r*.6)} ${n(r*.6)} 0 0 1 ${n(x-r*.2)} ${n(y+r*.2)}`,c,2.4,' opacity=".55"')).join('')
// Outline first, fur over it: the center seam and the ears' feet disappear under the fill.
export function head(id, look, coat) {
  const d=headPath(look), c=look.furA, f=FURS[look.fur], dark=lum(c)<.26, tone=dark?lite(c,.16):shade(c,.5), h=HEADS[look.head]
  const inside=(coat.head?.(look)??'')+(WHITES[look.white].head?shape(WHITES[look.white].head,look.whiteA):'')
    +(f.curl?curls([[214,170,10],[250,146,9],[300,140,10],[350,146,9],[386,170,10],[182,214,9],[418,214,9],[178,264,10],[422,264,10],[210,322,9],[390,322,9]],tone):'')
    +(f.fold?both(stroke('M318 142Q350 138 378 156M314 158Q344 154 366 170M428 226Q440 246 436 272M330 336Q352 334 368 322',tone,2.4,' opacity=".5"')):'')
  return shape(d,rim(c),rim(c),6.4)+`<clipPath id="${id}head"><path d="${d}"/></clipPath>`+shape(d,c)+`<g clip-path="url(#${id}head)">${inside}<ellipse cx="292" cy="${h.mid-14}" rx="${h.w+16}" ry="${h.chin-h.mid+18}" fill="none" stroke="${dark?'#000':shade(c,.8)}" stroke-width="22" opacity=".1"/></g>`
}
// Drawn on its own, so that a collar or a scarf can go over it.
export function mane(look) {
  if (!FURS[look.fur].mane) return ''
  const h=HEADS[look.head]
  // Locks lean the same way around the head, so it reads as fur and not as a star.
  const at=(i,r)=>{ const a=(i*360/26-90)*Math.PI/180; return pt(CX+Math.cos(a)*(h.w+20)*r,240+Math.sin(a)*136*r) }
  let d='M'+at(0,1)
  for (let i=0;i<26;i+=2) d+=`C${at(i+.2,1.2)} ${at(i+.9,1.27)} ${at(i+1.6,1.23)}Q${at(i+1.6,1.06)} ${at(i+2,1)}`
  return shape(d+'Z',look.furB,rim(look.furB),3.2)
}
export function chest(look) {
  const k=FURS[look.fur].chest, c=WHITES[look.white].body?look.whiteA:look.furA
  if (!k) return ''
  return shape(k>1?'M244 352C236 384 240 404 228 424Q250 420 258 412Q258 438 266 456Q282 444 286 434Q292 456 300 472Q308 456 314 434Q318 444 334 456Q342 438 342 412Q350 420 372 424C360 404 364 384 356 352Z':'M254 354Q248 380 244 396Q260 394 268 390Q270 410 280 424Q290 416 292 408Q296 424 300 436Q304 424 308 408Q310 416 320 424Q330 410 332 390Q340 394 356 396Q352 380 346 354Z',c,rim(c),2.6)
}

// ---------- eyes ----------
export const ink = look => { const w=WHITES[look.white].head?look.whiteA:look.furA, dark=mix(w,'#2a1519',.86); return contrast(dark,w)<2.6?mix(w,'#ffffff',.66):dark }
const DARK='#2a1c22', edge=c=>` stroke="${c}" stroke-width="3"`
// Lashes and brows keep the color a player picked unless it would vanish in the fur.
const apart=(c,fur)=>contrast(c,fur)<1.5?mix(c,lum(fur)<.45?'#ffffff':'#2a1519',.55):c
// d: opening of the right eye around 0 0; lid: heavy upper line; f: a drawn eye without an iris
const round='M-28 0C-28 -20 -16 -31 0 -31C16 -31 28 -20 28 0C28 19 16 30 0 30C-16 30 -28 19 -28 0Z'
const Y = (ko,en,d,lid,o={}) => ({name:[ko,en],d,lid,...o}), F = (ko,en,f,o={}) => ({name:[ko,en],f,...o})
const arc=(d,w=5)=>c=>stroke(d,c,w)
export const EYES = [
  Y('동그란 눈','Round',round,'M-29 -6C-24 -26 -12 -32 0 -32C12 -32 25 -26 30 -8'),
  Y('아몬드 눈','Almond','M-31 10C-24 -14 -8 -26 8 -25C22 -24 31 -14 35 -6C30 14 16 26 0 26C-14 26 -25 20 -31 10Z','M-33 11C-24 -15 -8 -27 8 -26C22 -25 32 -15 38 -8'),
  Y('초롱초롱','Sparkling','M-30 2C-30 -24 -16 -36 0 -36C16 -36 30 -24 30 2C30 24 16 34 0 34C-16 34 -30 24 -30 2Z','M-31 -8C-26 -30 -12 -37 0 -37C12 -37 27 -30 32 -10',{glow:1}),
  Y('졸린 눈','Sleepy','M-30 -2C-14 -6 14 -6 30 -2C29 18 16 28 0 28C-16 28 -29 18 -30 -2Z','M-33 -1C-14 -7 14 -7 33 -1'),
  Y('새침한 눈','Aloof','M-29 -8C-12 -4 10 -12 31 -18C32 8 20 27 2 28C-14 28 -28 14 -29 -8Z','M-32 -8C-12 -3 10 -12 35 -20'),
  Y('순한 눈','Gentle','M-29 -10C-20 -26 -4 -28 8 -24C22 -19 31 -4 31 8C24 24 12 30 0 30C-16 30 -29 14 -29 -10Z','M-31 -13C-20 -28 -4 -30 9 -26C24 -20 32 -6 34 9'),
  Y('깜짝 놀란 눈','Startled','M-32 0A32 32 0 1 1 32 0A32 32 0 1 1 -32 0Z','M-24 -23A33 33 0 0 1 24 -23',{small:1}),
  Y('가느다란 눈','Narrow','M-32 4C-16 -10 14 -12 34 -6C24 10 8 15 -6 14C-18 13 -27 10 -32 4Z','M-35 5C-16 -12 14 -13 38 -8'),
  F('웃는 눈','Smiling',arc('M-28 10C-20 -14 20 -14 28 10',6)),
  F('감은 눈','Closed',arc('M-28 -6C-18 14 18 14 28 -6',5.5)),
  Y('윙크','Wink',round,'M-29 -6C-24 -26 -12 -32 0 -32C12 -32 25 -26 30 -8',{l:8}),
  F('까만 콩','Beans',c=>oval(0,0,14,19,DARK,edge(c))+dot(-5,-8,5,'#fff')+dot(5,7,2.4,'#fff')),
  F('질끈','Scrunched',arc('M24 -20L-18 0L24 18',6)),
  F('하트 눈','Hearts',(c,i)=>shape(heart(0,0,32),i,shade(i,1),3.4)+oval(-11,-9,6,4,'#fff',' transform="rotate(-30 -11 -9)"')),
  F('별 눈','Stars',(c,i)=>shape(star(0,2,34,.52),i,shade(i,1),3.4)+dot(-8,-8,5,'#fff')),
  Y('글썽글썽','Teary','M-30 2C-30 -22 -16 -33 0 -33C16 -33 30 -22 30 2C30 24 16 34 0 34C-16 34 -30 24 -30 2Z','M-31 -8C-26 -26 -12 -34 0 -34C12 -34 27 -26 32 -10',{tear:1,glow:1}),
  F('뱅글뱅글','Dizzy',arc('M2 1C6 -3 0 -9 -6 -6C-15 -1 -10 13 2 13C18 12 20 -10 6 -18C-12 -26 -28 -8 -24 8C-18 28 12 30 24 16',4)),
  F('단추 눈','Buttons',(c,i)=>dot(0,0,24,i,` stroke="${shade(i,1)}" stroke-width="3.4"`)+dot(0,0,17,'none',` stroke="${shade(i,.8)}" stroke-width="2.4"`)+[[-6,-6],[6,-6],[-6,6],[6,6]].map(([x,y])=>dot(x,y,3,shade(i,1.2))).join('')),
  Y('반쯤 뜬 눈','Unimpressed','M-31 -6H31C32 14 18 27 0 27C-18 27 -32 14 -31 -6Z','M-35 -6H35'),
  F('별빛 점','Tiny dots',c=>dot(0,2,9,DARK,edge(c))+dot(-3,-1,3,'#fff')),
  Y('짝짝이 윙크','Cheeky wink','M-31 10C-24 -14 -8 -26 8 -25C22 -24 31 -14 35 -6C30 14 16 26 0 26C-14 26 -25 20 -31 10Z','M-33 11C-24 -15 -8 -27 8 -26C22 -25 32 -15 38 -8',{l:12})
]
// Pupils inside the iris color c.
const G = (ko,en,f) => ({name:[ko,en],f})
export const PUPILS = [
  G('세로 동공','Slit',()=>oval(0,0,7.5,24,DARK)),G('동그란 동공','Round',()=>dot(0,0,16,DARK)),G('커다란 동공','Dilated',c=>oval(0,0,23,25,DARK)+stroke('M-15 14Q0 25 15 14',lite(c,.2),3.4)),
  G('가는 실동공','Thin slit',()=>oval(0,0,3.6,25,DARK)),G('하트 동공','Heart',()=>shape(heart(0,1,18),DARK)),G('별 동공','Star',()=>shape(star(0,1,21,.5),DARK)),
  G('노을빛','Sunset',c=>shape('M-40 0H40V40H-40Z',mix(c,'#ffb35c',.55))+oval(0,0,9,22,DARK)),G('두 겹 고리','Ringed',c=>dot(0,0,23,'none',` stroke="${shade(c,1)}" stroke-width="4"`)+dot(0,0,12,DARK)),
  G('은하수','Galaxy',c=>oval(0,0,24,27,mix(c,'#1b1440',.65))+[[-10,12,2],[4,16,2.4],[13,5,2],[-15,2,1.6],[8,-6,1.8]].map(([x,y,r])=>dot(x,y,r,'#fff')).join('')+shape(sparkle(1,4,9),lite(c,.5))),
  G('꽃 동공','Flower',c=>flower(0,0,20,DARK,lite(c,.4))),G('발바닥','Paw print',()=>oval(0,7,10,8,DARK)+[[-12,-4],[-4,-11],[5,-11],[13,-4]].map(([x,y])=>oval(x,y,4,5,DARK)).join('')),
  G('초승달','Crescent',()=>shape('M6 -20A21 21 0 1 0 6 20A16 20 0 0 1 6 -20Z',DARK)),G('유리구슬','Marble',c=>shape('M-34 8Q0 -10 34 8V40H-34Z',lite(c,.45))+dot(0,-1,13,DARK)),G('민무늬','Plain',()=>'')
]
export const LASHES = [
  N('없음','None',{none:1}),N('살짝','Light',{f:c=>stroke('M27 -14L38 -20',c,3.6)}),N('두 가닥','Two flicks',{f:c=>stroke('M27 -14L40 -20M31 -3L44 -5',c,3.6)}),N('풍성하게','Full',{f:c=>stroke('M6 -31L9 -43M18 -26L26 -38M27 -16L39 -25M31 -4L44 -7',c,3.4)}),
  N('고양이 눈꼬리','Winged liner',{f:c=>shape('M22 -22C32 -20 44 -26 52 -36C50 -18 42 -4 30 -2Z',c)}),N('아래 속눈썹','Lower lashes',{f:c=>stroke('M12 29L15 39M22 23L29 32M30 12L39 17',c,3)}),
  N('반짝 가루','Glitter',{f:c=>[[24,-30,3],[34,-20,4],[42,-8,3],[14,-38,2.6]].map(([x,y,r])=>shape(sparkle(x,y,r*2.2),c)).join('')}),N('이집트 화장','Egyptian liner',{f:c=>shape('M22 -22C32 -20 46 -22 58 -28C52 -14 42 -4 30 -2Z',c)+stroke('M12 30C22 42 40 44 48 34C52 28 44 24 42 30',c,3.4)})
]
export const BROWS = [
  N('없음','None',{none:1}),N('동그란 눈썹','Dots',{f:c=>oval(0,0,11,8,c)}),N('짧은 눈썹','Short',{f:c=>stroke('M-12 2Q0 -6 12 1',c,6)}),N('걱정 눈썹','Worried',{f:c=>stroke('M-14 -7Q0 -5 15 7',c,5)}),N('화난 눈썹','Fierce',{f:c=>stroke('M-15 7Q0 1 15 -8',c,6)}),
  N('짱구 눈썹','Bushy',{f:c=>shape('M-20 6C-16 -8 10 -12 21 -2C12 0 6 2 2 8C-6 4 -12 4 -20 6Z',c)}),N('번개 눈썹','Bolt',{f:c=>stroke('M-15 4L-4 -6L2 2L15 -7',c,5)}),N('긴 눈썹 털','Long whiskers',{f:c=>stroke('M-8 4C-6 -14 2 -26 14 -34M2 4C6 -8 16 -18 28 -22',c,2.6)}),N('하트 눈썹','Hearts',{f:c=>shape(heart(0,0,11),c)})
]
const NOSE='M286 270C290 264 310 264 314 270C316 277 306 286 300 287C294 286 284 277 286 270Z'
export const NOSES = [
  N('세모 코','Triangle',{f:c=>shape(NOSE,c,shade(c,.7),2)+oval(295,271,4,2.2,'#fff',' opacity=".7"')}),N('하트 코','Heart',{f:c=>shape(heart(300,275,13),c,shade(c,.7),2)+oval(293,271,3.4,2.4,'#fff',' opacity=".7"')}),N('동글 코','Button',{f:c=>oval(300,275,12,9,c,` stroke="${shade(c,.7)}" stroke-width="2"`)+oval(296,271,4,2.2,'#fff',' opacity=".7"')}),
  N('콩알 코','Tiny',{f:c=>oval(300,276,7,5,c)}),N('넓적 코','Wide',{f:c=>shape('M280 270C288 262 312 262 320 270C322 280 308 288 300 288C292 288 278 280 280 270Z',c,shade(c,.7),2)+oval(292,270,5,2.4,'#fff',' opacity=".7"')}),N('얼룩 코','Speckled',{f:c=>shape(NOSE,c,shade(c,.7),2)+dot(294,272,2,shade(c,1.2))+dot(305,276,2.4,shade(c,1.2))+dot(300,282,1.6,shade(c,1.2))}),
  N('반짝 코','Sparkly',{f:c=>shape(NOSE,c,shade(c,.7),2)+shape(sparkle(295,270,7),'#fff')}),N('별 코','Star',{f:c=>shape(star(300,276,14,.55),c,shade(c,.7),2)})
]
const cat='M300 287V292C299 303 280 306 273 295M300 292C301 303 320 306 327 295', tongue=(d,c)=>shape(d,c,shade(c,.7),2)
export const MOUTHS = [
  N('고양이 입','Cat smile',{f:(c)=>stroke(cat,c,3.6)}),N('방긋','Open smile',{f:(c,t)=>shape('M278 294C284 300 316 300 322 294C322 316 312 326 300 326C288 326 278 316 278 294Z','#8c3343',c,3.2)+shape('M286 316C292 308 308 308 314 316C310 325 290 325 286 316Z',t)+stroke('M300 287V295',c,3.4)}),
  N('메롱','Tongue out',{f:(c,t)=>tongue('M288 300C288 322 294 330 300 330C306 330 312 322 312 300Z',t)+stroke('M300 304V318',shade(t,.7),2)+stroke(cat,c,3.6)}),N('혀 빼꼼','Blep',{f:(c,t)=>tongue('M292 300C292 312 296 316 300 316C304 316 308 312 308 300Z',t)+stroke(cat,c,3.6)}),
  N('송곳니','Fang',{f:c=>shape('M308 299L313 313L319 298Z','#fff',c,2.4)+stroke(cat,c,3.6)}),N('야옹','Meow',{f:(c,t)=>stroke('M300 287V294',c,3.4)+oval(300,309,14,16,'#8c3343',` stroke="${c}" stroke-width="3.2"`)+oval(300,317,9,6,t)}),
  N('작은 미소','Small smile',{f:c=>stroke('M300 287V293M288 296Q300 306 312 296',c,3.6)}),N('시무룩','Pout',{f:c=>stroke('M300 287V292M284 306Q300 292 316 306',c,3.6)}),N('일자 입','Flat',{f:c=>stroke('M300 287V296M284 298H316',c,3.6)}),
  N('하품','Yawn',{f:(c,t)=>shape('M274 296C286 290 314 290 326 296C328 326 316 342 300 342C284 342 272 326 274 296Z','#8c3343',c,3.2)+shape('M282 326C290 314 310 314 318 326C312 340 288 340 282 326Z',t)+shape('M282 294L287 306L293 293ZM307 293L313 306L318 294Z','#fff')}),
  N('씨익','Grin',{f:c=>shape('M270 294C286 302 314 302 330 294C328 312 316 318 300 318C284 318 272 312 270 294Z','#fff',c,3.2)+stroke('M284 299V315M300 301V318M316 299V315',c,2)+stroke('M300 287V300',c,3.2)}),
  N('뽀뽀','Kiss',{f:(c,t)=>stroke('M300 287V292',c,3.4)+stroke('M297 293C308 292 308 301 300 302C309 302 309 312 297 311',c,3.8)+shape(heart(338,290,9),t)}),N('물고기 물기','Fish snack',{f:c=>stroke(cat,c,3.6)+shape('M262 312C276 300 306 300 320 312L340 302C336 312 336 316 340 326L320 316C306 328 276 328 262 312Z','#8fc1d8','#3f6b86',2.6)+dot(276,310,2.4,'#24344a')+stroke('M292 306Q296 313 292 320',"#3f6b86",2)}),
  N('막대 사탕','Lollipop',{f:(c,t)=>stroke('M306 302L346 326',"#ffffff",5)+stroke('M306 302L346 326',"#c9b9c4",1.6)+dot(350,328,13,t,` stroke="${shade(t,.7)}" stroke-width="2.4"`)+stroke('M344 328C346 321 356 322 355 329C354 334 348 334 348 330','#fff',2.6)+stroke(cat,c,3.6)}),
  N('우유 콧수염','Milk moustache',{f:c=>shape('M264 300C272 288 292 288 300 295C308 288 328 288 336 300C326 310 310 306 300 303C290 306 274 310 264 300Z','#fffdf6','#d8cfc0',2.4)+stroke('M288 312Q300 320 312 312',c,3.4)}),
  N('쥐돌이 물기','Toy mouse',{f:c=>stroke(cat,c,3.6)+stroke('M330 314C346 308 344 330 360 324','#b98a94',3)+shape('M268 316C268 302 288 298 302 300C322 302 334 310 332 318C330 326 272 328 268 316Z','#b9b3c4','#6d667c',2.6)+dot(296,300,6,'#e6b4bf',' stroke="#6d667c" stroke-width="2"')+dot(276,314,2,'#33283c')}),
  N('장미 물기','Rose',{f:c=>stroke('M262 306C286 316 314 316 348 300','#4c8a4a',4)+shape('M322 312C330 324 342 322 344 312Z','#5fa85a')+flower(254,302,19,'#e0245e','#a3123f','#a3123f')+stroke(cat,c,3.6)}),
  N('꾹 다문 입','Pressed',{f:c=>stroke('M300 287V291M286 294Q293 302 300 294Q307 302 314 294',c,3.6)+stroke('M276 290Q272 296 276 302M324 290Q328 296 324 302',c,2.4)}),N('빵 물기','Toast',{f:c=>shape('M268 298C264 288 278 284 286 288C296 284 306 284 314 288C324 284 336 290 330 300V330H270Z','#ffe2ad','#b0732e',3)+stroke('M284 304H314M284 316H308','#e8b56c',3)+stroke('M300 287V292',c,3.4)}),
  N('물결 입','Wobbly',{f:c=>stroke('M300 287V293M278 300Q284 292 290 300T302 300T314 300T324 298',c,3.4)}),N('냠냠','Munching',{f:(c,t)=>stroke(cat,c,3.6)+[[262,300],[338,302],[330,316],[272,318]].map(([x,y],i)=>dot(x,y,i%2?3:4,t)).join('')})
]
const W = (ko,en,f) => ({name:[ko,en],f:c=>both(f(c))})
export const WHISKERS = [
  W('곧은 수염','Straight',c=>stroke('M396 272L470 258M398 284H476M396 296L468 310',c,2.6)),W('짧은 수염','Short',c=>stroke('M400 276L440 270M400 290L440 294',c,3)),W('휘날리는 수염','Swept',c=>stroke('M394 274C424 260 450 246 480 246M396 286C430 280 458 276 488 282M394 298C424 302 450 312 474 326',c,2.4)),
  W('처진 수염','Drooping',c=>stroke('M394 276C424 272 450 282 466 304M394 288C420 290 440 302 452 324',c,2.8)),W('곱슬 수염','Curly',c=>stroke('M396 276C420 260 444 262 462 254C474 248 480 262 470 264M396 292C424 290 446 302 464 300C478 300 474 286 466 290',c,2.6)),W('위로 솟은 수염','Perky',c=>stroke('M394 270C420 256 440 236 452 212M396 282C430 272 456 256 474 238',c,2.6)),
  W('점 수염','Whisker dots',c=>dot(386,280,3.4,c)+dot(398,288,3.4,c)+dot(384,296,3.4,c)),{name:['없음','None'],f:()=>'',none:1},W('굵은 수염','Bold',c=>stroke('M398 274L462 262M398 292L462 300',c,5)),W('별 끝 수염','Star tips',c=>stroke('M396 274L460 260M398 290L462 298',c,2.6)+shape(star(468,257,9),c)+shape(star(470,299,9),c))
]
export const CHEEKS = [
  N('없음','None',{none:1}),N('발그레','Blushing',{f:c=>oval(404,296,24,14,c,' opacity=".6"')}),N('동그란 볼','Round',{f:c=>dot(404,296,17,c,' opacity=".75"')}),N('빗금','Hatching',{f:c=>stroke('M390 302L398 288M402 304L410 290M414 304L422 290',c,3.6)}),N('하트 볼','Hearts',{f:c=>shape(heart(404,294,15),c)}),N('별 볼','Stars',{f:c=>shape(star(404,295,17),c)}),
  N('빨간 볼 터치','Doll cheeks',{f:c=>dot(404,296,19,c)+dot(398,290,5,'#fff',' opacity=".7"')}),N('주근깨','Freckles',{f:c=>[[392,290],[404,286],[416,292],[398,300],[410,302]].map(([x,y])=>dot(x,y,3,c)).join('')}),N('꽃 볼','Flowers',{f:c=>flower(404,295,18,c,'#ffe27a')}),N('소용돌이 볼','Swirls',{f:c=>stroke('M404 297C408 293 402 289 398 293C393 300 402 307 410 303C420 296 412 282 400 283',c,3.6)})
]
const S = (ko,en,f) => ({name:[ko,en],f})
export const MARKS = [
  {name:['없음','None'],none:1},S('이마 하트','Forehead heart',c=>shape(heart(300,164,16),c)),S('이마 별','Forehead star',c=>shape(star(300,164,19),c)),S('초승달','Crescent',c=>shape('M308 142A22 22 0 1 0 322 176A18 18 0 0 1 308 142Z',c)),
  S('복점','Lucky mole',c=>dot(362,300,4.6,c)),S('눈 밑 점','Tear mole',c=>dot(386,282,4.4,c)),S('반창고','Bandage',c=>place(shape('M-20 -8H20C26 -8 26 8 20 8H-20C-26 8 -26 -8 -20 -8Z',c,shade(c,.7),2)+shape('M-8 -8H8V8H-8Z',lite(c,.4))+dot(-3,-3,1.4,shade(c,.8))+dot(3,3,1.4,shade(c,.8)),392,200,-24)),
  S('밥풀','Rice grains',()=>oval(338,304,6,4,'#fffdf4',' stroke="#c9bfa8" stroke-width="1.8" transform="rotate(20 338 304)"')+oval(262,310,6,4,'#fffdf4',' stroke="#c9bfa8" stroke-width="1.8" transform="rotate(-30 262 310)"')),S('콧잔등 반창고','Nose strip',c=>shape('M276 252H324C330 252 330 264 324 264H276C270 264 270 252 276 252Z',c,shade(c,.7),2)+shape('M292 252H308V264H292Z',lite(c,.4))),
  S('눈가 별','Star by the eye',c=>shape(star(408,214,13),c)+shape(star(428,232,8),c)),S('전사 줄','War stripes',c=>both(stroke('M388 286L424 280M390 300L424 298',c,6))),S('무지개','Rainbow',()=>['#ff8f9c','#ffd66e','#8fd39a','#8fb8ff'].map((c,i)=>stroke(`M${386+i*4} 306A${20-i*4} ${20-i*4} 0 0 1 ${426-i*4} 306`,c,4)).join('')),
  S('음표','Music note',c=>stroke('M396 312V286L414 281V306',c,3.6)+oval(391,312,6,4.6,c)+oval(409,306,6,4.6,c)),S('물방울','Droplets',c=>shape('M402 200C410 212 414 218 414 224A12 12 0 0 1 390 224C390 218 394 212 402 200Z',c,shade(c,.6),2)+oval(398,224,3,5,'#fff',' opacity=".8"')),
  S('연지 곤지','Bridal dots',c=>dot(300,166,11,c)+both(dot(404,300,11,c))),S('나비','Butterfly',c=>place(shape('M0 0C-8 -18 -26 -16 -22 -2C-20 8 -8 8 0 0ZM0 0C8 -18 26 -16 22 -2C20 8 8 8 0 0ZM0 2C-6 6 -14 14 -8 18C-2 20 0 10 0 2ZM0 2C6 6 14 14 8 18C2 20 0 10 0 2Z',c,shade(c,.7),1.8)+stroke('M0 -4V14',shade(c,1),2.4),398,206,16)),
  S('왕 글자','Tiger king',c=>stroke('M282 146H318M286 160H314M280 174H320M300 146V174',c,5)),S('얼굴 물감','Paint smudges',c=>shape('M372 196C384 186 410 190 414 202C404 206 380 208 372 196Z',c,null,0,' opacity=".85"')+shape('M206 304C216 296 236 300 238 310C228 316 210 314 206 304Z',lite(c,.3))),S('보석','Gems',c=>[[300,160,9],[284,168,6],[316,168,6]].map(([x,y,r])=>shape(`M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z`,c,lite(c,.6),2)).join(''))
]
const L = (ko,en,f) => ({name:[ko,en],f})
// Hair on top of the head, between the ears. c and e are its two colors.
export const TUFTS = [
  {name:['없음','None'],none:1},L('세 가닥','Three hairs',(c)=>stroke('M300 124C296 104 286 92 272 88M302 122C302 100 304 86 312 76M306 124C314 108 326 100 340 100',rim(c),6)+stroke('M300 124C296 104 286 92 272 88M302 122C302 100 304 86 312 76M306 124C314 108 326 100 340 100',c,3)),
  L('앞머리','Fringe',(c)=>shape('M196 164C214 116 262 102 300 102C338 102 386 116 404 164C388 158 378 172 372 184C362 168 350 170 342 186C332 170 316 168 304 188C292 170 276 170 264 186C254 168 242 170 232 184C224 170 212 158 196 164Z',c,rim(c),3)+stroke('M300 110C296 126 294 140 292 152M340 116C344 130 346 142 346 152M260 116C254 128 252 140 252 152',shade(c,.6),2.4)),
  L('가르마','Side part',(c)=>shape('M268 104C318 96 382 112 414 170C420 190 416 206 412 218C404 188 380 168 344 162C312 156 284 140 268 104Z',c,rim(c),3)+shape('M272 104C236 106 204 124 190 166C186 184 188 196 192 206C200 178 222 158 246 150C264 142 274 124 272 104Z',c,rim(c),3)+stroke('M300 118C330 126 366 140 388 162M250 120C230 130 214 146 206 164',shade(c,.6),2.4)),
  L('모히칸','Mohawk',(c,e)=>shape('M276 146C264 118 266 92 280 66C284 78 288 84 292 86C292 66 300 48 316 36C314 54 318 64 326 72C332 66 338 62 344 62C336 88 338 116 324 146Z',c,rim(c),3)+shape('M288 142C282 122 284 106 294 92C300 104 310 102 318 90C322 110 318 128 312 142Z',e)),
  L('뽀글 머리','Curly mop',(c)=>[[226,146,30],[262,122,32],[300,112,34],[338,122,32],[374,146,30],[280,150,26],[322,150,26]].map(([x,y,r])=>dot(x,y,r,c,` stroke="${rim(c)}" stroke-width="6"`)).join('')+[[226,146,28],[262,122,30],[300,112,32],[338,122,30],[374,146,28],[280,148,26],[322,148,26],[300,136,30]].map(([x,y,r])=>dot(x,y,r,c)).join('')+[[256,120],[300,108],[344,120],[284,146],[322,146]].map(([x,y])=>stroke(`M${x-9} ${y}A9 9 0 1 1 ${x+6} ${y+7}`,shade(c,.6),2.4)).join('')),
  L('사과 머리','Top knot',(c,e)=>shape('M284 116C262 104 250 80 256 58C268 66 276 72 282 82C280 60 288 42 302 30C314 42 320 62 318 82C326 72 334 66 346 60C350 82 338 106 316 116Z',c,rim(c),3)+shape('M276 108C290 116 310 116 324 108L326 122C310 130 290 130 274 122Z',e,rim(e),2.6)+dot(300,117,8,lite(e,.4),` stroke="${rim(e)}" stroke-width="2.2"`)),
  L('양갈래','Pigtails',(c,e)=>both(shape('M394 150C424 128 462 130 480 152C500 178 494 222 478 244C474 230 468 224 458 220C458 234 452 244 442 250C440 212 424 180 394 170Z',c,rim(c),3)+dot(400,158,12,e,` stroke="${rim(e)}" stroke-width="2.6"`))),
  L('리젠트','Pompadour',(c)=>shape('M202 158C190 118 226 74 292 70C352 66 408 88 404 132C402 152 380 160 350 152C376 142 378 120 356 114C320 104 260 118 236 160Z',c,rim(c),3)+stroke('M222 140C234 106 274 90 326 90C356 90 380 100 386 118',shade(c,.6),3)),
  L('바가지 머리','Bowl cut',(c)=>shape('M172 204C168 138 226 98 300 98C374 98 432 138 428 204C420 190 410 184 396 184H204C190 184 180 190 172 204Z',c,rim(c),3)+stroke('M236 118C224 136 218 156 216 174M300 106V176M364 118C376 136 382 156 384 174',shade(c,.6),2.4)),
  L('하트 컬','Heart curl',(c)=>shape(heart(300,96,34),c,rim(c),3)+oval(286,84,7,5,lite(c,.5),' transform="rotate(-30 286 84)"')),L('솜뭉치','Cotton puff',(c)=>shape('M258 128C240 122 242 98 260 96C260 76 286 68 298 82C308 66 334 72 338 92C358 92 362 118 344 126C330 140 272 140 258 128Z',c,rim(c),3)+stroke('M272 108Q280 100 288 106M306 102Q316 94 324 104',shade(c,.6),2.4)),
  L('긴 앞머리','Side sweep',(c)=>shape('M232 110C292 88 380 104 412 160C430 196 430 236 420 262C412 236 400 218 380 206C330 196 262 176 232 110Z',c,rim(c),3)+stroke('M268 120C300 150 352 166 392 184M300 112C338 126 376 144 402 178',shade(c,.6),2.4)),
  L('삐죽 머리','Spikes',(c,e)=>shape('M206 158L196 106L236 122L238 70L278 104L300 44L322 104L362 70L364 122L404 106L394 158C340 132 260 132 206 158Z',c,rim(c),3)+shape('M286 82L300 44L314 82ZM232 92L238 70L256 86ZM344 86L362 70L368 92Z',e)),
  L('땋은 머리','Braids',(c,e)=>both([0,1,2,3].map(i=>oval(438+i*5,196+i*26,16-i*1.6,17,c,` stroke="${rim(c)}" stroke-width="3"`)).join('')+shape('M448 286C444 304 450 316 456 324C464 314 466 300 462 286Z',c,rim(c),2.6)+shape('M444 280H468V292H444Z',e,rim(e),2.4))+shape('M196 168C214 116 262 102 300 102C338 102 386 116 404 168C372 134 330 128 300 150C270 128 228 134 196 168Z',c,rim(c),3))
]

// hooded: a hood lies over the whiskers, so they end where the head does.
export function features(look, id, hooded=false) {
  const c=ink(look), eyeAt=62, e=EYES[look.eye], p=PUPILS[look.iris], lashC=apart(look.lashA,look.furA), whisker=WHISKERS[look.whisker].f(look.whiskerA), k=lum(look.furA)<.3?'#120b10':DARK
  const one=(e,s)=>{ const i=s>0?look.eyeR:look.eyeL, cid=id+'eye'+(s>0?'r':'l')
    if (e.f) return e.f(c,i)
    // The pupil keeps its own side up: only the opening is mirrored, not what is inside it.
    const inside=`<g${s<0?' transform="scale(-1 1)"':''}>${shape('M-44 -44H44V44H-44Z',i)}${shape('M-44 -44H44V-12Q0 -26 -44 -12Z',shade(i,.75),null,0,' opacity=".55"')}${e.small?`<g transform="scale(.6)">${p.f(i)}</g>`:p.f(i)}${dot(-9,-12,e.glow?9:7,'#fff')}${dot(9,10,e.glow?5:3.4,'#fff',' opacity=".9"')}${e.glow?oval(0,22,15,6,lite(i,.55),' opacity=".7"'):''}</g>`
    return `<clipPath id="${cid}"><path d="${e.d}"/></clipPath>`+shape(e.d,i,k,5)+`<g clip-path="url(#${cid})">${inside}</g>`+stroke(e.lid,k,6.4)+(e.tear?shape('M22 26C30 38 34 44 34 50A10 10 0 0 1 14 50C14 44 18 38 22 26Z','#a9dcff','#5fa9de',2)+dot(20,48,2.6,'#fff'):'') }
  const put=(f,x,y)=>`<g transform="translate(${CX+x} ${y})">${f(1)}</g><g transform="translate(${CX-x} ${y}) scale(-1 1)">${f(-1)}</g>`
  const lash=LASHES[look.lash], brow=BROWS[look.brow], cheek=CHEEKS[look.cheek], mark=MARKS[look.mark]
  const eyes=put(s=>one(s<0&&e.l!=null?EYES[e.l]:e,s)+(lash.f?.(lashC)??''),eyeAt,240)
  return (cheek.f?both(cheek.f(look.blush)):'')+(hooded?`<g clip-path="url(#${id}head)">${whisker}</g>`:whisker)+eyes+(brow.f?put(()=>brow.f(apart(look.browA,look.furA)),eyeAt-2,192):'')+MOUTHS[look.mouth].f(c,look.tongue)+NOSES[look.nose].f(look.noseA)+(mark.f?.(look.markA)??'')
}
export const tuft = look => TUFTS[look.tuft].f?.(look.tuftA,look.tuftB)??''
