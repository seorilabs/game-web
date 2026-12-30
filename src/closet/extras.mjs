// Head wear, jewellery, hand props, bags, wings and belts. Each takes two colors.
import {CX,shape,stroke,dot,oval,half,through,pt,n,both,mirror,star,heart,sparkle,flower,bow,frill,rect,place,union,Strip} from '../studio/shape.mjs'
import {line,shade,lite,mix,crease,lum} from './color.mjs'

const GOLD='#f0c24b', SILVER='#d5d9e6', INK='#3a2440'
const X = (ko,en,f=()=>'',o={}) => ({name:[ko,en],f,...o})
const none = X('없음','None',()=>'',{none:1})
const pearl=(x,y,r)=>dot(x,y,r,'#fffaf2',' stroke="#b9a9b8" stroke-width="1.3"')+dot(x-r*.3,y-r*.3,r*.3,'#fff')
const gem=(x,y,r,c)=>shape(star(x,y,r,.72,4),c,line(c),1.6)+shape(star(x-r*.12,y-r*.15,r*.42,.7,4),lite(c,.65))

// ---------- hats ----------
const crown='C186 118 232 66 300 66C368 66 414 118 418 176'
export const HATS = [
  none,
  X('야구 모자','Cap',(a,b)=>shape(`M182 176${crown}Q300 140 182 176Z`,a,line(a),2.8)+stroke('M300 66V150M246 78Q230 116 232 160M354 78Q370 116 368 160',crease(a),2)+shape('M190 172Q300 128 410 172C420 186 414 200 398 200Q300 158 202 200C186 200 180 186 190 172Z',b,line(b),2.8)+dot(300,66,6,b,` stroke="${line(b)}" stroke-width="2"`)+shape(star(300,112,14),b,line(b),2)),
  X('뒤로 쓴 모자','Backwards cap',(a,b)=>shape(`M182 170${crown}Q300 128 182 170Z`,a,line(a),2.8)+shape('M186 166Q300 118 414 166L416 182Q300 136 184 182Z',b,line(b),2.4)+shape('M272 116Q300 102 328 116L324 134Q300 124 276 134Z',shade(a,.5),line(a),2),{back:(a,b)=>shape('M200 220Q300 262 400 220L414 250Q300 296 186 250Z',b,line(b),2.6)}),
  X('버킷햇','Bucket hat',(a,b)=>shape('M206 142C212 96 240 72 300 72C360 72 388 96 394 142Z',a,line(a),2.8)+shape('M206 138Q300 112 394 138L438 194C420 206 392 190 300 178C208 190 180 206 162 194Z',a,line(a),2.8)+stroke('M206 140Q300 114 394 140',b,8)+stroke('M190 164Q300 134 410 164M176 182Q300 150 424 182',crease(a),1.8,' stroke-dasharray="6 4"')),
  X('비니','Beanie',(a,b)=>shape(`M186 168C182 90 240 56 300 56C360 56 418 90 414 168Z`,a,line(a),2.8)+stroke([-70,-42,-14,14,42,70].map(x=>`M${CX+x} 150Q${CX+x*.9} 96 ${CX+x*.4} 62`).join(''),crease(a),2)+shape('M182 160Q300 116 418 160V186Q300 142 182 186Z',b,line(b),2.6)+stroke([-96,-72,-48,-24,0,24,48,72,96].map(x=>`M${CX+x} ${n(140+Math.abs(x)*.16)}v24`).join(''),crease(b),1.8)),
  X('방울 비니','Pom beanie',(a,b)=>union([[300,40,22],[284,46,14],[316,46,14],[300,54,14]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),b,line(b),2.4)+shape(`M186 168C182 90 240 58 300 58C360 58 418 90 414 168Z`,a,line(a),2.8)+stroke('M212 130L232 116L252 130L272 114L292 128L312 112L332 128L352 116L372 130L390 118',b,4.6)+shape('M182 160Q300 116 418 160V186Q300 142 182 186Z',b,line(b),2.6)),
  X('베레모','Beret',(a,b)=>shape('M196 150C160 128 178 70 262 60C352 50 436 82 424 130C418 152 398 156 392 152Q300 116 196 150Z',a,line(a),2.8)+stroke('M298 58Q296 46 304 40',line(a),6)+stroke('M298 58Q296 46 304 40',a,3)+stroke('M230 84Q290 66 360 82',lite(a,.4),4,' opacity=".6"')+shape('M194 146Q300 106 396 148L394 162Q300 120 196 160Z',b,line(b),2.2)),
  X('중절모','Fedora',(a,b)=>shape('M222 146C222 96 236 70 270 74Q300 86 330 74C364 70 378 96 378 146Z',a,line(a),2.8)+shape('M150 164C186 128 260 122 300 122C340 122 414 128 450 164C430 184 372 160 300 160C228 160 170 184 150 164Z',a,line(a),2.8)+shape('M221 134Q300 110 379 134V148Q300 124 221 148Z',b,line(b),2.2)),
  X('마녀 모자','Witch hat',(a,b)=>shape('M214 150C246 112 262 44 330 6C322 38 332 52 352 60C344 86 366 122 388 150Z',a,line(a),2.8)+shape('M136 168C184 134 252 124 300 124C348 124 416 134 464 168C420 190 366 164 300 164C234 164 180 190 136 168Z',a,line(a),2.8)+shape('M222 136Q300 108 380 136L386 152Q300 124 214 152Z',b,line(b),2.2)+shape(rect(286,114,28,24,5),'none',GOLD,4)),
  X('실크해트','Top hat',(a,b)=>shape('M230 146L222 40Q300 22 378 40L370 146Z',a,line(a),2.8)+oval(300,38,78,12,lite(a,.12),` stroke="${line(a)}" stroke-width="2.6"`)+shape('M162 160C200 128 260 124 300 124C340 124 400 128 438 160C414 178 364 158 300 158C236 158 186 178 162 160Z',a,line(a),2.8)+shape('M228 118Q300 98 372 118L370 142Q300 122 230 142Z',b,line(b),2.2)),
  X('미니 실크해트','Mini top hat',(a,b)=>place(shape('M-26 0L-30 -52Q0 -62 30 -52L26 0Z',a,line(a),2.6)+oval(0,-53,30,6,lite(a,.14),` stroke="${line(a)}" stroke-width="2.2"`)+shape('M-46 4Q0 -14 46 4Q30 14 0 12Q-30 14 -46 4Z',a,line(a),2.6)+shape('M-27 -14Q0 -22 27 -14L26 -2Q0 -10 -26 -2Z',b,line(b),2)+bow(20,-8,13,b,line(b),crease(b)),246,100,-20)),
  X('해군 모자','Sailor hat',(a,b)=>shape('M196 138C182 112 200 78 300 78C400 78 418 112 404 138Q300 104 196 138Z',a,line(a),2.8)+shape('M200 136Q300 100 400 136L396 166Q300 128 204 166Z',b,line(b),2.6)+stroke('M206 152Q300 114 394 152',lite(b,.8),2.6)+shape('M392 160L420 196L408 200L416 216L386 172Z',b,line(b),2)),
  X('제복 모자','Officer cap',(a,b)=>shape('M184 128C176 86 232 58 300 58C368 58 424 86 416 128Q360 110 300 108Q240 110 184 128Z',a,line(a),2.8)+shape('M206 124Q300 96 394 124L396 152Q300 122 204 152Z',b,line(b),2.6)+shape('M206 152Q300 120 394 152C386 178 340 164 300 162C260 164 214 178 206 152Z','#2b2330','#120d18',2.6)+stroke('M208 148Q300 118 392 148',GOLD,4)+shape(star(300,92,14),GOLD,'#8a6420',2)),
  X('왕관','Crown',(a,b)=>shape('M222 132L208 56L252 94L300 40L348 94L392 56L378 132Q300 104 222 132Z',a,line(a),2.8)+shape('M222 128Q300 100 378 128L376 146Q300 118 224 146Z',shade(a,.12),line(a),2.4)+dot(208,54,6,b,` stroke="${line(b)}" stroke-width="1.8"`)+dot(300,38,7,b,` stroke="${line(b)}" stroke-width="1.8"`)+dot(392,54,6,b,` stroke="${line(b)}" stroke-width="1.8"`)+gem(300,124,9,b)+gem(258,128,6.5,b)+gem(342,128,6.5,b)),
  X('작은 왕관','Tiny crown',(a,b)=>place(shape('M-30 0L-36 -36L-16 -18L0 -44L16 -18L36 -36L30 0Q0 8 -30 0Z',a,line(a),2.5)+dot(-36,-37,4,b)+dot(0,-46,4.6,b)+dot(36,-37,4,b)+gem(0,-8,6,b),350,96,17)),
  X('밀짚모자','Straw hat',(a,b)=>shape('M218 146C218 92 246 68 300 68C354 68 382 92 382 146Z',a,line(a),2.8)+shape('M134 168C180 130 252 122 300 122C348 122 420 130 466 168C436 192 366 162 300 162C234 162 164 192 134 168Z',a,line(a),2.8)+stroke('M160 166Q300 118 440 166M190 158Q300 124 410 158M240 88Q300 70 360 88M228 108Q300 88 372 108',crease(a),1.8,' stroke-dasharray="7 3"')+shape('M217 130Q300 106 383 130V146Q300 122 217 146Z',b,line(b),2.2)+bow(376,142,16,b,line(b),crease(b))),
  X('토끼 후드','Bunny hood',(a,b)=>both(shape('M330 78C322 20 342 -18 364 -14C388 -8 384 46 368 92Z',a,line(a),2.8)+shape('M344 70C340 32 350 4 362 6C374 10 370 46 360 80Z',b,null))+shape('M172 268C150 130 220 62 300 62C380 62 450 130 428 268C424 300 410 316 398 322C410 270 412 210 392 172Q352 120 300 120Q248 120 208 172C188 210 190 270 202 322C190 316 176 300 172 268Z',a,line(a),2.8),{back:a=>shape('M170 250C160 130 230 66 300 66C370 66 440 130 430 250L412 350H188Z',shade(a,.25),line(a),2.6)}),
  X('곰돌이 후드','Bear hood',(a,b)=>both(dot(386,88,30,a,` stroke="${line(a)}" stroke-width="2.8"`)+dot(386,90,17,b))+shape('M172 268C150 130 220 62 300 62C380 62 450 130 428 268C424 300 410 316 398 322C410 270 412 210 392 172Q352 120 300 120Q248 120 208 172C188 210 190 270 202 322C190 316 176 300 172 268Z',a,line(a),2.8),{back:a=>shape('M170 250C160 130 230 66 300 66C370 66 440 130 430 250L412 350H188Z',shade(a,.25),line(a),2.6)}),
  X('헤드셋','Headphones',(a,b)=>stroke('M188 232C170 60 430 60 412 232',line(a),17)+stroke('M188 232C170 60 430 60 412 232',a,12)+both(shape(rect(396,206,30,62,13),b,line(b),2.6)+shape(rect(392,214,12,46,6),shade(b,.3),line(b),2))),
  X('고양이 헤드셋','Cat headphones',(a,b)=>both(shape('M334 112L386 52L402 158Z',a,line(a),2.6)+shape('M352 112L380 76L389 134Z',b))+stroke('M188 232C170 60 430 60 412 232',line(a),17)+stroke('M188 232C170 60 430 60 412 232',a,12)+both(shape(rect(396,206,30,62,13),b,line(b),2.6)+shape(heart(411,236,8),lite(b,.6)))),
  X('갓','Gat',(a,b)=>shape('M246 128L254 40Q300 28 346 40L354 128Z',a,line(a),2.6)+stroke('M262 44L258 126M280 38L278 124M300 36V122M320 38L322 124M338 44L342 126',lite(a,.25),1.6,' opacity=".6"')+oval(300,136,172,26,a,` stroke="${line(a)}" stroke-width="2.6" opacity=".9"`)+shape('M248 116Q300 102 352 116L353 130Q300 116 247 130Z',b,line(b),2)+both(stroke('M404 150C420 210 412 280 372 340',b,4)+[[408,170],[414,206],[413,242],[404,280],[390,314]].map(([x,y])=>dot(x,y,4.6,b,` stroke="${line(b)}" stroke-width="1.4"`)).join(''))),
  X('족두리','Jokduri',(a,b)=>shape('M252 108C246 74 262 54 300 54C338 54 354 74 348 108Q300 92 252 108Z',a,line(a),2.6)+stroke('M274 60Q268 84 272 100M326 60Q332 84 328 100',crease(a),2)+gem(300,78,11,b)+dot(276,84,5,'#7fd0b0',' stroke="#2d7a63" stroke-width="1.5"')+dot(324,84,5,'#7fd0b0',' stroke="#2d7a63" stroke-width="1.5"')+pearl(300,54,6)+stroke('M300 92V116',GOLD,2)+dot(300,119,4,b)),
  X('화관','Flower crown',(a,b)=>stroke('M190 168Q300 92 410 168','#5f9a57',7)+[[196,162,13],[222,146,15],[250,132,16],[280,124,18],[316,124,18],[350,132,16],[378,146,15],[404,162,13]].map(([x,y,r],i)=>flower(x,y,r,i%2?a:b,'#ffe27a',line(i%2?a:b))).join('')+shape('M236 128Q226 114 238 108Q246 118 236 128ZM364 128Q374 114 362 108Q354 118 364 128ZM298 110Q290 96 300 90Q310 98 298 110Z','#8fcf7f','#3f7f4f',1.8)),
  X('면사포','Veil',(a,b)=>[[262,122],[286,114],[314,114],[338,122]].map(([x,y],i)=>flower(x,y,13,i%2?a:b,'#ffe27a',line(i%2?a:b))).join(''),{back:a=>`<g opacity=".6">${shape('M300 74C420 74 452 210 466 420C478 560 486 640 470 700Q300 740 130 700C114 640 122 560 134 420C148 210 180 74 300 74Z',lite(a,.55),line(a),2)}</g>`}),
  X('산타 모자','Santa hat',(a,b)=>shape('M200 150C206 80 272 44 338 52C404 60 446 104 452 168C436 138 414 126 396 132C394 138 396 146 398 152Z',a,line(a),2.8)+union([[196,158,16],[222,146,16],[250,136,16],[280,131,16],[312,131,16],[342,136,16],[372,146,16],[400,158,16]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),b,line(b),2.4)+dot(452,180,17,b,` stroke="${line(b)}" stroke-width="2.4"`)),
  X('고글','Goggles',(a,b)=>stroke('M184 188Q300 112 416 188',line(b),15)+stroke('M184 188Q300 112 416 188',b,10)+both(oval(334,140,28,21,'#bfe6f5',` stroke="${line(a)}" stroke-width="9"`)+oval(334,140,28,21,'none',` stroke="${a}" stroke-width="5"`)+stroke('M320 134Q326 126 338 126','#fff',4))+stroke('M300 134V142',a,7)),
  X('꽃 정원 보닛','Garden bonnet',(a,b)=>shape('M170 211C136 12 444 -8 430 211Q301 64 170 211Z',a,line(a),3)+both(stroke('M300 109Q212 115 174 210',b,16)+[0,1,2].map(i=>flower(423-i*19,185-i*27,21,b,GOLD,line(b))).join(''))+bow(300,96,36,b,line(b),crease(b)),{cap:1}),
  X('스타 바이저','Star visor',(a,b)=>shape('M187 143Q292 87 413 143L420 187Q300 139 180 187Z',a,line(a),3)+shape('M185 162Q304 120 415 164Q404 204 302 188Q212 180 185 162Z',b,line(b),3,' opacity=".85"')+shape(star(366,149,24),GOLD,line(a))),
  X('비행사 모자','Pilot cap',(a,b)=>shape('M184 153Q139 87 227 77Q292 28 378 77Q455 80 416 153Z',a,line(a),3)+shape('M185 146Q300 104 415 146Q296 226 185 146Z',line(a),line(a))+stroke('M187 136Q300 103 413 136',b,10)+both(shape('M300 108L360 83Q349 112 300 121Z',GOLD,line(a)))+shape(heart(300,107,21),b,line(b)),{cap:1}),
  X('산호 왕관','Coral crown',(a,b)=>both(stroke('M300 128Q366 113 378 46M340 104Q327 73 340 60M353 90Q395 85 406 55M373 62L362 33',line(a),14)+stroke('M300 128Q366 113 378 46M340 104Q327 73 340 60M353 90Q395 85 406 55M373 62L362 33',a,9)+pearl(406,54,8)+pearl(339,60,7)+gem(365,103,13,b))+shape(star(300,100,35,.62),b,line(b))+pearl(300,100,11))
]
// These sit over the crown, so a tuft of hair under them stays flat.
for (const i of [1,2,3,4,5,6,7,8,9,11,12,15,16,17,20,24]) HATS[i].cap=1
// The brim goes all the way round, so nothing of the head shows above it beside a narrow crown.
for (const [i,y] of [[3,178],[7,165],[8,165],[9,165],[15,165],[20,165]]) HATS[i].brim=y

// ---------- hair pins ----------
export const PINS = [
  none,
  X('큰 리본','Big bow',(a,b)=>bow(300,92,46,a,line(a),crease(a))),
  X('옆 리본','Side bow',(a,b)=>place(bow(0,0,30,a,line(a),crease(a)),392,140,24)),
  X('양쪽 리본','Twin bows',(a,b)=>both(place(bow(0,0,24,a,line(a),crease(a)),398,150,26))),
  X('머리띠','Headband',(a,b)=>stroke('M188 196C188 84 412 84 412 196',line(a),14)+stroke('M188 196C188 84 412 84 412 196',a,9)),
  X('리본 머리띠','Bow headband',(a,b)=>stroke('M188 196C188 84 412 84 412 196',line(a),12)+stroke('M188 196C188 84 412 84 412 196',a,7.6)+place(bow(0,0,24,b,line(b),crease(b),false),354,114,24)),
  X('티아라','Tiara',(a,b)=>shape('M214 138L226 106L246 116L262 82L282 98L300 58L318 98L338 82L354 116L374 106L386 138Q300 100 214 138Z',a,line(a),2.5)+gem(300,92,9,b)+gem(264,106,6,b)+gem(336,106,6,b)+pearl(300,56,4.6)+pearl(262,80,3.8)+pearl(338,80,3.8)),
  X('별 핀','Star clips',(a,b)=>shape(star(378,166,15),a,line(a),2.2)+shape(star(396,194,10),b,line(b),2)),
  X('하트 핀','Heart clips',(a,b)=>shape(heart(380,166,14),a,line(a),2.2)+shape(heart(394,196,9),b,line(b),2)),
  X('똑딱핀','Snap clips',(a,b)=>place(shape('M-4 -22Q0 -28 5 -22L9 14Q0 24 -8 14Z',a,line(a),2.2)+stroke('M0 -14L1 10',line(a),2),382,172,-42)+place(shape('M-4 -22Q0 -28 5 -22L9 14Q0 24 -8 14Z',b,line(b),2.2)+stroke('M0 -14L1 10',line(b),2),396,192,-42)),
  X('엑스 핀','X clips',(a,b)=>place(shape(rect(-20,-4,40,8,3),a,line(a),2)+place(shape(rect(-20,-4,40,8,3),b,line(b),2),0,0,90),384,176,20)),
  X('꽃 한 송이','Flower',(a,b)=>flower(392,158,26,a,'#ffe27a',line(a))+shape('M410 178Q430 180 428 198Q410 196 410 178Z','#8fcf7f','#3f7f4f',2)),
  X('벚꽃 가지','Blossoms',(a,b)=>stroke('M356 116Q400 140 414 200','#8a5a44',4)+[[360,116,15],[390,138,17],[408,170,14],[416,202,10]].map(([x,y,r],i)=>flower(x,y,r,i%2?b:a,'#fff3b0',line(a))).join('')),
  X('나비','Butterflies',(a,b)=>[[386,150,1,18],[414,206,.6,34]].map(([x,y,k,t])=>place(both0(shape('M0 0C10 -26 36 -26 32 -6C30 6 14 6 0 0ZM0 2C14 4 26 14 20 24C12 32 2 16 0 2Z',a,line(a),2)+dot(22,-10,4,b))+stroke('M0 -8V14',INK,3.4)+stroke('M0 -8Q-4 -18 -9 -20M0 -8Q4 -18 9 -20',INK,1.6),x,y,t,k)).join('')),
  X('체리 방울','Cherry ties',(a,b)=>both(stroke('M398 150Q408 168 402 184M398 150Q416 160 420 178','#5f9a57',2.6)+dot(402,190,9,a,` stroke="${line(a)}" stroke-width="2"`)+dot(421,184,9,a,` stroke="${line(a)}" stroke-width="2"`)+dot(399,187,2.4,'#fff')+dot(418,181,2.4,'#fff'))),
  X('비녀','Hairpin stick',(a,b)=>`${stroke('M214 122L398 62',line(a),9)}${stroke('M214 122L398 62',a,5.4)}`+flower(404,60,15,b,'#ffe27a',line(b))+stroke('M404 74V108M394 72V96M414 72V96',GOLD,2)+dot(404,110,4,b)+dot(394,98,3.4,b)+dot(414,98,3.4,b)),
  X('진주 핀','Pearl pins',()=>[[362,138],[374,150],[385,163],[394,177],[401,192]].map(([x,y])=>pearl(x,y,6)).join('')),
  X('무선 마이크','Headset mic',(a,b)=>stroke('M404 236C404 290 380 318 344 318',line(a),5.4)+stroke('M404 236C404 290 380 318 344 318',a,3)+oval(342,318,9,6.6,b,` stroke="${line(b)}" stroke-width="2"`)+shape(rect(398,218,14,30,6),a,line(a),2.2)),
  X('스카프 두건','Bandana',(a,b)=>shape('M190 184C186 104 246 70 300 70C354 70 414 104 410 184Q300 112 190 184Z',a,line(a),2.8)+[[238,126],[268,102],[300,92],[332,102],[362,126],[300,118]].map(([x,y])=>flower(x,y,7,b,lite(b,.6))).join(''),{cap:1}),
  X('헤어 스카프','Hair scarf',(a,b)=>stroke('M186 206C190 92 410 92 414 206',line(a),24)+stroke('M186 206C190 92 410 92 414 206',a,19)+stroke('M194 180C206 108 394 108 406 180',b,3,' stroke-dasharray="3 9"')+bow(336,106,20,a,line(a),crease(a),false)),
  X('번개 핀','Bolt clips',(a,b)=>shape('M392 140L370 174H384L374 202L404 164H389L402 140Z',a,line(a),2.2)),
  X('초승달과 별','Moon and star',(a,b)=>shape('M396 140Q366 152 378 184Q388 200 408 194Q388 186 388 166Q388 150 396 140Z',a,line(a),2.2)+shape(star(410,164,9),b,line(b),1.8)),
  X('메이드 헤드드레스','Maid band',(a,b)=>shape(`M198 172C206 106 394 106 402 172L390 ${150}${''}C376 116 224 116 210 150Z`,a,line(a),2.4)+[...Array(9).keys()].map(i=>{ const t=Math.PI*(1-(i+.5)/9), x=CX+Math.cos(t)*104, y=172-Math.sin(t)*66; return dot(x,y-4,14,'#fff',` stroke="${line('#ffffff')}" stroke-width="2"`) }).join('')+stroke('M204 168C214 112 386 112 396 168',a,9)),
  X('반짝이 가루','Hair glitter',(a,b)=>[[232,120,9],[262,98,6],[300,106,10],[340,98,7],[372,124,9],[218,156,6],[388,160,6],[282,130,5],[326,128,5]].map(([x,y,r],i)=>shape(sparkle(x,y,r),i%2?a:b,'#fff',.8)).join('')),
  X('달꽃 핀','Moon bloom',(a,b)=>shape('M399 97a34 34 0 1 0 12 55Q361 155 399 97Z',a,line(a))+flower(367,148,20,b,GOLD,line(b))+gem(392,168,10,a)),
  X('픽셀 별핀','Pixel star',(a,b)=>both(shape('M388 123h12v15h16v14h-16v16h-12v-16h-15v-14h15Z',a,line(a))+shape(star(365,129,13),b,line(b)))),
  X('종이비행기 핀','Plane clip',(a,b)=>shape('M173 150L245 105 228 169 207 151 235 118 198 147Z',a,line(a))+stroke('M213 149L222 155',b,5)+shape(heart(185,171,10),b,line(b))),
  X('불가사리 핀','Starfish clip',(a,b)=>shape(star(390,148,37,.42,5,13),a,line(a))+pearl(390,148,8)+[0,1,2].map(i=>dot(370-i*10,162+i*5,4,b)).join(''))
]
const both0 = s => s+`<g transform="scale(-1 1)">${s}</g>`

// ---------- animal ears and horns ----------
export const EARS = [
  none,
  X('고양이 귀','Cat ears',(a,b)=>both(shape('M330 96C346 60 372 34 398 26C408 56 408 96 400 132C384 112 358 98 330 96Z',a,line(a),2.8)+shape('M352 94C362 72 376 58 390 50C396 72 396 94 392 112C380 102 368 96 352 94Z',b))),
  X('토끼 귀','Bunny ears',(a,b)=>both(shape('M322 92C304 20 318 -30 344 -28C374 -24 376 44 362 98Z',a,line(a),2.8)+shape('M334 82C324 32 332 -6 344 -6C358 -4 360 42 352 84Z',b))),
  X('접힌 토끼 귀','Floppy ears',(a,b)=>both(shape('M332 90C330 40 368 10 402 34C434 58 446 130 430 158C410 164 398 112 376 104Z',a,line(a),2.8)+shape('M390 60C414 78 424 116 420 138C408 130 404 100 388 88Z',b))),
  X('강아지 귀','Puppy ears',(a,b)=>both(shape('M356 96C390 78 432 96 442 146C448 186 434 214 418 210C402 200 400 150 372 126Z',a,line(a),2.8)+shape('M398 122C420 128 430 158 426 184C416 180 414 150 398 134Z',b))),
  X('여우 귀','Fox ears',(a,b)=>both(shape('M326 98C344 48 378 10 410 -2C420 44 416 98 402 140C382 114 356 100 326 98Z',a,line(a),2.8)+shape('M356 92C368 60 384 38 400 26C406 56 402 92 394 114C384 102 370 94 356 92Z','#fffaf2')+shape('M392 14C402 4 408 0 410 -2C413 12 414 24 414 36Z',b))),
  X('곰 귀','Bear ears',(a,b)=>both(dot(380,92,29,a,` stroke="${line(a)}" stroke-width="2.8"`)+dot(381,93,16,b))),
  X('쥐 귀','Mouse ears',(a,b)=>both(dot(392,84,44,a,` stroke="${line(a)}" stroke-width="2.8"`)+dot(394,86,29,b))),
  X('악마 뿔','Devil horns',(a,b)=>both(shape('M342 96C340 62 356 36 392 26C382 46 386 60 384 74C382 92 376 104 368 110Z',a,line(a),2.6)+stroke('M352 74Q366 72 378 80M356 58Q368 56 380 62',b,3))),
  X('양 뿔','Ram horns',(a,b)=>both(shape('M356 104C392 60 456 82 452 138C448 176 410 182 402 158C398 142 416 134 424 144C430 122 404 104 380 128Z',a,line(a),2.6)+stroke('M392 84L396 106M422 90L416 110M442 112L426 124M446 146L428 144',b,3))),
  X('사슴 뿔','Antlers',(a,b)=>both(stroke('M348 96C350 60 372 46 386 10M362 62Q386 62 408 42M376 40Q360 26 362 8',line(a),14)+stroke('M348 96C350 60 372 46 386 10M362 62Q386 62 408 42M376 40Q360 26 362 8',a,9))),
  X('유니콘 뿔','Unicorn horn',(a,b)=>shape('M284 100L304 8L320 100Q302 108 284 100Z',a,line(a),2.6)+stroke('M288 84L316 76M291 64L312 56M295 44L309 38',b,4)),
  X('천사 고리','Halo',(a,b)=>`<ellipse cx="300" cy="34" rx="72" ry="17" fill="none" stroke="${line(a)}" stroke-width="13"/><ellipse cx="300" cy="34" rx="72" ry="17" fill="none" stroke="${a}" stroke-width="8"/><path d="M240 28Q262 20 292 20" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`),
  X('개구리 눈','Frog eyes',(a,b)=>both(dot(364,82,28,a,` stroke="${line(a)}" stroke-width="2.8"`)+dot(364,80,17,'#fff')+dot(362,82,10,INK)+dot(358,77,3.6,'#fff')+stroke('M340 70Q364 48 388 70',b,5))),
  X('새싹','Sprout',(a,b)=>stroke('M300 94Q302 70 298 52',line(a),8)+stroke('M300 94Q302 70 298 52',a,4.4)+shape('M298 54C276 56 258 42 256 22C280 20 298 32 298 54Z',a,line(a),2.4)+shape('M298 54C302 30 322 16 344 20C342 44 322 58 298 54Z',b,line(b),2.4)),
  X('외계인 더듬이','Alien antennae',(a,b)=>both(stroke('M330 92Q344 54 366 38',line(a),6)+stroke('M330 92Q344 54 366 38',a,3)+dot(370,32,13,b,` stroke="${line(b)}" stroke-width="2.4"`)+dot(366,28,4,'#fff')))
]

// ---------- glasses ----------
const lens=(d,tint,c,w=4.4)=>both(shape(d,tint,null,0,' opacity=".42"')+stroke(d,line(c),w+2)+stroke(d,c,w))+stroke('M322 244Q300 236 278 244',line(c),w+1)+stroke('M322 244Q300 236 278 244',c,w-1)+both(stroke('M386 240L408 234',c,w))
export const GLASSES = [
  none,
  X('동그란 안경','Round',(a,b)=>lens('M350 218a30 30 0 1 1 -.1 0Z','#ffffff',a)),
  X('뿔테 안경','Square',(a,b)=>lens(rect(320,222,62,50,14),'#ffffff',a,5.4)),
  X('하프 무테','Half rim',(a,b)=>both(stroke('M320 238Q322 222 350 222Q382 222 384 238',line(a),7)+stroke('M320 238Q322 222 350 222Q382 222 384 238',a,4.6)+stroke('M320 238Q322 272 350 272Q380 272 384 238','#a9b4c8',1.8))+stroke('M320 236Q300 228 280 236',a,4)),
  X('선글라스','Sunglasses',(a,b)=>both(shape('M318 230Q350 220 388 230Q388 268 356 272Q322 270 318 230Z',b,line(a),4.4)+stroke('M330 240L344 234M328 252L352 240','#fff',4,' opacity=".5"'))+stroke('M318 234Q300 226 282 234',a,5)),
  X('하트 선글라스','Heart shades',(a,b)=>both(shape(heart(352,248,27),b,line(a),4.6)+stroke('M336 240Q340 232 348 234','#fff',4,' opacity=".7"'))+stroke('M322 240Q300 232 278 240',a,5)),
  X('별 선글라스','Star shades',(a,b)=>both(shape(star(352,250,35,.58),b,line(a),4.4)+stroke('M338 242L346 236','#fff',4,' opacity=".7"'))+stroke('M324 244Q300 236 276 244',a,5)),
  X('고양이 안경','Cat-eye',(a,b)=>lens('M320 236Q340 222 396 214Q396 262 358 270Q322 270 320 236Z',b,a,5)),
  X('스포츠 고글','Shield visor',(a,b)=>`<g opacity=".78">${shape('M206 226Q300 208 394 226Q398 262 372 272Q330 280 312 262Q300 252 288 262Q270 280 228 272Q202 262 206 226Z',b,line(a),4)}</g>`+stroke('M226 236Q280 224 330 226','#fff',5,' opacity=".7"')),
  X('외알 안경','Monocle',(a,b)=>`<circle cx="350" cy="248" r="32" fill="#fff" fill-opacity=".3" stroke="${line(a)}" stroke-width="6.4"/><circle cx="350" cy="248" r="32" fill="none" stroke="${a}" stroke-width="4"/>`+stroke('M380 260Q398 300 384 340',a,2.4,' stroke-dasharray="4 3"')),
  X('안대','Eye patch',(a,b)=>stroke('M196 208L404 268',a,5)+shape('M318 226Q352 214 386 230Q390 268 356 280Q320 268 318 226Z',a,line(a),2.6)+shape(heart(352,248,11),b)),
  X('알록달록 뿔테','Two-tone',(a,b)=>`${stroke(rect(320,222,62,50,14),line(a),8)}${stroke(rect(320,222,62,50,14),a,5.4)}`+mirror(stroke(rect(320,222,62,50,14),line(b),8)+stroke(rect(320,222,62,50,14),b,5.4))+stroke('M320 244Q300 236 280 244',a,5)),
  X('가면무도회','Masquerade',(a,b)=>shape('M300 236C322 214 372 206 412 212C410 252 392 278 356 276C330 274 314 262 300 262C286 262 270 274 244 276C208 278 190 252 188 212C228 206 278 214 300 236ZM350 230C334 230 324 240 322 250C332 262 366 264 380 246C374 234 364 230 350 230ZM250 230C236 230 226 234 220 246C234 264 268 262 278 250C276 240 266 230 250 230Z',a,line(a),2.4,' fill-rule="evenodd"')+gem(300,240,8,b)+both(shape('M400 218C404 176 426 146 454 140C462 168 446 204 414 222Z',b,line(b),2.2)+shape('M392 216C386 180 398 150 420 134C434 158 428 194 408 218Z',a,line(a),2.2)+stroke('M404 214Q428 184 446 156M399 212Q404 178 416 152',crease(b),1.6))),
  X('마스크','Face mask',(a,b)=>shape('M222 280Q300 256 378 280Q380 330 300 342Q220 330 222 280Z',a,line(a),2.6)+stroke('M234 296Q300 280 366 296M238 314Q300 302 362 314',crease(a),1.8)+both(stroke('M378 284Q396 272 404 250',b,2.8)))
]

// ---------- earrings (right side, mirrored) ----------
const lobe='404 258'
export const EARRINGS = [
  none,
  X('진주','Pearls',()=>both(pearl(405,262,6))),
  X('링','Hoops',a=>both(`<circle cx="406" cy="275" r="15" fill="none" stroke="${line(a)}" stroke-width="5.4"/><circle cx="406" cy="275" r="15" fill="none" stroke="${a}" stroke-width="3"/>`)),
  X('별','Stars',a=>both(stroke(`M405 260V270`,a,2)+shape(star(405,280,11),a,line(a),2))),
  X('하트','Hearts',a=>both(stroke(`M405 260V270`,a,2)+shape(heart(405,279,9),a,line(a),2))),
  X('긴 체인','Chains',a=>both(stroke('M405 260V312',line(a),3.6)+stroke('M405 260V312',a,2,' stroke-dasharray="4 2"')+dot(405,314,4.4,a,` stroke="${line(a)}" stroke-width="1.6"`))),
  X('십자가','Crosses',a=>both(stroke('M405 260V268',a,2)+shape('M402 268H408V276H416V282H408V298H402V282H394V276H402Z',a,line(a),1.9))),
  X('방울','Drops',a=>both(stroke('M405 260V268',a,2)+shape('M405 266Q417 286 405 294Q393 286 405 266Z',a,line(a),2)+oval(402,284,2,3.4,'#fff',' opacity=".8"'))),
  X('한쪽 피어싱','Single studs',a=>[[408,232],[411,243],[408,254]].map(([x,y])=>dot(x,y,3.4,a,` stroke="${line(a)}" stroke-width="1.4"`)).join('')),
  X('이어 커프','Ear cuff',a=>stroke('M414 226Q420 240 412 254',line(a),6)+stroke('M414 226Q420 240 412 254',a,3.6)+stroke('M412 254Q408 284 404 262',a,1.8)),
  X('달과 별','Moon and star',(a,b)=>shape('M408 262Q392 274 404 290Q386 286 390 270Q396 260 408 262Z',a,line(a),1.8)+mirror(stroke('M405 260V270',a,2)+shape(star(405,280,10),b,line(b),1.9))),
  X('체리','Cherries',a=>both(stroke('M405 258L399 276M405 258L412 278','#5f9a57',2)+dot(398,280,6.4,a,` stroke="${line(a)}" stroke-width="1.7"`)+dot(413,282,6.4,a,` stroke="${line(a)}" stroke-width="1.7"`))),
  X('술 장식','Tassels',a=>both(dot(405,264,4,GOLD,' stroke="#8a6420" stroke-width="1.4"')+stroke('M399 270V306M403 270V310M407 270V310M411 270V306',a,2.6))),
  X('나비','Butterflies',a=>both(place(both0(shape('M0 0C5 -13 18 -13 16 -3C15 3 7 3 0 0ZM0 1C7 2 13 7 10 12C6 16 1 8 0 1Z',a,line(a),1.5)),405,276))),
  X('귀찌 이어폰','Earbuds',a=>both(shape(rect(398,240,13,26,6),a,line(a),2))),
  X('은방울꽃','Lily bells',(a,b)=>both(stroke('M405 258q14 10 4 23',a,4)+shape('M396 294Q409 257 422 294Q408 301 396 294Z',b,line(b),2)+pearl(409,299,4))),
  X('네온 고리','Orbit rings',(a,b)=>both(stroke('M408 259l13 20 -14 18 -12 -19Z',line(a),7)+stroke('M408 259l13 20 -14 18 -12 -19Z',a,4)+gem(409,278,6,b))),
  X('봉투 귀걸이','Love mail',(a,b)=>both(stroke('M405 259v18',GOLD,3)+shape(rect(393,275,24,17,2),a,line(a),2)+shape(heart(405,282,7),b))),
  X('물방울 진주','Pearl drops',(a,b)=>both(pearl(405,261,5)+shape('M405 265Q431 300 405 300Q380 300 405 265Z',a,line(a),2)+gem(405,288,7,b)))
]

// ---------- necklaces and scarves ----------
export const NECKS = [
  none,
  X('초커','Choker',(a,b)=>shape('M281 358Q300 367 319 358V367Q300 377 281 367Z',a,line(a),1.9)),
  X('하트 초커','Heart choker',(a,b)=>shape('M281 358Q300 367 319 358V367Q300 377 281 367Z',a,line(a),1.9)+shape(heart(300,376,7),b,line(b),1.8)),
  X('방울 초커','Bell choker',(a,b)=>shape('M281 358Q300 367 319 358V367Q300 377 281 367Z',a,line(a),1.9)+dot(300,378,8.4,GOLD,' stroke="#8a6420" stroke-width="1.9"')+stroke('M293 379H307M300 380V385','#8a6420',1.8)),
  X('레이스 초커','Lace choker',(a,b)=>shape(`M280 356Q300 365 320 356V366${frill(320,280,366,4,7,8)}Z`,a,line(a),1.8)+gem(300,372,5,b)),
  X('진주 목걸이','Pearls',()=>[...Array(11).keys()].map(i=>{ const u=i/5-1; return pearl(CX+u*30,378+22*(1-u*u),4.8) }).join('')),
  X('펜던트','Pendant',(a,b)=>stroke('M276 380Q300 420 324 380',a,2.4)+gem(300,407,9,b)),
  X('별 목걸이','Star necklace',(a,b)=>stroke('M276 380Q300 418 324 380',a,2.4)+shape(star(300,408,10),b,line(b),1.8)),
  X('굵은 체인','Chunky chain',(a,b)=>stroke('M272 382Q300 430 328 382',line(a),9)+stroke('M272 382Q300 430 328 382',a,5.6,' stroke-dasharray="7 3"')),
  X('목도리','Scarf',(a,b)=>shape('M322 384C338 420 340 470 332 520L304 516C310 470 308 430 300 400Z',a,line(a),2.5)+stroke('M306 502L333 506M308 486L335 490',b,5)+stroke('M306 517v12M314 518v12M322 519v12M330 520v12',b,3)+shape('M258 372C274 356 326 356 342 372C350 390 340 406 300 408C260 406 250 390 258 372Z',a,line(a),2.6)+stroke('M268 384Q300 398 332 384M274 372Q300 384 326 372',crease(a),2)),
  X('쁘띠 스카프','Neckerchief',(a,b)=>shape('M276 366Q300 376 324 366L330 380Q300 396 270 380Z',a,line(a),2.3)+shape('M304 384L336 404L322 412L300 390ZM298 386L276 412L292 416L306 390Z',a,line(a),2.2)+[[290,378],[304,382],[316,376]].map(([x,y])=>dot(x,y,2,b)).join('')),
  X('넥타이 느슨하게','Loose tie',(a,b)=>stroke('M272 380Q284 414 300 424Q316 414 328 380',line(a),7)+stroke('M272 380Q284 414 300 424Q316 414 328 380',a,4)+shape('M292 420H308L311 432L318 488L300 502L282 488L289 432Z',a,line(a),2.3)+stroke('M287 456L311 442M285 474L315 458',b,3.4)),
  X('꽃 목걸이','Lei',(a,b)=>[...Array(11).keys()].map(i=>{ const u=i/5-1, c=i%2?a:b; return flower(CX+u*44,384+62*(1-u*u),11,c,'#ffe27a',line(c)) }).join(''),{late:1}),
  X('메달','Medal',(a,b)=>stroke('M270 382L300 446L330 382',line(a),11)+stroke('M270 382L300 446L330 382',a,7.4)+dot(300,456,16,GOLD,' stroke="#8a6420" stroke-width="2.4"')+shape(star(300,456,9),'#fff3c4','#8a6420',1.3)),
  X('사원증','Backstage pass',(a,b)=>stroke('M274 380Q286 430 300 462Q314 430 326 380',a,4)+shape(rect(282,460,36,48,5),'#fff',line(a),2.2)+shape(rect(282,460,36,13,4),b,line(b),1.8)+dot(300,484,6,'#d8cfe0')+stroke('M289 498H311',b,3)),
  X('깃털 보아','Feather boa',(a,b)=>union([[-52,392,17],[-42,410,16],[-26,420,16],[-8,424,16],[10,424,16],[28,420,16],[44,410,16],[54,392,17],[58,424,15],[60,450,14],[62,476,13],[62,500,11]].map(([x,y,r])=>`M${CX+x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),a,line(a),2.2)+stroke('M258 396l6 6M280 414l5 6M310 416l5 5M338 404l6 5M354 440l6 4M356 470l6 4',crease(a),1.8),{late:1}),
  X('리본 초커','Ribbon tie',(a,b)=>shape('M281 358Q300 367 319 358V366Q300 376 281 366Z',a,line(a),1.8)+bow(300,374,15,a,line(a),crease(a))),
  X('이어폰 줄','Wired earphones',(a,b)=>stroke('M196 262C210 380 280 440 300 470M404 262C390 380 320 440 300 470V520',line(a),3.8)+stroke('M196 262C210 380 280 440 300 470M404 262C390 380 320 440 300 470V520',a,2)+shape(rect(296,462,8,16,3),b,line(b),1.5))
]

// ---------- gloves ----------
export const GLOVES = [
  none,
  X('흰 장갑','Short gloves',null,{t0:.88,w:12.4}),
  X('긴 장갑','Long gloves',null,{t0:.5,w:13.4}),
  X('오페라 장갑','Opera gloves',null,{t0:.26,w:15,band:1}),
  X('손가락 장갑','Fingerless',null,{t0:.84,w:12.4,open:1}),
  X('팔찌','Bangles',null,{bangle:1}),
  X('스크런치','Scrunchie',null,{puff:1}),
  X('손목 리본','Wrist ribbon',null,{bow:1}),
  X('손목 시계','Watch',null,{watch:1}),
  X('프릴 커프스','Frill cuffs',null,{frill:1})
]
export function glove(g, arm) {
  const L=g.look, k=GLOVES[L.glove], a=L.gloveA, b=L.gloveB, s=arm.strip
  if (k.none) return ''
  const e=s.at(.95), at=(x,extra=0)=>place(x,e.x,e.y,e.angle-90+extra)
  if (k.t0) { const w=u=>k.w+(11.6-k.w)*u; return shape(s.path(w,k.t0,1.01),a,line(a),2.3)+(k.band?shape(s.band(k.w+1,k.t0,8,.2),b,line(b),2):'') }
  if (k.bangle) return [.86,.91,.96].map((t,i)=>shape(s.band(12.4,t,3.6,.3),i%2?b:a,line(i%2?b:a),1.5)).join('')
  if (k.puff) return at(union([[-10,0,7],[-4,3,7.4],[4,3,7.4],[10,0,7]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),a,line(a),2))
  if (k.bow) return shape(s.band(12.4,.93,5,.2),a,line(a),1.7)+at(bow(0,2,11,a,line(a),crease(a)))
  if (k.watch) return arm.s<0?'':shape(s.band(12.6,.9,7,.2),a,line(a),1.8)+dot(e.x,e.y-2,8,b,` stroke="${line(b)}" stroke-width="2"`)+stroke(`M${n(e.x)} ${n(e.y-6)}v4h3`,'#fff',1.6)
  return at(shape(`M-14 -6Q0 -1 14 -6L19 6${frill(19,-19,6,5,6,3)}Z`,a,line(a),2)+stroke('M-14 -6Q0 -1 14 -6',b,3))
}
export const gloveHand = look => { const k=GLOVES[look.glove]; return k.t0&&!k.open?look.gloveA:null }

// ---------- things to hold. Grip is at 0,0 and up is -y ----------
const stick=(c,y0,y1,w=6)=>stroke(`M0 ${y0}V${y1}`,line(c),w+3)+stroke(`M0 ${y0}V${y1}`,c,w)
export const ITEMS = [
  none,
  X('마이크','Microphone',(a,b)=>shape('M-5 -10L-4 26Q0 30 4 26L5 -10Z',a,line(a),2.2)+shape(rect(-7,-16,14,8,3),b,line(b),1.8)+dot(0,-26,12,'#8d93a8',' stroke="#3f4358" stroke-width="2.2"')+stroke('M-9 -32L8 -18M-11 -25L3 -15M-3 -37L11 -24M9 -32L-8 -18','#c9cede',1.4)),
  X('반짝이 마이크','Glitter mic',(a,b)=>shape('M-5 -10L-4 26Q0 30 4 26L5 -10Z',a,line(a),2.2)+[-4,4,12,20].map((y,i)=>dot(i%2?1.6:-1.6,y,1.4,'#fff')).join('')+dot(0,-24,13,b,` stroke="${line(b)}" stroke-width="2.2"`)+shape(sparkle(-3,-28,7),'#fff')+shape(sparkle(6,-20,4.6),'#fff')),
  X('별 응원봉','Star light stick',(a,b)=>`<circle cx="0" cy="-44" r="34" fill="${a}" opacity=".25"/>`+stick('#ffffff',24,-16,8)+shape(star(0,-44,26),a,line(a),2.4)+shape(star(0,-44,14),lite(a,.65))+shape(rect(-7,-20,14,8,3),b,line(b),1.8)),
  X('하트 응원봉','Heart light stick',(a,b)=>`<circle cx="0" cy="-44" r="34" fill="${a}" opacity=".25"/>`+stick('#ffffff',24,-16,8)+shape(heart(0,-42,22),a,line(a),2.4)+shape(heart(0,-41,12),lite(a,.65))+shape(rect(-7,-20,14,8,3),b,line(b),1.8)),
  X('동글 응원봉','Globe light stick',(a,b)=>`<circle cx="0" cy="-42" r="36" fill="${a}" opacity=".28"/>`+stick(b,24,-14,9)+dot(0,-42,24,lite(a,.3),` stroke="${line(a)}" stroke-width="2.4"`)+shape(star(0,-42,12),a)+oval(-9,-51,5,7,'#fff',' opacity=".8"')),
  X('꽃다발','Bouquet',(a,b)=>shape('M-26 -30L0 32L26 -30Q0 -16 -26 -30Z',lite(b,.4),line(b),2.3)+[[-20,-40],[20,-40],[0,-54],[-10,-28],[12,-28],[0,-38]].map(([x,y],i)=>flower(x,y,14,i%2?a:lite(a,.45),'#ffe27a',line(a))).join('')+bow(0,4,11,b,line(b),crease(b))),
  X('장미 한 송이','Rose',(a,b)=>stroke('M0 30V-26','#4f8f57',4)+shape('M0 -2Q14 -12 18 0Q8 8 0 -2Z','#8fcf7f','#3f7f4f',1.7)+dot(0,-36,14,a,` stroke="${line(a)}" stroke-width="2.2"`)+stroke('M-6 -38Q0 -48 6 -38Q6 -30 -1 -31Q-4 -36 1 -38M-13 -34Q-4 -24 12 -30',line(a),1.8)),
  X('하트 풍선','Heart balloon',(a,b)=>stroke('M0 8Q10 -40 2 -90','#8d93a8',1.8)+shape(heart(2,-124,32),a,line(a),2.6)+oval(-14,-136,6,9,'#fff',' opacity=".7"')+shape('M-3 -94L2 -100L7 -94Z',a,line(a),1.6)),
  X('풍선 세 개','Balloons',(a,b)=>stroke('M0 8Q-24 -40 -26 -84M0 8Q4 -50 4 -104M0 8Q28 -36 32 -80','#8d93a8',1.6)+[[-28,-106,a],[34,-102,lite(a,.5)],[4,-130,b]].map(([x,y,c])=>oval(x,y,21,25,c,` stroke="${line(c)}" stroke-width="2.3"`)+oval(x-7,y-9,4,6,'#fff',' opacity=".7"')).join('')),
  X('아이스크림','Ice cream',(a,b)=>shape('M-13 -14L0 26L13 -14Z','#e8b06a','#8a5a2a',2.2)+stroke('M-8 -6L6 6M8 -6L-6 6','#8a5a2a',1.5)+dot(-7,-22,11,a,` stroke="${line(a)}" stroke-width="2"`)+dot(8,-22,11,b,` stroke="${line(b)}" stroke-width="2"`)+dot(0,-36,11,lite(a,.45),` stroke="${line(a)}" stroke-width="2"`)+dot(0,-49,4,'#e0245e',' stroke="#6d1230" stroke-width="1.5"')),
  X('버블티','Bubble tea',(a,b)=>stroke('M5 -20L10 -48',line(b),7)+stroke('M5 -20L10 -48',b,4)+shape('M-14 -22H14L10 22Q0 26 -10 22Z',lite(a,.25),line(a),2.2)+shape('M-16 -28H16V-20H-16Z','#fff',line(a),2)+[[-6,16],[0,18],[6,16],[-4,10],[3,11],[8,9]].map(([x,y])=>dot(x,y,2.6,'#3a2430')).join('')),
  X('곰인형','Teddy bear',(a,b)=>dot(-13,-34,8,a,` stroke="${line(a)}" stroke-width="2"`)+dot(13,-34,8,a,` stroke="${line(a)}" stroke-width="2"`)+oval(0,8,17,19,a,` stroke="${line(a)}" stroke-width="2.2"`)+oval(-15,2,6,10,a,` stroke="${line(a)}" stroke-width="2"`)+oval(15,2,6,10,a,` stroke="${line(a)}" stroke-width="2"`)+oval(-9,26,8,7,a,` stroke="${line(a)}" stroke-width="2"`)+oval(9,26,8,7,a,` stroke="${line(a)}" stroke-width="2"`)+oval(0,-22,19,17,a,` stroke="${line(a)}" stroke-width="2.2"`)+oval(0,-17,8,6,lite(a,.6))+dot(0,-19,2.2,INK)+dot(-8,-25,2,INK)+dot(8,-25,2,INK)+bow(0,-4,9,b,line(b),crease(b),false)),
  X('카메라','Camera',(a,b)=>shape(rect(-10,-30,16,8,3),a,line(a),2)+shape(rect(-24,-24,48,32,6),a,line(a),2.3)+dot(0,-8,12,'#4a4458',' stroke="#1f1b28" stroke-width="2.2"')+dot(0,-8,6.4,'#8fc1ff')+dot(-3,-11,2,'#fff')+dot(17,-17,3,b)),
  X('휴대폰','Phone',(a,b)=>shape(rect(-12,-34,24,46,5),a,line(a),2.2)+shape(rect(-9,-30,18,36,3),lite(b,.5))+shape(heart(0,-13,6),b)+dot(0,9,1.6,'#fff')),
  X('응원 부채','Cheer fan',(a,b)=>stick('#e8c48a',26,-10,6)+shape('M0 -8C-34 -8 -40 -58 0 -62C40 -58 34 -8 0 -8Z',a,line(a),2.4)+shape(heart(0,-36,15),b,line(b),1.8)+stroke('M-26 -30L-18 -32M26 -30L18 -32','#fff',3)),
  X('응원 슬로건','Slogan banner',(a,b)=>shape('M-52 -30Q0 -22 52 -30V-6Q0 2 -52 -6Z',a,line(a),2.3)+shape(heart(-32,-17,6.4),b)+shape(heart(32,-17,6.4),b)+stroke('M-18 -19Q0 -16 18 -19M-14 -10Q0 -8 14 -10',lite(a,.8),4)),
  X('요술봉','Magic wand',(a,b)=>stick(b,28,-20,5)+shape('M-8 -36C-34 -52 -38 -26 -10 -30ZM8 -36C34 -52 38 -26 10 -30Z','#fff',line(a),2)+dot(0,-36,14,a,` stroke="${line(a)}" stroke-width="2.3"`)+shape(star(0,-36,9),'#ffe27a','#8a6420',1.5)+shape(sparkle(20,-58,8),a)+shape(sparkle(-18,-60,6),b)),
  X('탬버린','Tambourine',(a,b)=>`<circle cx="0" cy="-22" r="24" fill="${lite(b,.6)}" stroke="${line(a)}" stroke-width="11"/><circle cx="0" cy="-22" r="24" fill="none" stroke="${a}" stroke-width="7"/>`+[0,60,120,180,240,300].map(d=>dot(Math.cos(d*Math.PI/180)*24,-22+Math.sin(d*Math.PI/180)*24,4.4,GOLD,' stroke="#8a6420" stroke-width="1.4"')).join('')),
  X('우산','Umbrella',(a,b)=>stroke('M0 26Q0 38 9 36Q14 34 12 28M0 26V-104',line(b),6.4)+stroke('M0 26Q0 38 9 36Q14 34 12 28M0 26V-104',b,3.6)+shape('M-76 -52C-70 -104 -34 -124 0 -124C34 -124 70 -104 76 -52Q58 -66 40 -52Q20 -66 0 -52Q-20 -66 -40 -52Q-58 -66 -76 -52Z',a,line(a),2.6)+stroke('M0 -124Q-30 -100 -40 -54M0 -124Q30 -100 40 -54M0 -124V-54',crease(a),2)),
  X('깃발','Flag',(a,b)=>stick('#e8c48a',32,-92,5)+shape('M3 -92Q32 -104 66 -88Q60 -70 66 -48Q34 -62 3 -46Z',a,line(a),2.4)+shape(star(34,-72,12),b,line(b),1.7)),
  X('솜사탕','Cotton candy',(a,b)=>stick('#ffffff',28,-8,4)+union([[0,-54,18],[-16,-42,16],[16,-42,16],[-10,-24,15],[11,-24,15],[0,-36,20]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),a,line(a),2.2)+stroke('M-12 -48Q0 -60 12 -48M-14 -30Q0 -40 15 -28',b,3,' opacity=".7"')),
  X('트로피','Trophy',(a,b)=>`<path d="M-16 -44C-38 -46 -34 -16 -12 -18M16 -44C38 -46 34 -16 12 -18" fill="none" stroke="${line(a)}" stroke-width="7"/><path d="M-16 -44C-38 -46 -34 -16 -12 -18M16 -44C38 -46 34 -16 12 -18" fill="none" stroke="${a}" stroke-width="3.6"/>`+shape('M-19 -50H19Q18 -12 4 -8V4H14V14H-14V4H-4V-8Q-18 -12 -19 -50Z',a,line(a),2.4)+shape(star(0,-32,9),b,line(b),1.6)),
  X('확성기','Megaphone',(a,b)=>place(shape('M-12 -9L34 -28V24L-12 9Z',a,line(a),2.4)+shape(rect(-24,-10,14,20,4),b,line(b),2.1)+oval(34,-2,6,26,shade(a,.35),` stroke="${line(a)}" stroke-width="2.2"`),0,-14,-18)),
  X('선물 상자','Gift box',(a,b)=>shape(rect(-22,-26,44,36,4),a,line(a),2.3)+shape(rect(-26,-34,52,13,3),lite(a,.2),line(a),2.2)+stroke('M0 -34V10',b,8)+bow(0,-36,14,b,line(b),crease(b),false)),
  X('편지','Letter',(a,b)=>shape(rect(-24,-28,48,34,4),a,line(a),2.2)+stroke('M-23 -26L0 -8L23 -26',line(a),2)+shape(heart(0,-8,7),b,line(b),1.6)),
  X('농구공','Basketball',(a,b)=>dot(0,-14,23,a,` stroke="${line(a)}" stroke-width="2.6"`)+stroke('M-23 -14H23M0 -37V9M-16 -30Q0 -14 -16 2M16 -30Q0 -14 16 2',line(a),2.2)),
  X('접는 부채','Folding fan',(a,b)=>shape('M0 6L-56 -34C-34 -72 34 -72 56 -34Z',a,line(a),2.4)+stroke('M0 6L-42 -48M0 6L-24 -58M0 6V-62M0 6L24 -58M0 6L42 -48',crease(a),1.8)+flower(-18,-38,8,b,'#ffe27a')+flower(16,-42,8,b,'#ffe27a')+dot(0,4,4,GOLD)),
  X('전자 기타','Guitar',(a,b)=>place(shape(rect(-4,-92,8,66,2),'#c98a52','#6b4526',2)+shape(rect(-7,-106,14,16,3),b,line(b),2)+shape('M-16 -30C-30 -34 -34 -16 -24 -8C-36 4 -34 30 -14 32C0 34 12 36 20 24C28 10 24 -2 20 -8C30 -18 24 -34 14 -28Q0 -20 -16 -30Z',a,line(a),2.5)+shape('M-10 -14Q8 -16 10 4Q8 22 -8 20Q-16 4 -10 -14Z',b,line(b),1.8)+stroke('M-2 -90V14M2 -90V14','#fff',1.2),0,-4,24,1.5)),
  X('유리 등불','Glass lantern',(a,b)=>stroke('M-16 21Q0 -27 16 21',line(a),4)+shape('M-20 17H20L15 66H-15Z',lite(b,.5),line(a))+shape(sparkle(0,41,14),GOLD)+shape(rect(-21,15,42,9,3),a,line(a))+shape(rect(-18,62,36,8,3),a,line(a))),
  X('미러볼 응원봉','Disco wand',(a,b)=>stick(a,18,-30,8)+dot(0,-43,23,line(a))+dot(0,-43,21,a)+stroke('M-20 -43H20M-17 -54H17M-17 -32H17M0 -64V-22M-11 -60V-26M11 -60V-26',b,2.3)+shape(sparkle(10,-56,12),'#fff'),{tall:104}),
  X('날개 편지','Winged letter',(a,b)=>both0(shape('M20 -24L54 -38Q54 -15 24 -11Z',b,line(b)))+shape(rect(-28,-34,56,39,4),a,line(a))+stroke('M-26 -32L0 -11 26 -32',line(a))+shape(heart(0,-13,8),b),{tall:119}),
  X('조개 마이크','Shell mic',(a,b)=>stick(a,24,-25,8)+shape('M-7 -15Q-38 -43 -18 -44Q-13 -57 0 -48Q13 -57 18 -44Q38 -43 7 -15Z',b,line(b))+stroke('M-14 -40L-3 -21M14 -40L3 -21M0 -42V-23',a,2.6)+pearl(0,-18,6))
]
// Big enough to hide the face when the hand is this close to its middle.
for (const i of [8,9,20,28]) ITEMS[i].tall=100
ITEMS[19].tall=110

// ---------- bags ----------
export const BAGS = [
  none,
  X('크로스백','Crossbody',(a,b)=>stroke('M264 382L352 516',line(a),7.4)+stroke('M264 382L352 516',a,4.4)+shape(rect(332,508,52,40,10),a,line(a),2.5)+shape('M332 518Q332 508 342 508H374Q384 508 384 518V524Q358 540 332 524Z',lite(a,.18),line(a),2.2)+dot(358,532,4,b,` stroke="${line(b)}" stroke-width="1.6"`)),
  X('하트백','Heart bag',(a,b)=>stroke('M264 382L356 512',GOLD,3.6,' stroke-dasharray="5 3"')+shape(heart(360,532,28),a,line(a),2.6)+oval(346,522,5,7,'#fff',' opacity=".6"')+dot(360,520,3.6,b)),
  X('별 가방','Star bag',(a,b)=>stroke('M264 382L356 512',b,4)+shape(star(360,536,32,.58),a,line(a),2.6)+shape(star(360,536,14,.58),lite(a,.6))),
  X('힙색','Fanny pack',(a,b)=>stroke('M256 494Q300 512 344 494',line(a),9)+stroke('M256 494Q300 512 344 494',a,6)+shape('M268 500Q300 514 332 500Q336 534 300 538Q264 534 268 500Z',a,line(a),2.4)+stroke('M276 514Q300 524 324 514',b,3)),
  X('책가방','Backpack',(a,b)=>both(stroke('M334 380Q352 420 348 470',line(a),13)+stroke('M334 380Q352 420 348 470',a,9)),{back:(a,b)=>shape('M214 396Q214 372 240 372H360Q386 372 386 396V520Q386 540 366 540H234Q214 540 214 520Z',a,line(a),2.8)+shape(heart(222,470,0),b)}),
  X('토끼 배낭','Bunny pack',(a,b)=>both(stroke('M334 380Q352 420 348 470',line(a),11)+stroke('M334 380Q352 420 348 470',a,7)),{back:(a,b)=>both(shape('M350 372C346 324 362 304 378 308C396 316 390 356 376 384Z',a,line(a),2.6)+shape('M360 366C358 338 366 324 376 326C384 334 380 354 372 374Z',b))+shape('M212 408Q212 372 246 372H354Q388 372 388 408V508Q388 540 354 540H246Q212 540 212 508Z',a,line(a),2.8)}),
  X('기타 케이스','Guitar case',(a,b)=>stroke('M262 382L346 470',line(a),12)+stroke('M262 382L346 470',a,8),{back:(a,b)=>place(shape('M-13 -150Q0 -164 13 -150L15 -30C46 -26 48 14 32 28C56 50 54 118 0 122C-54 118 -56 50 -32 28C-48 14 -46 -26 -15 -30Z',a,line(a),2.8)+stroke('M-8 -140L-9 -30M-30 60Q0 40 30 60',b,3.4),366,430,18)}),
  X('천사 날개 가방','Winged bag',(a,b)=>both(stroke('M334 380Q352 420 348 470',line(a),11)+stroke('M334 380Q352 420 348 470',a,7)),{back:(a,b)=>both(shape('M376 420C410 384 442 392 452 410C440 414 438 424 440 432C428 430 422 440 422 450C408 446 390 452 380 460Z','#fff',line(b),2.3))+shape(rect(214,374,172,166,34),a,line(a),2.8)}),
  X('사각 숄더백','Shoulder bag',(a,b)=>stroke('M338 384Q372 440 362 494',line(a),7)+stroke('M338 384Q372 440 362 494',a,4)+shape(rect(330,490,66,46,6),a,line(a),2.6)+stroke('M330 506H396',line(a),2)+shape(rect(356,500,14,12,3),GOLD,'#8a6420',1.7)),
  X('딸기 가방','Strawberry bag',(a,b)=>stroke('M264 382L358 506',b,4)+shape('M330 516C326 552 348 574 360 574C372 574 394 552 390 516C376 502 344 502 330 516Z',a,line(a),2.6)+shape('M334 514L346 524L352 508L360 522L368 508L374 524L386 514Q376 500 360 502Q344 500 334 514Z','#6fbf7c','#2d7a46',2)+[[346,534],[360,540],[374,534],[352,552],[368,552]].map(([x,y])=>oval(x,y,1.7,2.6,'#fff0b8')).join('')),
  X('투명 응원 가방','Clear tote',(a,b)=>stroke('M340 384Q376 440 366 486',a,5)+`<g opacity=".6">${shape(rect(332,484,64,64,6),lite(a,.7),line(a),2.4)}</g>`+shape(heart(352,518,9),b,line(b),1.6)+shape(star(376,526,9),a,line(a),1.6)+dot(362,536,6,'#fff',` stroke="${line(b)}" stroke-width="1.6"`)),
  X('꽃바구니','Flower basket',(a,b)=>stroke('M264 382L362 512',line(a),6)+shape('M324 515H397L386 563H334Z',a,line(a))+stroke('M333 529H389M336 544H385M354 518V562M371 518V562',lite(a),4)+[0,1,2].map(i=>flower(337+i*22,i===1?501:512,16,b,GOLD,line(b))).join('')),
  X('카세트 가방','Cassette bag',(a,b)=>stroke('M332 383L236 511',line(a),7)+shape(rect(199,497,86,60,8),a,line(a))+shape(rect(205,504,74,33,4),b,line(a))+dot(224,520,11,line(a))+dot(258,520,11,line(a))+stroke('M218 548H264',b,4)),
  X('날개 우편 가방','Winged satchel',(a,b)=>stroke('M271 380L359 520',line(a),7)+shape('M380 526L431 491Q430 530 384 539Z',b,line(b))+shape(rect(322,498,77,62,10),a,line(a))+shape('M322 502L360 534 399 502Z',b,line(b))+shape(heart(360,529,11),GOLD,line(a))),
  X('진주 조개백','Oyster bag',(a,b)=>stroke('M335 384L242 520','#fff',7,' stroke-dasharray="1 8"')+shape('M208 525Q204 496 225 503Q242 483 259 503Q280 496 276 525L253 554H231Z',a,line(a))+stroke('M217 513L237 546M242 502V544M267 513L247 546',b,4)+pearl(242,546,9))
]

// ---------- wings and tails, drawn behind everything ----------
const feather=(a,b)=>both(shape('M318 400C356 330 440 272 520 286C536 300 530 324 518 334C532 340 528 366 508 374C520 384 512 408 490 412C498 424 486 442 464 442C466 456 450 466 430 460C400 472 350 460 318 430Z',a,line(a),2.8)+stroke('M344 404C390 356 450 330 514 334M352 420C400 390 450 376 506 374M362 434C404 418 440 412 488 412M380 448C410 442 440 442 462 442',crease(a),2.2)+stroke('M340 388C376 344 440 300 512 294',b,4,' opacity=".6"'))
export const WINGS = [
  none,
  X('천사 날개','Angel wings',feather),
  X('작은 천사 날개','Tiny angel wings',(a,b)=>both(shape('M330 420C360 372 410 366 436 382C440 396 430 404 422 406C428 416 420 428 408 428C410 440 398 446 386 442C368 448 346 442 330 432Z',a,line(a),2.6)+stroke('M348 418C376 396 402 396 420 406M352 430C376 420 394 422 406 428',b,2.4))),
  X('악마 날개','Devil wings',(a,b)=>both(shape('M322 420C350 340 420 280 512 258C500 290 508 314 528 334C504 332 490 344 486 366C466 356 448 366 440 388C420 380 404 392 400 412C374 408 346 420 322 440Z',a,line(a),2.8)+stroke('M512 258C450 312 400 360 338 424M512 258C500 300 490 330 486 366M512 258C476 310 452 350 440 388',b,3))),
  X('나비 날개','Butterfly wings',(a,b)=>both(shape('M316 420C340 300 440 230 520 260C556 290 520 392 430 420C392 432 350 432 316 428Z',a,line(a),2.8)+shape('M318 428C380 432 460 450 474 512C478 560 420 572 384 528C356 494 332 460 318 440Z',b,line(b),2.8)+shape('M350 396C376 330 440 282 492 286C508 306 482 368 424 392C396 402 370 404 350 402Z',lite(a,.5))+dot(494,300,8,b)+dot(500,328,6,b)+dot(440,506,9,lite(b,.6))+dot(418,486,6,lite(b,.6)))),
  X('요정 날개','Fairy wings',(a,b)=>`<g opacity=".72">${both(shape('M318 410C360 300 450 220 500 232C520 262 470 360 350 424Z',a,line(a),2.4)+shape('M320 430C400 430 470 470 474 520C446 540 372 500 322 444Z',b,line(b),2.4)+stroke('M334 408C390 330 440 270 492 244M336 436C390 448 430 476 462 514',lite(a,.8),2.2))}</g>`),
  X('용 날개','Dragon wings',(a,b)=>both(shape('M320 412C356 330 420 254 470 210C478 226 480 240 476 252C500 246 520 250 536 262C516 280 510 300 514 324C494 324 482 338 482 360C460 354 446 368 444 388C420 384 402 396 396 416C366 412 340 424 320 440Z',a,line(a),2.8)+stroke('M476 252C430 310 390 360 338 418M476 252C500 280 508 300 514 324M476 252C480 300 482 330 482 360M470 254C456 310 448 350 444 388',b,3.4))),
  X('기계 날개','Mecha wings',(a,b)=>both([0,1,2,3].map(i=>place(shape('M0 -9L150 -26L176 0L150 12L0 9Z',i%2?b:a,line(a),2.5)+stroke('M20 0H140',lite(a,.6),3),322,412+i*10,-48+i*24,1.24-i*.15)).join('')+dot(330,424,16,SILVER,' stroke="#5d6378" stroke-width="2.4"')+dot(330,424,7,b))),
  X('큰 등 리본','Giant back bow',(a,b)=>shape('M300 480C250 400 150 390 130 440C120 500 190 550 300 500C410 550 480 500 470 440C450 390 350 400 300 480Z',a,line(a),2.8)+shape('M290 500C260 580 220 640 180 700L220 704L236 726C270 660 292 590 304 510ZM310 500C340 580 380 640 420 700L380 704L364 726C330 660 308 590 296 510Z',a,line(a),2.8)+stroke('M250 470Q200 440 166 452M350 470Q400 440 434 452',crease(a),2.6)),
  X('후광','Radiance',(a,b)=>`<g opacity=".75">${[...Array(16).keys()].map(i=>place(shape('M-8 -150L0 -260L8 -150Z',i%2?a:b),300,230,i*22.5)).join('')}<circle cx="300" cy="230" r="150" fill="none" stroke="${a}" stroke-width="7"/></g>`),
  X('꽃잎 후광','Petal halo',(a,b)=>[...Array(12).keys()].map(i=>place(shape('M0 -140C-30 -180 -22 -226 0 -240C22 -226 30 -180 0 -140Z',i%2?a:b,line(i%2?a:b),2.2),300,230,i*30)).join('')),
  X('짧은 망토','Half cape',(a,b)=>shape('M262 384C200 440 170 540 160 620Q300 660 440 620C430 540 400 440 338 384Z',a,line(a),2.8)+stroke('M240 430Q200 530 196 622M360 430Q400 530 404 622M280 420Q260 540 262 634M320 420Q340 540 338 634',crease(a),2.2)+stroke('M164 606Q300 646 436 606',b,6)),
  X('긴 망토','Long cape',(a,b)=>shape('M262 384C190 460 150 660 140 790Q300 840 460 790C450 660 410 460 338 384Z',a,line(a),2.8)+stroke('M236 440Q190 600 184 794M364 440Q410 600 416 794M276 430Q250 600 254 808M324 430Q350 600 346 808',crease(a),2.4)+stroke('M144 774Q300 824 456 774',b,7)),
  X('공작 깃털','Peacock',(a,b)=>[-64,-48,-32,-16,0,16,32,48,64].map(d=>place(stroke('M0 0V-210',line(a),4)+shape('M0 -160C-34 -200 -30 -262 0 -282C30 -262 34 -200 0 -160Z',a,line(a),2.3)+oval(0,-228,13,20,b)+oval(0,-224,7,11,shade(b,.5)),300,480,d)).join(''))
]
export const TAILS = [
  none,
  X('고양이 꼬리','Cat tail',(a,b)=>tail([[320,548],[400,600],[452,560],[446,480],[480,440]],t=>10,a,b)),
  X('여우 꼬리','Fox tail',(a,b)=>tail([[320,548],[400,620],[470,570],[478,460]],t=>10+30*Math.sin(Math.min(1,t*1.02)*Math.PI*.86),a,b,.74)),
  X('아홉 꼬리','Nine tails',(a,b)=>[[-1,540,150],[-1,460,190],[-1,360,190],[1,540,150],[1,460,190],[1,360,190],[1,300,120],[-1,300,120],[1,250,40]].map(([s,y,x])=>tail([[300,540],[300+s*x*.55,(540+y)/2+60],[300+s*x,y+30],[300+s*(x+6),y-50]],t=>8+24*Math.sin(Math.min(1,t*1.02)*Math.PI*.86),a,b,.76)).join('')),
  X('토끼 꼬리','Bunny tail',()=>'',{puff:(a,b,hip)=>place(union([[2,-15,17],[20,-9,17],[25,8,16],[13,21,16],[-3,14,17],[7,2,20]].map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),a,line(a),2.6)+stroke('M8 -10l5 4M20 4l-4 6M4 14l6 2',crease(a),1.9),CX+hip+3,556)}),
  X('악마 꼬리','Devil tail',(a,b)=>tail([[320,548],[400,620],[456,560],[440,490],[476,440]],t=>5,a,a)+place(shape('M0 -30C16 -18 24 -8 22 6Q10 0 0 8Q-10 0 -22 6C-24 -8 -16 -18 0 -30Z',b,line(b),2.3),480,436,28)),
  X('강아지 꼬리','Puppy tail',(a,b)=>tail([[320,548],[380,560],[420,510],[400,460]],t=>13-4*t,a,b,.8)),
  X('용 꼬리','Dragon tail',(a,b)=>tail([[316,556],[380,650],[460,680],[500,620]],t=>20*(1-t*.8),a,b)+[[372,634],[404,658],[438,672],[470,664]].map(([x,y])=>shape(`M${x-7} ${y+14}L${x+2} ${y+36}L${x+10} ${y+14}Z`,b,line(b),1.8)).join('')),
  X('인어 지느러미','Fin tail',(a,b)=>tail([[316,560],[390,660],[440,740]],t=>16*(1-t*.5),a,b)+shape('M440 734C470 716 510 730 520 760C490 756 470 764 456 778C466 796 462 822 440 832C430 806 424 770 440 734Z',b,line(b),2.5))
]
function tail(pts, w, a, b, tip=2) {
  const s=new Strip(pts)
  return shape(s.path(w,0,1,{round:true,steps:22}),a,line(a),2.6)+(tip<1?shape(s.path(u=>w(tip+(1-tip)*u),tip,1,{round:true}),b,line(a),2.2):'')+stroke(through([.2,.4,.6,Math.min(.72,tip)].map(t=>s.side(t,-w(t)*.4))),crease(a),1.9,' opacity=".6"')
}

// ---------- belts ----------
export const BELTS = [
  none,
  X('기본 벨트','Belt',(a,b)=>shape('M254 484Q300 496 346 484V496Q300 508 254 496Z',a,line(a),2.1)+shape(rect(289,484,22,18,4),'none',b,3.6)),
  X('두 줄 벨트','Double belt',(a,b)=>shape('M254 480Q300 492 346 480V489Q300 501 254 489Z',a,line(a),2)+shape('M252 497Q300 512 350 500V509Q300 522 251 507Z',a,line(a),2)+shape(rect(290,482,18,15,3),'none',b,3)+shape(rect(272,502,18,15,3),'none',b,3)),
  X('체인 벨트','Chain belt',(a,b)=>stroke('M254 490Q300 504 346 490M254 492Q290 552 340 496',line(a),6)+stroke('M254 490Q300 504 346 490M254 492Q290 552 340 496',a,3.4,' stroke-dasharray="5 3"')+shape(star(284,526,8),b,line(b),1.7)),
  X('리본 허리띠','Ribbon sash',(a,b)=>shape('M254 480Q300 490 346 480V500Q300 512 254 500Z',a,line(a),2.1)+bow(300,494,24,a,line(a),crease(a))),
  X('코르셋 벨트','Corset belt',(a,b)=>shape('M256 466Q300 454 344 466L347 508Q300 524 253 508Z',a,line(a),2.4)+stroke('M290 470L310 480M310 470L290 480M290 484L310 494M310 484L290 494M290 498L310 508M310 498L290 508',b,2.4)+stroke('M276 464V512M324 464V512',crease(a),1.8)),
  X('허리에 묶은 셔츠','Tied shirt',(a,b)=>shape('M252 484Q300 496 348 484L352 506Q300 520 248 506Z',a,line(a),2.3)+shape('M292 500C270 530 262 570 256 604L280 612C290 570 300 536 308 506ZM306 502C324 530 336 566 340 596L318 606C312 566 304 534 296 508Z',a,line(a),2.3)+stroke('M264 584L286 590M322 584L338 578',b,4)),
  X('공구 벨트','Utility belt',(a,b)=>shape('M254 484Q300 496 346 484V494Q300 506 254 494Z',a,line(a),2.1)+both(shape(rect(322,494,20,28,4),b,line(b),2.1)+shape(rect(320,492,24,10,3),shade(b,.14),line(b),1.9))+shape(rect(290,484,20,16,3),SILVER,'#6d7388',1.9)),
  X('노리개','Norigae',(a,b)=>shape(star(322,500,10,.8,6),a,line(a),2)+stroke('M322 510V524',b,3)+shape(heart(322,530,7),'#7fd0b0','#2d7a63',1.6)+stroke('M316 540V588M320 540V592M324 540V592M328 540V588',b,2.8)),
  X('꽃 허리띠','Flower belt',(a,b)=>stroke('M254 490Q300 504 346 490','#5f9a57',5)+[258,274,291,309,326,342].map((x,i)=>flower(x,491+7*(1-((x-300)/46)**2),9.6,i%2?a:b,'#ffe27a',line(i%2?a:b))).join(''))
]
