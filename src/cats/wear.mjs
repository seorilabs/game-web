// Clothes, socks and shoes, cut for a small round body: shoulders at y 358, hips at 528, hems above the paws at 650.
// Every list is append-only, because shared links hold the numbers.
import {CX,shape,stroke,dot,oval,half,n,pt,both,mirror,star,heart,sparkle,flower,bow,frill,rect,place,union} from '../studio/shape.mjs'
import {line,shade,lite,mix,crease,lum} from '../studio/color.mjs'
import {GOLD,SILVER,INK,pearl,gem} from '../studio/props.mjs'
import {armWidth,legWidth} from './body.mjs'

const N = (ko,en,o={}) => ({name:[ko,en],...o})
const L=300, x=v=>n(L+v)
// Cloth with a soft shadow down one side. inside is drawn on the cloth and cut off at its edge.
export function cloth(g, d, fill, c, inside='', w=3, open=false) {
  const k=g.id+'c'+(g.n++), edge=open?d.slice(0,-1):d
  return `<clipPath id="${k}"><path d="${d}"/></clipPath>`+shape(d,fill)+`<g clip-path="url(#${k})">${inside}<path d="${edge}" fill="none" stroke="${shade(c,.8)}" stroke-width="18" opacity=".1" transform="translate(-5 -5)"/></g>`+stroke(edge,line(c),w)
}
// The upper garment. nw, ny: neckline half width and depth; hem, hw: length and half width there; tank: strap width instead of shoulders
const cut=({nw=36,ny=374,v,tank,hem=548,hw=105,sag=12,px=87}={})=>half([['M',0,v??ny],v?['L',nw,346]:['C',nw*.6,ny,nw,ny-10,nw,346],tank?['L',tank,348]:['L',66,357],tank?['C',tank,382,72,404,px,424]:['C',78,370,px-5,394,px,416],['C',px+8,446,hw-1,hem-50,hw,hem],['C',hw*.7,hem+sag,hw*.3,hem+sag,0,hem+sag]])
const hemLine=(o,up=0)=>{ const hw=o.hw??105, y=(o.hem??548)-up, s=o.sag??12; return `M${x(-hw-6)} ${n(y)}C${x(-hw*.7)} ${n(y+s)} ${x(-hw*.3)} ${n(y+s)} ${x(0)} ${n(y+s)}S${x(hw*.7)} ${n(y+s)} ${x(hw+6)} ${n(y)}` }
const band=(o,c,w=14,up=5)=>stroke(hemLine(o,up),c,w)
const ribs=(o,c)=>[...Array(15).keys()].map(i=>stroke(`M${x((i-7)*14)} ${n((o.hem??548)-10)}v22`,c,2.2)).join('')
const buttons=(ys,c,at=0)=>ys.map(y=>dot(L+at,y,4.8,c,` stroke="${line(c)}" stroke-width="1.8"`)).join('')
const folds=(top,hem,w0,w1,k,c,w=2.4)=>[...Array(k).keys()].map(i=>{ const u=(i+1)/(k+1)*2-1; return stroke(`M${x(u*w0)} ${n(top+10)}Q${x(u*(w0+w1)/2)} ${n((top+hem)/2)} ${x(u*w1)} ${n(hem+6)}`,c,w) }).join('')
// A skirt from a waist to a hem. edge: how deep its scallops hang and how many there are
export const SKIRT={top:484,w0:99,hem:596,w1:138,sag:12,depth:0,count:9,pleats:0}
export function skirt(g, o, fill, c, inside='') {
  const {top,w0,hem,w1,sag,depth,count,pleats}={...SKIRT,...o}
  const low=depth?frill(L+w1,L-w1,hem,depth,count,sag):`Q${x(w1*.5)} ${n(hem+sag*1.6)} ${x(0)} ${n(hem+sag*1.6)}Q${x(-w1*.5)} ${n(hem+sag*1.6)} ${x(-w1)} ${n(hem)}`
  const d=`M${x(-w0)} ${top}Q${x(0)} ${top+6} ${x(w0)} ${top}C${x(w0+16)} ${n(top+(hem-top)*.3)} ${x(w1-4)} ${n(hem-(hem-top)*.35)} ${x(w1)} ${hem}${low}C${x(-w1+4)} ${n(hem-(hem-top)*.35)} ${x(-w0-16)} ${n(top+(hem-top)*.3)} ${x(-w0)} ${top}Z`
  return cloth(g,d,fill,c,folds(top,hem,w0,w1,pleats||4,crease(c),pleats?2.6:2)+inside)
}
const tiers=(g,list,o={})=>list.map(([hem,w1,fill,c],i)=>skirt(g,{...o,hem,w1,depth:9,count:Math.round(w1/14)},fill,c)).join('')

// ---------- tops, dresses and whole suits ----------
// at: cut of the body part; on(a,b,g): drawn on the cloth; over(a,b,g): drawn past its edge; skirt(a,b,g): what hangs below
// arm 0: no sleeves of its own; dress: covers a bottom; suit: has legs, so a bottom comes off
const T = (ko,en,o={}) => N(ko,en,{at:{},...o})
const crop={hem:486,hw:100}, long={hem:590,hw:118,sag:9}, waist={hem:484,hw:99,sag:8}
const wrap=(b)=>stroke('M264 344L322 452L338 560',b,13)+stroke('M336 344L296 410',b,13)
const sash=(c,e,y=478,h=26)=>shape(`M196 ${y}Q300 ${y+10} 404 ${y}V${y+h}Q300 ${y+h+10} 196 ${y+h}Z`,c,line(c),2.6)+(e?stroke(`M198 ${y+h/2}Q300 ${y+h/2+10} 402 ${y+h/2}`,e,4):'')
export const TOPS = [
  N('없음','None',{none:1}),
  T('반팔 티셔츠','T-shirt'),
  T('민소매','Tank top',{at:{tank:50,ny:388},arm:0,on:(a,b)=>stroke('M264 344C264 392 336 392 336 344',b,9)}),
  T('헐렁한 티','Oversized tee',{at:long}),
  T('크롭 티','Crop top',{at:crop}),
  T('셔츠','Shirt',{at:{hem:556},on:(a,b)=>stroke('M300 372V572',line(a),2.2)+buttons([398,428,458,488,518,548],b)}),
  T('후드티','Hoodie',{at:{hem:560,hw:112},hood:1,on:(a,b)=>band({hem:560,hw:112},shade(a,.18),16,4)+shape('M252 486Q300 494 348 486L362 536Q300 546 238 536Z',shade(a,.1),line(a),2.4)+stroke('M284 384V430M316 384V430',b,5)+dot(284,432,5,b)+dot(316,432,5,b),over:(a)=>shape('M226 372C240 344 360 344 374 372C364 400 330 402 300 384C270 402 236 400 226 372Z',shade(a,.12),line(a),2.8)}),
  T('니트 스웨터','Sweater',{at:{hem:556,hw:110},on:(a,b)=>band({hem:556,hw:110},b,17,4)+ribs({hem:556},shade(b,.25))+[0,1,2,3,4].map(i=>stroke(`M${212+i*44} 420q6 8 0 16t0 16t0 16t0 16t0 16`,crease(a),2.2)).join('')}),
  T('목폴라','Turtleneck',{at:{hem:552,hw:106},on:(a)=>ribs({hem:552},crease(a)),over:(a)=>shape('M246 350C246 336 354 336 354 350V384Q300 398 246 384Z',lite(a,.12),line(a),2.8)+stroke('M250 372Q300 386 350 372',crease(a),2.4)}),
  T('니트 조끼','Knit vest',{at:{hem:540,tank:56,v:436,nw:42},arm:'under',on:(a,b)=>stroke('M258 346L300 434L342 346',b,9)+band({hem:540},b,13,4)+[[250,470],[300,490],[350,470]].map(([x,y])=>shape(`M${x} ${y-20}L${x+16} ${y}L${x} ${y+20}L${x-16} ${y}Z`,b,null,0,' opacity=".55"')).join('')}),
  T('턱받이','Bib',{arm:0,shape:()=>'M232 348C226 420 254 462 300 462C346 462 374 420 368 348Q300 372 232 348Z',on:(a,b)=>stroke('M240 356C236 416 260 450 300 450C340 450 364 416 360 356',b,5,' stroke-dasharray="2 9"')}),
  T('멜빵바지','Dungarees',{suit:1,arm:'under',shape:()=>half([['M',0,420],['L',56,420],['L',62,470],['C',88,476,102,490,103,520],['C',104,570,84,600,60,604],['L',0,606]]),legs:[.55,42],on:(a,b)=>shape('M262 446H338V486Q300 500 262 486Z',lite(a,.12),line(a),2.2)+stroke('M264 452H336',b,3,' stroke-dasharray="5 5"'),over:(a,b)=>both(stroke('M350 424L346 352',line(a),17)+stroke('M350 424L346 352',a,12)+dot(350,430,7,b,` stroke="${line(b)}" stroke-width="2"`))}),
  T('점프수트','Jumpsuit',{suit:1,at:{hem:560,hw:103},legs:[.78,41],on:(a,b)=>stroke('M300 372V590',b,5)+sash(b,null,490,16)}),
  T('잠옷','Pajamas',{suit:1,at:{hem:562,hw:108},legs:[.86,43],on:(a,b)=>stroke('M300 376V566',b,3)+buttons([408,444,480,516],b)+shape('M330 416H362V446Q346 456 330 446Z',shade(a,.08),b,3)}),
  T('유카타','Yukata',{dress:1,at:waist,on:(a,b)=>wrap(lite(b,.6)),skirt:(a,b,g)=>skirt(g,{hem:624,w1:112,sag:6},g.fill.top,a,stroke('M330 480L346 640',b,8)),over:(a,b)=>sash(b,lite(b,.5),466,34)}),
  T('한복 저고리','Jeogori',{at:{hem:462,hw:97,v:420,nw:40},on:(a,b)=>stroke('M262 346L300 416L300 480M338 346L286 430',lite(b,.75),12)+stroke('M262 346L300 416',b,3)+band({hem:462,hw:97},b,7,2),over:(a,b)=>shape('M300 424C292 440 270 446 256 438C262 424 286 416 300 424Z',b,line(b),2.2)+shape('M298 426L286 556L306 560L310 428Z',b,line(b),2.2)+shape('M306 428L320 520L338 516L316 424Z',b,line(b),2.2)}),
  T('치파오','Qipao',{dress:1,at:{hem:484,hw:98},on:(a,b)=>stroke('M300 368Q340 392 384 408',b,6)+dot(318,380,5,b)+dot(350,398,5,b),skirt:(a,b,g)=>skirt(g,{hem:618,w1:106,sag:8,pleats:0},g.fill.top,a,stroke('M394 620Q300 640 206 620',b,8)+stroke('M362 540L366 640',line(a),2.6)),over:(a,b)=>shape('M252 352Q300 372 348 352V374Q300 392 252 374Z',a,line(a),2.6)+stroke('M256 372Q300 390 344 372',b,3.4)}),
  T('세일러 원피스','Sailor dress',{dress:1,at:waist,on:()=>'',skirt:(a,b,g)=>skirt(g,{hem:602,w1:138,pleats:9},g.fill.top,a,stroke('M156 588Q300 612 444 588',b,6)+stroke('M156 576Q300 600 444 576',b,3)),over:(a,b)=>sash(b,null,474,16)}),
  T('캉캉 드레스','Tiered dress',{dress:1,at:waist,skirt:(a,b,g)=>tiers(g,[[616,152,lite(b,.1),b],[572,134,g.fill.top,a],[530,116,lite(b,.1),b]]),over:(a,b)=>sash(b,null,474,14)}),
  T('공주 드레스','Princess gown',{dress:1,at:waist,on:(a,b)=>stroke('M300 380V484M276 384L284 484M324 384L316 484',crease(a),2)+stroke('M282 410L318 426M318 410L282 426M284 440L316 456M316 440L284 456',b,3),skirt:(a,b,g)=>skirt(g,{hem:624,w1:168,depth:10,count:11},lite(b,.35),b)+shape(`M206 482Q300 494 394 482C440 520 462 570 466 606C420 590 380 560 300 500C220 560 180 590 134 606C138 570 160 520 206 482Z`,g.fill.top,line(a),3)+both(bow(420,566,15,b,line(b),crease(b))),over:(a,b)=>sash(b,null,472,14)}),
  T('점퍼스커트','Pinafore',{dress:1,arm:'under',at:{hem:484,hw:99,tank:50,v:420,nw:38},skirt:(a,b,g)=>skirt(g,{hem:598,w1:132,pleats:7},g.fill.top,a),over:(a,b)=>sash(a,null,474,14)+buttons([444,466],b)}),
  T('메이드복','Maid dress',{dress:1,at:waist,skirt:(a,b,g)=>skirt(g,{hem:606,w1:148,depth:8,count:12},g.fill.top,a)+shape(`M236 482H364C380 520 384 552 380 572${frill(380,220,572,9,7,16)}C216 552 220 520 236 482Z`,b,line(b),2.8),over:(a,b)=>shape('M262 384Q300 396 338 384L346 484H254Z',b,line(b),2.6)+both(shape('M336 384C360 366 384 374 390 392C372 388 354 396 344 408Z',b,line(b),2.4))+sash(b,null,472,14)}),
  T('발레 튀튀','Tutu',{dress:1,arm:0,at:{hem:496,hw:98,tank:44,ny:402,sag:8},on:(a,b)=>stroke('M262 346C262 408 338 408 338 346',lite(a,.5),5),skirt:(a,b,g)=>[[530,176,.7],[518,160,.45],[506,142,.2]].map(([y,w,k])=>shape(`M208 486Q300 498 392 486Q${x(w)} ${y-24} ${x(w)} ${y}${frill(L+w,L-w,y,10,14,22)}Q${x(-w)} ${y-24} 208 486Z`,lite(b,k),line(b),2.4,' fill-opacity=".9"')).join(''),over:(a,b)=>bow(300,484,13,b,line(b),crease(b))}),
  T('축구 유니폼','Football kit',{at:{hem:552,hw:108},on:(a,b)=>[-84,-42,0,42,84].map(i=>`<rect x="${L+i-10}" y="330" width="20" height="260" fill="${b}" opacity=".9"/>`).join('')+stroke('M262 346C262 386 338 386 338 346',b,8)}),
  T('농구 유니폼','Basketball jersey',{arm:0,at:{hem:560,hw:108,tank:50,ny:396},on:(a,b)=>stroke('M264 344C264 400 336 400 336 344',b,10)+both(stroke('M388 414C402 460 408 510 408 570',b,14))}),
  T('야구 점프 셔츠','Baseball shirt',{at:{hem:556},on:(a,b)=>stroke('M300 372V572M262 346Q268 380 300 386Q332 380 338 346',b,5)+buttons([410,446,482,518],b)}),
  T('우주복','Space suit',{suit:1,at:{hem:560,hw:110},legs:[.8,46],on:(a,b)=>shape(rect(258,414,84,58,10),lite(b,.7),line(b),2.6)+dot(276,434,6,'#ff6b7f')+dot(296,434,6,'#ffd34d')+dot(316,434,6,'#6fd08a')+stroke('M272 456H328',b,5)+stroke('M190 506Q300 522 410 506',b,10),over:(a,b)=>shape('M240 348C240 334 360 334 360 348V376Q300 394 240 376Z',lite(b,.4),line(b),3)}),
  T('잠수복','Wetsuit',{suit:1,at:{hem:560,hw:102},legs:[.6,39],on:(a,b)=>both(shape('M352 340C366 420 360 520 342 620L440 620V340Z',b))+stroke('M300 372V480',lite(a,.4),4)+dot(300,484,4,SILVER)}),
  T('공룡 잠옷','Dinosaur suit',{suit:1,at:{hem:564,hw:112},legs:[.9,48],on:(a,b)=>shape('M300 392C348 392 366 450 364 510C362 570 338 596 300 596C262 596 238 570 236 510C234 450 252 392 300 392Z',b)+[430,466,502,538].map(y=>stroke(`M246 ${y}Q300 ${y+10} 354 ${y}`,shade(b,.2),3)).join('')}),
  T('딸기 원피스','Strawberry dress',{dress:1,arm:'under',at:{hem:470,hw:97,tank:52,ny:392},skirt:(a,b,g)=>shape('M202 456C166 480 160 540 196 588C230 624 370 624 404 588C440 540 434 480 398 456Q300 474 202 456Z',g.fill.top,line(a),3)+[[230,510],[270,540],[310,508],[350,542],[384,508],[240,568],[300,582],[360,580],[202,540],[402,546]].map(([x,y])=>shape(`M${x} ${y-7}Q${x+6} ${y+3} ${x} ${y+7}Q${x-6} ${y+3} ${x} ${y-7}Z`,b)).join(''),over:()=>shape('M206 462L222 486L244 470L262 494L282 474L300 498L318 474L338 494L356 470L378 486L394 462Q300 480 206 462Z','#5fb35a','#2f6b38',2.6)}),
  T('호박 원피스','Pumpkin dress',{dress:1,arm:'under',at:{hem:470,hw:97,tank:52,ny:392},skirt:(a,b,g)=>shape('M206 458C150 470 144 566 200 602C240 622 360 622 400 602C456 566 450 470 394 458Q300 476 206 458Z',g.fill.top,line(a),3)+stroke('M240 470C216 510 220 580 246 612M300 476V616M360 470C384 510 380 580 354 612',crease(a),3)+both(shape('M330 520L352 500L366 526Z',b))+shape('M252 552L272 564L286 554L300 566L314 554L328 564L348 552Q340 588 300 590Q260 588 252 552Z',b)}),
  T('꿀벌 옷','Bee suit',{suit:1,at:{hem:562,hw:108},legs:[.3,42],on:(a,b)=>[420,468,516,564].map(y=>stroke(`M180 ${y}Q300 ${y+16} 420 ${y}`,b,22)).join('')}),
  T('하와이안 셔츠','Aloha shirt',{at:{hem:560,hw:112,v:424,nw:44},on:(a,b)=>[[226,440],[366,430],[250,520],[354,516],[298,470]].map(([x,y],i)=>flower(x,y,17,i%2?b:lite(b,.4),'#ffe27a')).join('')+stroke('M300 424V580',line(a),2.2)+buttons([448,488,528],'#fffaf0'),over:(a)=>both(shape('M300 424L344 350L372 366L352 404L330 398Z',lite(a,.12),line(a),2.6))}),
  T('코르셋','Corset',{arm:0,at:{hem:538,hw:98,tank:54,ny:410,sag:14},on:(a,b)=>stroke('M300 408V556M262 400L270 552M338 400L330 552',crease(a),2.4)+[424,446,468,490,512].map(y=>stroke(`M286 ${y}L314 ${y+14}M314 ${y}L286 ${y+14}`,b,3)).join(''),over:(a,b)=>stroke('M248 372Q262 408 300 410Q338 408 352 372',lite(b,.4),6)}),
  T('러플 블라우스','Ruffled blouse',{at:{hem:550},on:(a,b)=>[400,430,460,490,520].map(y=>shape(`M272 ${y}Q300 ${y+10} 328 ${y}${frill(328,272,y+10,6,4,6)}Z`,lite(b,.3),line(b),2)).join('')}),
  T('인어 드레스','Mermaid gown',{dress:1,arm:0,at:{hem:484,hw:97,tank:48,ny:404},on:(a,b)=>both(shape('M300 432C304 402 352 396 366 424C362 452 324 462 300 448Z',b,line(b),2.4)),skirt:(a,b,g)=>shape('M202 480C196 540 230 582 246 604C226 616 196 630 168 634C200 650 260 646 300 628C340 646 400 650 432 634C404 630 374 616 354 604C370 582 404 540 398 480Q300 494 202 480Z',g.fill.top,line(a),3)+[506,528,550,572].map((y,r)=>[...Array(6-r).keys()].map(i=>stroke(`M${n(L-(5-r)*16+i*32-16)} ${y}q16 18 32 0`,b,2.6)).join('')).join('')}),
  T('산타 원피스','Santa dress',{dress:1,at:waist,on:()=>'',skirt:(a,b,g)=>skirt(g,{hem:598,w1:138},g.fill.top,a)+[...Array(12).keys()].map(i=>dot(168+i*24,602+Math.sin((i+.5)/12*Math.PI)*12,16,b,` stroke="${shade(b,.25)}" stroke-width="2"`)).join('')+[...Array(12).keys()].map(i=>dot(168+i*24,600+Math.sin((i+.5)/12*Math.PI)*12,14,b)).join(''),over:()=>sash('#2b2730',null,476,18)+shape(rect(284,470,32,32,5),'none',GOLD,6)}),
  T('군악대 재킷','Marching jacket',{at:{hem:548,hw:106},on:(a,b)=>[402,432,462,492].map(y=>stroke(`M244 ${y}Q300 ${y+12} 356 ${y}`,b,6)+dot(244,y,6,b)+dot(356,y,6,b)).join('')+stroke('M300 372V570',line(a),2.4)+buttons([408,438,468,498],GOLD)+band({hem:548,hw:106},b,9,3)}),
  T('미라 붕대','Mummy wraps',{suit:1,at:{hem:560,hw:103},legs:[.72,40],on:(a,b)=>[[180,400,420,424],[180,440,420,420],[180,456,420,474],[180,500,420,478],[180,516,420,536],[180,560,420,540],[180,590,420,580]].map(([p,q,r,s])=>stroke(`M${p} ${q}L${r} ${s}`,shade(a,.28),3)).join('')+shape('M334 452L372 446V462L336 468Z',b,null,0,' opacity=".5"'),over:(a)=>shape('M398 520L430 548L420 556L394 536Z',a,line(a),2.4)}),
  T('발레복 볼레로 니트','Wrap cardigan',{at:{hem:500,hw:101,v:446,nw:40},on:(a,b)=>stroke('M260 346L340 500M340 346L300 446',crease(a),3)+ribs({hem:500},crease(a)),over:(a,b)=>bow(352,488,13,b,line(b),crease(b))}),
  T('크리스마스 스웨터','Festive sweater',{at:{hem:556,hw:110},on:(a,b)=>stroke('M186 430l14 -12 14 12 14 -12 14 12 14 -12 14 12 14 -12 14 12 14 -12 14 12 14 -12 14 12 14 -12 14 12 14 -12 14 12',b,5)+shape('M300 440L330 484H316L338 516H262L284 484H270Z','#4c9a5a','#2f6b38',2)+dot(290,492,4,'#ffd34d')+dot(310,476,4,'#ff6b7f')+dot(312,504,4,'#8fc1ff')+shape(star(300,438,9),GOLD)+band({hem:556,hw:110},b,15,4)}),
  T('케이크 드레스','Cake dress',{dress:1,arm:'under',at:{hem:472,hw:96,tank:50,ny:392},skirt:(a,b,g)=>shape('M196 466Q300 482 404 466L426 600Q300 626 174 600Z',g.fill.top,line(a),3)+shape(`M192 464Q300 482 408 464L414 502${frill(414,186,502,12,8,14)}Z`,b,line(b),2.6)+shape(`M180 560Q300 584 420 560L424 582${frill(424,176,582,8,11,14)}Z`,b,line(b),2.4)+[214,257,300,343,386].map((v,i)=>dot(v,486+Math.sin(i/4*Math.PI)*10,9,'#e0245e',' stroke="#8a1238" stroke-width="2"')).join('')}),
  T('교복 조끼 셔츠','School vest',{at:{hem:548},on:(a,b)=>shape(cut({hem:548,tank:58,v:442,nw:44}),b,line(b),2.6)+stroke('M256 346L300 440L344 346',lite(b,.7),5)}),
  T('요정 드레스','Fairy dress',{dress:1,arm:0,at:{hem:484,hw:97,tank:42,ny:404},on:(a,b)=>stroke('M262 348C262 410 338 410 338 348',b,5),skirt:(a,b,g)=>[-118,-70,-24,24,70,118].map((v,i)=>shape(`M${x(v*.62)} 478C${x(v*.8-34)} 530 ${x(v*1.1-26)} 588 ${x(v*1.16)} 628C${x(v*1.1+28)} 588 ${x(v*.8+34)} 530 ${x(v*.62)} 478Z`,i%2?lite(b,.2):g.fill.top,line(i%2?b:a),2.6)).join(''),over:(a,b)=>flower(300,482,17,b,'#ffe27a',line(b))+both(flower(330,482,11,lite(b,.4),'#ffe27a',line(b)))}),
  T('만두 옷','Dumpling suit',{suit:1,shape:()=>'M234 352C178 400 156 520 188 580C214 622 386 622 412 580C444 520 422 400 366 352Q300 380 234 352Z',legs:[.2,40],on:(a,b)=>stroke('M236 372C214 420 206 470 210 520M364 372C386 420 394 470 390 520M268 376C258 410 254 440 256 470M332 376C342 410 346 440 344 470M300 382V452',crease(a),3)+dot(276,520,5,b)+dot(324,520,5,b)+stroke('M288 534Q300 544 312 534',b,4)})
]
export const isSuit=l=>!!TOPS[l.top].suit, isDress=l=>!!TOPS[l.top].dress

export function top(g) {
  const o=TOPS[g.look.top], a=g.look.topA, b=g.look.topB
  if (o.none) return ''
  let out=''
  // A vest or pinafore goes over a plain shirt in its second color.
  if (o.arm==='under') out+=cloth(g,cut({hem:o.at.hem?Math.min(o.at.hem,530):540}),lite(b,.55),lite(b,.55))
  if (o.suit) out+=trousers(g,{top:520,legs:o.legs,fill:g.fill.top,c:a,suit:1})
  if (o.skirt) out+=o.skirt(a,b,g)
  return out+cloth(g,o.shape?.()??cut(o.at),g.fill.top,a,o.on?.(a,b,g)??'')+(o.over?.(a,b,g)??'')
}

// ---------- sleeves ----------
// t: how far down the arm, w: extra width along it, cuff: height of a band in the second color
const S = (ko,en,t,w,o={}) => N(ko,en,{t,w:typeof w==='function'?w:()=>w,...o})
export const SLEEVES = [
  N('민소매','Sleeveless',{none:1}),
  S('캡 소매','Cap',.22,u=>10+4*u),S('반팔','Short',.4,8),S('넉넉한 반팔','Loose short',.5,u=>10+6*u),S('퍼프','Puff',.36,u=>8+16*Math.sin(Math.PI*Math.min(1,u*1.02)),{cuff:9}),S('칠부','Three-quarter',.66,u=>8-2*u),
  S('긴팔','Long',.86,7),S('긴팔 커프스','Long with cuffs',.88,7,{cuff:13}),S('벌룬','Balloon',.86,u=>7+18*Math.sin(Math.PI*u),{cuff:12}),S('나팔','Bell',.8,u=>7+20*Math.max(0,u-.4)/.6),
  S('프릴','Ruffled',.42,8,{frill:1}),S('두 겹','Layered',.44,9,{under:.86}),S('줄무늬 팔','Striped arm',.86,7,{rings:1}),S('기모노 소매','Kimono',.72,u=>8+26*u),
  S('털 커프스','Fur cuffs',.82,8,{fur:1}),S('뾰족 소매','Pointed',.6,8,{point:1}),S('시스루','Sheer',.86,8,{sheer:1,cuff:9}),S('리본 소매','Ribbon tie',.5,u=>8+10*u,{tie:1})
]
const wide=(f,t)=>u=>armWidth(u*t)+f(u)
function sleeveOf(g, k, o, a, b, fill) {
  const s=k.strip, w=wide(o.w,o.t), d=s.path(w,-.1,o.t,{steps:18}), end=armWidth(o.t)+o.w(1)
  let out=''
  if (o.under) out+=cloth(g,s.path(u=>armWidth(u*o.under)+4,-.1,o.under),lite(b,.35),b,'',3,true)
  out+=o.sheer?shape(d,a,null,0,' opacity=".45"')+stroke(d.slice(0,-1),line(a),2.6):cloth(g,d,fill,a,o.rings?[.12,.3,.48,.66].map(t=>shape(s.band(armWidth(t)+12,t,12),b)).join(''):'',3,true)
  if (o.cuff) out+=shape(s.band(end+2,o.t-.06,o.cuff),b,line(b),2.4)
  if (o.frill) out+=[-1,0,1].map(i=>{ const p=s.side(o.t,i*end*.72); return dot(p[0],p[1],11,lite(b,.2),` stroke="${line(b)}" stroke-width="2"`) }).join('')
  if (o.fur) out+=[-1,-.33,.33,1].map(i=>{ const p=s.side(o.t,i*end); return dot(p[0],p[1],11,b,` stroke="${shade(b,.3)}" stroke-width="2.2"`) }).join('')+[-.7,0,.7].map(i=>{ const p=s.side(o.t,i*end); return dot(p[0],p[1],11,b) }).join('')
  if (o.point) { const e=s.at(o.t), p=s.side(o.t,end), q=s.side(o.t,-end); out+=shape(`M${pt(...p)}L${pt(e.x+e.dx*26,e.y+e.dy*26)}L${pt(...q)}Z`,b,line(b),2.4) }
  if (o.tie) { const e=s.at(o.t-.06); out+=stroke(`M${pt(...s.side(o.t-.06,end-2))}L${pt(...s.side(o.t-.06,-end+2))}`,b,6)+place(bow(0,0,9,b,line(b),crease(b)),e.x,e.y,e.angle-90) }
  return out
}
export function sleeve(g, k) {
  const l=g.look, o=TOPS[l.top]
  if (o.none||o.arm===0) return ''
  if (o.arm==='under') { const s=SLEEVES[l.sleeve]; return s.none?'':sleeveOf(g,k,s,lite(l.topB,.55),l.topB,lite(l.topB,.55)) }
  const s=SLEEVES[l.sleeve]; return s.none?'':sleeveOf(g,k,s,l.topA,l.topB,g.fill.top)
}

// ---------- collars and details: they sit in the small space between chin and belly ----------
const C = (ko,en,f,o={}) => N(ko,en,{f,...o})
export const COLLARS = [
  N('없음','None',{none:1}),
  C('둥근 목','Crew neck',(a,b)=>stroke('M262 346C262 382 338 382 338 346',line(b),12)+stroke('M262 346C262 382 338 382 338 346',b,7)),
  C('브이넥','V-neck',(a,b)=>shape('M262 346L300 402L338 346Q300 366 262 346Z',lite(b,.4))+stroke('M260 346L300 404L340 346',line(b),11)+stroke('M260 346L300 404L340 346',b,6)),
  C('셔츠 카라','Shirt collar',(a,b)=>both(shape('M300 370L262 348L240 366L262 404Z',lite(b,.5),line(b),2.6))),
  C('피터팬 카라','Peter Pan',(a,b)=>both(shape('M300 372C290 356 256 340 232 356C220 380 244 402 272 398C290 394 298 384 300 372Z',b,line(b),2.6))),
  C('세일러 카라','Sailor',(a,b)=>shape('M300 414L236 346L214 372L226 404Q264 402 300 414Q336 402 374 404L386 372L364 346Z',b,line(b),2.7)+stroke('M226 378L234 396Q268 394 300 404Q332 394 366 396L374 378',lite(b,.85),3.4)),
  C('러플 카라','Ruffle',(a,b)=>shape(`M230 350Q300 384 370 350L382 374${frill(382,218,374,11,8,22)}Z`,lite(b,.3),line(b),2.6)),
  C('나비넥타이','Bow tie',(a,b)=>both(shape('M300 368L264 348L244 364L262 398Z',lite(a,.6),line(a),2.4))+bow(300,378,19,b,line(b),crease(b),false)),
  C('넥타이','Necktie',(a,b)=>both(shape('M300 370L264 348L244 364L262 400Z',lite(a,.6),line(a),2.4))+shape('M288 368H312L307 384L322 452L300 476L278 452L293 384Z',b,line(b),2.6)+stroke('M284 424L316 410M281 446L320 430',lite(b,.5),4)),
  C('리본 타이','Ribbon tie',(a,b)=>bow(300,378,26,b,line(b),crease(b))),
  C('레이스 카라','Lace',(a,b)=>shape(`M232 348Q300 380 368 348L390 380${frill(390,210,380,9,10,26)}Z`,'#fffdf8',line(b),2.4)+[...Array(9).keys()].map(i=>dot(222+i*19.5,388+Math.sin((i+.5)/9*Math.PI)*24,3.4,b)).join('')),
  C('스카프','Neckerchief',(a,b)=>shape('M232 348Q300 380 368 348L378 372L300 424L222 372Z',b,line(b),2.7)+shape('M288 406L276 446L300 436L324 446L312 406Z',b,line(b),2.4)+dot(300,408,11,lite(b,.3),` stroke="${line(b)}" stroke-width="2.4"`)),
  C('차이나 카라','Mandarin',(a,b)=>shape('M248 350Q300 372 352 350V372Q300 392 248 372Z',a,line(a),2.6)+stroke('M250 370Q300 390 350 370',b,4)+dot(300,384,5,b)),
  C('털 카라','Fur',(a,b)=>[-76,-54,-28,0,28,54,76].map(v=>dot(L+v,384-Math.abs(v)*.32,21,b,` stroke="${shade(b,.3)}" stroke-width="4"`)).join('')+[-76,-54,-28,0,28,54,76].map(v=>dot(L+v,384-Math.abs(v)*.32,19,b)).join('')),
  C('광대 카라','Jester',(a,b)=>[-3,-2,-1,0,1,2,3].map(i=>place(shape('M-17 0L0 48L17 0Z',i%2?b:lite(b,.6),line(b),2.4)+dot(0,50,6,GOLD,' stroke="#8a6420" stroke-width="1.8"'),L+i*25,362-Math.abs(i)*4,-i*13)).join('')),
  C('꽃잎 카라','Petals',(a,b)=>[-2.5,-1.5,-.5,.5,1.5,2.5].map(i=>place(shape('M0 -6C22 0 22 36 0 46C-22 36 -22 0 0 -6Z',b,line(b),2.4),L+i*27,366-Math.abs(i)*5,-i*15)).join('')),
  C('별 카라','Starry',(a,b)=>[-2,-1,0,1,2].map(i=>shape(star(L+i*34,380-Math.abs(i)*9,19,.55),b,line(b),2.4)).join('')),
  C('망토 카라','Capelet',(a,b)=>shape('M226 346C196 372 186 410 186 440Q244 460 300 440Q356 460 414 440C414 410 404 372 374 346Q300 384 226 346Z',b,line(b),2.8)+stroke('M190 430Q246 448 300 430Q354 448 410 430',lite(b,.5),4)+dot(300,378,8,GOLD,' stroke="#8a6420" stroke-width="2"')),
  C('진주 카라','Pearls',()=>[...Array(11).keys()].map(i=>{ const u=i/10*2-1; return pearl(L+u*66,384-u*u*26,8) }).join('')),
  C('물고기 뼈 카라','Fishbone',(a,b)=>stroke('M236 362Q300 400 364 362',line(b),9)+stroke('M236 362Q300 400 364 362',b,5)+[-44,-22,0,22,44].map(v=>stroke(`M${L+v} ${372-v*v*.006}V${402-v*v*.006}`,b,5)).join('')+shape('M364 362L388 346V378Z',b,line(b),2)+dot(232,360,12,b,` stroke="${line(b)}" stroke-width="2.4"`)+dot(229,357,3,INK))
]
const D = (ko,en,f) => N(ko,en,{f})
export const DECOS = [
  N('없음','None',{none:1}),
  D('단추','Buttons',c=>[420,450,480,510].map(y=>dot(L,y,6,c,` stroke="${line(c)}" stroke-width="2"`)+dot(L-1.6,y,1,line(c))+dot(L+1.6,y,1,line(c))).join('')),
  D('하트','Heart',c=>shape(heart(300,462,26),c,line(c),2.6)),D('별','Star',c=>shape(star(300,462,32,.5),c,line(c),2.6)),
  D('생선','Fish',c=>shape('M256 462C272 436 316 436 334 462L356 444V480L334 462C316 488 272 488 256 462Z',c,line(c),2.6)+dot(274,458,3.6,line(c))+stroke('M292 448Q300 462 292 476',line(c),2)),
  D('발바닥','Paw print',c=>oval(300,474,18,15,c)+[[276,456],[291,444],[309,444],[324,456]].map(([p,q])=>oval(p,q,7,9,c)).join('')),
  D('주머니','Pocket',c=>shape('M268 456H332V498Q300 516 268 498Z',c,line(c),2.6)+stroke('M268 466H332',lite(c,.5),3,' stroke-dasharray="5 5"')),
  D('숫자 9','Number nine',c=>stroke('M320 452A20 20 0 1 0 318 466M320 446V470Q318 496 288 494',line(c),15)+stroke('M320 452A20 20 0 1 0 318 466M320 446V470Q318 496 288 494',c,9)),
  D('큰 리본','Big bow',c=>bow(300,448,28,c,line(c),crease(c))),D('리본 세 개','Three bows',c=>[418,456,494].map((y,i)=>bow(300,y,16-i*1.5,c,line(c),crease(c),false)).join('')),
  D('딸기','Strawberry',c=>shape('M300 496C270 480 268 448 282 442Q300 436 318 442C332 448 330 480 300 496Z',c,line(c),2.6)+shape('M278 444L290 434L300 442L310 434L322 444Q300 452 278 444Z','#5fb35a','#2f6b38',2)+[[290,460],[308,458],[298,474]].map(([p,q])=>dot(p,q,2,'#fff6c8')).join('')),
  D('고양이 얼굴','Cat face',c=>shape('M270 440L274 412L292 428H308L326 412L330 440C336 470 318 484 300 484C282 484 264 470 270 440Z',c,line(c),2.6)+dot(288,452,3.4,line(c))+dot(312,452,3.4,line(c))+stroke('M294 464Q300 470 306 464',line(c),2.4)),
  D('데이지','Daisy',c=>flower(300,460,28,c,'#ffd34d',line(c))),D('레이스 앞판','Lace bib',c=>shape(`M262 392Q300 404 338 392L342 480${frill(342,258,480,8,5,10)}Z`,'#fffdf8',line(c),2.4)+[418,440,462].map(y=>dot(300,y,4,c)).join('')),
  D('훈장','Medal',c=>shape('M262 424H286L282 450H266Z',c,line(c),2)+stroke('M274 424V450','#fff',4)+dot(274,464,14,GOLD,' stroke="#8a6420" stroke-width="2.2"')+shape(star(274,464,8),'#fff2b8')),
  D('이름표','Name tag',c=>shape(rect(310,430,58,34,6),'#fffdf8',line(c),2.4)+shape('M310 442V436Q310 430 316 430H362Q368 430 368 436V442Z',c)+stroke('M322 453H356',line(c),3)),
  D('번개','Bolt',c=>shape('M312 420L272 470H298L286 506L330 454H304Z',c,line(c),2.6)),D('체리','Cherries',c=>stroke('M284 470Q288 440 312 428Q314 450 320 466','#4c8a4a',3.4)+shape('M312 428Q330 418 340 430Q326 440 312 428Z','#7cc46a','#2f6b38',2)+dot(282,480,12,c,` stroke="${line(c)}" stroke-width="2.4"`)+dot(320,476,12,c,` stroke="${line(c)}" stroke-width="2.4"`)),
  D('무지개','Rainbow',()=>['#ff8f9c','#ffd66e','#8fd39a','#8fb8ff'].map((c,i)=>stroke(`M${262+i*8} 484A${38-i*8} ${38-i*8} 0 0 1 ${338-i*8} 484`,c,8)).join('')+dot(262,486,10,'#fff')+dot(276,488,9,'#fff')+dot(338,486,10,'#fff')+dot(324,488,9,'#fff')),
  D('반짝이','Sparkles',c=>[[258,430,13],[330,446,17],[282,482,15],[340,506,11],[246,508,10]].map(([p,q,r])=>shape(sparkle(p,q,r),c,line(c),1.4)).join('')),
  D('쥐돌이','Mouse',c=>shape('M266 474C268 440 316 436 334 474Z',c,line(c),2.6)+dot(284,450,9,lite(c,.4),` stroke="${line(c)}" stroke-width="2.2"`)+dot(272,466,2.6,line(c))+stroke('M334 472Q352 476 350 456',line(c),3)),
  D('참치캔','Tuna can',c=>shape('M264 446H336V484Q300 500 264 484Z',c,line(c),2.6)+oval(300,446,36,11,'#e9edf5',` stroke="${line(c)}" stroke-width="2.6"`)+stroke('M284 472Q296 460 312 472L322 464V480L312 472Q296 484 284 472Z',lite(c,.8),3)),
  D('초승달','Crescent moon',c=>shape('M312 424A36 36 0 1 0 332 484A30 30 0 0 1 312 424Z',c,line(c),2.6)),D('닻','Anchor',c=>stroke('M300 438V498M274 478Q276 500 300 500Q324 500 326 478M286 450H314',line(c),11)+stroke('M300 438V498M274 478Q276 500 300 500Q324 500 326 478M286 450H314',c,6)+dot(300,430,8,'none',` stroke="${c}" stroke-width="5"`)),
  D('털실 뭉치','Yarn ball',c=>dot(300,464,26,c,` stroke="${line(c)}" stroke-width="2.6"`)+stroke('M278 454Q300 444 322 454M276 468Q300 458 324 468M282 482Q300 472 318 482M288 442Q280 464 290 488',lite(c,.5),2.4)+stroke('M322 478Q344 496 352 478',c,3.6)),
  D('기운 자국','Patches',c=>place(shape(rect(-18,-16,36,32,4),c,line(c),2.2)+stroke('M-18 -8h-6M-18 6h-6M18 -8h6M18 6h6M-8 -16v-6M8 -16v-6M-8 16v6M8 16v6',line(c),2.6),344,502,12)+place(shape(rect(-13,-12,26,24,4),lite(c,.4),line(c),2.2)+stroke('M-13 0h-5M13 0h5M0 -12v-5M0 12v5',line(c),2.4),256,440,-14)),
  D('방울 줄','Pom-poms',c=>stroke('M232 420Q300 470 368 420',line(c),2.4)+[[232,420],[262,438],[300,446],[338,438],[368,420]].map(([p,q])=>dot(p,q,11,c,` stroke="${line(c)}" stroke-width="2.2"`)).join(''))
]
export const collar = g => { const l=g.look, o=TOPS[l.top]; return o.none||o.hood?'':COLLARS[l.collar].f?.(l.topA,l.topB)??'' }
export const deco = g => { const l=g.look; return TOPS[l.top].none?'':DECOS[l.deco].f?.(l.decoColor)??'' }

// ---------- bottoms ----------
// legs: [how far down the leg, half width]
function trousers(g, {top=506,legs:[t,w],fill,c,inside='',cuff,flare=0,suit}) {
  const hips=half([['M',0,top+6],['L',100,top],['C',108,top+30,108,566,88,592],['C',64,610,20,608,0,602]]), leg=s=>g.sk[s].leg.path(u=>w-3*u+flare*Math.max(0,u-.4),-.12,t)
  const k=g.id+'c'+(g.n++), list=suit?[leg(1),leg(-1)]:[hips,leg(1),leg(-1)]
  return union(list,fill,line(c),3)+`<clipPath id="${k}">${list.map(d=>`<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${k})">${inside}</g>`+(suit?'':stroke('M300 566V604',line(c),2.4))
    +(cuff?[1,-1].map(s=>shape(g.sk[s].leg.band(w+flare*.6,t-.1,cuff[0]),cuff[1],line(cuff[1]),2.4)).join(''):'')
}
const sideLines=(g,c,w=7,at=34)=>[1,-1].map(s=>stroke(`M${x(s*104)} 500C${x(s*110)} 550 ${x(s*96)} 580 ${pt(...g.sk[s].leg.side(.5,-s*at))}L${pt(...g.sk[s].leg.side(1,-s*at))}`,c,w)).join('')
const waistband=(c,y=506,h=14)=>shape(`M199 ${y}Q300 ${y+10} 401 ${y}L403 ${y+h}Q300 ${y+h+10} 197 ${y+h}Z`,c,line(c),2.4)
const B = (ko,en,f,o={}) => N(ko,en,{f,...o}), low={top:500,w0:101}
export const BOTTOMS = [
  N('없음','None',{none:1}),
  B('반바지','Shorts',(g,a,b)=>trousers(g,{legs:[.36,42],fill:g.fill.bottom,c:a})+waistband(b)),
  B('플리츠 스커트','Pleated skirt',(g,a,b)=>skirt(g,{...low,hem:594,w1:134,pleats:9},g.fill.bottom,a)+waistband(b),{skirt:1}),
  B('긴바지','Trousers',(g,a,b)=>trousers(g,{legs:[.86,41],fill:g.fill.bottom,c:a})+waistband(b)),
  B('청바지','Jeans',(g,a,b)=>trousers(g,{legs:[.84,40],fill:g.fill.bottom,c:a,cuff:[13,lite(a,.55)],inside:stroke('M206 536Q236 546 240 516M394 536Q364 546 360 516M300 520V560',b,2.6,' stroke-dasharray="5 4"')})+waistband(a)+dot(300,518,5,GOLD)),
  B('A라인 치마','A-line skirt',(g,a,b)=>skirt(g,{...low,hem:592,w1:136},g.fill.bottom,a,stroke('M158 584Q300 606 442 584',b,7))+waistband(a),{skirt:1}),
  B('망사 치마','Tulle skirt',(g,a,b)=>[[584,158,.6],[566,142,.35],[548,124,.1]].map(([h,w,k])=>skirt(g,{...low,hem:h,w1:w,depth:9,count:12},lite(a,k),a)).join('')+waistband(b),{skirt:1}),
  B('호박 바지','Bloomers',(g,a,b)=>shape('M200 506C166 530 168 600 214 616C250 622 290 614 300 596C310 614 350 622 386 616C432 600 434 530 400 506Q300 518 200 506Z',g.fill.bottom,line(a),3)+stroke('M230 522Q214 560 232 606M268 528Q262 566 268 608M370 522Q386 560 368 606M332 528Q338 566 332 608',crease(a),2.4)+waistband(b)),
  B('트레이닝 바지','Track pants',(g,a,b)=>trousers(g,{legs:[.86,43],fill:g.fill.bottom,c:a,inside:sideLines(g,b,8,30),cuff:[10,b]})+waistband(b)),
  B('레깅스','Leggings',(g,a,b)=>trousers(g,{legs:[.9,37],fill:g.fill.bottom,c:a})+waistband(a,508,8),{slim:1}),
  B('카고 바지','Cargo pants',(g,a,b)=>trousers(g,{legs:[.84,45],fill:g.fill.bottom,c:a,cuff:[9,shade(a,.2)]})+both(place(shape(rect(-13,-15,26,30,4),shade(a,.12),line(a),2.4)+stroke('M-13 -5H13',b,3),374,582))+waistband(b)),
  B('핫팬츠','Hot pants',(g,a,b)=>trousers(g,{legs:[.14,42],fill:g.fill.bottom,c:a})+waistband(b)+both(stroke('M370 540Q382 556 386 572',b,3.4))),
  B('긴 치마','Long skirt',(g,a,b)=>skirt(g,{...low,hem:634,w1:124,sag:8},g.fill.bottom,a,stroke('M172 622Q300 642 428 622',b,6))+waistband(b),{skirt:1}),
  B('한복 치마','Hanbok skirt',(g,a,b)=>skirt(g,{top:452,w0:93,hem:634,w1:158,pleats:8,sag:10},g.fill.bottom,a,stroke('M140 624Q300 646 460 624',b,9))+shape('M206 446Q300 460 394 446V464Q300 478 206 464Z',lite(b,.6),line(b),2.4),{skirt:1,high:1}),
  B('랩 스커트','Wrap skirt',(g,a,b)=>skirt(g,{...low,hem:590,w1:126},g.fill.bottom,a,stroke('M340 500C330 540 322 570 296 620',line(a),2.6)+stroke('M350 500C340 540 332 570 306 620',b,5))+waistband(b)+bow(344,514,13,b,line(b),crease(b)),{skirt:1}),
  B('티어드 치마','Tiered skirt',(g,a,b)=>tiers(g,[[614,148,lite(b,.15),b],[574,132,g.fill.bottom,a],[540,116,lite(b,.15),b]],low)+waistband(a),{skirt:1}),
  B('잎사귀 치마','Leaf skirt',(g,a,b)=>[-108,-72,-36,0,36,72,108].map((v,i)=>shape(`M${x(v*.8)} 504C${x(v-30)} 540 ${x(v*1.1-20)} 580 ${x(v*1.14)} 612C${x(v*1.1+22)} 580 ${x(v+30)} 540 ${x(v*.8)} 504Z`,i%2?b:g.fill.bottom,line(i%2?b:a),2.4)+stroke(`M${x(v*.8)} 516Q${x(v)} 560 ${x(v*1.12)} 598`,crease(i%2?b:a),2)).join('')+waistband(b),{skirt:1}),
  B('풍선 치마','Bubble skirt',(g,a,b)=>shape('M200 504C150 530 152 600 206 610Q300 628 394 610C448 600 450 530 400 504Q300 518 200 504Z',g.fill.bottom,line(a),3)+folds(504,600,94,120,6,crease(a))+shape(`M208 606Q300 624 392 606L388 616${frill(388,212,616,6,10,10)}Z`,b,line(b),2.2)+waistband(b),{skirt:1}),
  B('멜빵 반바지','Suspender shorts',(g,a,b)=>trousers(g,{legs:[.32,43],fill:g.fill.bottom,c:a})+waistband(a)+both(stroke('M350 510L344 354',line(b),13)+stroke('M350 510L344 354',b,8)+dot(350,512,6,GOLD,' stroke="#8a6420" stroke-width="1.8"')),{straps:1}),
  B('찢어진 청바지','Ripped jeans',(g,a,b)=>trousers(g,{legs:[.84,41],fill:g.fill.bottom,c:a,inside:both(shape('M330 588L366 582L362 604L334 606Z',lite(a,.75))+stroke('M332 592L364 588M334 599L362 596',shade(a,.2),2))})+waistband(a)+dot(300,518,5,GOLD)),
  B('나팔바지','Flares',(g,a,b)=>trousers(g,{legs:[.96,37],flare:42,fill:g.fill.bottom,c:a})+waistband(b)),
  B('훌라 치마','Hula skirt',(g,a,b)=>[...Array(17).keys()].map(i=>{ const v=(i-8)*14; return stroke(`M${x(v*.82)} 508Q${x(v)} 560 ${x(v*1.2)} ${n(598+(i%2)*10)}`,line(a),11)+stroke(`M${x(v*.82)} 508Q${x(v)} 560 ${x(v*1.2)} ${n(598+(i%2)*10)}`,i%2?lite(a,.3):a,8) }).join('')+[...Array(9).keys()].map(i=>flower(x(0)-88+i*22,512+Math.sin((i+.5)/9*Math.PI)*8,12,i%2?b:lite(b,.4),'#ffe27a',line(b))).join(''),{skirt:1}),
  B('프릴 반바지','Frilled shorts',(g,a,b)=>trousers(g,{legs:[.26,44],fill:g.fill.bottom,c:a})+[1,-1].map(s=>{ const e=g.sk[s].leg.at(.26); return place(shape(`M-46 -6H46L50 4${frill(50,-50,4,8,6,3)}Z`,b,line(b),2.4),e.x,e.y,e.angle-90) }).join('')+waistband(b)),
  B('스케이트 치마바지','Skort',(g,a,b)=>trousers(g,{legs:[.3,38],fill:shade(a,.25),c:a})+skirt(g,{...low,hem:566,w1:128,pleats:7},g.fill.bottom,a)+waistband(b),{skirt:1}),
  B('비늘 꼬리 치마','Mermaid tail',(g,a,b)=>shape('M200 504C194 560 232 600 250 622C226 634 196 646 166 648C206 668 262 664 300 644C338 664 394 668 434 648C404 646 374 634 350 622C368 600 406 560 400 504Q300 518 200 504Z',g.fill.bottom,line(a),3)+[528,550,572,594].map((y,r)=>[...Array(6-r).keys()].map(i=>stroke(`M${n(L-(5-r)*16+i*32-16)} ${y}q16 18 32 0`,b,2.6)).join('')).join('')+waistband(b),{skirt:1}),
  B('물방울 수영복','Swim trunks',(g,a,b)=>trousers(g,{legs:[.42,44],fill:g.fill.bottom,c:a,inside:sideLines(g,b,10,32)})+waistband(b)+stroke('M294 524L286 548M306 524L314 548','#fff',4))
]
export const bottom = g => { const l=g.look; return BOTTOMS[l.bottom].f?.(g,l.bottomA,l.bottomB)??'' }

// ---------- outerwear ----------
// gap: half the opening at the neck and at the hem; sl: sleeve [length, extra width]; late: worn over the arms; back: also hangs behind
const O = (ko,en,o) => N(ko,en,{hem:560,hw:114,gap:[24,34],sl:[.84,11],...o})
const panel=o=>`M${x(o.gap[0])} 350L${x(70)} 354C${x(82)} 366 ${x(88)} 392 ${x(92)} 418C${x(102)} 452 ${x(o.hw-1)} ${n(o.hem-60)} ${x(o.hw)} ${o.hem}Q${x((o.hw+o.gap[1])/2)} ${n(o.hem+9)} ${x(o.gap[1])} ${n(o.hem+10)}C${x(o.gap[1]-3)} ${n(o.hem-60)} ${x(o.gap[0]+4)} 430 ${x(o.gap[0])} 350Z`
const lapel=(c,k=1)=>both(shape(`M${x(22)} 350L${x(62)} 352L${x(66)} 392L${x(50)} 396L${x(56)} 410L${x(26)} ${n(452*k)}Z`,c,line(c),2.6))
const fur=(pts,c,r=14)=>pts.map(([p,q])=>dot(p,q,r,c,` stroke="${shade(c,.3)}" stroke-width="4"`)).join('')+pts.map(([p,q])=>dot(p,q,r-1.4,c)).join('')
const cape=(hem,hw)=>half([['M',0,364],['C',20,364,40,356,54,346],['C',92,362,hw-26,420,hw,hem],['Q',hw*.5,hem+16,0,hem+12]])
export const OUTERS = [
  N('없음','None',{none:1}),
  O('카디건','Cardigan',{on:(a,b)=>stroke(`M${x(28)} 350C${x(30)} 430 ${x(34)} 500 ${x(38)} 580`,b,11),over:(a,b)=>buttons([436,474,512],b,30)}),
  O('후드 집업','Zip hoodie',{on:(a,b)=>stroke(`M${x(26)} 350C${x(28)} 430 ${x(32)} 500 ${x(36)} 580`,SILVER,5),over:(a,b)=>shape('M222 368C236 340 364 340 378 368C372 396 344 402 326 380Q300 394 274 380C256 402 228 396 222 368Z',shade(a,.1),line(a),2.8)+both(stroke('M328 390V430',b,5))}),
  O('블레이저','Blazer',{hem:556,gap:[24,18],over:(a,b)=>lapel(shade(a,.15))+buttons([476,508],b,24)+shape('M352 436H380V448H352Z',b,line(b),1.8)}),
  O('청재킷','Denim jacket',{hem:520,hw:108,on:(a,b)=>stroke(`M${x(50)} 420H${x(100)}M${x(60)} 424V520M${x(30)} 510H${x(120)}`,b,2.6,' stroke-dasharray="5 4"'),over:(a,b)=>both(shape(`M${x(22)} 350L${x(62)} 350L${x(70)} 378L${x(36)} 390Z`,lite(a,.2),line(a),2.4)+dot(x(66),432,4.4,GOLD))}),
  O('라이더 재킷','Rider jacket',{hem:518,hw:107,gap:[24,14],on:(a,b)=>stroke(`M${x(44)} 400L${x(24)} 520`,SILVER,4)+stroke(`M${x(60)} 470L${x(92)} 456`,SILVER,4),over:(a,b)=>lapel(lite(a,.12),.96)+both(dot(x(52),388,3.6,SILVER)+dot(x(40),366,3.6,SILVER))+stroke('M194 516Q300 532 406 516',b,7)}),
  O('트렌치코트','Trench coat',{hem:604,hw:124,gap:[24,24],back:1,over:(a,b)=>lapel(lite(a,.15))+[446,476,540].map(y=>both(dot(x(36),y,5,b,` stroke="${line(b)}" stroke-width="1.8"`))).join('')+shape('M194 494Q300 512 406 494V512Q300 530 194 512Z',shade(a,.15),line(a),2.5)+shape(rect(286,496,28,26,4),'none',b,5)}),
  O('털 코트','Fur coat',{hem:592,hw:126,gap:[26,30],back:1,over:(a,b)=>fur([[238,362],[262,380],[288,394],[312,394],[338,380],[362,362]],b,18)+both(fur([[336,430],[338,462],[340,494],[342,526],[342,558],[344,588]],b,13))}),
  O('짧은 망토','Short cape',{late:1,sl:0,shape:()=>cape(486,152),on:(a,b)=>stroke('M140 478Q300 506 460 478',b,8),over:(a,b)=>bow(300,372,17,b,line(b),crease(b))}),
  O('왕의 망토','Royal cloak',{late:1,sl:0,back:'long',shape:()=>'M232 350C206 380 190 420 184 470L212 478C226 430 250 392 300 384C350 392 374 430 388 478L416 470C410 420 394 380 368 350Q300 384 232 350Z',over:(a,b)=>fur([[214,462],[212,436],[220,410],[236,388],[258,374],[284,370],[316,370],[342,374],[364,388],[380,410],[388,436],[386,462]],b,16)+[[222,424],[250,384],[300,372],[350,384],[378,424]].map(([p,q])=>oval(p,q,3,6,INK)).join('')+dot(300,392,10,GOLD,' stroke="#8a6420" stroke-width="2.2"')}),
  O('패딩','Puffer',{hem:548,hw:122,gap:[22,20],sl:[.84,17],on:(a)=>[414,450,486,522].map(y=>stroke(`M${x(10)} ${y}Q${x(70)} ${y+12} ${x(130)} ${y-6}`,crease(a),3)).join(''),over:(a,b)=>shape('M236 352C236 336 364 336 364 352V384Q300 400 236 384Z',b,line(b),2.8)+stroke('M300 390V552',SILVER,4)}),
  O('패딩 조끼','Puffer vest',{hem:542,hw:116,gap:[22,20],sl:0,on:(a)=>[414,450,486,520].map(y=>stroke(`M${x(10)} ${y}Q${x(70)} ${y+12} ${x(130)} ${y-6}`,crease(a),3)).join(''),over:(a,b)=>both(shape(`M${x(20)} 352L${x(58)} 350L${x(60)} 384L${x(24)} 398Z`,b,line(b),2.6))}),
  O('비옷','Raincoat',{hem:596,hw:134,gap:[10,8],back:1,sl:[.8,17],on:(a,b)=>stroke(`M${x(60)} 520h34v26h-34Z`,shade(a,.25),3),over:(a,b)=>buttons([424,466,508,550],b)+shape('M224 366C240 338 360 338 376 366C366 394 330 398 300 380C270 398 234 394 224 366Z',shade(a,.1),line(a),2.8)}),
  O('야구 점퍼','Varsity jacket',{hem:536,hw:112,cut2:1,on:(a,b)=>stroke(`M${x(16)} 528Q${x(70)} 540 ${x(124)} 526`,b,16)+stroke(`M${x(26)} 350C${x(28)} 430 ${x(30)} 480 ${x(34)} 540`,b,7),over:(a,b)=>stroke('M252 356Q300 382 348 356',line(b),16)+stroke('M252 356Q300 382 348 356',b,11)+place(stroke('M10 -9A12 12 0 1 0 10 9',line(b),9)+stroke('M10 -9A12 12 0 1 0 10 9',b,5),368,446)}),
  O('실험 가운','Lab coat',{hem:606,hw:122,gap:[26,26],back:1,over:(a,b)=>lapel(a)+shape(`M${x(56)} 440H${x(88)}V470H${x(56)}Z`,shade(a,.05),line(a),2.2)+stroke(`M${x(64)} 428V452M${x(74)} 432V452`,b,5)}),
  O('마녀 로브','Witch robe',{hem:622,hw:140,gap:[20,40],back:1,sl:[.86,26],on:(a,b)=>stroke(`M${x(24)} 350C${x(26)} 450 ${x(38)} 540 ${x(44)} 640`,b,8)+[[90,470],[70,540],[112,570],[88,606]].map(([p,q],i)=>shape(i%2?star(L+p,q,9):sparkle(L+p,q,12),b)).join(''),over:(a,b)=>shape('M288 372A15 15 0 1 0 306 394A12 12 0 0 1 288 372Z',GOLD,'#8a6420',2)}),
  O('담요','Blanket',{late:1,sl:0,shape:()=>'M226 346C180 366 156 440 152 540Q190 560 230 552C236 500 262 440 300 420C338 440 364 500 370 552Q410 560 448 540C444 440 420 366 374 346Q300 388 226 346Z',on:(a,b)=>both(stroke('M372 548Q410 556 450 536',b,10))+both(stroke('M388 400Q420 460 424 540M360 420Q384 470 390 548',b,4,' opacity=".7"'))}),
  O('배자','Hanbok vest',{hem:492,hw:102,gap:[20,16],sl:0,on:(a,b)=>stroke(`M${x(22)} 350C${x(20)} 420 ${x(18)} 460 ${x(18)} 510`,b,9)+stroke(`M${x(10)} 488Q${x(60)} 500 ${x(110)} 486`,b,7),over:(a,b)=>flower(300,440,13,b,GOLD,line(b))+both(flower(x(64),456,11,lite(b,.3),GOLD,line(b)))}),
  O('도포','Dopo robe',{hem:626,hw:130,gap:[16,12],back:1,sl:[.82,28],on:(a,b)=>stroke(`M${x(18)} 350L${x(14)} 640`,lite(a,.6),9),over:(a,b)=>stroke('M206 474Q300 490 394 474',b,8)+stroke('M292 482Q286 530 290 580M306 482Q314 530 308 588',b,6)+dot(290,584,7,b)+dot(308,592,7,b)}),
  O('볼레로','Bolero',{hem:462,hw:98,gap:[26,52],sl:[.5,13],on:(a,b)=>stroke(`M${x(28)} 350C${x(36)} 410 ${x(50)} 440 ${x(58)} 480`,b,7),over:(a,b)=>bow(300,380,14,b,line(b),crease(b))}),
  O('연미복','Tailcoat',{hem:500,hw:103,gap:[24,22],back:'tails',over:(a,b)=>lapel(b)+both(dot(x(36),470,4.6,GOLD))}),
  O('레이스 케이프','Lace capelet',{late:1,sl:0,shape:()=>`M234 348C196 366 170 410 164 446${frill(164,436,446,-10,12,-22).replace(/Q/g,'Q')}C430 410 404 366 366 348Q300 384 234 348Z`,on:(a,b)=>[...Array(9).keys()].map(i=>dot(188+i*28,430+Math.sin((i+.5)/9*Math.PI)*20,4.4,b)).join(''),over:(a,b)=>pearl(300,378,9)}),
  O('하오리','Haori',{hem:566,hw:120,gap:[26,40],sl:[.72,30],on:(a,b)=>stroke(`M${x(30)} 350C${x(32)} 440 ${x(40)} 500 ${x(46)} 590`,b,11),over:(a,b)=>stroke('M268 456Q300 474 332 456',b,5)+dot(300,466,6,b)}),
  O('구명조끼','Life vest',{hem:520,hw:112,gap:[12,10],sl:0,on:(a,b)=>stroke(`M${x(4)} 440H${x(120)}M${x(4)} 490H${x(120)}`,b,9),over:(a,b)=>shape(rect(280,430,40,20,5),'#3a3642','#1f1b28',2.2)+shape(rect(280,480,40,20,5),'#3a3642','#1f1b28',2.2)}),
  O('별밤 숄','Starry shawl',{late:1,sl:0,shape:()=>'M230 346C188 372 168 430 176 484L300 416L424 484C432 430 412 372 370 346Q300 388 230 346Z',on:(a,b)=>[[206,430],[240,392],[270,404],[330,404],[360,392],[394,430],[220,456],[380,456]].map(([p,q],i)=>shape(i%3?sparkle(p,q,10):star(p,q,9),b)).join('')}),
  O('경찰 재킷','Patrol jacket',{hem:548,hw:112,gap:[8,8],over:(a,b)=>both(shape(`M${x(8)} 368L${x(44)} 348L${x(66)} 366L${x(38)} 396Z`,lite(a,.15),line(a),2.5))+buttons([432,466,500],b)+shape(star(352,442,17,.6,6),b,line(b),2.2)+stroke('M190 524Q300 542 410 524',INK,13)+shape(rect(286,522,28,20,3),GOLD,'#8a6420',2)})
]
export function outer(g) {
  const l=g.look, o=OUTERS[l.outer], a=l.outerA, b=l.outerB
  if (o.none) return ''
  const body=o.shape?cloth(g,o.shape(),g.fill.outer,a,o.on?.(a,b)??''):[1,-1].map(s=>{ const p=cloth(g,panel(o),g.fill.outer,a,o.on?.(a,b)??''); return s>0?p:`<g transform="matrix(-1 0 0 1 600 0)">${p}</g>` }).join('')
  return body+(o.over?.(a,b)??'')
}
export function outerBack(g) {
  const l=g.look, o=OUTERS[l.outer], c=o.none?0:shade(l.outerA,.3)
  if (!o.back) return ''
  if (o.back==='long') return shape(half([['M',0,350],['L',60,350],['C',130,400,158,560,166,664],['Q',84,684,0,680]]),g.fill.outer,line(l.outerA),3)+folds(400,664,60,150,5,crease(l.outerA))
  if (o.back==='tails') return both(shape('M330 480H400C404 540 396 600 370 650C346 620 332 560 330 480Z',g.fill.outer,line(l.outerA),3))
  return shape(half([['M',0,420],['L',92,420],['C',110,480,o.hw,o.hem-60,o.hw+2,o.hem+4],['Q',60,o.hem+22,0,o.hem+20]]),c,line(l.outerA),3)
}
export function outerSleeve(g, k) {
  const l=g.look, o=OUTERS[l.outer]
  if (o.none||!o.sl) return ''
  const [t,e]=o.sl, c=o.cut2?lite(l.outerB,.1):l.outerA
  return sleeveOf(g,k,{t,w:u=>e+(e>20?e*.5*u:0),cuff:o.cut2?12:0},c,l.outerB,o.cut2?c:g.fill.outer)
}
export const late = l => !!OUTERS[l.outer].late

// ---------- socks and shoes ----------
// t: where on the leg they start
const K = (ko,en,t,o={}) => N(ko,en,{t,...o})
export const SOCKS = [
  N('맨발','Bare paws',{none:1}),K('발목 양말','Ankle socks',.78),K('짧은 양말','Crew socks',.56),K('긴 양말','Long socks',.24),K('줄무늬 양말','Striped socks',.24,{rings:1}),K('골지 두 줄','Sport socks',.4,{two:1}),K('프릴 양말','Frilly socks',.66,{frill:1}),
  K('루즈 삭스','Slouch socks',.42,{loose:1}),K('리본 양말','Bow socks',.4,{bow:1}),K('체크 양말','Argyle socks',.24,{check:1}),K('물방울 양말','Dotted socks',.24,{dots:1}),K('망사 스타킹','Fishnets',-.1,{net:1}),K('털 토시','Leg warmers',.3,{warm:1,open:1}),K('짝짝이 양말','Odd socks',.24,{odd:1}),K('스타킹','Tights',-.2),K('별 양말','Star socks',.3,{stars:1})
]
const FOOT='M-31 -17C-46 -9 -49 13 -35 21C-18 29 18 29 35 21C49 13 46 -9 31 -17Z'
const atFoot=(k,s)=>`<g transform="translate(${n(k.foot.x)} ${n(k.foot.y)}) rotate(${k.foot.turn}) scale(${k.s} 1)">${s}</g>`
export function sock(g, k) {
  const l=g.look, o=SOCKS[l.sock]
  if (o.none) return ''
  const flip=o.odd&&k.s<0, a=flip?l.sockB:l.sockA, b=flip?l.sockA:l.sockB, leg=k.leg, w=t=>legWidth(t)+3
  if (o.net) { const d=leg.path(u=>legWidth(-.1+u*1.1)+1,-.1,1); const id=g.id+'c'+(g.n++); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${[...Array(16).keys()].map(i=>stroke(`M${n(k.foot.x-110+i*14)} 520l70 170M${n(k.foot.x+110-i*14)} 520l-70 170`,a,2)).join('')}</g>` }
  const e=leg.at(o.t+.02), d=leg.path(u=>w(o.t+u*(1.02-o.t))+(o.warm?6:0),o.t,o.warm?.92:1.02)
  let inside=''
  if (o.rings) inside=[.3,.52,.74].map(t=>shape(leg.band(w(t)+4,t,12),b)).join('')
  if (o.two) inside=[.46,.62].map(t=>shape(leg.band(w(t)+4,t,7),b)).join('')
  if (o.loose||o.warm) inside=[.5,.64,.78].map(t=>stroke(`M${pt(...leg.side(t,w(t)+6))}Q${pt(leg.at(t+.1).x,leg.at(t+.1).y)} ${pt(...leg.side(t,-w(t)-6))}`,crease(a),3)).join('')
  if (o.check) inside=[.34,.62,.9].map(t=>{ const p=leg.at(t); return shape(`M${pt(p.x,p.y-17)}L${pt(p.x+16,p.y)}L${pt(p.x,p.y+17)}L${pt(p.x-16,p.y)}Z`,b) }).join('')
  if (o.dots) inside=[[.34,-14],[.34,12],[.52,0],[.7,-15],[.7,14],[.88,0]].map(([t,v])=>dot(...leg.side(t,v),5,b)).join('')
  if (o.stars) inside=[[.42,-12],[.5,14],[.68,-4],[.86,14],[.88,-16]].map(([t,v])=>shape(star(...leg.side(t,v),8),b)).join('')
  let out=(o.open?'':atFoot(k,cloth(g,FOOT,a,a)))+cloth(g,d,a,a,inside,3)
  if (!o.open) out+=atFoot(k,shape('M-26 -14Q0 -24 26 -14V-4H-26Z',a))
  if (o.frill) out+=place(shape(`M-36 -7H36L40 3${frill(40,-40,3,8,5,2)}Z`,b,line(b),2.3),e.x,e.y+4,e.angle-90)
  else if (!o.rings) out+=shape(leg.band(w(o.t)+(o.loose?7:2.4)+(o.warm?6:0),o.t,8),b,line(b),2.2)
  if (o.bow) out+=place(bow(0,0,11,b,line(b),crease(b)),e.x,e.y+6,e.angle-90)
  return out
}
// f(a,b,g): drawn around the middle of the foot, shaft: [start on the leg, extra width] for boots
const H = (ko,en,f,o={}) => N(ko,en,{f,...o})
const shoe='M-34 -14C-50 -6 -52 16 -38 24H38C52 16 50 -6 34 -14C20 -22 -20 -22 -34 -14Z', sole=(c,h=8)=>shape(`M-42 18H42Q46 18 45 ${18+h*.6}Q44 ${18+h} 38 ${18+h}H-38Q-44 ${18+h} -45 ${18+h*.6}Q-46 18 -42 18Z`,c,line(c),2.4)
const base=(g,a,inside='',d=shoe)=>cloth(g,d,a,a,inside)
export const SHOES = [
  N('맨발','Bare paws',{none:1}),
  H('운동화','Sneakers',(a,b,g)=>base(g,a,shape('M-50 6H50V30H-50Z',shade(a,.1)))+stroke('M-14 -10L14 -4M-14 0L14 6M14 -10L-14 -4',b,3.6)+sole('#ffffff')),
  H('메리제인','Mary Janes',(a,b,g)=>base(g,a,'',"M-40 0C-52 6 -50 18 -38 24H38C50 18 52 6 40 0Q0 14 -40 0Z")+stroke('M-38 0Q0 -14 38 0',line(a),9)+stroke('M-38 0Q0 -14 38 0',a,5)+dot(26,-5,4.6,b,` stroke="${line(b)}" stroke-width="1.8"`)+sole(shade(a,.4),5)),
  H('장화','Rain boots',(a,b,g)=>base(g,a,oval(-20,0,9,5,lite(a,.6)))+sole(b),{shaft:[.42,7],rim:1}),
  H('털 부츠','Fluffy boots',(a,b,g)=>base(g,a)+sole(shade(a,.35),6),{shaft:[.5,7],fur:1}),
  H('발레 슈즈','Ballet slippers',(a,b,g)=>base(g,a,'',"M-40 -2C-52 6 -50 18 -38 24H38C50 18 52 6 40 -2Q0 12 -40 -2Z")+bow(0,6,8,b,line(b),crease(b),false),{cross:1}),
  H('고무신','Gomusin',(a,b,g)=>base(g,a,'',"M-44 -2C-52 8 -48 22 -36 24H36C48 22 54 8 46 -4Q40 -12 36 -2Q0 14 -44 -2Z")+stroke('M-26 12Q0 22 26 12',b,4)),
  H('샌들','Sandals',(a,b,g)=>sole(a,7)+stroke('M-36 14Q-18 -16 0 6Q18 -16 36 14',line(b),11)+stroke('M-36 14Q-18 -16 0 6Q18 -16 36 14',b,7)+dot(0,5,5,a)),
  H('젤리 슈즈','Jelly shoes',(a,b,g)=>shape(shoe,a,line(a),2.6,' fill-opacity=".55"')+stroke('M-34 4Q0 -8 34 4M-20 -16V20M20 -16V20M0 -20V20',lite(a,.4),4)+shape(sparkle(0,2,10),b)),
  H('토끼 슬리퍼','Bunny slippers',(a,b,g)=>both0(shape('M8 -14C6 -44 22 -48 24 -34C26 -24 20 -14 16 -10Z',a,line(a),2.4)+shape('M12 -18C12 -34 19 -38 20 -30C21 -24 18 -18 15 -14Z',b))+base(g,a)+dot(-12,2,3.4,INK)+dot(12,2,3.4,INK)+shape('M-4 8H4L0 13Z',b)),
  H('생선 슬리퍼','Fish slippers',(a,b,g)=>shape('M-26 20C-40 34 -46 34 -50 26L-44 16L-52 6C-44 2 -36 6 -28 14Z',b,line(b),2.3)+base(g,a,'',"M-36 6C-32 -20 24 -24 44 6C40 28 -20 30 -36 6Z")+dot(26,0,6,'#fff',` stroke="${line(a)}" stroke-width="2"`)+dot(27,0,3,INK)+stroke('M8 -8Q0 4 8 16M-6 -8Q-14 4 -6 16',b,3.4)),
  H('로퍼','Loafers',(a,b,g)=>base(g,a,shape('M-22 -20H22V4Q0 14 -22 4Z',lite(a,.12)))+stroke('M-22 0H22',b,6)+sole(shade(a,.5),6)),
  H('하이힐','Heels',(a,b,g)=>shape('M20 14L38 10L36 32H28Z',shade(a,.2),line(a),2.3)+base(g,a,'',"M-42 4C-54 14 -46 24 -34 24C-8 24 10 14 42 16C48 2 42 -8 34 -12Q0 18 -42 4Z")+shape(heart(-28,12,6),b)),
  H('축구화','Football boots',(a,b,g)=>base(g,a,stroke('M12 -20L24 26M26 -20L38 26',b,6))+stroke('M-12 -8L6 -2M-12 0L6 6','#fff',3)+[-28,-10,10,28].map(v=>shape(`M${v-5} 22h10l-2 9h-6Z`,b,line(b),1.8)).join('')),
  H('롤러스케이트','Roller skates',(a,b,g)=>base(g,a)+stroke('M-14 -10L14 -4M-14 0L14 6',b,3.4)+shape('M-40 20H40V26H-40Z',SILVER,'#6b7086',2)+[-26,26].map(v=>dot(v,32,9,b,` stroke="${line(b)}" stroke-width="2.4"`)+dot(v,32,3,'#fff')).join(''),{shaft:[.7,6],rim:1}),
  H('카우보이 부츠','Cowboy boots',(a,b,g)=>base(g,a,stroke('M-26 4Q0 -14 26 4',b,3.6))+sole(shade(a,.5),7),{shaft:[.4,6],west:1}),
  H('마법 부츠','Wizard boots',(a,b,g)=>base(g,a,'',"M-34 -14C-52 -6 -72 -8 -78 -20C-84 -10 -78 14 -56 22H38C52 16 50 -6 34 -14C20 -22 -20 -22 -34 -14Z")+dot(-79,-20,6,b,` stroke="${line(b)}" stroke-width="2"`)+sole(shade(a,.45),5),{shaft:[.56,6],rim:1}),
  H('레이스업 부츠','Lace-up boots',(a,b,g)=>base(g,a)+sole(shade(a,.5)),{shaft:[.4,5],laces:1}),
  H('구름 슈즈','Cloud shoes',(a,b,g)=>fur0([[-34,8],[-18,-6],[2,-12],[22,-6],[36,8],[20,16],[-4,18],[-24,18]],a,16)+stroke('M-14 2Q-8 -4 -2 2M8 4Q14 -2 20 4',shade(a,.25),2.6)),
  H('별 구두','Star shoes',(a,b,g)=>base(g,a)+shape(star(0,-2,17,.52),b,line(b),2.2)+sole(shade(a,.4),6)),
  H('나막신','Wooden clogs',(a,b,g)=>shape('M-28 22h14v14h-14ZM14 22h14v14h-14Z',shade(a,.25),line(a),2.3)+base(g,a,'',"M-46 2C-52 14 -46 24 -36 24H38C50 20 50 4 40 0Q0 16 -46 2Z")+flower(-8,16,8,b,GOLD)),
  H('로봇 부츠','Robot boots',(a,b,g)=>shape('M-42 -12H42L48 24H-48Z',a,line(a),2.8)+shape('M-48 16H48V30H-48Z',b,line(b),2.4)+dot(-22,2,5,b)+dot(0,2,5,b)+dot(22,2,5,b),{shaft:[.6,9],rim:1}),
  H('스키 부츠','Ski boots',(a,b,g)=>base(g,a,stroke('M-50 4H50',b,7))+shape('M-70 24H60Q72 24 74 16Q78 32 62 32H-70Z',b,line(b),2.4),{shaft:[.54,8],rim:1}),
  H('오리 부츠','Duck boots',(a,b,g)=>base(g,a)+shape('M-48 14C-64 14 -66 26 -50 28H-6C4 26 2 14 -8 12Q-28 4 -48 14Z','#ff9f43','#a85a16',2.4)+dot(-30,-4,3.8,INK)+dot(-8,-4,3.8,INK),{shaft:[.6,6]})
]
const both0=s=>s+`<g transform="scale(-1 1)">${s}</g>`, fur0=(pts,c,r)=>fur(pts,c,r)
export function shoes(g, k) {
  const l=g.look, o=SHOES[l.shoe], a=l.shoeA, b=l.shoeB, leg=k.leg
  if (o.none) return ''
  let out=''
  if (o.shaft) {
    const [t,e]=o.shaft, w=u=>legWidth(t+u*(1-t))+e, d=leg.path(w,t,1.04)
    out+=cloth(g,d,a,a,o.west?stroke(`M${pt(...leg.side(.6,16))}Q${pt(leg.at(.8).x,leg.at(.8).y)} ${pt(...leg.side(.6,-16))}`,b,3.6):'')
    if (o.laces) out+=[.5,.66,.82].map(q=>stroke(`M${pt(...leg.side(q,11))}L${pt(...leg.side(q+.1,-11))}M${pt(...leg.side(q,-11))}L${pt(...leg.side(q+.1,11))}`,b,3)).join('')
    if (o.fur) out+=fur([-1,-.5,0,.5,1].map(i=>leg.side(t,i*(w(0)-2))),b,12)
    else if (o.rim||o.laces) out+=shape(leg.band(w(0)+2.4,t,9),b,line(b),2.3)
  }
  if (o.cross) out+=stroke(`M${pt(...leg.side(.95,30))}L${pt(...leg.side(.55,-32))}M${pt(...leg.side(.95,-30))}L${pt(...leg.side(.55,32))}`,l.shoeB,4.4)
  return out+atFoot(k,o.f(a,b,g))
}
