// Neckwear, gloves, hand props, bags, belts, back pieces, tail decorations and little friends for a lizard.
import {CX,shape,stroke,dot,oval,through,n,pt,both,both0,star,heart,sparkle,flower,bow,frill,rect,place,union} from '../closet/shape.mjs'
import {line,shade,lite,crease} from '../closet/color.mjs'
import {ITEMS as SHARED} from '../closet/items.mjs'
import {N,NONE,GOLD,SILVER,LEAF,wide,ARMW,tailPath} from './body.mjs'
import {ring,puff,leaf,eyes} from './hats.mjs'

const X=(ko,en,f,o={})=>N(ko,en,{f,...o})
const INK='#2c2036', CREAM='#fff6e0'
const rope=(d,c,w)=>stroke(d,line(c),w+3)+stroke(d,c,w)
const orb=(x,y,r,c,w=2)=>dot(x,y,r,c,` stroke="${line(c)}" stroke-width="${w}"`)
const egg=(x,y,rx,ry,c,w=2.4)=>oval(x,y,rx,ry,c,` stroke="${line(c)}" stroke-width="${w}"`)
const pearl=(x,y,r)=>dot(x,y,r,'#fffaf2',' stroke="#b9a9b8" stroke-width="1.6"')+dot(x-r*.3,y-r*.3,r*.3,'#fff')
const gem=(x,y,r,c)=>shape(star(x,y,r,.72,4),c,line(c),2)+shape(star(x-r*.12,y-r*.15,r*.42,.7,4),lite(c,.65))

// ---------- neck. The jaw covers everything above y 432 ----------
const collar=(c,h=17,y=432)=>shape(`M238 ${y}Q300 ${y+26} 362 ${y}V${y+h}Q300 ${y+h+28} 238 ${y+h}Z`,c,line(c),2.4)
const drape=(k,d,f)=>[...Array(k).keys()].map(i=>{ const u=i/(k-1)*2-1; return f(CX+u*64,436+d*(1-u*u),i,u) }).join('')
const cord=(c,d=60,w=3)=>stroke(`M238 432Q300 ${432+d*2} 362 432`,line(c),w+2.6)+stroke(`M238 432Q300 ${432+d*2} 362 432`,c,w)
export const NECKS=[
  NONE,
  X('가죽 목줄','Leather collar',(a,b)=>collar(a)+shape(rect(288,447,24,20,4),'none',b,4.4)),
  X('방울 목걸이','Bell collar',(a,b)=>collar(a,14)+orb(300,472,16,b,2.4)+stroke('M286 473H314M300 475V484',line(b),2.6)),
  X('이름표 목걸이','Name tag collar',(a,b)=>collar(a,14)+shape('M276 466H324L330 486L300 506L270 486Z',b,line(b),2.4)+shape(heart(300,484,8),line(b))),
  X('진주 목걸이','Pearls',()=>drape(13,34,(x,y)=>pearl(x,y,7.6))),
  X('보석 펜던트','Gem pendant',(a,b)=>cord(a,28)+gem(300,472,17,b)),
  X('이빨 목걸이','Fang necklace',(a,b)=>cord(a,27,3.6)+[-2,-1,0,1,2].map(k=>place(shape('M-8 -3Q0 2 8 -3Q7 16 0 27Q-7 16 -8 -3Z',b,line(b),2),300+k*22,461-k*k*3.6,-k*9)).join('')),
  X('조개 목걸이','Shell necklace',(a,b)=>drape(9,30,(x,y,i)=>i%2?orb(x,y,5,'#ffffff',1.6):place(shape('M0 12C-13 8 -15 -8 0 -11C15 -8 13 8 0 12Z',b,line(b),2)+stroke('M0 9V-7M-3 8L-8 -3M3 8L8 -3',crease(b),1.6),x,y+4))),
  X('목도리','Scarf',(a,b)=>shape('M338 452C362 492 366 548 356 606L314 602C322 548 318 500 304 470Z',a,line(a),2.6)+stroke('M318 580L357 584M320 556L359 560',b,7)+stroke('M317 602v14M328 603v14M340 604v14M352 605v14',b,4)+shape('M224 430C248 412 352 412 376 430C388 452 372 480 300 482C228 480 212 452 224 430Z',a,line(a),2.7)+stroke('M236 446Q300 474 364 446M246 462Q300 482 354 462',crease(a),2.4)),
  X('털목도리','Fluffy scarf',(a,b)=>puff([-60,-42,-22,-2,18,38,58].map((x,i)=>[300+x,446+(1-(x/60)**2)*16+(i%2?3:0),20]).concat([[346,492,19],[352,520,18],[354,547,16]]),a)+puff([[354,568,12],[344,574,11],[364,574,11]],b),{late:1}),
  X('쁘띠 스카프','Neckerchief',(a,b)=>shape('M232 430Q300 458 368 430L376 452Q300 482 224 452Z',a,line(a),2.5)+shape('M306 462L364 486L342 504L300 474ZM294 464L256 500L284 510L306 474Z',a,line(a),2.4)+[[262,450],[286,458],[314,458],[340,450],[338,486],[274,492]].map(([x,y])=>dot(x,y,3.6,b)).join('')),
  X('카우보이 반다나','Bandana',(a,b)=>shape('M226 430Q300 458 374 430L382 450Q346 486 300 520Q254 486 218 450Z',a,line(a),2.6)+stroke('M240 456Q270 482 300 502Q330 482 360 456',b,3.6)+[[270,458],[300,462],[330,458],[286,478],[314,478]].map(([x,y])=>dot(x,y,3.6,b)).join('')),
  X('나비넥타이','Bow tie',(a,b)=>collar(b,10)+bow(300,462,27,a,line(a),crease(a),false)),
  X('넥타이','Necktie',(a,b)=>collar(b,10)+shape('M286 452H314L318 472L334 546L300 572L266 546L282 472Z',a,line(a),2.5)+shape('M284 452H316L311 474H289Z',shade(a,.12),line(a),2.2)+stroke('M276 516L322 490M272 542L330 510',b,6)),
  X('큰 리본 초커','Big ribbon',(a,b)=>collar(b,10)+bow(300,466,36,a,line(a),crease(a))),
  X('프릴 칼라','Ruff',(a,b)=>shape(`M222 428Q300 458 378 428L394 452${frill(394,206,464,9,12,20)}L206 452Z`,a,line(a),2.6)+stroke('M224 430Q300 460 376 430',b,7)+stroke('M242 446l-10 16M268 454l-6 18M300 458V478M332 454l6 18M358 446l10 16',crease(a),2.2),{late:1}),
  X('꽃 목걸이','Flower lei',(a,b)=>drape(11,62,(x,y,i)=>flower(x+(x-300)*.14,y+8,17,i%2?a:b,GOLD,line(i%2?a:b))),{late:1}),
  X('나뭇잎 목걸이','Leaf garland',(a,b)=>cord('#8a6b45',31,3)+drape(9,30,(x,y,i,u)=>leaf(x,y,180-u*40,.62,i%2?a:b)),{late:1}),
  X('메달','Medal',(a,b)=>rope('M244 436L300 520L356 436',a,13)+stroke('M250 436L300 510L350 436',b,3.4)+orb(300,532,26,GOLD,2.8)+shape(star(300,532,15),'#fff3c4',line(GOLD),1.8)),
  X('굵은 체인','Chunky chain',(a,b)=>stroke('M238 434Q300 522 362 434',line(a),15)+stroke('M238 434Q300 522 362 434',a,10,' stroke-dasharray="12 5"')+orb(300,492,15,b,2.4)),
  X('카메라 줄','Camera strap',(a,b)=>rope('M242 436L278 520M358 436L322 520',a,7)+shape('M262 520H282L288 510H312L318 520H338Q344 520 344 527V562Q344 569 338 569H262Q256 569 256 562V527Q256 520 262 520Z',b,line(b),2.6)+orb(300,544,17,'#3b3550',2.6)+dot(300,544,9,'#8fc1ff')+dot(296,540,3,'#fff')+dot(332,529,3.4,'#ff6b5a')),
  X('턱받이','Baby bib',(a,b)=>shape(`M236 430Q300 460 364 430Q388 470 366 512Q336 542 300 542Q264 542 234 512Q212 470 236 430Z`,a,line(a),2.6)+stroke('M230 462Q222 488 240 508Q268 530 300 530Q332 530 360 508Q378 488 370 462',b,4,' stroke-dasharray="1 9"')+shape(heart(300,494,15),b,line(b),2))
]

// ---------- gloves. hand: what replaces the paw, drawn from the wrist down ----------
const mitten=(c,k)=>{ const f=k==='fist'||k==='cup'||k==='hip'||k==='curve'; return shape(f?'M-15 -6C-22 8 -20 26 0 28C20 26 22 8 15 -6Z':'M-14 -6C-22 10 -22 34 -4 38C14 40 22 22 16 -6Z',c,line(c),2.4)+shape(f?'M12 0C24 -2 28 10 18 16C12 16 9 10 12 0Z':'M12 0C26 -6 34 6 24 18C17 22 10 14 12 0Z',c,line(c),2.2) }
const fingers=(c,k)=>{ const f=k==='fist'||k==='cup'||k==='hip'||k==='curve', L=f?16:26; return union((k==='relax'?[-46,-16,14,44]:k==='open'?[-62,-21,20,60]:[-38,-13,12,36]).map(r=>{ const t=r*Math.PI/180, x=Math.sin(t)*L, y=4+Math.cos(t)*L, w=8.6; return `M${pt(x*.2-Math.cos(t)*w,y*.2+Math.sin(t)*w)}L${pt(x-Math.cos(t)*w,y+Math.sin(t)*w)}A${w} ${w} 0 0 0 ${pt(x+Math.cos(t)*w,y-Math.sin(t)*w)}L${pt(x*.2+Math.cos(t)*w,y*.2-Math.sin(t)*w)}Z` }).concat('M-16 -4a16 15 0 1 0 32 0a16 15 0 1 0 -32 0Z'),c,line(c),2.3) }
export const GLOVES=[
  NONE,
  N('흰 장갑','Short gloves',{t0:.84,w:20,hand:fingers}),
  N('긴 장갑','Long gloves',{t0:.46,w:21,band:1,hand:fingers}),
  N('벙어리장갑','Mittens',{t0:.8,w:21,fur:1,hand:mitten}),
  N('손가락 장갑','Fingerless gloves',{t0:.72,w:20,band:1}),
  N('권투 장갑','Boxing gloves',{t0:.82,w:20,band:1,hand:(a,b)=>shape('M-20 -10C-34 10 -30 42 0 44C30 42 34 10 20 -10Z',a,line(a),2.6)+shape('M14 2C32 -4 38 14 26 24C16 26 10 16 14 2Z',a,line(a),2.4)+stroke('M-16 -6Q0 2 16 -6',b,6)+stroke('M-18 12Q-20 24 -12 32','#fff',4.4,' opacity=".5"')}),
  N('야구 글러브','Baseball mitt',{side:1,hand:(a,b)=>shape('M-26 -8C-44 14 -38 46 -26 48C-22 58 -8 58 -4 50C2 60 16 58 18 48C28 50 34 38 28 26C42 22 40 2 22 -4Z',a,line(a),2.7)+stroke('M-18 46C-14 34 -14 24 -16 14M-4 50C-2 36 -2 26 -2 14M16 48C14 36 12 26 12 14',crease(a),2.6)+stroke('M-24 6Q0 14 26 4',b,4)}),
  N('집게발 장갑','Crab claws',{t0:.84,w:20,hand:(a,b)=>shape('M-14 -8C-38 6 -44 46 -14 60C-18 44 -10 34 0 28C10 34 18 44 14 60C44 46 38 6 14 -8Z',a,line(a),2.7)+dot(-20,14,3.4,b)+dot(20,14,3.4,b)+dot(0,8,3.4,b)}),
  N('팔찌','Bangles',{bangle:1}),
  N('구슬 팔찌','Bead bracelet',{beads:1}),
  N('스크런치','Scrunchie',{puff:1}),
  N('손목 리본','Wrist ribbon',{bow:1}),
  N('손목시계','Watch',{watch:1}),
  N('가시 팔찌','Spiked cuffs',{spike:1}),
  N('프릴 커프스','Frill cuffs',{frill:1}),
  N('꽃 팔찌','Flower bracelet',{bloom:1})
]
export function glove(g,arm) {
  const k=GLOVES[g.look.glove], a=g.look.gloveA, b=g.look.gloveB, s=arm.strip, wr=ARMW(.92)+2
  if (k.none||arm.hand==='hide'&&!k.t0) return ''
  const e=s.at(.82), at=(v,extra=0)=>place(v,e.x,e.y,e.angle-90+extra,1.1)
  if (k.t0) return shape(s.path(u=>k.w+(18.4-k.w)*u,k.t0,1.04),a,line(a),2.4)+(k.band?shape(s.band(k.w+1.6,k.t0+.02,11,.2),b,line(b),2.2):'')+(k.fur?place(puff([-18,-6,6,18].map(x=>[x,0,9.4]),b,2),s.at(k.t0).x,s.at(k.t0).y,s.at(k.t0).angle-90):'')
  if (k.side) return shape(s.band(wr,.93,13,.2),b,line(b),2.2)
  if (k.bangle) return [.72,.81,.9].map((t,i)=>shape(s.band(wr,t,6,.3),i%2?b:a,line(i%2?b:a),1.9)).join('')
  if (k.beads) return at([-17,-8.6,0,8.6,17].map((x,i)=>orb(x,3-x*x*.012,6.6,i%2?b:a,1.8)).join(''))
  if (k.puff) return at(puff([[-15,0,10],[-6,4,10.6],[6,4,10.6],[15,0,10]],a)+stroke('M-14 3l3 -5M0 6V-1M14 3l-3 -5',crease(a),2))
  if (k.bow) return shape(s.band(wr,.82,9,.2),a,line(a),2.2)+at(bow(0,3,17,a,line(a),crease(a)))
  if (k.watch) return arm.s<0?'':shape(s.band(wr+.6,.8,12,.2),a,line(a),2.2)+orb(s.at(.8).x,s.at(.8).y,13,b,2.6)+stroke(`M${n(s.at(.8).x)} ${n(s.at(.8).y-8)}v8h6`,line(b),2.4)
  if (k.spike) return at([-1,1].map(q=>place(shape('M-7 3L0 -16L7 3Z',b,line(b),2),q*15,6,q*90)).join(''))+shape(s.band(wr+.6,.8,17,.2),a,line(a),2.3)+at([-9,0,9].map(x=>place(shape('M-5 4L0 -9L5 4Z',b,line(b),1.8),x,7-x*x*.012)).join(''))
  if (k.bloom) return shape(s.band(wr,.82,6,.2),LEAF,line(LEAF),1.8)+at(flower(0,3,15,a,b,line(a)))
  return at(shape(`M-19 -8Q0 -1 19 -8L27 10${frill(27,-27,10,5,8,5)}Z`,a,line(a),2.3)+stroke('M-19 -8Q0 -1 19 -8',b,5))
}

// ---------- hand props. Grip at 0,0 and up is -y, drawn 1.42 times as large ----------
const stick=(c,y0,y1,w=6)=>rope(`M0 ${y0}V${y1}`,c,w)
const bug=(c)=>oval(0,0,10,5.4,c,` stroke="${line(c)}" stroke-width="1.8"`)+orb(-11,-1,5,c,1.8)+dot(-13,-2,1.4,INK)+stroke('M4 -3L12 -14L17 3M-14 -5L-22 -12M-12 -6L-17 -15M-2 5L-5 10M3 5L2 11',line(c),1.8)
const PICK=[1,6,7,8,9,10,11,12,13,14,17,18,19,20,21,22,23,24,25,26,27,28,29]
// tall: how far up a long prop reaches. The shared ones have another measure, so theirs is given here.
const UP={4:145,5:155,13:124,14:97,22:168}
export const ITEMS=[
  NONE,...PICK.map((i,j)=>UP[j+1]?{...SHARED[i],tall:UP[j+1]}:SHARED[i]),
  X('귀뚜라미 간식','Cricket snack',(a,b)=>stick('#c99a5f',14,-58,3.4)+place(bug(a),2,-54,-14,1.25)+place(bug(a),1,-26,10,1.25)),
  X('밀웜 젤리 컵','Mealworm jelly',(a,b)=>shape('M-19 -34H19L14 8H-14Z','#ffffff','#8d9bb5',2.2,' opacity=".75"')+shape('M-17 -26Q-8 -31 0 -26Q8 -21 17 -26L13 6H-13Z',a,line(a),1.8)+stroke('M-8 -14q5 -7 9 0t8 -1M-7 -2q4 -6 8 0',b,4.4)+shape(rect(-22,-39,44,7,3),lite(a,.55),line(a),2)),
  X('과일 컵','Fruit cup',(a,b)=>orb(-9,-36,10,'#ff7a6b')+orb(9,-37,10,'#ffc24a')+orb(0,-46,10,'#8fd16a')+shape('M-20 -34H20L14 8H-14Z',a,line(a),2.3)+stroke('M-17 -22H17',b,5)),
  X('나뭇잎 우산','Leaf umbrella',(a,b)=>rope('M0 14C4 -30 0 -60 -4 -96',b,4.6)+shape('M-68 -78C-52 -126 24 -142 66 -92C50 -100 38 -92 30 -84C18 -94 4 -92 -6 -82C-18 -92 -34 -90 -42 -78C-52 -84 -60 -84 -68 -78Z',a,line(a),2.5)+stroke('M-2 -122Q-20 -108 -42 -80M-2 -122V-84M-2 -122Q20 -110 32 -86',crease(a),2),{tall:122}),
  X('분무기','Mist sprayer',(a,b)=>shape('M-15 -14Q-15 -22 -6 -26H6Q15 -22 15 -14V16Q15 22 9 22H-9Q-15 22 -15 16Z',a,line(a),2.3)+shape('M-15 0Q0 -5 15 0V16Q15 22 9 22H-9Q-15 22 -15 16Z','#8fd4ff',null,0,' opacity=".6"')+shape('M-7 -26V-34H-16V-44H10Q14 -36 7 -32V-26Z',b,line(b),2.2)+[[-26,-42],[-34,-48],[-34,-36],[-42,-42]].map(([x,y])=>dot(x,y,2.6,'#7ec8f5')).join('')),
  X('잠자리채','Bug net',(a,b)=>stick(b,16,-62,4.6)+`<ellipse cx="0" cy="-84" rx="24" ry="24" fill="#ffffff" opacity=".45"/>`+stroke('M-22 -76Q-4 -52 22 -76M-14 -102V-68M0 -108V-62M14 -102V-68M-24 -84H24',lite(a,.3),1.5)+`<circle cx="0" cy="-84" r="24" fill="none" stroke="${line(a)}" stroke-width="7"/><circle cx="0" cy="-84" r="24" fill="none" stroke="${a}" stroke-width="4"/>`,{tall:108}),
  X('돋보기','Magnifier',(a,b)=>stick(b,16,-20,8)+dot(0,-42,22,'#cfeaff',' opacity=".55"')+`<circle cx="0" cy="-42" r="22" fill="none" stroke="${line(a)}" stroke-width="8"/><circle cx="0" cy="-42" r="22" fill="none" stroke="${a}" stroke-width="5"/>`+stroke('M-12 -46Q-9 -55 0 -57','#fff',3.6)),
  X('해바라기','Sunflower',(a,b)=>rope('M0 18V-44','#6fae5a',4.6)+leaf(2,-10,64,.62,LEAF)+[...Array(12).keys()].map(i=>place(shape('M0 -14C-8 -20 -7 -33 0 -38C7 -33 8 -20 0 -14Z',a,line(a),1.7),0,-58,i*30)).join('')+orb(0,-58,15,b,2)+[[-5,-62],[5,-62],[0,-55],[-6,-53],[6,-53]].map(([x,y])=>dot(x,y,1.6,lite(b,.45))).join('')),
  X('수박 조각','Watermelon slice',(a,b)=>place(shape('M-34 -40Q0 -16 34 -40Q28 4 0 6Q-28 4 -34 -40Z',b,line(b),2.4)+shape('M-31 -36Q0 -14 31 -36Q24 -6 0 -4Q-24 -6 -31 -36Z','#f3ffe0')+shape('M-28 -34Q0 -14 28 -34Q22 -9 0 -8Q-22 -9 -28 -34Z',a)+[[-13,-20],[0,-14],[13,-20],[-5,-22]].map(([x,y])=>oval(x,y,1.8,3,INK)).join(''),0,8,-10)),
  X('코코넛 음료','Coconut drink',(a,b)=>rope('M4 -26L12 -58L22 -62',b,3.6)+orb(0,-10,25,a,2.6)+oval(0,-28,15,6,'#fffaf0',` stroke="${line(a)}" stroke-width="2"`)+stroke('M-14 -6l3 5M-2 2l3 5M10 -4l3 5',crease(a),2)+flower(-15,-29,8,'#ff9fbe',GOLD,'#a8436f')),
  X('모래 양동이','Sand bucket',(a,b)=>stroke('M-21 -10C-20 -46 20 -46 21 -10',line(b),4.6)+stroke('M-21 -10C-20 -46 20 -46 21 -10',b,2.4)+shape('M-18 -11Q0 -26 18 -11Z','#f0d79a','#b08d45',2)+shape('M-24 -10H24L18 28H-18Z',a,line(a),2.5)+shape(star(0,9,10),b,line(b),1.7)),
  X('장난감 칼','Toy sword',(a,b)=>shape('M-6 -10L-7 -78L0 -92L7 -78L6 -10Z',a,line(a),2.4)+stroke('M0 -16V-78',lite(a,.4),2.6)+shape(rect(-19,-12,38,8,4),b,line(b),2.3)+shape(rect(-4.6,-6,9.2,26,4),shade(b,.2),line(b),2.2),{tall:92}),
  X('둥근 방패','Round shield',(a,b)=>orb(0,-6,38,a,2.9)+`<circle cx="0" cy="-6" r="28" fill="none" stroke="${b}" stroke-width="5"/>`+shape(star(0,-6,17),b,line(b),2)),
  X('마법 지팡이','Wizard staff',(a,b)=>rope('M4 40C-2 0 4 -40 0 -74',a,6)+rope('M0 -70C-20 -78 -22 -106 0 -112C20 -108 18 -86 4 -88',a,5)+orb(0,-94,9,b,2)+shape(sparkle(18,-112,8),'#fff6c8'),{tall:114}),
  X('그림책','Picture book',(a,b)=>shape('M-34 -40Q-16 -46 0 -36Q16 -46 34 -40V4Q16 -2 0 8Q-16 -2 -34 4Z',a,line(a),2.6)+shape('M-29 -37Q-14 -42 0 -32V3Q-14 -5 -29 -1ZM29 -37Q14 -42 0 -32V3Q14 -5 29 -1Z','#fffdf6','#b8a88c',1.6)+shape(heart(-15,-20,7),b)+stroke('M8 -26Q16 -30 23 -28M8 -17Q16 -21 23 -19M8 -8Q16 -12 23 -10',b,2.4)),
  X('붓과 물감','Paint brush',(a,b)=>place(stick('#e3b87a',20,-34,5)+shape(rect(-5,-46,10,14,2),SILVER,'#6d738a',1.9)+shape('M-6 -46C-10 -62 -4 -66 0 -78C6 -66 10 -60 6 -46Z',a,line(a),2),0,0,10)+orb(20,-64,5,b,1.6)+orb(29,-52,3.6,b,1.5),{tall:80}),
  X('낚싯대','Fishing rod',(a,b)=>place(stick(a,20,-96,3.8)+shape(rect(-5,-2,10,20,4),b,line(b),2),0,0,14)+stroke('M24 -94C42 -80 44 -50 42 -30','#7d879c',1.6)+place(shape('M-14 0C-6 -11 8 -11 13 0C8 11 -6 11 -14 0ZM12 0L23 -8V8Z',b,line(b),1.9)+dot(-7,-2,1.8,INK),42,-14,-80),{tall:100}),
  X('막대 사탕','Swirl lollipop',(a,b)=>stick('#fff3e0',18,-30,3.6)+orb(0,-50,23,a,2.4)+stroke(through([...Array(17).keys()].map(i=>{ const t=i*.72, r=2+i*1.15; return [Math.cos(t)*r,-50+Math.sin(t)*r] })),b,5)),
  X('바나나','Banana',(a,b)=>place(shape('M-22 -42C-26 -6 2 18 34 8C40 4 38 -2 32 -2C10 0 -6 -16 -8 -44Z',a,line(a),2.4)+shape('M-22 -42L-20 -52H-11L-8 -44Z',b,line(b),2)+stroke('M-15 -40C-14 -10 6 6 30 3',crease(a),2),0,8,-14)),
  X('연','Kite',(a,b)=>stroke('M0 8Q18 -30 8 -62',line(b),1.8)+place(shape('M0 -36L26 0L0 42L-26 0Z',a,line(a),2.5)+shape('M0 -36L26 0H0ZM0 42L-26 0H0Z',b)+stroke('M0 -36V42M-26 0H26',line(a),1.8)+stroke('M0 42Q12 50 4 60Q-6 68 6 76',line(b),2)+shape('M-2 58l-9 -5v10ZM6 60l9 -5v10Z',b,line(b),1.4),10,-92,14),{tall:130}),
  X('마녀 빗자루','Broomstick',(a,b)=>rope('M-4 60L4 -52','#a9744a',6)+shape('M-6 -50H14C20 -74 24 -90 18 -108C8 -102 -2 -102 -12 -108C-14 -90 -10 -72 -6 -50Z',a,line(a),2.4)+stroke('M-2 -60L-6 -96M4 -60V-100M10 -60L14 -96',crease(a),2)+shape(rect(-8,-60,24,10,4),b,line(b),2),{tall:108}),
  X('보물 지도','Treasure map',(a,b)=>place(shape('M-34 -34Q-22 -42 -11 -34T12 -34T34 -34V14Q22 6 11 14T-12 14T-34 14Z',a,line(a),2.5)+stroke('M-24 2Q-12 -20 2 -8T18 -20',b,3,' stroke-dasharray="5 5"')+stroke('M14 -28L25 -17M25 -28L14 -17','#e04a3f',4)+shape('M-24 -24l6 -9 6 9Z',LEAF,line(LEAF),1.6),0,-2,-6)),
  X('망원경','Spyglass',(a,b)=>place(shape(rect(-9,-18,18,36,3),a,line(a),2.3)+shape(rect(-12,-52,24,36,3),shade(a,.12),line(a),2.3)+shape(rect(-15,-64,30,13,3),b,line(b),2.3)+shape(rect(-12,-22,24,8,3),b,line(b),2)+oval(0,-64,12,3.4,'#cfeaff'),0,0,24)),
  X('요요','Yo-yo',(a,b)=>stroke('M0 0V48',line(b),2.4)+orb(0,62,17,a,2.5)+orb(0,62,8,b,1.8)+stroke('M-10 56Q-7 50 -1 49','#fff',2.6,' opacity=".7"')),
  X('온도계','Thermometer',(a,b)=>shape(rect(-9,-74,18,72,9),'#ffffff','#7d879c',2.3)+orb(0,8,14,a,2.4)+stroke('M0 4V-46',a,6.4)+stroke('M9 -60h-5M9 -48h-5M9 -36h-5M9 -24h-5',b,2.2)),
  X('조약돌 하트','Pebble heart',(a,b)=>shape(heart(0,-18,27),a,line(a),2.7)+oval(-11,-27,5,7,'#fff',' opacity=".5"')+[[8,-20],[-4,-10],[13,-30],[2,-2]].map(([x,y])=>dot(x,y,2.4,b)).join('')),
  X('도토리','Acorn',(a,b)=>shape('M-17 -18C-20 8 -8 20 0 26C8 20 20 8 17 -18Z',a,line(a),2.4)+shape('M-22 -16C-22 -36 -10 -42 0 -42C10 -42 22 -36 22 -16Q0 -6 -22 -16Z',b,line(b),2.4)+stroke('M-14 -32L4 -14M-4 -40L16 -18M14 -32L-4 -14M4 -40L-16 -18',crease(b),1.8)+stroke('M0 -42V-50',line(b),5)),
  X('알','Speckled egg',(a,b)=>egg(0,-14,22,28,a,2.6)+[[-8,-26,4],[7,-18,5],[-4,-4,4],[9,-32,3],[-13,-12,3],[7,2,3.4]].map(([x,y,r])=>dot(x,y,r,b)).join(''))
]

// ---------- bags ----------
const strap=(x=390,y=592,c,w=8)=>rope(`M246 446L${x} ${y}`,c,w), straps=(c,w=12)=>both(rope('M350 446Q376 500 368 588',c,w))
const PACK='M160 500Q158 452 204 448H396Q442 452 440 500V640Q438 676 400 676H200Q162 676 160 640Z'
export const BAGS=[
  NONE,
  X('크로스백','Crossbody',(a,b)=>strap(392,588,a)+shape(rect(352,582,78,62,14),a,line(a),2.8)+shape('M352 598Q352 582 368 582H414Q430 582 430 598V608Q392 632 352 608Z',lite(a,.18),line(a),2.5)+orb(391,620,6.4,b,2)),
  X('하트백','Heart bag',(a,b)=>strap(390,592,b,4)+shape(heart(392,616,41),a,line(a),2.8)+oval(372,602,7,10,'#fff',' opacity=".6"')+orb(392,600,5,b,1.8)),
  X('별 가방','Star bag',(a,b)=>strap(390,596,b,5)+shape(star(392,620,48,.6),a,line(a),2.8)+shape(star(392,620,21,.6),lite(a,.6))),
  X('도토리 가방','Acorn bag',(a,b)=>strap(390,584,b,6)+shape('M354 608C352 652 376 668 392 678C408 668 432 652 430 608Z',a,line(a),2.7)+shape('M344 612C344 578 370 572 392 572C414 572 440 578 440 612Q392 632 344 612Z',b,line(b),2.7)+stroke('M360 588L398 620M384 576L424 614M424 588L386 620M400 576L360 614',crease(b),2.1)),
  X('달팽이 가방','Snail bag',(a,b)=>strap(388,590,b,6)+shape('M344 648C344 634 352 628 364 630H414C426 630 432 618 432 606C444 602 452 612 450 626C448 646 436 654 418 654H350Q344 654 344 648Z',b,line(b),2.4)+stroke('M438 606L434 590M446 610L450 594',line(b),3)+orb(390,612,34,a,2.8)+stroke('M390 612C397 602 410 611 404 622C394 634 370 630 370 610C370 590 392 584 408 592',line(a),4)),
  X('잎사귀 가방','Leaf pouch',(a,b)=>strap(390,588,b,6)+shape('M392 566C442 580 448 640 392 672C336 640 342 580 392 566Z',a,line(a),2.8)+stroke('M392 578V660M392 604l-22 -14M392 604l22 -14M392 628l-22 -14M392 628l22 -14',crease(a),2.3)+orb(392,596,5.4,b,1.8)),
  X('개구리 동전 지갑','Frog purse',(a,b)=>strap(390,584,b,5)+orb(374,584,14,a,2.5)+orb(410,584,14,a,2.5)+dot(374,583,8,'#fff')+dot(410,583,8,'#fff')+dot(375,584,4.6,INK)+dot(409,584,4.6,INK)+shape('M348 612C348 588 370 582 392 582C414 582 436 588 436 612C436 642 416 654 392 654C368 654 348 642 348 612Z',a,line(a),2.7)+stroke('M364 616Q392 640 420 616',line(a),3)),
  X('책가방','Backpack',(a,b)=>straps(a),{back:(a,b)=>shape(PACK,a,line(a),2.9)+stroke('M176 520H424',b,6)}),
  X('탐험 배낭','Explorer pack',(a,b)=>straps(b),{back:(a,b)=>shape(PACK,a,line(a),2.9)+shape(rect(148,424,304,46,23),b,line(b),2.8)+stroke('M190 424V470M410 424V470',line(b),4)+both(shape(rect(424,540,32,78,12),shade(a,.1),line(a),2.6))}),
  X('거북 등껍질 배낭','Shell pack',(a,b)=>straps(b),{back:(a,b)=>egg(300,560,176,150,b,3)+egg(300,556,158,132,a,2.8)+stroke('M300 424V690M160 510L440 610M440 510L160 610',line(a),4)}),
  X('산소통','Air tank',(a,b)=>straps('#4a4660',9),{back:(a,b)=>both(shape('M394 470Q394 426 422 426Q450 426 450 470V640Q450 656 436 656H408Q394 656 394 640Z',a,line(a),2.8)+shape(rect(394,500,56,18,2),b,line(b),2.2)+shape(rect(412,408,20,20,4),SILVER,'#6d738a',2.3))}),
  X('꽃바구니','Flower basket',(a,b)=>strap(388,588,a,5)+[0,1,2,3].map(i=>flower(358+i*22,i%3?584:594,17,i%2?b:'#ffffff',GOLD,line(i%2?b:'#cccccc'))).join('')+shape('M342 600H440L426 658H356Z',a,line(a),2.7)+stroke('M350 618H432M355 638H428M372 602V656M392 602V656M412 602V656',lite(a,.4),4)),
  X('물통','Canteen',(a,b)=>strap(392,580,b,7)+shape(rect(382,572,20,14,4),SILVER,'#6d738a',2.2)+orb(392,622,37,a,2.9)+`<circle cx="392" cy="622" r="24" fill="none" stroke="${b}" stroke-width="5"/>`+shape(star(392,622,12),b)),
  X('곤충 채집통','Bug cage',(a,b)=>strap(390,580,b,6)+`<g opacity=".72">${shape(rect(352,594,80,58,6),'#e4f8ff','#7aa3b8',2.4)}</g>`+shape('M346 596Q348 574 392 574Q436 574 438 596Z',a,line(a),2.6)+leaf(378,650,-26,.86,LEAF)+place(oval(0,0,10,8,b,` stroke="${line(b)}" stroke-width="2"`)+dot(9,-3,5,INK),404,632,-20)+shape(rect(348,648,88,11,4),a,line(a),2.4))
]

// ---------- belts at the waist ----------
const sash=(y,h,c,o=0)=>{ const p=wide(y)+3+o, q=wide(y+h)+3+o; return shape(`M${n(300-p)} ${y}Q300 ${y+22} ${n(300+p)} ${y}L${n(300+q)} ${y+h}Q300 ${y+h+22} ${n(300-q)} ${y+h}Z`,c,line(c),2.5) }
const arc=(y,k,f)=>[...Array(k).keys()].map(i=>{ const u=(i/(k-1)*2-1)*.94; return f(300+u*(wide(y)+2),y+11*(1-u*u),i,u) }).join('')
const hoop=(d,a,b)=>stroke(d,line(a),14)+stroke(d,a,9)+`<path d="${d}" fill="none" stroke="${b}" stroke-width="9" stroke-dasharray="26 34"/>`
export const BELTS=[
  NONE,
  X('기본 벨트','Belt',(a,b)=>sash(588,17,a)+shape(rect(283,592,34,27,5),'none',line(b),7.6)+shape(rect(283,592,34,27,5),'none',b,4.6)),
  X('카우보이 벨트','Cowboy belt',(a,b)=>sash(586,20,a)+egg(300,607,27,18,b,2.6)+shape(star(300,607,10),lite(b,.55),line(b),1.6)+arc(596,9,(x,y,i,u)=>Math.abs(u)<.3?'':dot(x,y+1,3.4,b))),
  X('챔피언 벨트','Champion belt',(a,b)=>sash(580,28,a)+both(egg(372,597,18,16,b,2.3))+egg(300,606,42,31,b,2.8)+shape(star(300,606,19),'#fff3c4',line(b),2)),
  X('리본 허리띠','Ribbon sash',(a,b)=>sash(584,26,a)+bow(300,608,38,a,line(a),crease(a))+shape(rect(292,598,16,20,5),b,line(b),2)),
  X('옆 리본 띠','Side-tied sash',(a,b)=>sash(584,24,a)+shape('M372 604L402 664L384 672L360 610ZM376 602L424 646L410 660L364 608Z',a,line(a),2.4)+bow(368,602,23,a,line(a),crease(a),false)+arc(594,7,(x,y)=>dot(x,y+2,3.4,b))),
  X('공구 벨트','Tool belt',(a,b)=>sash(586,18,a)+both(shape(rect(334,598,34,44,6),b,line(b),2.5)+shape(rect(330,594,42,14,4),shade(b,.14),line(b),2.2))+stroke('M224 604V574','#b98a55',8)+shape('M212 562H238V578H212Z',SILVER,'#6d738a',2.2)+shape(rect(284,592,32,24,4),SILVER,'#6d738a',2.4)),
  X('구슬 허리띠','Bead belt',(a,b)=>arc(594,17,(x,y,i)=>orb(x,y+2,8.2,i%2?b:a,1.9))),
  X('조개 허리띠','Shell belt',(a,b)=>stroke(`M${n(300-wide(594))} 594Q300 616 ${n(300+wide(594))} 594`,b,5)+arc(594,9,(x,y)=>place(shape('M0 15C-15 10 -17 -9 0 -13C17 -9 15 10 0 15Z',a,line(a),2.1)+stroke('M0 11V-8M-4 10L-9 -4M4 10L9 -4',crease(a),1.7),x,y+6))),
  X('꽃 허리띠','Flower belt',(a,b)=>stroke(`M${n(300-wide(594))} 594Q300 616 ${n(300+wide(594))} 594`,'#5f9a57',6)+arc(594,9,(x,y,i)=>flower(x,y+3,15,i%2?a:b,GOLD,line(i%2?a:b)))),
  X('나뭇잎 치마띠','Leaf fringe',(a,b)=>arc(604,13,(x,y,i,u)=>leaf(x,y,180-u*16,1.02,i%2?b:a))+sash(588,13,shade(a,.25))),
  X('노리개','Norigae',(a,b)=>stroke('M356 580V612',b,4)+shape(star(356,610,15,.8,6),a,line(a),2.3)+shape(heart(356,636,11),'#7fd0b0','#2d7a63',2)+stroke('M346 650V708M352 650V714M360 650V714M366 650V708',b,3.8)),
  X('튜브','Swim ring',(a,b)=>shape(`M${n(300-wide(606)-24)} 600C${n(300-wide(606)-24)} 566 204 580 ${n(300-wide(590)+4)} 590Q300 616 ${n(300+wide(590)-4)} 590C396 580 ${n(300+wide(606)+24)} 566 ${n(300+wide(606)+24)} 600C${n(300+wide(606)+24)} 648 372 662 300 662C228 662 ${n(300-wide(606)-24)} 648 ${n(300-wide(606)-24)} 600Z`,a,line(a),2.8)+[[-104,614,-52],[-48,636,-18],[48,636,18],[104,614,52]].map(([x,y,r])=>place(shape(rect(-13,-24,26,48,6),b),300+x,y-2,-r)).join('')+stroke('M190 600Q206 632 250 644','#fff',5,' opacity=".5"')),
  X('훌라후프','Hula hoop',(a,b)=>hoop('M112 602C112 640 200 664 300 664C400 664 488 640 488 602',a,b),{back:(a,b)=>hoop('M112 602C112 566 200 546 300 546C400 546 488 566 488 602',a,b)})
]

// ---------- back: wings, shells and capes. The head hides x 118–482 above y 432 ----------
const CAPE=(d,a,b,h)=>shape(`M236 452C190 500 160 ${h-120} ${300-d} ${h-20}Q${300-d*.5} ${h+14} 300 ${h}Q${300+d*.5} ${h+14} ${300+d} ${h-20}C440 ${h-120} 410 500 364 452Z`,a,line(a),2.9)+stroke(`M${300-d+8} ${h-32}Q${300-d*.5} ${h} 300 ${h-14}Q${300+d*.5} ${h} ${300+d-8} ${h-32}`,b,9)
const SPIRAL=through([...Array(30).keys()].map(i=>{ const t=.6+i*.42, r=6+i*3.5; return [494-i*1.2+Math.cos(t)*r,490+Math.sin(t)*r] }))
const knot=(a,b)=>shape('M234 432Q300 466 366 432L362 452Q300 484 238 452Z',a,line(a),2.4)+orb(300,466,12,b,2.2)
export const WINGS=[
  NONE,
  X('천사 날개','Angel wings',(a,b)=>both(shape('M344 496C380 420 470 372 582 372C594 392 584 414 568 422C586 432 578 458 556 462C570 474 558 496 534 498C544 514 526 532 502 528C500 548 470 554 444 540C404 552 366 536 344 516Z',a,line(a),2.9)+stroke('M388 478C440 432 500 414 566 422M400 500C450 468 500 460 554 462M416 520C456 502 494 496 532 498',b,4))),
  X('작은 날개','Tiny wings',(a,b)=>both(shape('M384 520C410 476 460 462 500 476C504 492 494 502 484 504C490 518 476 530 462 528C456 544 424 546 392 536Z',a,line(a),2.7)+stroke('M412 512C436 496 460 496 482 504M420 524C438 518 450 520 462 528',b,3.6))),
  X('용 날개','Dragon wings',(a,b)=>both(shape('M352 500C400 400 470 340 584 326C566 372 572 402 590 436C556 430 534 442 526 470C500 456 476 466 466 496C436 486 400 500 368 530Z',b,line(b),2.8)+stroke('M356 504C400 410 470 350 580 328M470 384C500 400 516 430 526 468M438 414C458 436 466 462 466 494M470 384C520 384 556 402 588 434',line(a),11)+stroke('M356 504C400 410 470 350 580 328M470 384C500 400 516 430 526 468M438 414C458 436 466 462 466 494M470 384C520 384 556 402 588 434',a,7))),
  X('박쥐 날개','Bat wings',(a,b)=>both(shape('M360 510C390 460 420 430 500 404C510 384 522 376 534 372C530 390 536 400 548 406C570 432 580 466 578 502C560 486 540 488 526 504C508 488 484 492 470 512C450 498 420 508 390 540Z',a,line(a),2.8)+stroke('M500 406C520 436 528 470 526 502M498 410C480 440 470 476 470 510',crease(a),3)+shape('M528 384l8 -10 2 14Z',b))),
  X('나비 날개','Butterfly wings',(a,b)=>both(shape('M356 540C390 440 500 344 578 376C606 420 560 520 470 548C410 560 370 556 356 540Z',a,line(a),2.9)+shape('M362 560C420 548 508 556 536 600C540 650 486 678 440 654C400 632 372 596 362 560Z',lite(a,.25),line(a),2.9)+oval(530,424,24,28,b)+oval(478,470,16,19,b)+oval(484,612,19,17,b)+dot(562,404,6,'#fff')+dot(570,430,5,'#fff')+dot(558,458,5,'#fff'))),
  X('잠자리 날개','Dragonfly wings',(a,b)=>`<g opacity=".78">${both(shape('M356 524C420 470 520 430 588 436C602 456 586 482 548 492C480 510 410 530 356 540Z',lite(a,.4),line(a),2.6)+shape('M356 548C430 540 520 548 572 580C576 600 552 610 520 604C460 596 400 578 356 562Z',lite(a,.4),line(a),2.6)+stroke('M370 528C440 494 520 462 580 452M440 498l26 14M490 474l24 16M370 554C440 556 510 570 560 592M450 560l10 24',b,2.4))}</g>`),
  X('나뭇잎 날개','Leaf wings',(a,b)=>both(shape('M352 520C380 420 480 360 588 368C590 470 500 552 352 536Z',a,line(a),2.9)+stroke('M362 524C430 476 500 430 572 382M430 478C438 452 440 434 440 420M476 446C486 424 490 408 492 392M452 464C478 468 500 466 520 460M500 430C524 432 542 428 556 420',crease(a),3.4)+orb(560,408,6,b,2))),
  X('무당벌레 날개','Ladybug wings',(a,b)=>both(shape('M350 470C430 420 530 440 556 520C566 590 500 650 420 640C376 600 350 540 350 470Z',a,line(a),3)+[[470,484,17],[520,540,18],[448,560,17],[484,606,14]].map(([x,y,r])=>dot(x,y,r,b)).join(''))),
  X('거북 등껍질','Turtle shell',(a,b)=>egg(300,566,182,158,b,3)+egg(300,560,164,142,a,2.8)+both(stroke('M396 446L420 512L464 536M420 512L404 590L460 622M404 590L392 664',line(a),4.4)+oval(436,476,10,16,'#fff',' opacity=".3" transform="rotate(-34 436 476)"'))),
  X('달팽이 집','Snail shell',(a,b)=>orb(452,492,124,a,3)+stroke(SPIRAL,line(a),15)+stroke(SPIRAL,b,8.6)),
  X('등 가시','Back spikes',(a,b)=>both([[404,452,38,1.02],[428,508,62,1.16],[438,572,86,1.16],[424,630,112,.96]].map(([x,y,r,s],i)=>place(shape('M-26 14Q-14 -34 0 -62Q14 -34 26 14Z',i%2?b:a,line(i%2?b:a),2.6)+stroke('M-8 8Q-4 -16 0 -32',lite(i%2?b:a,.45),3),x,y,r,s)).join(''))),
  X('스테고 등판','Stego plates',(a,b)=>both([[402,446,36,.9],[436,494,60,1.14],[452,562,84,1.24],[434,628,110,1]].map(([x,y,r,s])=>place(shape('M-16 16L-34 -14L0 -58L34 -14L16 16Z',a,line(a),2.7)+shape('M-9 8L-19 -12L0 -38L19 -12L9 8Z',b),x,y,r,s)).join(''))),
  X('짧은 망토','Short cape',(a,b)=>CAPE(204,a,b,650),{front:knot}),
  X('긴 망토','Long cape',(a,b)=>CAPE(196,a,b,770),{front:knot}),
  X('별밤 망토','Starry cape',(a,b)=>CAPE(188,a,b,756)+[[150,640],[176,560],[430,556],[452,650],[196,706],[404,710],[132,706],[470,712]].map(([x,y],i)=>shape(star(x,y,i%2?9:13),b)).join(''),{front:knot}),
  X('해초 망토','Seaweed cape',(a,b)=>[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i=>{ const x=300+i*30, d=`M${300+i*12} 450C${x-10} 540 ${x+20} 600 ${x-6} 680Q${x-14} 716 ${x+6} 752`; return stroke(d,line(i%2?b:a),31)+stroke(d,i%2?b:a,25)+stroke(d,crease(i%2?b:a),2.4) }).join(''),{front:knot}),
  X('제트팩','Jet pack',(a,b)=>both(shape('M432 656C420 690 430 716 446 742C462 716 474 690 462 656Z','#ffb03a','#c2571c',2.5)+shape('M438 656C434 680 440 696 447 710C454 696 460 680 456 656Z','#fff0a8')+shape('M404 500Q404 440 446 440Q488 440 488 500V632Q488 650 472 654H420Q404 650 404 632Z',a,line(a),2.9)+shape('M404 500Q404 440 446 440Q488 440 488 500Z',b,line(b),2.6)+stroke('M404 560H488',line(a),3)+stroke('M418 520V600','#fff',7,' opacity=".45"')),{front:(a,b)=>both(rope('M350 446Q376 500 368 588','#4a4660',10))}),
  X('바람개비 등장식','Back pinwheel',(a,b)=>rope('M392 560L470 430','#c99a5f',8)+place([0,90,180,270].map((r,i)=>place(shape('M0 0C8 -34 46 -62 78 -52C70 -20 40 2 0 0Z',i%2?b:a,line(i%2?b:a),2.6),0,0,r)).join('')+orb(0,0,11,GOLD,2.3),502,412,12)),
  X('풍선 묶음','Balloon bunch',(a,b)=>stroke('M380 560C420 480 470 440 516 380M380 560C430 500 500 480 552 446M380 560C400 480 420 440 452 360','#8a8199',2.6)+[[520,340,a],[562,412,b],[470,418,'#ffe27a']].map(([x,y,c])=>shape(`M${x-8} ${y+48}L${x} ${y+36}L${x+8} ${y+48}Z`,c,line(c),2)+egg(x,y,36,42,c,2.7)+oval(x-13,y-15,7,11,'#fff',' opacity=".6"')).join('')),
  X('서핑 보드','Surfboard',(a,b)=>place(shape('M0 -250C48 -190 58 -60 50 60C44 130 24 176 0 190C-24 176 -44 130 -50 60C-58 -60 -48 -190 0 -250Z',a,line(a),3)+stroke('M0 -236V180',b,7)+stroke('M-54 20Q0 -10 54 20M-54 44Q0 14 54 44',b,8),424,560,32)),
  X('큰 등 리본','Big back bow',(a,b)=>both(shape('M330 524C400 440 520 420 566 452C586 500 566 580 530 604C460 610 380 590 330 552Z',a,line(a),2.9)+stroke('M360 530C420 510 480 500 540 490M364 548C420 556 480 566 526 574',crease(a),3.6)+shape('M330 560C380 620 416 690 424 756L452 724L488 734C464 660 410 590 350 552Z',a,line(a),2.8)+stroke('M440 700L470 708',b,5))),
  X('공작 깃털','Peacock fan',(a,b)=>[-80,-64,-48,-32,32,48,64,80].map(r=>place(stroke('M0 0V-240',line(a),7)+stroke('M0 0V-240',a,4)+shape('M0 -316C-34 -282 -34 -228 0 -204C34 -228 34 -282 0 -316Z',a,line(a),2.7)+oval(0,-254,18,24,b)+oval(0,-248,9,12,line(a)),300,560,r)).join('')),
  X('해님 후광','Sun halo',(a,b)=>[...Array(20).keys()].map(i=>place(shape(i%2?'M-20 -196L0 -286L20 -196Z':'M-18 -196C-26 -230 10 -238 -2 -268C26 -248 22 -220 18 -196Z',i%2?a:b,line(i%2?a:b),2.6),300,310,i*18)).join('')+`<circle cx="300" cy="310" r="198" fill="${lite(b,.35)}" stroke="${line(b)}" stroke-width="2.6"/>`)
]

// ---------- tail decorations follow whatever tail is worn ----------
const T=(ko,en,f,o={})=>N(ko,en,{f,...o})
// w: half width of the tail where the piece sits.
export const TDECOS=[
  NONE,
  T('꼬리 리본','Tail bow',(a,b,q)=>q.band(.6,11,a)+q.at(.6,bow(0,0,q.w(.6)*.62+15,a,line(a),crease(a)),0)),
  T('리본 두 개','Two bows',(a,b,q)=>q.at(.5,bow(0,0,q.w(.5)*.4+15,a,line(a),crease(a),false),0)+q.at(.78,bow(0,0,q.w(.78)*.4+14,b,line(b),crease(b),false),0)),
  T('꼬리 링','Tail rings',(a,b,q)=>[.5,.62,.74].map((t,i)=>q.band(t,12,i%2?b:a)).join('')),
  T('방울','Tail bell',(a,b,q)=>q.band(.7,11,a)+q.hang(.7,stroke('M0 -4V8',line(a),5)+orb(0,19,16,b,2.5)+stroke('M-14 20H14M0 22v10',line(b),2.6))),
  T('줄무늬 양말','Tail sock',(a,b,q)=>q.sleeve(.56,.97,a)+[.64,.74,.84].map(t=>q.band(t,10,b,0)).join('')+q.band(.56,14,b)),
  T('털실 토시','Knit warmer',(a,b,q)=>q.sleeve(.46,.72,a)+[.5,.55,.6,.65,.7].map(t=>q.band(t,3,crease(a),0)).join('')+q.band(.46,15,b)+q.band(.72,15,b)),
  T('꽃 화환','Flower garland',(a,b,q)=>[.44,.54,.64,.74,.84].map((t,i)=>q.at(t,leaf(0,0,i%2?70:-70,.5,LEAF)+flower(0,0,16,i%2?a:b,GOLD,line(i%2?a:b)),i%2?q.w(t)*.45:-q.w(t)*.45)).join('')),
  T('꼬마전구','Fairy lights',(a,b,q)=>q.wind(.36,.9,3,'#5a6b52',3.4)+[.4,.5,.6,.7,.8,.88].map((t,i)=>q.at(t,dot(0,0,15,i%2?a:b,' opacity=".3"')+orb(0,0,7,i%2?a:b,1.8)+dot(-2,-2,2.2,'#fff'),q.w(t)*(i%2?.7:-.7))).join('')),
  T('진주 감기','Pearl wrap',(a,b,q)=>[...Array(15).keys()].map(i=>{ const t=.4+i*.034; return q.at(t,pearl(0,0,6.4),Math.sin(i*1.05)*q.w(t)*.9) }).join('')),
  T('별 장식','Star studs',(a,b,q)=>[.42,.54,.66,.78,.88].map((t,i)=>q.at(t,shape(star(0,0,14-i),i%2?b:a,line(i%2?b:a),2),0)).join('')),
  T('하트 장식','Heart studs',(a,b,q)=>[.44,.58,.72,.85].map((t,i)=>q.at(t,shape(heart(0,0,13-i),i%2?b:a,line(i%2?b:a),2),0)).join('')),
  T('반창고','Bandage',(a,b,q)=>q.at(.6,place(shape(rect(-31,-10,62,20,9),a,line(a),2.3)+shape(rect(-11,-10,22,20,2),lite(a,.5))+[[-5,-4],[5,-4],[-5,4],[5,4]].map(([x,y])=>dot(x,y,1.8,line(a))).join(''),0,0,62)+place(shape(rect(-31,-10,62,20,9),b,line(b),2.3)+shape(rect(-11,-10,22,20,2),lite(b,.5)),0,0,-58),0)),
  T('꼬리 팔찌 체인','Charm chain',(a,b,q)=>[.46,.74].map(t=>q.band(t,8,a)).join('')+q.edge(.46,.76,a)+[.52,.62,.72].map((t,i)=>q.hang(t,stroke('M0 0V9',line(a),2.8)+(i===1?shape(heart(0,18,10),b,line(b),1.9):shape(star(0,18,10.5),b,line(b),1.8)))).join('')),
  T('깃발','Little flag',(a,b,q)=>q.at(.72,rope('M0 6V-84','#c99a5f',4.4)+shape('M3 -84C22 -94 36 -74 60 -84V-48C36 -38 22 -58 3 -48Z',a,line(a),2.5)+shape(star(30,-66,10),b,line(b),1.7),0)),
  T('풍선','Tail balloon',(a,b,q)=>q.at(.8,stroke('M0 0C10 -30 -8 -50 2 -82','#8a8199',2.6)+shape('M-5 -82L2 -92L9 -82Z',a,line(a),2)+egg(2,-126,29,35,a,2.6)+oval(-8,-138,6,9,'#fff',' opacity=".6"')+shape(heart(4,-124,10),b),0)),
  T('나비 친구','Butterfly guest',(a,b,q)=>q.at(.74,both0(shape('M0 0C9 -38 54 -42 50 -14C47 4 20 9 0 2ZM0 2C20 7 38 20 27 34C13 40 2 18 0 2Z',a,line(a),2.4)+dot(31,-18,6,b)+dot(19,22,4,b))+stroke('M0 -10V16',line(a),6),-q.w(.74)-8)),
  T('작은 텐트','Tail tent',(a,b,q)=>q.at(.64,shape('M-44 16L0 -72L44 16Z',a,line(a),2.7)+shape('M-15 16L0 -34L15 16Z',line(a))+stroke('M-32 -8L-44 16M0 -72V-86',line(a),4)+shape('M1 -86L22 -79L1 -72Z',b,line(b),1.9),0)),
  T('도넛','Doughnut',(a,b,q)=>q.at(.6,`<path fill-rule="evenodd" d="${ring(0,0,30)}${ring(0,0,9)}" fill="#e8b878" stroke="${line('#e8b878')}" stroke-width="2.4"/><path fill-rule="evenodd" d="M0 -25C8 -30 14 -20 21 -17C28 -8 22 -2 25 6C24 16 14 16 10 23C2 28 -4 20 -12 22C-22 18 -18 8 -25 3C-27 -8 -18 -10 -16 -18C-10 -26 -6 -21 0 -25Z${ring(0,0,11)}" fill="${a}" stroke="${line(a)}" stroke-width="1.8"/>`+[[-13,-12,30],[3,-18,-20],[16,-8,70],[17,7,10],[4,17,60],[-10,14,-30],[-18,1,80]].map(([x,y,r])=>place(stroke('M-3 0H3',b,3.4),x,y,r)).join(''),0)),
  T('방패 비늘','Armor plates',(a,b,q)=>[.4,.5,.6,.7,.8].map(t=>q.at(t,shape('M-17 -7Q0 -24 17 -7Q14 13 0 19Q-14 13 -17 -7Z',a,line(a),2.3)+dot(0,-2,3.4,b),0,1)).join('')),
  T('눈꽃 가루','Glitter tip',(a,b,q)=>[...Array(20).keys()].map(i=>{ const t=.56+(i*37%41)/100, v=((i*53)%17/8-1)*q.w(t); return q.at(t,i%3?dot(0,0,3.4,i%2?a:b):shape(sparkle(0,0,10),i%2?a:'#ffffff'),v) }).join('')),
  T('캐릭터 스티커','Sticker set',(a,b,q)=>q.at(.46,orb(0,0,15,'#ffffff',1.4)+orb(0,0,12,a,1.6)+eyes(0,-1,2.4,4.6)+stroke('M-4 4Q0 8 4 4',line(a),1.9),0)+q.at(.62,shape(star(0,0,17),'#fff','#cfc6d8',1.4)+shape(star(0,0,13),b,line(b),1.6),6)+q.at(.78,shape(heart(0,0,15),'#fff','#cfc6d8',1.4)+shape(heart(0,0,11),a,line(a),1.6),-4))
]
export function tailDeco(g) {
  const d=TDECOS[g.look.tdeco], a=g.look.tdecoA, b=g.look.tdecoB
  if (d.none) return ''
  // Most of a stubby tail is behind the body, so everything moves to the end that shows.
  const {k,t1,w=()=>34,near=0}=tailPath(g), go=t=>(near+(1-near)*t)*t1, at=t=>k.at(go(t)), W=t=>Math.max(7,w(near+(1-near)*t)), low=t=>k.side(go(t),9)[1]>k.side(go(t),-9)[1]?1:-1
  return d.f(a,b,{w:W,
    // On the tail, off: how far from its middle. turn: follow the direction of the tail.
    hang:(t,s)=>place(s,...k.side(go(t),low(t)*(W(t)+1)),0,1.24),
    edge:(t,u,c)=>{ const d=through([...Array(9).keys()].map(i=>{ const v=t+(u-t)*i/8; return k.side(go(v),low(v)*(W(v)+2+7*Math.sin(Math.PI*(i%4)/4))) })); return stroke(d,line(c),6)+stroke(d,c,3) },
    at:(t,s,off=0,turn=0)=>{ const p=k.side(go(t),off), e=at(t); return place(s,...p,turn?e.angle-90:0,1.24) },
    band:(t,size,c,edge=2.3)=>shape(k.band(W(t)+(edge?2.4:1),go(t),size,.3),c,edge?line(c):null,edge),
    sleeve:(t,u,c)=>shape(k.path(v=>W(t+(u-t)*v)+2,go(t),go(u),{round:u>.9}),c,line(c),2.5),
    wind:(t,u,turns,c,size)=>stroke(through([...Array(30).keys()].map(i=>{ const v=t+(u-t)*i/29; return k.side(go(v),Math.sin(i/29*Math.PI*2*turns)*W(v)*.95) })),c,size)})
}

// ---------- a little friend on the ground, on the side away from the tail ----------
const F=(ko,en,f,o={})=>N(ko,en,{f:(a,b,g)=>place(f(a,b),300-g.sk.side*(o.x??200),o.y??786,0,1.26),...o})
const smile=(x,y,w,c)=>stroke(`M${x-w} ${y}Q${x} ${y+w} ${x+w} ${y}`,c,2.6)
export const BUDDIES=[
  NONE,
  F('꼬마 도마뱀','Baby lizard',(a,b)=>rope('M30 -14C58 -8 66 -34 50 -42',a,12)+shape('M-30 -2C-36 -40 -22 -58 0 -58C22 -58 36 -40 30 -2Z',a,line(a),2.6)+oval(0,-22,17,20,b)+egg(-22,-3,13,7,a,2.3)+egg(22,-3,13,7,a,2.3)+shape('M-44 -72C-50 -106 -26 -118 -14 -112Q0 -106 14 -112C26 -118 50 -106 44 -72C38 -46 -38 -46 -44 -72Z',a,line(a),2.7)+shape('M-41 -66Q0 -80 41 -66C34 -48 -34 -48 -41 -66Z',b)+[-23,23].map(x=>dot(x,-86,11,'#fff',` stroke="${line(a)}" stroke-width="2"`)+dot(x,-85,6.8,INK)+dot(x-2,-88,2.4,'#fff')).join('')+smile(0,-66,9,line(a))),
  F('알에서 나온 아기','Hatchling',(a,b)=>shape('M-40 -44C-46 -80 -26 -96 -12 -92Q0 -88 12 -92C26 -96 46 -80 40 -44Z',a,line(a),2.6)+[-19,19].map(x=>dot(x,-68,10,'#fff',` stroke="${line(a)}" stroke-width="2"`)+dot(x,-67,6,INK)+dot(x-2,-70,2.2,'#fff')).join('')+smile(0,-54,7,line(a))+shape('M-46 -46L-32 -32L-18 -48L-4 -32L10 -48L24 -32L46 -46C50 -14 28 2 0 2C-28 2 -50 -14 -46 -46Z',CREAM,line(CREAM),2.6)+dot(-22,-20,5,b)+dot(8,-14,6,b)+dot(28,-26,4,b)+shape('M-22 -98L-30 -110L-12 -112L4 -120L20 -108L14 -96Q-4 -104 -22 -98Z',CREAM,line(CREAM),2.4)),
  F('달팽이','Snail',(a,b)=>shape('M-56 0C-56 -12 -44 -16 -30 -13H24C36 -13 42 -26 40 -44C54 -52 68 -40 64 -22C60 -4 46 0 28 0Z',b,line(b),2.5)+stroke('M46 -46L40 -66M58 -44L64 -64',line(b),4)+[[40,-69],[65,-67]].map(([x,y])=>dot(x,y,7,'#fff',` stroke="${line(b)}" stroke-width="2"`)+dot(x+1,y,3.6,INK)).join('')+orb(-6,-42,36,a,2.8)+stroke('M-6 -42C2 -54 18 -44 10 -30C-2 -16 -28 -22 -28 -46C-28 -68 0 -76 18 -64',line(a),4.4)),
  F('병아리','Chick',(a,b)=>stroke('M-10 -8V0M10 -8V0M-10 0h-7M-10 0h6M10 0h7M10 0h-6','#e0832f',4)+shape('M-38 -40C-42 -78 -20 -96 0 -96C20 -96 42 -78 38 -40C36 -14 20 -6 0 -6C-20 -6 -36 -14 -38 -40Z',a,line(a),2.6)+stroke('M-4 -96Q-8 -110 2 -114M3 -96Q8 -106 14 -106',line(a),3.4)+eyes(0,-62,5,16)+shape('M-9 -54Q0 -61 9 -54L0 -42Z','#ff9a3d','#a8521a',2)+both0(oval(26,-50,7,4.6,b)+shape('M34 -44C50 -44 54 -26 40 -20Z',a,line(a),2.3))),
  F('나비','Butterfly',(a,b)=>both0(shape('M0 -4C14 -62 82 -68 78 -22C74 8 32 14 0 4ZM0 4C32 10 60 32 44 54C22 64 4 28 0 4Z',a,line(a),2.7)+dot(48,-30,10,b)+dot(30,34,7,b)+dot(66,-14,4,'#fff'))+stroke('M0 -18V26',line(a),8)+stroke('M-2 -18Q-8 -38 -18 -42M2 -18Q8 -38 18 -42',line(a),2.8),{x:212,y:520}),
  F('꿀벌','Bumblebee',(a,b)=>place(`<g opacity=".85">${shape('M-4 -24C-18 -60 6 -74 14 -56C18 -44 10 -30 2 -24ZM8 -22C14 -58 44 -62 42 -42C40 -30 24 -22 10 -20Z','#e8f6ff','#7aa3c4',2.2)}</g>`+egg(0,0,40,28,a,2.7)+shape('M-14 -26Q-8 0 -14 26L-2 28Q4 0 -2 -28ZM12 -27Q20 0 12 27L23 23Q31 0 23 -23Z',b)+shape('M39 -6L54 0L39 6Z',line(b))+dot(-26,-4,5,INK)+dot(-28,-6,1.8,'#fff')+smile(-26,6,5,line(a))+stroke('M-26 -22Q-30 -38 -40 -40M-18 -25Q-18 -40 -26 -46',line(b),2.8),0,0,-8),{x:212,y:510}),
  F('무당벌레','Ladybug',(a,b)=>stroke('M-34 -6v7M-12 -4v6M12 -4v6M34 -6v7',INK,5)+shape('M-46 -4C-50 -44 -24 -66 6 -66C36 -66 56 -44 52 -4Z',a,line(a),2.8)+stroke('M6 -66V-4',line(a),3.4)+[[-22,-22],[-14,-46],[28,-46],[34,-22],[-2,-14]].map(([x,y])=>dot(x,y,7.4,b)).join('')+shape('M-34 -4C-66 -4 -66 -44 -38 -46C-26 -36 -24 -18 -34 -4Z',b,line(b),2.5)+dot(-50,-26,5.4,'#fff')+dot(-51,-26,3,INK)+stroke('M-54 -42Q-62 -54 -70 -54M-46 -46Q-48 -60 -56 -64',line(b),3)),
  F('귀뚜라미 악사','Cricket fiddler',(a,b)=>stroke('M14 -22L34 -58L48 0M-6 -8L-14 0M2 -8V0',line(a),6)+stroke('M14 -22L34 -58L48 0M-6 -8L-14 0M2 -8V0',a,3)+shape('M-22 -10C-26 -46 -6 -60 8 -50C26 -36 34 -16 40 -4Q6 2 -22 -10Z',a,line(a),2.6)+orb(-16,-62,21,a,2.6)+dot(-22,-64,5,INK)+dot(-23.6,-66,1.8,'#fff')+dot(-6,-64,4.4,INK)+smile(-16,-54,5,line(a))+stroke('M-24 -82Q-34 -104 -50 -106M-10 -82Q-6 -104 6 -110',line(a),2.8)+place(egg(-8,0,11,9,b,2)+egg(6,0,9,7,b,2)+stroke('M12 0H34',line(b),4.4),-26,-34,-24)+stroke('M-52 -22L-2 -50','#fff3da',3)),
  F('개구리','Frog',(a,b)=>egg(-34,-6,21,9,a,2.4)+egg(34,-6,21,9,a,2.4)+shape('M-42 -14C-48 -54 -26 -68 0 -68C26 -68 48 -54 42 -14Q0 6 -42 -14Z',a,line(a),2.7)+oval(0,-22,26,17,b)+[-24,24].map(x=>orb(x,-70,16,a,2.5)+dot(x,-71,10,'#fff')+dot(x,-70,5.6,INK)+dot(x-2,-73,2,'#fff')).join('')+smile(0,-48,16,line(a))+egg(-12,-2,9,6,a,2)+egg(12,-2,9,6,a,2)),
  F('거북이','Turtle',(a,b)=>egg(-30,-6,14,8,b,2.4)+egg(30,-6,14,8,b,2.4)+shape('M44 -20C52 -52 84 -56 88 -36C90 -18 70 -10 46 -10Z',b,line(b),2.5)+dot(74,-38,4.4,INK)+dot(72.6,-39.6,1.6,'#fff')+smile(78,-26,5,line(b))+shape('M-54 -10C-56 -56 -28 -72 0 -72C28 -72 56 -56 54 -10Q0 4 -54 -10Z',a,line(a),2.8)+stroke('M-20 -68L-28 -36L-50 -28M20 -68L28 -36L50 -28M-28 -36H28M-28 -36L-24 -6M28 -36L24 -6',line(a),3.4)),
  F('고슴도치','Hedgehog',(a,b)=>shape('M-54 -6L-62 -22L-50 -28L-56 -46L-40 -46L-40 -64L-24 -58L-16 -76L-2 -64L12 -76L20 -58L36 -58L36 -40Q40 -16 24 -4Z',a,line(a),2.7)+shape('M8 -2C-4 -36 18 -50 34 -42C46 -38 54 -26 66 -22C68 -10 50 0 30 0Z',b,line(b),2.5)+dot(66,-21,5,INK)+dot(38,-28,4.4,INK)+dot(36.6,-29.6,1.6,'#fff')+oval(30,-18,6,4,'#ff9fae',' opacity=".8"')+stroke('M-34 -26l-8 -6M-18 -40l-8 -7M-22 -18l-8 -6M-2 -48l-6 -8',lite(a,.4),3)+egg(-26,-2,10,5,b,2)+egg(20,-2,10,5,b,2)),
  F('선인장 화분','Cactus pot',(a,b)=>shape('M-15 -44C-16 -96 -10 -108 0 -108C10 -108 16 -96 15 -44Z',a,line(a),2.7)+shape('M-14 -62C-36 -58 -38 -72 -36 -84C-30 -90 -24 -86 -24 -78C-24 -72 -18 -74 -14 -76ZM14 -72C36 -68 38 -82 36 -94C30 -100 24 -96 24 -88C24 -82 18 -84 14 -86Z',a,line(a),2.5)+stroke('M-5 -98V-50M5 -98V-50',crease(a),2.2)+flower(0,-110,11,'#ff8fb3',GOLD,'#a8436f')+eyes(0,-76,4,6.4)+smile(0,-68,4,line(a))+shape('M-26 -46H26L20 2H-20Z',b,line(b),2.7)+shape(rect(-31,-54,62,14,4),lite(b,.14),line(b),2.5)),
  F('버섯 친구','Mushroom pal',(a,b)=>shape('M-20 -44C-24 -10 -28 0 -22 2H22C28 0 24 -10 20 -44Z',CREAM,line(CREAM),2.6)+shape('M-56 -38C-58 -84 -28 -102 0 -102C28 -102 58 -84 56 -38Q0 -20 -56 -38Z',a,line(a),2.8)+[[-28,-60,9],[4,-80,11],[32,-56,9],[-8,-46,6]].map(([x,y,r])=>oval(x,y,r,r*.86,b)).join('')+eyes(0,-20,4,8)+smile(0,-11,4,'#8a6b45')),
  F('유령','Ghost',(a,b)=>shape('M-34 -4C-40 -60 -30 -98 0 -98C30 -98 40 -60 34 -4L22 -14L11 0L0 -12L-11 0L-22 -14Z',a,line(a),2.6,' opacity=".9"')+eyes(0,-62,6,12)+oval(0,-44,5,6.4,INK)+both0(oval(21,-52,6,4,b)+shape('M32 -48C46 -52 48 -34 34 -32Z',a,line(a),2.2)),{y:760}),
  F('꼬마 로봇','Mini robot',(a,b)=>stroke('M0 -92V-108',line(a),5)+orb(0,-112,7,b,2)+shape(rect(-22,-8,16,10,3),b,line(b),2.3)+shape(rect(6,-8,16,10,3),b,line(b),2.3)+shape(rect(-28,-46,56,40,9),a,line(a),2.6)+shape(rect(-34,-94,68,50,14),a,line(a),2.7)+shape(rect(-26,-86,52,33,9),'#22304a')+dot(-11,-71,5.4,'#7ff0e0')+dot(11,-71,5.4,'#7ff0e0')+stroke('M-6 -61Q0 -57 6 -61','#7ff0e0',2.6)+shape(heart(0,-27,9),b,line(b),1.8)+both0(rope('M29 -36Q42 -30 38 -16',a,6))),
  F('돌멩이 친구','Pet rock',(a,b)=>shape('M-52 0C-60 -34 -38 -60 -4 -62C34 -64 56 -36 50 0Z',a,line(a),2.8)+stroke('M-34 -40Q-22 -52 -6 -52','#fff',5,' opacity=".45"')+[-17,17].map(x=>dot(x,-32,10,'#fff',` stroke="${line(a)}" stroke-width="2"`)+dot(x+2,-31,5.6,INK)).join('')+smile(0,-15,8,line(a))+both0(oval(33,-20,7,4.6,b))),
  F('물고기 어항','Fish bowl',(a,b)=>`<g opacity=".55">${shape('M-30 -84C-72 -58 -58 0 -30 0H30C58 0 72 -58 30 -84Z','#d5f1ff','#7aa3c4',2.8)}</g>`+shape('M-52 -54Q-26 -62 0 -54T52 -54C60 -26 46 -3 30 -2H-30C-46 -3 -60 -26 -52 -54Z','#8fd4ff',null,0,' opacity=".6"')+shape('M-26 -30C-12 -50 14 -48 22 -32L40 -44V-16L22 -28C14 -12 -12 -12 -26 -30Z',a,line(a),2.4)+dot(-12,-33,4,INK)+dot(10,-68,3.4,'#fff')+dot(18,-58,2.6,'#fff')+stroke('M-32 -4Q-38 -20 -30 -30',LEAF,4.4)+oval(0,-84,31,6,'none',' stroke="#7aa3c4" stroke-width="3"')+shape('M-34 -3H34L30 4H-30Z',b,line(b),2)),
  F('눈사람','Snow pal',(a,b)=>orb(0,-28,32,'#fdfeff',2.6)+orb(0,-76,24,'#fdfeff',2.6)+shape('M-22 -62Q0 -50 22 -62L24 -52Q0 -40 -24 -52ZM10 -52L20 -26L8 -24L2 -48Z',a,line(a),2.3)+eyes(0,-80,3.8,8)+shape('M-2 -76L20 -72L-2 -69Z','#ff9a3d','#a8521a',1.6)+shape('M-19 -94L-16 -118H16L19 -94Z',b,line(b),2.4)+shape(rect(-28,-98,56,8,4),b,line(b),2.3)+dot(0,-32,3.4,INK)+dot(0,-18,3.4,INK)),
  F('아기 공룡','Baby dino',(a,b)=>rope('M24 -14Q52 -10 60 -32',a,15)+[[-38,-104,-20],[-22,-116,0],[24,-62,50],[27,-40,68]].map(([x,y,r])=>place(shape('M-9 6L0 -13L9 6Z',b,line(b),2),x+16,y+6,r)).join('')+shape('M-20 0C-26 -34 -14 -60 6 -58C30 -56 40 -30 32 0Z',a,line(a),2.7)+oval(-2,-22,14,18,lite(a,.55))+shape('M-60 -74C-64 -96 -36 -106 -12 -108C16 -108 26 -90 20 -72C14 -54 -52 -52 -60 -74Z',a,line(a),2.7)+dot(-14,-86,7,'#fff',` stroke="${line(a)}" stroke-width="2"`)+dot(-15,-85,4.4,INK)+dot(-50,-82,2,line(a))+stroke('M-54 -68Q-34 -62 -18 -66',line(a),2.8)+egg(-14,-1,12,6,a,2.2)+egg(24,-1,12,6,a,2.2))
]
