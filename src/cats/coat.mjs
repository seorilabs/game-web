// Coat patterns. Each marks the head, body, limbs, ears and tail in up to three fur colors; the outline clips them.
import {shape,stroke,dot,oval,both,mirror,heart,star,sparkle,n} from '../studio/shape.mjs'
import {mix,lite,shade} from '../studio/color.mjs'

// The dark mask of a colorpoint fades out. The id carries the color, so two cats never share the wrong one.
const glow=(a,b)=>`<radialGradient id="pt${b.slice(1)}"><stop offset=".3" stop-color="${b}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`
const K = (ko,en,o={}) => ({name:[ko,en],...o})
const all='M0 0H600V800H0Z'
const bands=(k,w,ts,size,c)=>ts.map(t=>shape(k.band((typeof w==='function'?w(t):w)+4,t,size),c)).join('')
const tip=(k,w,t,c)=>shape(k.path((typeof w==='function'?()=>w(1):()=>w),t,1.6),c)
const blot=(list,c)=>list.map(([x,y,rx,ry,r=0])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')
const M='M300 118V166M270 122C272 142 274 152 280 168M330 122C328 142 326 152 320 168M242 134C246 150 252 160 260 172M358 134C354 150 348 160 340 172'
const cheeks='M142 246C162 250 176 256 188 266M144 280C164 280 178 282 190 288M458 246C438 250 424 256 412 266M456 280C436 280 422 282 410 288'
const flank=(ys,k=1)=>both(ys.map(y=>stroke(`M${404} ${y}C384 ${y+2} 368 ${y+8} 352 ${y+18*k}`,'@',13)).join(''))
const paint=(s,c)=>s.replaceAll('"@"',`"${c}"`)
// The same mark on every limb: arms take the shoulder end, legs the hip end.
const tabby=(o={})=>({head:({furB:b})=>stroke(M+cheeks,b,o.w??9),body:({furB:b})=>paint(flank(o.ys??[420,460,500,540,580]),b),
  arm:(k,w,{furB:b})=>bands(k,w,[.3,.52,.74],10,b),leg:(k,w,{furB:b})=>bands(k,w,[.42,.68],11,b),tail:(k,w,{furB:b})=>bands(k,w,[.18,.36,.54,.72],13,b)+tip(k,w,.88,b)})
const scatter=(list,f)=>list.map(([x,y,r=1],i)=>f(x,y,r,i)).join('')
const HEAD=[[206,170],[252,142],[300,134],[348,142],[394,170],[172,214],[428,214],[170,268],[430,268],[196,310],[404,310]], BODY=[[226,430],[374,430],[214,480],[386,480],[210,536],[390,536],[224,590],[376,590],[262,404],[338,404],[256,604],[344,604],[250,460],[350,460],[248,520],[352,520]]
const spots=f=>({head:l=>scatter(HEAD,(x,y,r,i)=>f(x,y,.86,l,i)),body:l=>scatter(BODY,(x,y,r,i)=>f(x,y,1,l,i)),arm:(k,w,l)=>[.3,.55,.8].map((t,i)=>{ const p=k.side(t,i%2?9:-9); return f(p[0],p[1],.75,l,i) }).join(''),
  leg:(k,w,l)=>[.35,.6,.82].map((t,i)=>{ const p=k.side(t,i%2?13:-13); return f(p[0],p[1],.85,l,i) }).join(''),tail:(k,w,l)=>[.15,.34,.53,.72,.9].map((t,i)=>{ const p=k.side(t,i%2?8:-8); return f(p[0],p[1],.8,l,i) }).join('')})
const dipped=(b,o={})=>({arm:(k,w,l)=>tip(k,w,o.arm??.62,l[b]),leg:(k,w,l)=>tip(k,w,o.leg??.5,l[b]),tail:(k,w,l)=>tip(k,w,o.tail??.55,l[b])})
const drip='M140 100H460V196C450 214 436 212 430 196C424 178 410 180 406 200C400 230 380 228 376 200C372 180 354 178 348 196C342 222 322 224 316 198C310 176 292 176 286 194C280 214 262 214 256 198C250 178 232 182 228 206C222 234 202 232 196 206C190 188 176 188 170 204C160 220 148 212 140 200Z'

export const COATS = [
  K('단색','Solid'),
  K('고등어 줄무늬','Mackerel tabby',tabby()),
  K('소용돌이 태비','Classic tabby',{...tabby({w:11}),body:({furB:b})=>both(stroke('M396 430C360 420 340 452 356 478C372 500 398 486 392 466M404 520C376 512 356 524 354 544C354 566 380 572 396 560M400 600C380 594 364 596 352 606',b,12)),ear:null}),
  K('호랑이','Tiger',{head:({furB:b})=>shape('M300 112L288 116L300 172L312 116ZM262 116L246 124L274 170ZM338 116L354 124L326 170Z',b)+both(shape('M456 222L456 240L406 250ZM462 258L458 278L402 278ZM450 298L440 314L404 302Z',b)),body:({furB:b})=>both(shape('M400 410L404 430L350 436ZM410 454L412 476L346 480ZM410 500L410 524L346 524ZM410 548L406 570L350 566ZM402 594L390 612L352 600Z',b)),
    arm:(k,w,{furB:b})=>bands(k,w,[.24,.46,.68],12,b),leg:(k,w,{furB:b})=>bands(k,w,[.4,.66],13,b),tail:(k,w,{furB:b})=>bands(k,w,[.12,.32,.52,.72],17,b)+tip(k,w,.9,b)}),
  K('턱시도','Tuxedo',{head:({furC:c})=>shape('M300 196C312 220 318 244 330 262C356 268 380 288 384 322L386 380H214L216 322C220 288 244 268 270 262C282 244 288 220 300 196Z',c),body:({furC:c})=>shape('M300 330C346 340 352 390 344 440C340 500 336 560 300 592C264 560 260 500 256 440C248 390 254 340 300 330Z',c),...dipped('furC',{arm:.76,leg:.72,tail:.9})}),
  K('젖소','Cow patches',{head:({furB:b})=>blot([[190,160,74,62,-24],[398,132,44,40]],b)+blot([[424,304,44,38,20]],b),body:({furB:b})=>blot([[222,470,44,54,14],[372,410,36,34],[366,566,50,42,-20]],b),arm:(k,w,{furB:b},s)=>s>0?bands(k,40,[.3],34,b):'',leg:(k,w,{furB:b},s)=>s<0?bands(k,40,[.36],36,b):'',tail:(k,w,{furB:b})=>tip(k,w,.52,b),ear:(l,s)=>s<0?l.furB:l.furA}),
  K('삼색이','Calico',{head:({furB:b,furC:c})=>blot([[188,158,82,72,-26]],b)+blot([[408,158,70,70,24]],c)+blot([[440,300,34,30]],b),body:({furB:b,furC:c})=>blot([[222,452,42,52,12]],c)+blot([[380,494,42,56,-12]],b)+blot([[262,602,50,28]],b),
    arm:(k,w,l,s)=>bands(k,40,[.28],36,s>0?l.furB:l.furC),leg:(k,w,l,s)=>bands(k,40,[.34],34,s>0?l.furC:l.furB),tail:(k,w,{furB:b,furC:c})=>bands(k,40,[.2],40,c)+tip(k,w,.6,b),ear:(l,s)=>s>0?l.furC:l.furB}),
  K('카오스','Tortoiseshell',{head:({furB:b,furC:c})=>blot([[182,176,60,50,-30],[352,136,58,26,14],[430,250,42,54],[250,322,54,30]],b)+blot([[258,150,30,18,-20],[424,186,26,24],[170,262,20,24],[344,330,34,20]],c),body:({furB:b,furC:c})=>blot([[226,420,34,40],[374,476,40,46],[232,556,44,34,20],[336,600,40,24]],b)+blot([[352,414,24,22],[222,494,18,24],[290,520,24,16,30]],c),
    arm:(k,w,l,s)=>bands(k,40,[.2],22,l.furB)+bands(k,40,[.56],12,l.furC),leg:(k,w,l)=>bands(k,40,[.32],26,l.furB)+bands(k,40,[.66],12,l.furC),tail:(k,w,{furB:b,furC:c})=>bands(k,40,[.12,.5],30,b)+bands(k,40,[.36,.8],16,c),ear:(l,s)=>s>0?l.furB:l.furA}),
  K('포인트','Colorpoint',{head:({furA:a,furB:b})=>glow(a,b)+`<ellipse cx="300" cy="276" rx="124" ry="100" fill="url(#pt${b.slice(1)})"/>`,body:({furA:a,furB:b})=>`<ellipse cx="300" cy="640" rx="120" ry="90" fill="url(#pt${b.slice(1)})" opacity=".5"/>`,...dipped('furB',{arm:.58,leg:.48,tail:.3}),ear:l=>l.furB}),
  K('반반 얼굴','Split face',{head:({furB:b})=>shape('M300 0H600V500H300Z',b),body:({furB:b})=>shape('M300 0H600V800H300Z',b),arm:(k,w,l,s)=>s>0?shape(all,l.furB):'',leg:(k,w,l,s)=>s>0?shape(all,l.furB):'',tail:(k,w,{furB:b})=>shape(all,b),ear:(l,s)=>s>0?l.furB:l.furA}),
  K('앞가르마','Center part',{head:({furB:b})=>both(shape('M300 96C318 150 344 206 402 252C432 268 470 262 480 240V80H300Z',b)),body:({furB:b})=>both(shape('M360 330C350 400 356 470 384 520C396 540 420 540 430 520V330Z',b)),tail:(k,w,{furB:b})=>shape(all,b),ear:l=>l.furB}),
  K('정수리 얼룩','Van',{head:({furB:b})=>both(blot([[380,136,64,52,30]],b)),tail:(k,w,{furB:b})=>shape(all,b),ear:l=>l.furB}),
  K('점박이','Spotted',spots((x,y,r,{furB:b})=>oval(x,y,10*r,8*r,b))),
  K('장미 무늬','Rosettes',spots((x,y,r,{furA:a,furB:b},i)=>oval(x,y,12*r,10*r,mix(a,b,.35))+stroke(`M${n(x-11*r)} ${n(y+4)}A${n(12*r)} ${n(10*r)} 0 0 1 ${n(x+3*r)} ${n(y-10*r)}M${n(x+11*r)} ${n(y-3)}A${n(12*r)} ${n(10*r)} 0 0 1 ${n(x-2*r)} ${n(y+10*r)}`,b,5*r))),
  K('은은한 티킹','Ticked',{head:({furB:b})=>both(blot([[430,170,70,60,40]],b).replace('/>',' opacity=".45"/>'))+stroke(M,b,5,' opacity=".6"'),body:({furB:b})=>both(shape('M352 380C376 450 380 540 352 620L440 640V360Z',b,null,0,' opacity=".4"')),arm:(k,w,{furB:b})=>bands(k,w,[.2],26,b).replaceAll('/>',' opacity=".4"/>'),tail:(k,w,{furB:b})=>tip(k,w,.66,b)}),
  K('은빛 안개','Smoke',{head:({furA:a,furB:b})=>shape('M0 0H600V214Q300 150 0 214Z',mix(a,b,.5))+shape('M0 0H600V170Q300 120 0 170Z',b),body:({furA:a,furB:b})=>both(shape('M368 340C388 440 390 560 368 640H460V340Z',mix(a,b,.6))),...dipped('furB'),ear:l=>l.furB}),
  K('콧수염','Moustache',{head:({furB:b})=>both(shape('M300 296C318 280 352 286 372 306C388 318 400 312 404 304C404 330 378 342 350 332C326 326 310 316 300 312Z',b))+blot([[300,122,46,30]],b),...dipped('furB',{arm:1.4,leg:1.4,tail:.7})}),
  K('판다','Panda',{head:({furB:b})=>both(blot([[366,246,42,46,-24]],b)),body:({furB:b})=>shape('M150 330H450V424Q300 456 150 424Z',b),arm:(k,w,{furB:b})=>shape(all,b),leg:(k,w,{furB:b})=>shape(all,b),ear:l=>l.furB}),
  K('너구리 눈가','Bandit',{head:({furB:b,furC:c})=>shape('M130 226C190 196 260 206 300 224C340 206 410 196 470 226V270C420 300 350 292 300 268C250 292 180 300 130 270Z',b)+both(stroke('M330 200C366 184 410 184 440 200',c,9)),tail:(k,w,{furB:b})=>bands(k,w,[.1,.32,.54,.76],20,b),...{arm:(k,w,{furB:b})=>tip(k,w,.7,b),leg:(k,w,{furB:b})=>tip(k,w,.66,b)}}),
  K('안장','Saddle',{head:({furB:b})=>shape('M120 90H480V210C440 160 380 176 360 196C330 160 270 160 240 196C220 176 160 160 120 210Z',b),body:({furB:b})=>both(shape('M344 330C330 400 348 440 372 470C396 500 372 560 440 570V330Z',b)),arm:(k,w,{furB:b})=>shape(k.path(40,-.3,.4),b),tail:(k,w,{furB:b})=>shape(k.path(40,-.2,.62),b),ear:l=>l.furB}),
  K('하트 얼룩','Heart mark',{head:({furB:b})=>shape(heart(372,176,40),b),body:({furB:b})=>shape(heart(300,470,46),b),tail:(k,w,{furB:b})=>tip(k,w,.74,b)}),
  K('별 얼룩','Star mark',{head:({furB:b})=>shape(star(300,166,34,.5),b),body:({furB:b})=>shape(star(300,474,46,.5),b),tail:(k,w,{furB:b})=>tip(k,w,.74,b)}),
  K('초코 퐁당','Chocolate dip',{head:({furB:b})=>shape(drip,b),body:({furB:b})=>both(shape('M368 560C376 540 392 540 396 556L410 640H190Z',b))+shape('M190 586C206 560 226 566 232 588C240 610 258 606 264 588C272 566 294 566 300 590C308 612 326 606 334 588C340 566 364 562 372 586L410 660H190Z',b),...dipped('furB',{arm:.66,leg:.4,tail:.6}),ear:l=>l.furB}),
  K('딸기 씨','Strawberry seeds',spots((x,y,r,{furB:b},i)=>`<path d="M${n(x)} ${n(y-8*r)}Q${n(x+6*r)} ${n(y+3*r)} ${n(x)} ${n(y+7*r)}Q${n(x-6*r)} ${n(y+3*r)} ${n(x)} ${n(y-8*r)}Z" fill="${b}"/>`)),
  K('별밤','Starry night',spots((x,y,r,{furB:b,furC:c},i)=>i%3?dot(x,y,3.4*r,i%2?b:c):shape(sparkle(x,y,17*r),i%2?c:b))),
  K('무지개 줄','Rainbow bands',{head:()=>['#ff8f9c','#ffbf7a','#ffe98a','#a5e39a','#8fc8ff','#c3a6ff'].map((c,i)=>`<path d="M100 ${100+i*13}Q300 ${60+i*13} 500 ${100+i*13}" fill="none" stroke="${c}" stroke-width="14"/>`).join(''),body:()=>['#ff8f9c','#ffbf7a','#ffe98a','#a5e39a','#8fc8ff','#c3a6ff'].map((c,i)=>shape(`M150 ${510+i*20}H450V${531+i*20}H150Z`,c)).join(''),
    tail:k=>['#ff8f9c','#ffbf7a','#ffe98a','#a5e39a','#8fc8ff','#c3a6ff'].map((c,i)=>shape(k.path(60,.12+i*.15,.28+i*.15+(i===5?.5:0)),c)).join('')}),
  K('뭉게구름','Cloud patches',{head:({furB:b})=>blot([[196,160,46,34],[232,142,40,32],[166,190,40,30],[398,300,40,24],[430,284,34,26]],b),body:({furB:b})=>blot([[236,500,38,26],[214,476,34,28],[258,484,32,26],[368,582,40,26],[392,560,30,28]],b),tail:(k,w,{furB:b})=>tip(k,w,.62,b)}),
  K('꿀벌','Bumblebee',{head:({furB:b})=>shape('M120 80H480V148Q300 104 120 148Z',b)+shape('M120 176Q300 132 480 176V200Q300 158 120 200Z',b),body:({furB:b})=>[420,486,552].map(y=>shape(`M150 ${y}Q300 ${y+22} 450 ${y}V${y+32}Q300 ${y+54} 150 ${y+32}Z`,b)).join(''),arm:(k,w,{furB:b})=>bands(k,w,[.4],18,b)+tip(k,w,.82,b),leg:(k,w,{furB:b})=>tip(k,w,.66,b),tail:(k,w,{furB:b})=>bands(k,w,[.2,.5],22,b)+tip(k,w,.8,b)}),
  K('안경 무늬','Spectacles',{head:({furB:b})=>both(`<circle cx="364" cy="244" r="48" fill="none" stroke="${b}" stroke-width="12"/>`)+stroke('M288 236Q300 228 312 236',b,11),...dipped('furB',{arm:.8,leg:.74,tail:.74}),ear:l=>l.furB}),
  K('눈물 자국','Tear streaks',{head:({furB:b,furC:c})=>both(shape('M344 270C340 300 336 322 320 344C314 330 320 300 326 268Z',b))+stroke(M,b,7)+shape('M300 262C330 276 346 304 340 340H260C254 304 270 276 300 262Z',c),body:({furB:b})=>scatter(BODY,(x,y)=>oval(x,y,7,7,b)),arm:(k,w,{furB:b})=>bands(k,w,[.36,.6],8,b),leg:(k,w,{furB:b})=>bands(k,w,[.5],9,b),tail:(k,w,{furB:b})=>bands(k,w,[.6,.76],12,b)+tip(k,w,.9,b)}),
  K('대리석','Marble',{head:({furB:b})=>stroke('M150 168C190 150 206 190 240 170C262 156 256 128 290 132M330 128C340 160 372 148 384 176C396 204 430 188 452 208M146 288C176 276 184 304 208 312',b,10),body:({furB:b})=>stroke('M208 420C240 430 226 466 256 474C284 480 280 514 252 520C226 526 234 566 262 572M392 430C360 436 370 470 344 478C318 488 326 526 354 526C384 528 372 572 346 584',b,11),arm:(k,w,{furB:b})=>bands(k,w,[.4],14,b),leg:(k,w,{furB:b})=>bands(k,w,[.5],14,b),tail:(k,w,{furB:b})=>bands(k,w,[.24,.52],16,b)+tip(k,w,.8,b)}),
  K('눈꽃 가루','Snow dusting',{...spots((x,y,r,{furC:c},i)=>dot(x+(i%3)*6,y-(i%2)*8,(i%3?4:7)*r,c)+dot(x-12*r,y+9*r,2.6*r,c)),ear:null})
]
for (const c of COATS) if (!c.ear) c.ear=null

// White (or any third color) where cats usually wear it, on top of any coat.
const W = (ko,en,head='',body='') => ({name:[ko,en],head,body})
const muzzle='M300 258C330 256 368 278 370 312C372 344 334 356 300 356C266 356 228 344 230 312C232 278 270 256 300 258Z', blaze='M300 118C310 170 316 230 334 262C364 274 374 296 372 320C368 350 332 358 300 358C268 358 232 350 228 320C226 296 236 274 266 262C284 230 290 170 300 118Z'
const bib='M300 330C356 334 360 380 344 418C332 444 316 458 300 468C284 458 268 444 256 418C240 380 244 334 300 330Z', tummy='M300 404C346 404 364 470 362 528C360 586 334 618 300 618C266 618 240 586 238 528C236 470 254 404 300 404Z'
export const WHITES = [
  {...W('없음','None'),none:1},W('주둥이','Muzzle',muzzle),W('주둥이와 가슴','Muzzle and bib',muzzle,bib),W('콧등까지','Blaze',blaze,bib),W('배','Tummy','',tummy),W('주둥이와 배','Muzzle and tummy',muzzle,tummy),
  W('얼굴부터 배까지','Face to belly',blaze,'M300 330C370 340 372 440 368 520C364 600 340 640 300 640C260 640 236 600 232 520C228 440 230 340 300 330Z'),
  W('가슴 하트','Chest heart','',heart(300,424,48)),W('가슴 별','Chest star','',star(300,424,44,.5)),W('넥타이 무늬','Necktie mark','','M286 356H314L322 384L312 398L326 470L300 498L274 470L288 398L278 384Z')
]
// Paw marks. t: how far up they start on [right arm, left arm, right leg, left leg]; 9 leaves a paw plain.
const S = (ko,en,...t) => ({name:[ko,en],t})
export const MITTS = [
  {name:['없음','None'],t:[9,9,9,9],none:1},S('흰 양말','White socks',9,9,.7,.7),S('흰 장갑','White gloves',.74,.74,9,9),S('네 발 모두','All four paws',.74,.74,.7,.7),S('긴 양말','Long socks',9,9,.3,.3),
  S('긴 장갑과 양말','Gloves and long socks',.5,.5,.3,.3),S('한쪽만','One sock',9,9,.62,9),S('짝짝이','Mismatched',.74,9,9,.34),S('발끝만','Just the toes',.9,.9,.9,.9)
]
