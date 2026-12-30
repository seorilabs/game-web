// Lizard clothes. The body is a pear with short legs, so every piece measures itself against wide(y) and the pose skeleton.
import {CX,shape,stroke,half,dot,oval,through,pt,n,both,star,heart,sparkle,flower,bow,frill,rect,place,union,both0} from '../closet/shape.mjs'
import {line,shade,lite,mix,crease,lum} from '../closet/color.mjs'
import {cloth,skirt,drawSleeve,SLEEVES as SHARED} from '../closet/tailor.mjs'
import {N,NONE,wide,foot,LEGW,GOLD,SILVER,LEAF} from './body.mjs'

// The first 24 sleeves come from the shared pattern book. The number is fixed so share codes never shift.
export const SLEEVES=SHARED.slice(0,24)
const FIT={tip:[62,445],pit:[66,519],over:[[63,443],[70,527]],wide:1.27}
const none=()=>''
const pearl=(x,y,r=4,c='#fff')=>dot(x,y,r,c,` stroke="${line(c)}" stroke-width="1.5"`)
const button=(x,y,c,r=4.4)=>dot(x,y,r,c,` stroke="${line(c)}" stroke-width="1.7"`)+dot(x-r*.3,y-r*.3,r*.26,'#fff')
const text=(s,x,y,size,c,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="${size}" fill="${c}"${extra}>${s}</text>`
const leaf=(x,y,a,s,c)=>place(shape('M0 0C-13 -12 -12 -34 0 -46C12 -34 13 -12 0 0Z',c,line(c),2.1)+stroke('M0 -2V-36M0 -14l-6 -7M0 -14l6 -7M0 -24l-5 -6M0 -24l5 -6',crease(c),1.6),x,y,a,s)

// ---------- collars ----------
// The chin covers everything above y 434, so a neckline lives between there and the chest.
const crew=[['M',0,460],['C',24,460,40,450,47,436]], vee=[['M',0,494],['L',48,436]], deep=[['M',0,508],['C',14,486,34,462,48,436]]
const wings=(c,k=0)=>both(shape(`M300 ${464+k}L345 436Q362 442 372 456L${346+k} ${494+k}Z`,c,line(c),2.5))
const C=(ko,en,neck,over=none,o={})=>N(ko,en,{neck,over,...o})
export const COLLARS=[
  C('라운드','Crew neck',crew,(g,a,b)=>stroke('M252 437C260 452 276 460 300 460C324 460 340 452 348 437',b,6)),
  C('깊은 라운드','Scoop neck',[['M',0,486],['C',32,486,50,466,53,438]],(g,a,b)=>stroke('M247 439C250 468 268 486 300 486C332 486 350 468 353 439',b,4.4)),
  C('브이넥','V-neck',vee,(g,a,b)=>stroke('M251 438L300 495L349 438',b,6)),
  C('스퀘어넥','Square neck',[['M',0,474],['L',46,472],['L',49,438]],(g,a,b)=>stroke('M251 440L254 472Q300 476 346 472L349 440',b,4.8)),
  C('하트넥','Sweetheart',[['M',0,484],['C',8,464,40,460,50,474],['L',52,438]],(g,a,b)=>stroke('M250 474C260 460 292 464 300 484C308 464 340 460 350 474',b,4.6)),
  C('터틀넥','Turtleneck',crew,(g,a)=>cloth(g,'M250 424Q300 436 350 424C350 444 354 452 362 458Q336 480 300 480Q264 480 238 458C246 452 250 444 250 424Z',a,a,{folds:'M252 446Q300 460 348 446M250 458Q300 472 350 458'})),
  C('차이나 카라','Mandarin',crew,(g,a,b)=>both(shape('M303 472L306 448Q332 444 346 428L356 446Q336 466 303 472Z',b,line(b),2.4))+button(300,482,b)),
  C('셔츠 카라','Shirt collar',deep,(g,a,b)=>wings(b)),
  C('둥근 카라','Peter Pan',crew,(g,a,b)=>both(shape('M300 462C318 460 338 450 347 434C366 440 376 454 370 472C360 496 312 498 300 462Z',b,line(b),2.5))),
  C('세일러 카라','Sailor',vee,(g,a,b)=>both(shape('M300 500L346 435C364 440 382 446 386 458L382 494C358 506 322 506 300 500Z',b,line(b),2.5)+stroke('M308 494C332 496 356 494 374 487L378 461',lite(b,.85),2.6))+bow(300,506,21,'#e8456b',line('#e8456b'),shade('#e8456b',.3))),
  C('리본 블라우스','Pussy bow',crew,(g,a,b)=>wings(b,-4)+bow(300,478,28,b,line(b),crease(b))),
  C('넥타이','Necktie',deep,(g,a,b)=>shape('M290 470H310L316 484L307 492L322 566L300 588L278 566L293 492L284 484Z',b,line(b),2.5)+stroke('M289 528L313 512M286 552L318 532',lite(b,.5),4,' opacity=".7"')+wings('#ffffff')),
  C('러플','Ruffle',crew,(g,a,b)=>[486,468,452].map((y,i)=>shape(`M${246+i*4} ${y-16}Q300 ${y-6} ${354-i*4} ${y-16}L${362-i*3} ${y+2}${frill(362-i*3,238+i*3,y+2,7,8,9)}Z`,b,line(b),2.2)).join('')),
  C('홀터넥','Halter',[['M',0,444],['C',14,444,26,440,34,434]],(g,a,b)=>shape('M264 428Q300 444 336 428V444Q300 460 264 444Z',b,line(b),2.4),{halter:1}),
  C('퍼 카라','Fur collar',vee,(g,a,b)=>union([[-62,448,19],[-52,470,18],[-34,488,17],[-12,500,16],[62,448,19],[52,470,18],[34,488,17],[12,500,16]].map(([x,y,r])=>`M${CX+x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),lite(b,.3),line(b),2.2)+both(stroke('M356 444l7 7M344 472l6 6M326 490l5 6',crease(b),2))),
  C('레이스 요크','Lace yoke',crew,(g,a,b)=>`<g opacity=".85">${shape('M250 437C258 456 278 464 300 464C322 464 342 456 350 437L380 452C382 474 378 490 370 500'+frill(370,230,500,7,10,14)+'C222 490 218 474 220 452Z',lite(b,.55),line(b),2)}</g>`+[...Array(9).keys()].map(i=>dot(240+i*15,484+(i-4)**2*-.7+6,2.7,b)).join('')),
  C('한복 깃','Hanbok collar',[['M',6,506],['L',48,436]],(g,a,b)=>shape('M348 432L368 442L308 520L250 556L240 530L292 502Z',b,line(b),2.5)+shape('M252 432L232 442L280 500L300 482Z',b,line(b),2.5)+shape('M345 434L355 439L298 506L287 502Z','#fff','#b9aec4',1.8)+shape('M255 434L245 439L286 486L295 478Z','#fff','#b9aec4',1.8)),
  C('나비넥타이','Bow tie',deep,(g,a,b)=>wings('#ffffff')+bow(300,472,22,b,line(b),crease(b),false)),
  C('나뭇잎 깃','Leaf collar',crew,(g,a,b)=>[[-58,452,118],[58,452,-118],[-38,466,150],[38,466,-150],[0,466,180]].map(([x,y,r])=>leaf(300+x,y,r,.95,b)).join('')+dot(300,464,6,GOLD,` stroke="${line(GOLD)}" stroke-width="1.8"`)),
  C('비늘 깃','Scale collar',crew,(g,a,b)=>[[488,3],[471,4],[455,4]].map(([y,k])=>[...Array(k*2-1).keys()].map(i=>{ const x=(i-k+1)*22; return shape(`M${n(CX+x-12)} ${n(y-14-x*x*.004)}h24q2 20 -12 26q-14 -6 -12 -26Z`,(i+k)%2?b:lite(b,.35),line(b),1.8) }).join('')).join('')),
  C('턱받이','Bib',crew,(g,a,b)=>shape('M254 440Q300 474 346 440C372 478 354 548 300 548C246 548 228 478 254 440Z',b,line(b),2.5)+stroke('M250 468C240 510 266 538 300 538C334 538 360 510 350 468',lite(b,.7),2.4,' stroke-dasharray="6 5"')+shape(heart(300,506,13),a,line(a),2)),
  C('꽃목걸이 깃','Garland collar',crew,(g,a,b)=>[[-60,448],[-48,470],[-28,486],[0,493],[28,486],[48,470],[60,448]].map(([x,y],i)=>flower(300+x,y,15,i%2?a===b?lite(b,.4):lite(b,.45):b,GOLD,line(b))).join(''))
]

// ---------- bodies ----------
// Right side of a garment between two heights, e outside the skin.
const edge=(y0,y1,e,flare=0)=>[...Array(6).keys()].map(i=>{ const u=i/5, y=y0+(y1-y0)*u; return [wide(y)+e+flare*u*u,y] })
const smooth=p=>p.slice(1,-1).map((q,i)=>['Q',...q,...(i===p.length-3?p[i+2]:[(q[0]+p[i+2][0])/2,(q[1]+p[i+2][1])/2])])
function bodice(neck, y1, e, {arm='full',hem='flat',flare=0}={}) {
  const out=[]
  if (arm==='tube') out.push(['M',0,486],['C',26,478,62,480,wide(494)+e,494],...smooth(edge(494,y1,e,flare)))
  else {
    out.push(...neck)
    const [tx]=neck.at(-1).slice(-2)
    if (arm==='halter') out.push(['C',44,452,62,486,wide(526)+e,526],...smooth(edge(526,y1,e,flare)))
    else if (arm==='tank') out.push(['L',Math.max(tx+13,62),444],['C',66,472,76,502,wide(526)+e,526],...smooth(edge(526,y1,e,flare)))
    else out.push(['C',58+e*.4,440,68+e*.7,448,76+e,464],...smooth(edge(464,y1,e,flare)))
  }
  const w=wide(y1)+e+flare
  if (hem==='point') out.push(['Q',w*.55,y1+12,0,y1+34])
  else if (hem==='curve') out.push(['C',w*.75,y1+20,w*.4,y1+20,0,y1+17])
  else out.push(['Q',w*.55,y1+11,0,y1+11])
  return half(out)
}
const foldsOf=(y1,e)=>`M${n(300+wide(500)+e)} 516Q${n(300+wide(500)-8)} 528 ${n(300+wide(500)-26)} 532M${n(300-wide(500)-e)} 516Q${n(300-wide(500)+8)} 528 ${n(300-wide(500)+26)} 532`+(y1>580?[1,-1].map(s=>`M${n(CX+s*(wide(y1)*.72+e))} ${y1+4}Q${n(CX+s*wide(y1)*.66)} ${y1-22} ${n(CX+s*wide(y1)*.46)} ${y1-38}`).join(''):'')
const band=(y,h,c,e=4,w=wide(y)+e,w2=wide(y+h)+e)=>shape(`M${n(CX-w)} ${y}Q300 ${y+20} ${n(CX+w)} ${y}L${n(CX+w2)} ${y+h}Q300 ${y+h+20} ${n(CX-w2)} ${y+h}Z`,c,line(c),2.4)
const ribs=(y,h,c,e=4)=>stroke([-.84,-.63,-.42,-.21,0,.21,.42,.63,.84].map(u=>`M${n(CX+(wide(y)+e)*u)} ${n(y+3+10*(1-u*u))}v${h-3}`).join(''),crease(c),1.8)
const rows=(from,to,step,f)=>{ let s=''; for (let y=from;y<to;y+=step) s+=f(y); return s }
const knit=(y1,e)=>rows(506,y1-14,26,y=>`M${n(CX-wide(y)-e+8)} ${y}Q300 ${y+15} ${n(CX+wide(y)+e-8)} ${y}`)
const buckle=(y=626,c=GOLD)=>shape(rect(284,y,32,22,5),'none',line(c),7)+shape(rect(284,y,32,22,5),'none',c,3.8)
const lacing=(c,y0=500,k=5)=>stroke([...Array(k).keys()].map(i=>`M286 ${y0+i*17}L314 ${y0+15+i*17}M314 ${y0+i*17}L286 ${y0+15+i*17}`).join(''),c,3)

// ---------- bottoms ----------
const legW=(a,b,k=1)=>t=>a+(b-a)*Math.max(0,Math.min(1,t))**k
const hips=(y0,e)=>half([['M',0,y0+10],['L',wide(y0)+e,y0],...smooth(edge(y0,690,e)),['C',90,712,54,725,0,725]])
function pants(g,o,fill,a,b) {
  const {t1=.9,w,cuff,y0=606,e=4}=o, sk=g.sk, legs=[1,-1].map(s=>sk[s].leg.path(w,-.05,t1,{steps:14})), hip=hips(y0,e)
  let out=union([...legs,hip],fill,line(a),2.6)
  out+=legs.map((d,i)=>{ const s=i?-1:1, k=sk[s].leg
    return cloth(g,d,fill,a,{w:0,dim:.16,folds:o.folds===0?'':[.62,.8].filter(t=>t<t1-.06).map(t=>`M${pt(...k.side(t,s*w(t/t1)*.95))}Q${pt(...k.side(t+.05,s*w(t/t1)*.5))} ${pt(...k.side(t+.02,s*w(t/t1)*.1))}`).join('')}) }).join('')
  out+=cloth(g,hip,fill,a,{w:0,dim:.14,extra:o.on??''})+stroke('M300 690V724',line(a),2.4)+(o.fly===0?'':stroke('M300 634V690Q290 688 289 674V636',crease(a),2.1))
  for (const s of [1,-1]) { const k=sk[s].leg, q=k.at(t1)
    if (cuff) out+=shape(k.band(cuff[0],t1-cuff[1]/k.total,cuff[1]),b,line(b),2.4)
    else if (o.open) out+=place(oval(0,0,4.4,w(1)-1.4,shade(a,.45)),q.x,q.y,q.angle)
    out+=o.each?.(s,k)??'' }
  return out+(o.waist===0?'':band(y0-4,15,o.belt??a,e+1))+(o.after?.()??'')
}
const Bt=(ko,en,f,o={})=>N(ko,en,{f,...o})
// A skirt hangs from the widest part of the belly. s: length and width, h: waistband color and height.
const S=(ko,en,s,h={},after=none)=>{ const o={y0:604,w0:113,sag:13,...s}; return Bt(ko,en,(g,f,a,b)=>skirt(g,o,f,a,b)+band(o.y0-6,h.h??14,h.a?a:b,5)+after(g,a,b,f),{skirt:1,wide:o}) }
const petals=(list,f)=>list.map((v,i)=>f(v,i)).join('')
export const BOTTOMS=[
  NONE,
  S('테니스 스커트','Tennis skirt',{y1:704,w1:158,style:'pleat',count:11},{a:1}),
  S('줄 플리츠','Trimmed pleats',{y1:712,w1:162,style:'pleat',count:13,trim:1}),
  S('A라인 치마','A-line skirt',{y1:708,w1:152}),
  S('프릴 층층','Tiered frills',{y1:716,w1:168,style:'tier'}),
  S('튀튀','Tutu',{y1:690,w1:184,style:'tutu'}),
  S('벌룬 스커트','Bubble skirt',{y1:712,w1:140,style:'bubble'}),
  S('랩 스커트','Wrap skirt',{y1:716,w1:154,style:'wrap'},{a:1},(g,a,b)=>bow(238,618,17,b,line(b),crease(b))),
  S('언밸런스','Asymmetric',{y1:686,w1:154,style:'drape'}),
  S('롱 스커트','Long skirt',{y1:752,w1:160,sag:15}),
  S('허리치마','Hanbok wrap skirt',{y0:560,w0:109,y1:748,w1:168,style:'pleat',count:17},{h:24},(g,a,b)=>stroke('M338 580C350 620 344 668 354 706M346 582C362 622 360 668 372 716',line(b),10)+stroke('M338 580C350 620 344 668 354 706M346 582C362 622 360 668 372 716',b,6)),
  Bt('훌라 치마','Hula skirt',(g,f,a,b)=>petals([...Array(23).keys()],(i)=>{ const u=(i-11)/11, x=u*112, k=Math.abs(i%3-1)*8; return shape(`M${n(300+x-8)} 610L${n(300+x+8)} 610L${n(300+u*158+7)} ${n(716+k-u*u*12)}L${n(300+u*158-7)} ${n(726+k-u*u*12)}Z`,i%2?f:shade(a,.12),line(a),1.9) })+band(598,16,b,5)+petals([-96,-64,-32,0,32,64,96],(x,i)=>flower(300+x,615+9*(1-(x/100)**2),12,i%2?lite(b,.45):b,GOLD,line(b))),{skirt:1}),
  Bt('나뭇잎 치마','Leaf skirt',(g,f,a,b)=>[[-108,28],[-72,18],[-36,9],[0,0],[36,-9],[72,-18],[108,-28]].map(([x,r])=>leaf(300+x,610,180+r*.9,2.35,b)).join('')+[[-90,24],[-54,13],[-18,4],[18,-4],[54,-13],[90,-24]].map(([x,r])=>leaf(300+x,604,180+r*.9,2.05,a)).join('')+band(596,14,b,5),{skirt:1}),
  Bt('꽃잎 치마','Petal skirt',(g,f,a,b)=>[[-104,31],[104,-31],[-62,16],[62,-16],[0,0]].map(([x,r],i)=>place(cloth(g,'M-34 -4C-62 40 -46 100 0 116C46 100 62 40 34 -4Z',i%2?f:lite(a,.2),a,{folds:'M0 12V88M-16 20Q-26 52 -18 80M16 20Q26 52 18 80'}),300+x*.86,606,r)).join('')+band(596,16,b,5)+flower(300,614,17,b,GOLD,line(b)),{skirt:1}),
  Bt('알껍데기 바지','Eggshell shorts',(g,f,a,b)=>cloth(g,`M184 640L200 610L218 634L238 602L262 636L284 606L306 636L328 604L350 634L372 604L396 634L414 612L416 640C424 700 372 730 300 730C228 730 176 700 184 640Z`,f,a,{extra:petals([[220,668,10],[262,700,7],[340,660,8],[386,690,11],[300,672,6]],([x,y,r])=>oval(x,y,r,r*.8,b,' opacity=".55"'))+stroke('M230 640l12 18l-8 14l14 16',crease(a),2.4)})),
  Bt('블루머','Bloomers',(g,f,a,b)=>pants(g,{t1:.62,w:u=>43+3*Math.sin(u*3),e:7,cuff:[45,10],fly:0,belt:b,each:(s,k)=>{ const p=k.at(.58); return bow(p.x,p.y,11,b,line(b),crease(b),false) }},f,a,b)),
  Bt('반바지','Shorts',(g,f,a,b)=>pants(g,{t1:.66,w:legW(38,40),open:1},f,a,b)),
  Bt('농구 반바지','Basketball shorts',(g,f,a,b)=>pants(g,{t1:.78,w:legW(39,43),e:6,fly:0,on:both(stroke('M404 604Q410 660 386 724',b,9)),belt:b},f,a,b)+stroke('M294 620Q290 640 292 652M306 620Q310 642 308 656',lite(b,.4),3.6)),
  Bt('슬랙스','Slacks',(g,f,a,b)=>pants(g,{t1:.95,w:legW(37,33),belt:b,each:(s,k)=>stroke(through([.4,.6,.8,.93].map(t=>k.side(t,0))),crease(a),1.8,' opacity=".7"')},f,a,b)+buckle(612,SILVER),{long:1}),
  Bt('와이드 팬츠','Wide leg',(g,f,a,b)=>pants(g,{t1:1.02,w:legW(38,45),open:1},f,a,b),{long:1}),
  Bt('조거 팬츠','Joggers',(g,f,a,b)=>pants(g,{t1:.95,w:t=>38+3*Math.sin(t*3),cuff:[31,10],fly:0},f,a,b)+stroke('M293 620Q288 642 290 656M307 620Q312 644 309 660',lite(b,.4),3.8),{long:1}),
  Bt('카고 팬츠','Cargo pants',(g,f,a,b)=>pants(g,{t1:.95,w:t=>39-2*t,cuff:[36,8],after:()=>both(shape(rect(366,664,38,40,5),a,line(a),2.3)+shape(rect(363,658,44,14,4),shade(a,.12),line(a),2.2)+dot(385,666,2.8,b))},f,a,b),{long:1}),
  Bt('나팔바지','Bell bottoms',(g,f,a,b)=>pants(g,{t1:1.03,w:t=>36+13*Math.max(0,t-.3)**1.3,open:1,belt:b},f,a,b)+buckle(612),{long:1}),
  Bt('멜빵바지','Overalls',(g,f,a,b)=>pants(g,{t1:.9,w:legW(38,37),cuff:[39,9],waist:0,y0:590,fly:0,after:()=>both(stroke('M346 522L352 440',line(a),15)+stroke('M346 522L352 440',a,10))+cloth(g,'M248 512Q300 526 352 512L372 598Q300 616 228 598Z',f,a)+shape(rect(276,540,48,38,8),a,line(a),2.3)+stroke('M280 548H320',crease(a),2,' stroke-dasharray="5 4"')+both(button(345,524,GOLD,5.6)+stroke('M330 640Q356 652 396 640',lite(b,.2),2.2,' stroke-dasharray="6 5"'))},f,a,b),{bib:1}),
  Bt('찢어진 청바지','Ripped jeans',(g,f,a,b)=>pants(g,{t1:.95,w:legW(38,37),cuff:[37,9],each:(s,k)=>{ const p=k.at(.6); return place(shape('M-17 -7L15 -9L18 6L-14 8Z',g.look.skinA,line(a),1.8)+stroke('M-15 -2L16 -4M-13 4L16 1','#fff',2),p.x,p.y,s*5) }},f,a,b)+both(stroke('M330 628Q352 646 392 636',lite(b,.2),2.2,' stroke-dasharray="6 5"')),{long:1}),
  Bt('레깅스','Leggings',(g,f,a,b)=>pants(g,{t1:.93,w:legW(36.5,31),folds:0,fly:0,on:both(stroke('M408 604Q412 664 384 730',b,8)),each:(s,k)=>stroke(through([.45,.6,.75,.92].map(t=>k.side(t,-s*24))),b,7)},f,a,b),{long:1}),
  Bt('호박 바지','Pumpkin pants',(g,f,a,b)=>pants(g,{t1:.7,w:u=>42+5*Math.sin(u*3),e:9,fly:0,cuff:[40,9],belt:b,on:stroke('M300 600V724M262 600Q244 664 262 724M338 600Q356 664 338 724M224 604Q200 660 222 716M376 604Q400 660 378 716',crease(a),2.4)},f,a,b)),
  Bt('바지 위 치마','Skirt over pants',(g,f,a,b)=>pants(g,{t1:.98,w:legW(37,38),open:1},b,b,a)+skirt(g,{y0:602,w0:113,y1:688,w1:150,style:'pleat',count:11},f,a,b)+band(596,14,a,5),{skirt:1}),
  Bt('작업 앞치마','Work apron',(g,f,a,b)=>cloth(g,'M218 604Q300 624 382 604C398 650 392 700 376 728Q300 744 224 728C208 700 202 650 218 604Z',f,a,{folds:'M300 650V736'})+shape(rect(258,646,84,36,6),a,line(a),2.3)+stroke('M262 654H338M300 648V680',crease(a),2.1,' stroke-dasharray="5 4"')+band(598,13,b,5)+both(stroke('M400 604q18 10 26 26',b,6)))
]

// ---------- tops, dresses and onesies ----------
const Tp=(ko,en,o)=>N(ko,en,{arm:'full',e:6,y1:640,...o})
const DR={y0:560,w0:112,sag:13}
const plate=(c,list)=>list.map(([x,y,w])=>shape(`M${300-x} ${y}Q300 ${y+12} ${300+x} ${y}L${300+x} ${y+w}Q300 ${y+w+12} ${300-x} ${y+w}Z`,c,line(c),2.2)).join('')
export const TOPS=[
  NONE,
  Tp('기본 티','Tee',{}),
  Tp('크롭 티','Crop tee',{y1:556}),
  Tp('박시 티','Oversized tee',{y1:676,e:15}),
  Tp('나시','Tank top',{y1:636,e:4,arm:'tank'}),
  Tp('크롭 나시','Crop tank',{y1:556,e:4,arm:'tank'}),
  Tp('튜브톱','Tube top',{y1:568,e:4,arm:'tube',over:(g,a,b)=>shape(`M${300-wide(488)-4} 488Q300 474 ${300+wide(488)+4} 488L${300+wide(502)+4} 502Q300 490 ${300-wide(502)-4} 502Z`,b,line(b),2.4)}),
  Tp('셔츠','Shirt',{y1:650,e:8,hem:'curve',over:(g,a,b)=>stroke('M291 508V664M309 508V664',crease(a),2)+[526,558,590,622].map(y=>button(300,y,b)).join('')}),
  Tp('폴로 셔츠','Polo shirt',{y1:638,e:7,over:(g,a,b)=>shape('M288 496H312V566Q300 572 288 566Z',b,line(b),2.2)+button(300,520,a)+button(300,546,a)+band(630,9,b,7)}),
  Tp('니트','Knit sweater',{y1:634,e:10,folds:knit,low:(g,a)=>band(626,17,a,11)+ribs(626,17,a,10)}),
  Tp('꽈배기 니트','Cable knit',{y1:636,e:11,low:(g,a)=>band(628,17,a,12)+ribs(628,17,a,11),over:(g,a)=>[-46,0,46].map(x=>stroke(rows(506,616,22,y=>`M${300+x-9} ${y}q18 11 0 22M${300+x+9} ${y}q-18 11 0 22`),crease(a),3)).join('')}),
  Tp('후드티','Hoodie',{y1:646,e:14,hood:1,low:(g,a)=>shape('M240 586H360L380 634Q300 652 220 634Z',a,line(a),2.5)+band(640,14,a,15),over:(g,a,b)=>hoodFront(a,b)}),
  Tp('코르셋','Corset',{y1:616,e:0,arm:'tube',hem:'point',loose:1,over:(g,a,b)=>stroke('M246 494Q232 560 246 636M354 494Q368 560 354 636M276 488V646M324 488V646',crease(a),2.4)+lacing(b,504,7)+stroke('M219 494C246 480 280 480 300 486C320 480 354 480 381 494',b,5.6)}),
  Tp('뷔스티에','Bustier',{y1:572,e:3,arm:'tank',over:(g,a,b)=>shape(`M${300-wide(566)-4} 564Q300 582 ${300+wide(566)+4} 564L${304+wide(580)} 578${frill(304+wide(580),296-wide(580),578,7,11,12)}Z`,b,line(b),2.3)+stroke('M262 500Q258 540 262 570M338 500Q342 540 338 570',crease(a),2.2)+lacing(b,500,4)}),
  Tp('페플럼','Peplum top',{y1:566,e:4,loose:1,over:(g,a,b,o,f)=>skirt(g,{y0:562,w0:110,y1:654,w1:148,sag:13},f,a,b)+band(556,14,b,5)}),
  Tp('랩 블라우스','Wrap blouse',{y1:630,e:7,over:(g,a,b)=>stroke('M348 438Q342 530 208 616M250 500Q300 540 398 546M248 526Q310 572 404 578',crease(a),2.6),low:(g,a,b)=>bow(222,616,19,b,line(b),crease(b))}),
  Tp('저고리','Jeogori',{y1:566,e:9,loose:1,over:(g,a,b)=>shape('M298 522C290 566 292 618 280 676L306 682C314 620 312 566 316 526Z',b,line(b),2.5)+shape('M308 524C326 560 324 602 340 644L360 634C346 594 344 556 324 520Z',b,line(b),2.5)+shape('M288 514Q308 506 332 520Q326 540 306 540Q288 532 288 514Z',b,line(b),2.5)}),
  Tp('축구 저지','Jersey',{y1:650,e:11,low:(g,a,b)=>band(642,9,b,12),over:(g,a,b)=>both(stroke(through([530,570,610,646].map(y=>[300+wide(y)-1,y])),b,6)+stroke(through([530,570,610,646].map(y=>[300+wide(y)-14,y])),b,6))}),
  Tp('니트 조끼','Knit vest',{y1:626,e:8,arm:'tank',folds:knit,shirt:1,low:(g,a,b)=>band(618,14,b,9)+ribs(618,14,b,8),over:(g,a,b)=>both(stroke('M362 446C366 478 378 504 404 524',b,7))}),
  Tp('시스루 레이어드','Sheer layer',{y1:640,e:8,sheer:1}),
  Tp('알로하 셔츠','Aloha shirt',{y1:644,e:11,over:(g,a,b)=>stroke('M300 508V654',crease(a),2.2)+[[232,560,17],[366,528,14],[352,616,18],[250,630,13],[270,510,11]].map(([x,y,r])=>flower(x,y,r,b,GOLD,line(b))+leaf(x+r,y+r*.5,130,.5,LEAF)).join('')+[536,572,608].map(y=>button(300,y,'#ffffff',3.8)).join('')}),
  Tp('도복','Dojo jacket',{y1:640,e:11,over:(g,a,b)=>shape('M344 438L362 446Q340 540 236 622L220 604Q320 530 344 438Z',lite(a,.5),line(a),2.4)+shape('M256 438L238 446Q250 490 288 532L304 514Q264 480 256 438Z',lite(a,.5),line(a),2.4)+band(604,17,b,12)+shape('M288 610L276 672L292 676L302 626L318 676L333 670L314 608Z',b,line(b),2.4)}),
  Tp('요리사 재킷','Chef jacket',{y1:648,e:10,over:(g,a,b)=>stroke('M322 498Q330 570 322 658',crease(a),2.4)+[520,552,584,616].map(y=>button(278,y,b)+button(312,y,b)).join('')+shape('M258 440Q300 480 342 440L334 474Q300 500 266 474Z',b,line(b),2.4)}),
  Tp('기사 갑옷','Knight armor',{y1:622,e:8,arm:'tank',over:(g,a,b)=>plate(a,[[wide(560)+8,560,22],[wide(592)+8,590,22]])+both(union(['M348 440C392 432 420 458 418 500C392 496 366 486 350 470Z'],a,line(a),2.6)+stroke('M362 454Q388 460 404 482',lite(a,.7),4))+shape('M300 484L330 500V528Q326 550 300 562Q274 550 270 528V500Z',b,line(b),2.4)+shape(star(300,524,14),GOLD,line(GOLD),1.8)}),
  Tp('탐험가 셔츠','Explorer shirt',{y1:642,e:9,over:(g,a,b)=>stroke('M300 508V652',crease(a),2.2)+both(shape(rect(322,530,46,42,5),a,line(a),2.3)+shape(rect(319,526,52,15,4),shade(a,.12),line(a),2.2)+dot(345,534,3,b))+band(606,15,b,10)+buckle(614)}),
  Tp('꿀벌 조끼','Bee vest',{y1:620,e:9,arm:'tank',over:(g,a,b)=>rows(520,620,38,y=>band(y,17,b,8))+both(shape(`M${300+wide(520)-4} 500c22 -22 54 -20 56 0c-2 18 -30 26 -56 14Z`,'#eaf6ff','#7a90a8',2.2,' opacity=".9"'))}),
  Tp('잎사귀 조끼','Leaf vest',{y1:606,e:7,arm:'tank',over:(g,a,b)=>[572,540,508,478].map((y,j)=>[-3,-2,-1,0,1,2,3].slice(j>2?1:0,j>2?-1:7).map(k=>{ const q=k+(j%2?.5:0); return Math.abs(q)>3?'':leaf(300+q*wide(y)*.31,y-10,180-q*6,1.35,(k+j)%3?a:b) }).join('')).join('')}),
  // One-piece looks
  Tp('A라인 원피스','A-line dress',{y1:566,e:4,dress:{...DR,y1:708,w1:158},over:(g,a,b)=>band(554,14,b,5)}),
  Tp('플레어 원피스','Skater dress',{y1:566,e:4,dress:{...DR,y1:692,w1:166,style:'pleat',count:13}}),
  Tp('튀튀 드레스','Tutu dress',{y1:570,e:2,arm:'tube',dress:{...DR,y0:566,y1:678,w1:188,style:'tutu'},over:(g,a,b)=>band(560,14,b,4)+both(stroke('M346 490L352 440',b,4.4))+shape(sparkle(262,526,13),'#fff')+shape(sparkle(338,540,10),'#fff')}),
  Tp('셔츠 원피스','Shirt dress',{y1:580,e:9,dress:{...DR,y0:574,w0:117,y1:706,w1:146},over:(g,a,b)=>stroke('M291 508V716M309 508V716',crease(a),2)+[524,552,606,638,670].map(y=>button(300,y,b)).join('')+band(568,15,b,10)}),
  Tp('멜빵 원피스','Pinafore',{y1:566,e:5,arm:'tank',shirt:1,dress:{...DR,y1:704,w1:158},over:(g,a,b)=>both(button(352,470,GOLD,5.4)+shape(rect(340,618,50,46,9),a,line(a),2.3)+stroke('M341 632H389',b,4))+band(554,14,b,6)}),
  Tp('롱 드레스','Evening gown',{y1:566,e:3,dress:{...DR,y1:756,w1:172,sag:16},over:(g,a,b)=>band(554,13,b,4)+shape(sparkle(360,640,14),'#fff')+shape(sparkle(238,690,11),'#fff')+shape(sparkle(286,620,8),'#fff')}),
  Tp('공주 드레스','Ball gown',{y1:566,e:2,dress:{...DR,y1:750,w1:204,style:'tier',tiers:4,sag:17},over:(g,a,b)=>band(554,14,b,4)+both([0,1,2].map(i=>bow(370+i*34,612+i*46,15,b,line(b),crease(b),false)).join(''))}),
  Tp('로리타 드레스','Lolita dress',{y1:566,e:3,dress:{...DR,y1:722,w1:186,style:'lolita',tiers:4},over:(g,a,b)=>lacing('#ffffff',500,3)+band(554,14,b,5)+bow(300,564,25,b,line(b),crease(b))}),
  Tp('한복 드레스','Hanbok dress',{y1:530,e:8,dress:{y0:520,w0:102,y1:752,w1:180,style:'pleat',count:19,sag:15,swap:1},over:(g,a,b)=>shape('M300 516C290 566 292 620 278 690L306 696C318 620 314 566 318 520Z',a,line(a),2.5)+shape('M308 518C330 558 328 606 346 658L366 648C350 602 346 552 324 514Z',a,line(a),2.5)+shape('M288 508Q308 500 332 514Q326 534 306 534Q288 526 288 508Z',a,line(a),2.5)}),
  Tp('치파오','Qipao',{y1:706,e:5,over:(g,a,b)=>stroke('M300 474Q318 500 372 506L396 540',b,5.4)+button(316,492,b)+button(348,503,b)+button(382,520,b)+stroke(`M${300-wide(700)-2} 700Q300 726 ${300+wide(700)+2} 700`,b,6)+stroke('M376 640L388 712',line(a),2.6)+flower(248,612,18,b,GOLD,line(b))+flower(272,642,12,lite(b,.4),GOLD,line(b))+stroke('M236 630Q226 660 240 690',b,3.6)}),
  Tp('꽃 요정 드레스','Blossom fairy dress',{y1:562,e:3,arm:'tube',dress:{...DR,y1:690,w1:150},petal:1,over:(g,a,b,o,f)=>[[-98,30],[98,-30],[-56,16],[56,-16],[0,0]].map(([x,r],i)=>place(cloth(g,'M-34 -4C-64 44 -50 116 0 134C50 116 64 44 34 -4Z',i%2?f:lite(a,.25),a,{folds:'M0 12V104M-17 22Q-28 60 -20 92M17 22Q28 60 20 92'}),300+x*.9,564,r)).join('')+band(552,15,b,4)+[-44,0,44].map(x=>flower(300+x,570,14,b,GOLD,line(b))).join('')}),
  Tp('마법사 로브','Wizard robe',{y1:606,e:12,dress:{y0:596,w0:120,y1:752,w1:168,sag:16},over:(g,a,b)=>band(594,18,b,13)+buckle(604)+[[246,556,14],[352,540,15],[232,672,14],[384,690,16],[312,660,10]].map(([x,y,r])=>shape(star(x,y,r),b,line(b),1.8)).join('')+shape('M296 706A18 18 0 1 0 314 730A15 15 0 0 1 296 706Z',b,line(b),1.8)+stroke('M134 752Q300 786 466 752',b,7)}),
  Tp('잠옷 원피스','Nightgown',{y1:600,e:11,dress:{y0:580,w0:119,y1:726,w1:152,sag:14},over:(g,a,b)=>shape(`M150 722Q300 750 450 722L452 734${frill(452,148,734,7,16,15)}Z`,b,line(b),2.2)+[528,556].map(y=>button(300,y,b)).join('')+[[238,610],[352,640],[270,680],[372,580]].map(([x,y])=>shape(`M${x-3} ${y-9}A10 10 0 1 0 ${x+9} ${y+5}A8 8 0 0 1 ${x-3} ${y-9}Z`,b)).join('')}),
  Tp('점프수트','Jumpsuit',{y1:626,e:7,suit:1,over:(g,a,b)=>stroke('M300 500V612',SILVER,4.4,' stroke-dasharray="3 2.4"')+band(606,16,b,8)+buckle(616)+both(shape(rect(324,536,40,34,5),a,line(a),2.2))}),
  Tp('공룡 우주복','Dino onesie',{y1:626,e:10,suit:1,hood:1,spikes:1,over:(g,a,b)=>shape('M300 500C346 506 370 560 368 620C366 676 340 700 300 702C260 700 234 676 232 620C230 560 254 506 300 500Z',b,line(b),2.4)+stroke('M250 552Q300 568 350 552M240 594Q300 612 360 594M240 636Q300 654 360 636',crease(b),2.4)}),
  Tp('우주복','Space suit',{y1:626,e:15,suit:1,over:(g,a,b)=>stroke('M250 442C258 466 278 478 300 478C322 478 342 466 350 442',line('#cfd6e6'),14)+stroke('M250 442C258 466 278 478 300 478C322 478 342 466 350 442','#cfd6e6',9)+shape(rect(252,528,96,62,10),'#eef2fb','#6d7388',2.5)+[['#ff6f7d',272],['#ffd34d',296],['#6fd58c',320]].map(([c,x])=>button(x,548,c,6.4)).join('')+shape(rect(264,564,72,16,5),'#223056','#101a38',2)+stroke('M270 572h12l5 -5l6 9l6 -4h30','#7fe0ff',2.2)+band(608,13,b,16)}),
  Tp('아기 롬퍼','Baby romper',{y1:626,e:7,suit:1,short:1,over:(g,a,b)=>[524,552,580].map(y=>button(300,y,b,5)).join('')+shape(`M212 500Q300 526 388 500L392 516${frill(392,208,516,7,11,16)}Z`,b,line(b),2.2)}),
  Tp('레트로 수영복','Retro swimsuit',{y1:626,e:4,arm:'tank',suit:1,short:1,over:(g,a,b)=>rows(516,690,34,y=>{ const w=wide(y)+3, z=wide(y+14)+3; return shape(`M${n(300-w)} ${y}Q300 ${y+14} ${n(300+w)} ${y}L${n(300+z)} ${y+14}Q300 ${y+28} ${n(300-z)} ${y+14}Z`,b) })}),
  Tp('치어리더','Cheer uniform',{y1:566,e:4,arm:'tank',dress:{...DR,y1:678,w1:156,style:'pleat',count:11,trim:1},over:(g,a,b)=>stroke('M216 516L300 556L384 516',b,11)+stroke('M214 536L300 576L386 536',lite(b,.7),4.4)}),
  Tp('산타 원피스','Santa dress',{y1:566,e:6,dress:{...DR,w0:114,y1:700,w1:160},over:(g,a,b)=>{ const puff=(list)=>union(list.map(([x,y,r])=>`M${n(x-r)} ${n(y)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),lite(b,.6),line(b),2); return puff([...Array(15).keys()].map(i=>{ const u=(i-7)/7; return [300+u*158,706+13*(1-u*u),13] }))+puff([500,520,540].map(y=>[300,y,11]))+band(552,17,'#33283a',7)+buckle(563) }}),
  Tp('우편 조끼','Postal vest',{y1:612,e:8,arm:'tank',shirt:1,over:(g,a,b)=>both(stroke('M252 440L300 494',b,8))+shape(rect(322,526,44,38,5),b,line(b),2.3)+stroke('M323 532l21 14l21 -14',line(b),2.4)+[528,560,592].map(y=>button(300,y,GOLD)).join('')})
]
function hoodFront(a,b) { return both(shape('M300 486C322 480 344 462 350 434C372 440 386 456 380 476C364 508 326 514 300 506Z',a,line(a),2.6))+stroke('M284 496Q278 530 282 552M316 496Q322 528 318 558',lite(b,.3),4.4)+dot(282,555,4,b)+dot(318,561,4,b) }
const hoodBack=a=>shape('M206 436C214 408 254 396 300 396C346 396 386 408 394 436Q300 490 206 436Z',shade(a,.24),line(a),2.8)

// ---------- prints and trims on the belly ----------
// Drawn around 0,0 inside a 90×90 box, so a crop top shows the same print smaller.
const D=(ko,en,f,o={})=>N(ko,en,{f,...o})
const ink=b=>` stroke="${line(b)}" stroke-width="2"`
export const DECOS=[
  NONE,
  D('단추 한 줄','Buttons',b=>[-34,0,34].map(y=>button(0,y,b,5.6)).join('')),
  D('단추 두 줄','Double buttons',b=>both0([-34,0,34].map(y=>button(24,y,b,5.2)).join(''))),
  D('큰 리본','Big bow',b=>bow(0,-10,36,b,line(b),crease(b))),
  D('리본 세 개','Bow ladder',b=>[-36,-4,28].map((y,i)=>bow(0,y,20-i*2,b,line(b),crease(b),false)).join('')),
  D('하트 프린트','Heart print',b=>shape(heart(0,0,31),b,line(b),2.4)+oval(-17,-11,6,8,'#fff',' opacity=".65"')),
  D('별 프린트','Star print',b=>shape(star(0,2,38),b,line(b),2.4)),
  D('등번호','Jersey number',b=>text('07',0,24,64,b,` stroke="${lum(b)>.6?line(b):'#fff'}" stroke-width="2.4" paint-order="stroke"`)),
  D('로고','Logo',b=>text('LIZZY',0,4,32,b)+stroke('M-46 16Q0 26 46 16',b,5)),
  D('꼬마 도마뱀','Mini gecko',b=>shape('M-9 -18C-16 0 -12 14 -4 24C6 40 30 40 34 22C36 12 26 10 25 19C22 30 12 26 9 16C14 2 14 -8 9 -18Z',b)+stroke('M-8 -8L-22 -10L-27 -22M8 -8L22 -10L27 -22M-6 14L-20 14L-26 26M9 12L20 6L27 -2',b,5.4)+shape('M-17 -34C-17 -48 17 -48 17 -34C17 -22 8 -14 0 -14C-8 -14 -17 -22 -17 -34Z',b)+[-10,10].map(x=>dot(x,-36,5,'#fff')+dot(x*1.1,-35,2.4,line(b))).join('')+[[-28,-24],[28,-24],[-27,28],[29,-4]].map(([x,y])=>[-24,0,24].map(a=>place(dot(0,-4.5,2.6,b),x,y,a)).join('')).join('')),
  D('발자국','Paw prints',b=>[[-20,18,-14],[20,-20,12]].map(([x,y,r])=>place(oval(0,5,12,10,b)+[[-14,-8],[-5,-15],[5,-15],[14,-8]].map(([p,q])=>dot(p,q,4.8,b)).join(''),x,y,r)).join('')),
  D('새싹','Sprout print',b=>stroke('M0 34V-6',b,6)+both0(shape('M0 -4C10 -34 34 -40 46 -34C44 -12 22 2 0 -4Z',b,line(b),2.2))),
  D('해님','Sunny print',b=>[...Array(10).keys()].map(i=>place(shape('M-6 -26L0 -42L6 -26Z',b),0,0,i*36)).join('')+dot(0,0,24,b,ink(b))+dot(-8,-4,2.8,line(b))+dot(8,-4,2.8,line(b))+stroke('M-8 6Q0 14 8 6',line(b),2.8)),
  D('선인장','Cactus print',b=>stroke('M0 38V-28M0 14Q-26 14 -26 -10M0 4Q24 4 24 -18',line(b),20)+stroke('M0 38V-28M0 14Q-26 14 -26 -10M0 4Q24 4 24 -18',b,15)+stroke('M0 30V-26',lite(b,.5),2.2,' stroke-dasharray="4 6"')+flower(0,-38,9,'#ff9fbe',GOLD,'#a8436f')),
  D('수박 조각','Watermelon print',b=>shape('M-40 -14H40C38 20 20 34 0 34C-20 34 -38 20 -40 -14Z','#5fae5a','#2f6b34',2.4)+shape('M-32 -14H32C30 14 16 24 0 24C-16 24 -30 14 -32 -14Z',b)+[[-16,-4],[0,-2],[16,-4],[-8,10],[8,10]].map(([x,y])=>oval(x,y,2.4,3.8,'#3a2430')).join('')),
  D('버섯','Mushroom print',b=>shape('M-13 4C-12 22 -16 32 -12 36H12C16 32 12 22 13 4Z','#fff5e4','#8a7460',2.2)+shape('M-38 6C-38 -22 -20 -36 0 -36C20 -36 38 -22 38 6Q0 16 -38 6Z',b,line(b),2.4)+dot(-16,-12,6,'#fff')+dot(8,-20,7,'#fff')+dot(22,-4,5,'#fff')),
  D('지퍼','Zipper',b=>stroke('M0 -58V66',line(b),8)+stroke('M0 -58V66',SILVER,5,' stroke-dasharray="3.4 2.6"')+shape(rect(-6,-18,12,22,4),b,line(b),2),{tall:1}),
  D('금줄 장식','Military braid',b=>[-34,-8,18,44].map(y=>stroke(`M-36 ${y}Q0 ${y+11} 36 ${y}`,'#8a6420',8)+stroke(`M-36 ${y}Q0 ${y+11} 36 ${y}`,GOLD,5)+button(-37,y,b,5)+button(37,y,b,5)).join('')),
  D('레이스 가슴단','Lace bib',b=>shape(`M-30 -56H30L34 24${frill(34,-34,24,7,7,5)}Z`,lite(b,.65),line(b),2)+[-38,-14,10].map(y=>dot(-14,y,2.6,b)+dot(0,y+6,2.6,b)+dot(14,y,2.6,b)).join('')),
  D('어깨띠','Sash',b=>shape('M-86 -112L-58 -122L92 48L82 78Z',b,line(b),2.5)+stroke('M-78 -110L82 66M-62 -116L88 52',GOLD,2.8),{fixed:1}),
  D('체인','Chains',()=>stroke('M-56 -60Q0 6 56 -60M-50 -60Q0 44 50 -60','#8d93a8',6.4)+stroke('M-56 -60Q0 6 56 -60M-50 -60Q0 44 50 -60','#eef0f8',3.6,' stroke-dasharray="6 4"')+dot(0,-26,7,SILVER,' stroke="#777d92" stroke-width="2"')),
  D('보석 장식','Rhinestones',b=>[[0,-30,8],[-24,-22,6],[24,-22,6],[-42,-6,4.6],[42,-6,4.6],[0,0,6],[-16,16,4.6],[16,16,4.6],[0,32,4.6]].map(([x,y,r])=>shape(star(x,y,r*1.5,.62,4),b,'#fff',1.6)).join('')+shape(sparkle(28,-40,12),'#fff')),
  D('가슴 주머니','Pocket',b=>shape('M10 -34H54V6Q32 20 10 6Z',b,line(b),2.3)+stroke('M10 -23H54',line(b),2)+stroke('M22 -34L18 -52M30 -34V-56','#6fbf6a',4)+dot(18,-54,5,'#ff9fbe')+dot(30,-58,5,'#ffdf6b')),
  D('명찰','Name badge',b=>shape(rect(4,-34,58,28,6),'#fff',line(b),2.1)+shape(rect(4,-34,58,10,5),b)+stroke('M14 -15H52',line(b),3)),
  D('캠핑 배지','Scout badges',b=>dot(-34,-24,14,b,ink(b))+shape(star(-34,-23,8),'#fff')+dot(-30,10,12,'#8fd3a0',' stroke="#2f7a4a" stroke-width="2"')+leaf(-30,18,0,.36,'#2f8f5a')+shape(rect(16,-36,28,24,5),'#ffd97a','#9a6b1c',2)+stroke('M21 -18l7 -9l5 5l4 -5l3 8','#9a6b1c',2.4)),
  D('꽃 코사지','Corsage',b=>flower(38,-34,21,b,GOLD,line(b))+flower(60,-12,13,lite(b,.4),GOLD,line(b))+leaf(26,-14,-150,.6,LEAF)),
  D('무지개','Rainbow',()=>['#ff8f9c','#ffbf7a','#ffe98a','#a5e39a','#8fc8ff'].map((c,i)=>stroke(`M${-40+i*7} 20A${40-i*7} ${40-i*7} 0 0 1 ${40-i*7} 20`,c,7.4)).join('')+both0(`<path d="M20 26a9 9 0 0 1 8 -12a10 10 0 0 1 18 0a8 8 0 0 1 4 14h-26q-4 0 -4 -2Z" fill="#fff" stroke="#b9aec4" stroke-width="2"/>`)),
  D('멜빵','Suspenders',b=>both0(stroke('M50 -120L46 78',line(b),12)+stroke('M50 -120L46 78',b,8)+shape(rect(39,46,16,14,3),GOLD,'#8a6420',1.8)),{fixed:1})
]

// ---------- outerwear ----------
const O=(ko,en,o)=>N(ko,en,{e:12,gap:38,y1:640,...o})
const lapel=(c,y=580,w=30)=>both(shape(`M${300+w} ${y}L346 434Q366 440 376 454L382 486L364 492L374 508Z`,c,line(c),2.6))
const sl=(t1,w,o={})=>({t0:-.08,t1,w,outer:1,...o})
const long=sl(1.01,u=>21-3*u)
const hemL=(y,c,e,h=14,gap=38)=>both(shape(`M${300+gap} ${y+6}Q${n(300+wide(y)*.7)} ${y+6} ${n(CX+wide(y)+e)} ${y}L${n(CX+wide(y+h)+e)} ${y+h}Q${n(300+wide(y)*.7)} ${y+h+8} ${300+gap} ${y+h+7}Z`,c,line(c),2.4))
const pocket=(c,y=600,x=346,w=50)=>both(shape(rect(x,y,w,12,4),shade(c,.1),line(c),2.2))
const rim=(gap,y1,b,w=9)=>both(stroke(`M${346} 438Q${300+gap+4} 500 ${300+gap} ${y1+6}`,line(b),w+3.6)+stroke(`M${346} 438Q${300+gap+4} 500 ${300+gap} ${y1+6}`,b,w))
export const OUTERS=[
  NONE,
  O('카디건','Cardigan',{sleeve:sl(1,u=>21-3*u,{cuff:[17,10]}),over:(g,a,b)=>rim(38,640,b)+[530,564,598].map(y=>button(341,y,'#ffffff')).join('')+pocket(a,590,352,44)}),
  O('블레이저','Blazer',{y1:652,gap:22,sleeve:long,over:(g,a,b)=>lapel(b,586,24)+pocket(a,610,346,44)+button(322,602,GOLD)+button(320,628,GOLD)}),
  O('청재킷','Denim jacket',{y1:596,sleeve:sl(1,u=>21-3*u,{cuff:[18,10]}),over:(g,a,b)=>both(shape('M340 440L374 448L364 486L332 470Z',a,line(a),2.6)+shape(rect(350,508,38,36,5),a,line(a),2.2)+stroke('M344 480V596M346 552V592M392 552V592',lite(b,.35),2.2,' stroke-dasharray="6 5"')+dot(369,519,3.6,GOLD))+hemL(590,a,13,15)}),
  O('봄버 재킷','Bomber jacket',{y1:604,e:16,gap:34,sleeve:sl(1,u=>19+6*Math.sin(u*Math.PI)-u,{cuff:[16,11],fold:1}),over:(g,a,b)=>hemL(596,b,16,18,34)+both(stroke('M342 446Q336 520 334 606',SILVER,4.2,' stroke-dasharray="3.4 2.6"')+shape('M338 430Q366 438 378 458L356 470Q346 458 332 452Z',b,line(b),2.4))}),
  O('라이더 재킷','Biker jacket',{y1:592,sleeve:long,over:(g,a,b)=>both(shape('M332 582L346 434L382 450L388 494L362 500L376 520Z',a,line(a),2.6)+stroke('M356 548L390 538',SILVER,5)+stroke('M352 446L378 458',lite(a,.5),2.6,' opacity=".6"')+dot(374,484,3.4,SILVER)+dot(366,508,3.4,SILVER))+hemL(584,a,12,14)}),
  O('트렌치코트','Trench coat',{y1:716,e:15,flare:26,gap:22,sleeve:sl(1,u=>22-2*u,{cuff:[20,8]}),over:(g,a,b)=>lapel(a,574,26)+both([612,652].map(y=>button(344,y,b)).join('')+shape(rect(358,652,48,13,5),shade(a,.1),line(a),2.2))+both(shape('M322 588H416V606H322Z',shade(a,.12),line(a),2.3))+buckle(588)}),
  O('후드 집업','Zip hoodie',{y1:642,e:15,gap:30,hood:1,sleeve:sl(1,u=>21-2*u,{cuff:[18,10],fold:1}),over:(g,a,b)=>both(stroke('M330 492V642',SILVER,4.4,' stroke-dasharray="3.4 2.6"')+stroke('M350 590L388 622',crease(a),3))+hemL(634,b,15,15,30)+both(shape('M316 490C338 482 346 462 350 434C374 440 388 456 382 478C368 508 338 514 318 508Z',a,line(a),2.6))}),
  O('야구 점퍼','Varsity jacket',{y1:612,e:14,gap:34,sleeve:sl(1,u=>21-2*u,{cuff:[18,11],contrast:1}),over:(g,a,b)=>hemL(604,b,14,17,34)+both(stroke('M334 448V606',line(a),2.2)+[480,516,552,588].map(y=>button(345,y,'#ffffff')).join(''))+text('L',378,560,36,b,' stroke="#fff" stroke-width="2" paint-order="stroke"')}),
  O('영웅 망토','Hero cape',{y1:742,e:46,flare:34,gap:84,cape:1,over:(g,a,b)=>shape('M236 440Q300 500 364 440L374 460Q300 526 226 460Z',b,line(b),2.5)+shape(star(300,494,18),GOLD,'#8a6420',2.2)}),
  O('퍼 재킷','Faux fur jacket',{y1:606,e:18,fur:1,sleeve:sl(.98,u=>24-u,{fur:1}),over:none}),
  O('패딩 조끼','Puffer vest',{y1:622,e:16,quilt:1,gap:30,over:(g,a,b)=>both(stroke('M330 448V622',SILVER,4.6,' stroke-dasharray="3.4 2.6"')+shape('M326 426Q364 434 378 458L354 472Q340 458 322 454Z',b,line(b),2.5))}),
  O('제복 재킷','Uniform jacket',{y1:640,e:11,gap:3,sleeve:sl(1,u=>20-3*u,{cuff:[18,14]}),over:(g,a,b)=>[510,540,570,600].map(y=>stroke(`M258 ${y}Q300 ${y+13} 342 ${y}`,'#8a6420',8.4)+stroke(`M258 ${y}Q300 ${y+13} 342 ${y}`,GOLD,5)).join('')+both([510,540,570,600].map(y=>button(343,y,GOLD,5)).join(''))+both(shape('M350 442Q384 440 410 470L400 480Q376 460 350 462Z',GOLD,'#8a6420',2)+stroke('M392 478l2 16M402 478l4 14M382 470v15',GOLD,3.4))+shape('M256 438Q300 480 344 438L350 458Q300 502 250 458Z',b,line(b),2.5)}),
  O('볼레로','Bolero',{y1:532,e:10,gap:46,round:1,sleeve:sl(.7,u=>20-u,{cuff:[20,7]}),over:(g,a,b)=>bow(300,484,21,b,line(b),crease(b))+stroke('M274 484H326',b,4)}),
  O('쾌자','Hanbok vest',{y1:728,e:10,flare:22,gap:40,over:(g,a,b)=>rim(40,728,b,12)+band(590,20,b,14)+stroke('M334 612v22','#b3123c',3.4)+shape(star(334,642,11,.8,6),'#7fd0b0','#2d7a63',2.4)+stroke('M328 654v42M334 654v48M340 654v42','#e0245e',4)}),
  O('롱 패딩','Long puffer',{y1:736,e:20,flare:10,quilt:1,gap:16,sleeve:sl(1,u=>25-2*u,{quilt:1,cuff:[18,7]}),over:(g,a,b)=>both(stroke('M317 456V738',SILVER,4.6,' stroke-dasharray="3.4 2.6"')+shape('M312 420Q358 424 382 452L354 472Q336 456 308 454Z',b,line(b),2.5))}),
  O('투명 비옷','Clear raincoat',{y1:706,e:18,flare:22,gap:18,sheer:1,hood:1,sleeve:sl(1,u=>22-2*u,{sheer:1}),over:(g,a,b)=>[516,560,604,648].map(y=>button(318,y,b,5.4)).join('')}),
  O('오픈 셔츠','Open shirt',{y1:650,e:13,gap:44,sleeve:sl(.5,u=>21+4*u),over:(g,a,b)=>both(shape('M336 432L378 450L364 490L328 466Z',lite(a,.18),line(a),2.5))}),
  O('레이스 숄','Lace shawl',{y1:566,e:42,flare:10,gap:52,cape:1,lace:1,late:1,over:(g,a,b)=>flower(300,500,19,b,GOLD,line(b))+stroke('M252 470Q300 520 348 470',b,3)}),
  O('연미복','Tailcoat',{y1:744,e:11,flare:34,gap:44,tail:1,sleeve:sl(1,u=>20-3*u,{cuff:[20,16]}),over:(g,a,b)=>lapel(b,586,40)+both(button(356,594,GOLD)+button(352,620,GOLD))}),
  O('떡볶이 코트','Duffle coat',{y1:706,e:16,flare:14,gap:8,hood:1,sleeve:sl(1,u=>22-2*u),over:(g,a,b)=>[526,574,622].map(y=>stroke(`M272 ${y}H328`,b,4.4)+shape(rect(268,y-6,22,12,6),'#d9a066','#6b4526',2.2)+dot(327,y,5,b)).join('')+both(shape(rect(346,634,54,50,8),a,line(a),2.3)+shape(rect(343,630,60,16,5),shade(a,.1),line(a),2.2)+shape('M314 494C340 486 346 462 350 434C376 442 388 458 382 480C368 510 338 516 316 512Z',a,line(a),2.6))}),
  O('의사 가운','Doctor coat',{y1:720,e:14,flare:16,gap:34,sleeve:sl(1,u=>22-2*u),over:(g,a,b)=>lapel(a,560,38)+both(shape(rect(350,636,50,48,6),a,line(a),2.2))+shape(rect(356,520,34,32,4),a,line(a),2.1)+stroke('M364 520V506M372 520V502M380 520V508',b,4)}),
  O('연잎 망토','Lily leaf cloak',{y1:668,e:38,flare:34,gap:70,cape:1,over:(g,a,b)=>both([0,1,2].map(i=>stroke(`M${372+i*2} ${460}Q${398+i*22} ${560-i*20} ${388+i*34} ${664-i*14}`,b,3)).join(''))+flower(300,494,24,'#ffc4dc',GOLD,'#b05a86')+stroke('M240 456Q300 512 360 456',b,6)}),
  O('탐험 조끼','Explorer vest',{y1:628,e:12,gap:36,over:(g,a,b)=>both(shape(rect(346,566,52,48,6),a,line(a),2.3)+shape(rect(343,560,58,17,5),b,line(b),2.3)+shape(rect(350,502,40,34,5),a,line(a),2.2)+stroke('M351 514H389',b,4)+dot(372,569,3.4,GOLD))+rim(36,628,b,6)}),
  O('판초','Poncho',{y1:626,e:48,flare:26,gap:0,cape:1,shut:1,late:1,over:(g,a,b)=>{ const w=y=>76+(y-464)*.62; return [544,586].map((y,j)=>stroke([...Array(15).keys()].map(i=>{ const u=(i-7)/7; return (i?'L':'M')+pt(300+u*w(y)*1.05,y+22*(1-u*u)+(i%2?9:-5)) }).join(''),j?lite(b,.45):b,7)).join('')+[...Array(17).keys()].map(i=>{ const u=(i-8)/8; return stroke(`M${n(300+u*180)} ${n(634+16*(1-u*u))}v17`,b,4.6) }).join('')+stroke('M250 442C262 464 280 472 300 472C320 472 338 464 350 442',b,7) }}),
  O('파도 망토','Foam cape',{y1:712,e:36,flare:46,gap:64,cape:1,over:(g,a,b)=>both([0,1,2,3,4].map(i=>dot(384+i*24,714-i*4,12-i,'#fff',` stroke="${line(b)}" stroke-width="2"`)).join('')+stroke('M364 470Q380 580 372 690',b,8))+stroke('M236 452Q300 514 364 452',b,11)+shape(star(300,500,20),GOLD,'#8a6420',2.2)})
]
function panel(o, back=false) {
  const {y1,e,gap,flare=0}=o
  const side=o.cape?[['C',64+e*.4,436,84+e*.6,452,94+e*.8,480],['C',104+e,520,wide(Math.min(y1,620))+e+flare*.7,y1-90,wide(Math.min(y1,620))+e+flare,y1]]
    :[['C',60+e*.4,438,70+e*.7,446,78+e,464],...smooth(edge(464,Math.min(y1,650),e,0).concat(y1>650?[[wide(650)+e+flare*.6,(650+y1)/2],[wide(650)+e+flare,y1]]:[]))]
  const hw=side.at(-1).at(-2)
  if (back) return half([['M',0,434],['L',46,434],...side,['Q',hw*.5,y1+16,0,y1+16]])
  const R=v=>v.map(([c,...p])=>c+p.map((q,i)=>i%2?n(q):n(CX+q)).join(' ')).join('')
  if (o.shut) return half([['M',0,470],['C',26,470,42,456,48,436],...side,['Q',hw*.5,y1+20,0,y1+20]])
  const pts=[['M',Math.min(gap,46),o.cape?462:448+Math.max(0,46-gap)*.9],['L',47,434],...side]
  return R(pts)+(o.round?`Q${n(CX+hw*.8)} ${y1+6} ${CX+gap} ${y1-32}Z`:o.tail?`L${n(CX+hw-46)} ${y1-10}C${CX+96} 690 ${CX+66} 640 ${CX+gap} 620Z`:`Q${n(CX+hw*.62)} ${y1+13} ${n(CX+gap)} ${y1+13}Z`)
}
const fluffy=(d,a)=>shape(d,line(a),line(a),21,' stroke-dasharray=".1 14"')+shape(d,a,a,16,' stroke-dasharray=".1 14"')+shape(d,a)+stroke(d,lite(a,.35),4,' stroke-dasharray="6 16" opacity=".7"')
export const outerBack=g=>{ const o=OUTERS[g.look.outer]; if (o.none) return ''
  const s=shape(panel(o,true),shade(g.look.outerA,.36),line(g.look.outerA),2.7); return (o.hood?hoodBack(g.look.outerA):'')+(o.sheer?`<g opacity=".35">${s}</g>`:o.gap<4?'':s) }
export function outer(g) {
  const L=g.look, o=OUTERS[L.outer], a=L.outerA, b=L.outerB, f=g.fill.outer
  if (o.none) return ''
  const d=panel(o)
  const folds=o.quilt?rows(486,o.y1-12,34,y=>`M${CX+o.gap} ${y+12}Q${CX+70} ${y+20} ${n(CX+wide(Math.min(y,650))+o.e+8)} ${y}`):`M${n(CX+wide(520)+o.e)} 526Q${n(CX+wide(520))} 540 ${n(CX+wide(520)-14)} 548`+(o.y1>680?`M392 620Q402 670 ${n(CX+wide(650)+o.e*.6)} ${o.y1}`:'')
  const side=()=>{
    const one=o.fur?fluffy(d,a)+stroke('M356 476l6 12M384 500l5 12M352 530l5 12M390 556l5 11M360 574l5 11',crease(a),2.6):cloth(g,d,f,a,{folds})
    return o.lace?`<g opacity=".82">${one}</g>`+[480,508,536,558].map((y,i)=>dot(372+i*10,y,3.4,b)+dot(396+i*8,y-8,2.8,b)).join(''):one
  }
  const s=o.shut?cloth(g,d,f,a,{folds:''}):both(side())
  return (o.sheer?`<g opacity=".42">${s}</g>`+both(stroke(d,line(a),2.2)):s)+o.over(g,a,b)
}
// A cape has no sleeves, so it hangs over an arm that is lifted in front of it. A short sleeve is hidden then.
const DRAPE={t0:0,t1:.52,w:u=>22+9*u,fold:1,open:1,outer:1}
export const drapes=(look,arm)=>!!OUTERS[look.outer].cape&&arm.front&&SLEEVES[look.sleeve].t1<.6
export function outerSleeve(g, arm) {
  const L=g.look, o=OUTERS[L.outer], v=o.sleeve??(o.cape&&arm.front?DRAPE:null)
  if (o.none||!v) return ''
  if (v.fur) return fluffy(arm.strip.setIn(arm.s,u=>v.w(u)*FIT.wide,v.t1,...FIT.over.map(([x,y])=>[CX+arm.s*x,y])).d,L.outerA)
  let out=drawSleeve(g,arm,v,g.fill.outer,L.outerA,L.outerB,false,FIT)
  if (o.lace) return `<g opacity=".88">${out}</g>`
  if (v.quilt) out+=stroke([.22,.42,.62,.82].map(t=>{ const w=v.w(t)*FIT.wide-2, m=arm.strip.at(t+.05); return `M${pt(...arm.strip.side(t,w))}Q${pt(m.x,m.y)} ${pt(...arm.strip.side(t,-w))}` }).join(''),crease(L.outerA),2.4)
  return out
}
export const lateOuter=look=>!!OUTERS[look.outer].late
export const coversSleeve=look=>(OUTERS[look.outer].sleeve?.t1??0)>.8
export const sleeveEnd=look=>Math.max(OUTERS[look.outer].sleeve?.t1??0,look.top?SLEEVES[look.sleeve].t1:0)

// Overalls go over the top. A corset, a peplum or a jeogori always stays outside.
export const tucked=look=>{ const t=TOPS[look.top], b=BOTTOMS[look.bottom]; return !!look.bottom&&!t.none&&!t.dress&&!t.suit&&(!!b.bib||(!!look.tuck&&!t.loose)) }
export const tuckable=look=>{ const t=TOPS[look.top]; return !!look.top&&!!look.bottom&&!t.dress&&!t.suit&&!t.loose&&!BOTTOMS[look.bottom].bib&&t.y1>600 }
export const layers=(top,bottom)=>{ const d=TOPS[top].dress; return !!(d&&d.y1<712&&BOTTOMS[bottom].long) }

export const topBack=g=>{ const t=TOPS[g.look.top]; return t.hood?hoodBack(g.look.topA):'' }
export function top(g) {
  const L=g.look, t=TOPS[L.top], c=COLLARS[L.collar], a=L.topA, b=L.topB, f=g.fill.top
  if (t.none) return ''
  let out=''
  if (t.shirt) out+=cloth(g,bodice(deep,Math.min(t.y1,600)-10,5),'#fffdfb','#e8e2ee')
  if (t.dress) out+=t.dress.swap?skirt(g,t.dress,b,b,a):skirt(g,t.dress,f,a,b)
  if (t.suit) out+=pants(g,{t1:t.short?.6:.92,w:legW(36+t.e*.4,(t.short?37:33)+t.e*.4),e:t.e,waist:0,fly:0,cuff:t.short?null:[36+t.e*.4,9],open:t.short},f,a,b)
  const neck=t.arm==='tube'||t.hood?crew:t.shirt&&!c.halter?vee:c.neck
  // A one-piece runs on to the hips, and without sleeves any armhole follows the shoulder.
  const cut=c.halter&&t.arm==='tank'?'halter':t.arm==='full'&&!L.sleeve?'tank':t.arm, y1=t.suit?694:tucked(L)&&!t.hem?Math.min(t.y1,604):t.y1
  const d=bodice(neck,y1,t.e,{arm:cut,hem:t.hem})
  // A one-piece has no hem line where the body meets the legs.
  const body=t.suit?shape(d,f)+cloth(g,d,f,a,{folds:foldsOf(500,t.e),w:0})+sides(neck,cut,y1,t.e,a):cloth(g,d,f,a,{folds:t.folds?t.folds(t.y1,t.e):foldsOf(t.y1,t.e)})
  out+=t.sheer?cloth(g,bodice(crew,580,2,{arm:'tube'}),shade(a,.3),a)+`<g opacity=".5">${body}</g>`+stroke(d,line(a),2.2):body
  if (!tucked(L)) out+=t.low?.(g,a,b)??''
  out+=t.over?.(g,a,b,t,f)??''
  if (!(t.hood||(t.arm==='tube'&&!c.halter&&![5,6,14].includes(L.collar)))) out+=(t.shirt?wings('#ffffff'):'')+c.over(g,a,b)
  const deco=DECOS[L.deco]
  if (deco.f) { const low=Math.min(t.y1,650), mid=deco.fixed?560:t.arm==='tube'?(496+low)/2+4:(490+low)/2+6, k=deco.fixed?1:Math.min(1.16,(low-486)/126)
    const id=g.id+'k'+(g.n++); out+=deco.fixed||deco.tall?`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${place(deco.f(L.decoColor),300,mid,0,1)}</g>`:place(deco.f(L.decoColor),300,mid,0,k) }
  return out
}
// The outline of a one-piece: neckline, shoulders and sides, but no hem.
function sides(neck,arm,y1,e,a) {
  const d=half([...neck,...(arm!=='full'?[['L',62,444],['C',66,472,76,502,wide(526)+e,526],...smooth(edge(526,y1-10,e))]:[['C',58+e*.4,440,68+e*.7,448,76+e,464],...smooth(edge(464,y1-10,e))])]), at=d.lastIndexOf('L')
  return stroke(d.slice(0,at),line(a),2.6)+stroke('M'+d.slice(at+1,-1),line(a),2.6)
}
const sleeveOf=g=>{ const L=g.look, t=TOPS[L.top]; return t.shirt?['#fffdfb','#fffdfb']:[g.fill.top,L.topA] }
export const topSleeve=(g,arm,fore)=>{ const L=g.look, t=TOPS[L.top]; if (t.none) return ''; const [f,a]=sleeveOf(g); return drawSleeve(g,arm,SLEEVES[L.sleeve],f,a,L.topB,fore,FIT) }
export const foreSleeve=(g,arm)=>{ const o=OUTERS[g.look.outer].sleeve; return o&&o.t1<.6&&arm.bend<-.6&&SLEEVES[g.look.sleeve].t1>=.6?topSleeve(g,arm,true):'' }
export const bottom=g=>{ const L=g.look; return BOTTOMS[L.bottom].f?.(g,g.fill.bottom,L.bottomA,L.bottomB)??'' }

// ---------- socks and shoes ----------
const K=(ko,en,t0,o={})=>N(ko,en,{t0,...o})
export const SOCKS=[
  NONE,K('발목 양말','Ankle socks',.8),K('크루 양말','Crew socks',.62,{band:1}),K('무릎 양말','Knee socks',.34,{band:1}),K('스타킹','Tights',-.02),K('시스루 스타킹','Sheer tights',-.02,{alpha:.5}),K('망사 스타킹','Fishnet tights',-.02,{net:1}),
  K('루즈 삭스','Slouch socks',.5,{bulk:1}),K('레그 워머','Leg warmers',.4,{warm:1}),K('줄무늬 양말','Striped socks',.3,{stripes:1}),K('프릴 양말','Frilled socks',.7,{frill:1}),K('짝짝이 양말','Mismatched socks',.4,{odd:1,band:1}),
  K('리본 양말','Bow socks',.42,{bow:1,band:1}),K('하트 스타킹','Heart tights',-.02,{print:1}),K('발가락 양말','Toe socks',.62,{toes:1,band:1})
]
// A foot is wide and flat, so a shoe is a rounded box around it. 0,0 is the middle of the foot, the ground is at y 27.
const wrap='M-26 -18C-40 -10 -44 4 -42 14Q-40 23 0 23Q40 23 42 14C44 4 40 -10 26 -18Q0 -9 -26 -18Z'
const low='M-36 -5C-42 2 -43 10 -41 15Q-38 24 0 24Q38 24 41 15C43 10 42 2 36 -5Q0 12 -36 -5Z'
const sole=(c,h=7,w=43)=>shape(`M${-w} 14Q0 26 ${w} 14V${15+h}Q${w} ${20+h} ${w-7} ${20+h}H${-w+7}Q${-w} ${20+h} ${-w} ${15+h}Z`,c,line(c),2.4)
const cap=(c)=>shape('M-28 6Q0 -4 28 6Q36 14 34 20Q0 27 -34 20Q-36 14 -28 6Z',c,line(c),2)
const laces=c=>stroke('M-12 -10L12 -4M12 -10L-12 -4M-14 0L14 6M14 0L-14 6',c,3)
const Sh=(ko,en,f,o={})=>N(ko,en,{f,...o})
export const SHOES=[
  Sh('맨발','Barefoot',null,{none:1,bare:1}),
  Sh('스니커즈','Sneakers',(a,b)=>shape(wrap,a,line(a),2.5)+cap(lite(a,.45))+laces(b)+sole('#ffffff',4)),
  Sh('하이톱','High tops',(a,b)=>shape(wrap,a,line(a),2.5)+cap('#ffffff')+laces('#ffffff')+sole('#ffffff',4)+shape(star(0,-22,8),b,line(b),1.6),{shaft:[.72,34]}),
  Sh('청키 스니커즈','Chunky sneakers',(a,b)=>shape(wrap,a,line(a),2.6)+stroke('M-38 6Q-18 -6 0 4Q20 14 40 0',b,7)+laces(b)+sole(lite(b,.75),8,47)+stroke('M-44 22H44',b,3)),
  Sh('메리제인','Mary Janes',(a,b)=>shape(low,a,line(a),2.5)+shape('M-34 -10Q0 6 34 -10L36 0Q0 16 -36 0Z',a,line(a),2.3)+button(24,-1,GOLD,4)+oval(-16,14,9,3.4,'#fff',' opacity=".5"')+sole(shade(a,.4),1),{low:1}),
  Sh('리본 플랫','Bow flats',(a,b)=>shape(low,a,line(a),2.5)+bow(0,7,14,b,line(b),crease(b),false),{low:1}),
  Sh('로퍼','Loafers',(a,b)=>shape(wrap,a,line(a),2.5)+shape('M-30 4Q0 -8 30 4L28 14Q0 4 -28 14Z',shade(a,.12),line(a),2.1)+stroke('M-11 4H11',GOLD,4.6)+sole(shade(a,.5),2)),
  Sh('앵클부츠','Ankle boots',(a,b)=>shape(wrap,a,line(a),2.5)+stroke('M-28 2Q0 14 28 2',crease(a),2.4)+sole(shade(a,.5),3),{shaft:[.7,34]}),
  Sh('롱부츠','Long boots',(a,b)=>shape(wrap,a,line(a),2.5)+stroke('M-28 0Q0 12 28 0M-28 -10Q4 0 28 -8',crease(a),2.4)+sole(shade(a,.5),3),{shaft:[.4,36],trim:1}),
  Sh('워커','Combat boots',(a,b)=>shape(wrap,a,line(a),2.6)+stroke('M-34 6Q0 -4 34 6',crease(a),2.6)+laces(b)+sole('#2b2730',7,46)+stroke('M-42 22H42','#fff',2,' stroke-dasharray="6 6" opacity=".6"'),{shaft:[.62,36]}),
  Sh('카우보이 부츠','Cowboy boots',(a,b)=>shape(wrap,a,line(a),2.5)+stroke('M-24 -4Q0 24 24 -4',b,4)+sole(shade(a,.5),3),{shaft:[.44,36],west:1}),
  Sh('샌들','Sandals',(a,b)=>stroke('M-34 2Q0 -14 34 2M-38 14Q0 -2 38 14',line(a),11)+stroke('M-34 2Q0 -14 34 2M-38 14Q0 -2 38 14',a,7)+sole(b,3),{bare:1}),
  Sh('털 슬리퍼','Fluffy slides',(a,b)=>union([[-30,4,13],[-12,-3,14],[10,-3,14],[30,4,13],[0,8,14]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),a,line(a),2.3)+stroke('M-18 0l4 6M4 -4l3 7M22 2l2 6',crease(a),2.2)+sole(b,4,45),{bare:1}),
  Sh('발레 슈즈','Ballet shoes',(a,b)=>shape(low,a,line(a),2.5)+stroke('M-30 -4L22 -30M30 -4L-22 -30',b,5),{low:1}),
  Sh('장화','Rain boots',(a,b)=>shape(wrap,a,line(a),2.5)+oval(-20,4,6,9,'#fff',' opacity=".55"')+sole(b,3,45),{shaft:[.5,37],trim:1}),
  Sh('털부츠','Snow boots',(a,b)=>shape(wrap,a,line(a),2.5)+sole(shade(a,.35),3,45)+stroke('M-30 4Q0 14 30 4',crease(a),2.4,' stroke-dasharray="6 5"'),{shaft:[.76,36],fur:1}),
  Sh('롤러스케이트','Roller skates',(a,b)=>`<g transform="translate(0 -7)">${shape(wrap,a,line(a),2.5)+laces(b)+shape(rect(-38,18,76,8,3),'#d5d9e6','#6d7388',2.2)}</g>`+[-24,24].map(x=>dot(x,19,9.6,b,` stroke="${line(b)}" stroke-width="2.3"`)+dot(x,19,3.2,'#fff')).join('')),
  Sh('꽃신','Hanbok shoes',(a,b)=>shape(low,a,line(a),2.5)+stroke('M-35 -4Q0 14 35 -4',b,5)+dot(-24,14,4,b)+dot(24,14,4,b)+dot(0,17,4,b),{low:1}),
  Sh('날개 운동화','Winged sneakers',(a,b)=>shape('M32 -6C52 -28 74 -26 82 -14C74 -12 72 -4 66 0C60 0 58 8 52 10C44 10 36 12 30 8Z','#fff',line(b),2.3)+shape(wrap,a,line(a),2.5)+shape(star(0,4,13),b,line(b),1.9)+sole('#ffffff',4)),
  Sh('오리발','Swim fins',(a,b)=>shape('M-22 -14C-40 -4 -62 14 -66 24Q-40 32 -22 26Q0 34 22 26Q40 32 66 24C62 14 40 -4 22 -14Q0 -6 -22 -14Z',a,line(a),2.5)+stroke('M-12 0L-40 22M0 2V26M12 0L40 22',b,4)),
  Sh('조리 샌들','Flip-flops',(a,b)=>stroke('M0 14L-26 -6M0 14L26 -6',line(b),9)+stroke('M0 14L-26 -6M0 14L26 -6',b,5.4)+flower(0,10,10,a,GOLD,line(a))+sole(a,3,44),{bare:1}),
  Sh('나막신','Clogs',(a,b)=>shape(wrap,a,line(a),2.5)+stroke('M-32 2Q0 12 32 2M-26 12Q0 20 26 12',crease(a),2.2)+shape(rect(-34,18,18,12,3),shade(a,.2),line(a),2.2)+shape(rect(16,18,18,12,3),shade(a,.2),line(a),2.2)+flower(0,-2,8,b,GOLD,line(b))),
  Sh('하이힐','Pumps',(a,b)=>shape('M-34 -4L-38 27H-28L-22 6Z',shade(a,.3),line(a),2)+shape('M-38 -8C-42 4 -30 20 6 25Q40 27 42 18C40 4 32 -4 26 -8Q0 10 -38 -8Z',a,line(a),2.5)+oval(18,14,9,3.4,'#fff',' opacity=".55"')+dot(20,2,4,b),{low:1}),
  Sh('우주 부츠','Moon boots',(a,b)=>shape(wrap,a,line(a),2.6)+stroke('M-36 4Q0 16 36 4',b,7)+sole('#8d93a8',7,47)+shape(rect(-9,-14,18,12,3),b,line(b),1.9),{shaft:[.5,38],ring:1}),
  Sh('도토리 신발','Acorn shoes',(a,b)=>shape(wrap,a,line(a),2.5)+shape('M-42 -2C-40 -22 40 -22 42 -2Q0 12 -42 -2Z',b,line(b),2.4)+stroke('M-28 -12l10 8M-10 -15l10 9M10 -15l10 9M28 -12l-8 8',crease(b),2)+stroke('M0 -17V-26',line(b),5)),
  Sh('젤리 슈즈','Jelly shoes',(a,b)=>`<g opacity=".78">${shape(wrap,a,line(a),2.5)}</g>`+stroke('M-34 2Q0 -10 34 2M-20 -14L-28 20M20 -14L28 20M0 -12V22',lite(a,.55),3.4)+shape(heart(0,-6,8),b,line(b),1.8)+sole(lite(a,.3),2),{bare:1})
]
const mesh=(g,d,c)=>{ const id=g.id+'k'+(g.n++); let m=''; for (let y=640;y<800;y+=11) m+=`M150 ${y-140}l300 190M450 ${y-140}l-300 190`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${stroke(m,c,1.7)}</g>` }
const sockFoot='M-26 -16C-42 -6 -42 12 -32 18Q0 25 32 18C42 12 42 -6 26 -16Q0 -8 -26 -16Z'
// Bare foot, sock and shoe of one leg.
export function feet(g, k) {
  const L=g.look, s=SOCKS[L.sock], a=L.sockA, b=L.sockB, S=SHOES[L.shoe], sa=L.shoeA, sb=L.shoeB, strip=k.leg, skin=!g.hide?.body
  const on=inner=>place(inner,k.foot.x,k.foot.y,k.foot.turn,[k.s,1]), c=s.odd&&k.s<0?b:a, open=S.bare||S.low||S.none, long=BOTTOMS[L.bottom].long&&!BOTTOMS[L.bottom].skirt||TOPS[L.top].suit&&!TOPS[L.top].short
  let out='', over=''
  if (!s.none) {
    const t0=s.odd&&k.s<0?.7:s.t0, w=u=>LEGW(t0+(1.04-t0)*u)+1.4+(s.bulk?4+5*Math.sin(u*3):s.warm?4+4*u:0), t1=s.warm?.94:1.04, d=strip.path(w,t0,t1)
    out+=s.net?stroke(d,c,2.2):s.alpha?`<g opacity="${s.alpha}">${cloth(g,d,c,c)}</g>`:cloth(g,d,c,c,{dim:.2})
    if (s.net) out+=mesh(g,d,c)
    if (s.bulk||s.warm) out+=stroke([.25,.5,.75].map(u=>{ const t=t0+(t1-t0)*u; return `M${pt(...strip.side(t,w(u)))}Q${pt(strip.at(t+.07).x,strip.at(t+.07).y+3)} ${pt(...strip.side(t,-w(u)))}` }).join(''),crease(c),2.3)
    if (s.stripes) for (let t=t0+.08;t<.98;t+=.2) out+=shape(strip.band(LEGW(t)+.8,t,9,.2),b)
    if (s.band) out+=shape(strip.band(LEGW(t0)+2.6,t0-.02,8,.25),s.odd?mix(c,'#ffffff',.4):b,line(b),2.1)
    if (s.frill) { const p=strip.at(t0); out+=place(shape(`M-33 -4Q0 6 33 -4L37 8${frill(37,-37,8,6,8,6)}Z`,b,line(b),2.1),p.x,p.y,p.angle-90) }
    if (s.bow) over+=bow(...strip.side(t0+.06,-k.s*12),14,b,line(b),crease(b))
    if (s.print) out+=[.42,.62,.82].map((t,i)=>shape(heart(...strip.side(t,i%2?10:-10),6),b)).join('')
  }
  const bareFoot=s.none||s.warm||s.alpha||s.net
  if (open) {
    if (bareFoot&&S.low) { if (skin) out+=on(oval(0,-3,29,14,g.skin.edge)+oval(0,-3,26.2,11.4,g.skin.base)) }
    else if (bareFoot) { if (skin) out+=foot(g,S.f?{...k,foot:{...k.foot,y:k.foot.y-6}}:k) } else if (s.toes) out+=on([-27,-10,9,26].map((x,i)=>dot(x,12-Math.abs(x)*.12,10.4,i%2?b:c,` stroke="${line(c)}" stroke-width="2.3"`)).join('')+shape('M-26 -16C-38 -8 -38 4 -32 8Q0 16 32 8C38 4 38 -8 26 -16Q0 -8 -26 -16Z',c)+stroke('M-26 -16C-38 -8 -38 4 -34 8M26 -16C38 -8 38 4 34 8',line(c),2.3))
    else out+=on(shape(sockFoot,c,line(c),2.4)+stroke('M-20 14Q0 19 20 14',crease(c),2.2))
    if (s.alpha) out+=on(`<g opacity="${s.alpha}">${shape(sockFoot,c,line(c),2.3)}</g>`)
    if (s.net) out+=on(stroke('M-34 -4L26 18M-20 -12L36 12M34 -4L-26 18M20 -12L-36 12M-36 8L-6 20M36 8L6 20',c,1.8))
  } else if (skin&&s.none&&!S.f) out+=foot(g,k)
  if (S.f) {
    // Long trousers fall over the shaft of a boot.
    if (S.shaft&&!long) { const [t0,w0]=S.shaft, w=u=>w0+(31-w0)*u
      out+=cloth(g,strip.path(w,t0,1.08),sa,sa,{dim:.24})
      if (S.trim) out+=shape(strip.band(w0+1.6,t0,9,.25),sb,line(sb),2.2)
      if (S.ring) out+=[t0,t0+.24].map(t=>shape(strip.band(w0+2,t,8,.25),sb,line(sb),2.1)).join('')
      if (S.west) out+=stroke(`M${pt(...strip.side(t0+.02,w0-2))}Q${pt(strip.at(t0+.34).x,strip.at(t0+.34).y)} ${pt(...strip.side(t0+.02,-w0+2))}`,sb,5)
      if (S.fur) { const p=strip.at(t0); out+=place(union([-30,-15,0,15,30].map(x=>`M${x-10} ${n(x*x/110)}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z`),lite(sb,.5),line(sb),2),p.x,p.y,p.angle-90) } }
    out+=on(S.f(sa,sb))
  }
  return out+over
}
