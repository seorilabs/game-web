// Things to hold, and the small pieces other accessories are built from. Each takes two colors.
// ITEMS is append-only. A game that uses only some of them picks by number, never the whole list.
import {shape,stroke,dot,oval,star,heart,sparkle,flower,bow,rect,place,union} from './shape.mjs'
import {line,shade,lite,crease} from './color.mjs'

export const GOLD='#f0c24b', SILVER='#d5d9e6', INK='#3a2440'
export const X = (ko,en,f=()=>'',o={}) => ({name:[ko,en],f,...o})
export const none = X('없음','None',()=>'',{none:1})
export const pearl=(x,y,r)=>dot(x,y,r,'#fffaf2',' stroke="#b9a9b8" stroke-width="1.3"')+dot(x-r*.3,y-r*.3,r*.3,'#fff')
export const gem=(x,y,r,c)=>shape(star(x,y,r,.72,4),c,line(c),1.6)+shape(star(x-r*.12,y-r*.15,r*.42,.7,4),lite(c,.65))
export const both0 = s => s+`<g transform="scale(-1 1)">${s}</g>`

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
