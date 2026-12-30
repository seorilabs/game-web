// Cloth patterns. One tile in two colors, reused by every garment.
import {star,heart,flower,sparkle,dot,shape,stroke,rect} from './shape.mjs'
import {mix,lite,shade} from './color.mjs'

const P = (ko,en,size,f,extra={}) => ({name:[ko,en],size,f,...extra})
export const PATTERNS = [
  P('무지','Plain'),
  P('가로 줄','Stripes',[20,20],(a,b)=>`<rect width="20" height="8" fill="${b}"/>`),
  P('세로 줄','Pinstripe',[16,16],(a,b)=>`<rect x="6" width="4" height="16" fill="${b}"/>`),
  P('사선','Diagonal',[18,18],(a,b)=>`<rect width="7" height="18" fill="${b}"/>`,{turn:45}),
  P('깅엄 체크','Gingham',[22,22],(a,b)=>`<rect width="11" height="22" fill="${b}" opacity=".5"/><rect width="22" height="11" fill="${b}" opacity=".5"/>`),
  P('타탄 체크','Tartan',[36,36],(a,b)=>`<rect width="13" height="36" fill="${b}" opacity=".55"/><rect width="36" height="13" fill="${b}" opacity=".55"/><rect x="22" width="2.4" height="36" fill="${lite(b,.65)}"/><rect y="22" width="36" height="2.4" fill="${lite(b,.65)}"/>`),
  P('작은 물방울','Pin dots',[14,14],(a,b)=>dot(3.5,3.5,2.1,b)+dot(10.5,10.5,2.1,b)),
  P('큰 물방울','Polka dots',[30,30],(a,b)=>dot(7.5,7.5,5.4,b)+dot(22.5,22.5,5.4,b)),
  P('하트','Hearts',[32,32],(a,b)=>shape(heart(8,8,5.6),b)+shape(heart(24,24,5.6),b)),
  P('별','Stars',[36,36],(a,b)=>shape(star(9,9,6.8),b)+shape(star(27,27,6.8),b)),
  P('꽃무늬','Floral',[38,38],(a,b)=>flower(10,10,8,b,'#ffe27a')+flower(29,28,6,mix(b,'#ffffff',.35),'#ffe27a')+dot(28,8,2,'#6fbf7c')+dot(9,30,2,'#6fbf7c')),
  P('아가일','Argyle',[34,48],(a,b)=>`<path d="M17 0L34 24L17 48L0 24Z" fill="${b}" opacity=".6"/><path d="M0 0L34 48M34 0L0 48" stroke="${lite(b,.6)}" stroke-width="1.4"/>`),
  P('호피','Leopard',[40,40],(a,b)=>[[9,9],[28,14],[14,28],[33,33]].map(([x,y],i)=>`<path d="M${x-5} ${y-2}Q${x-4} ${y-7} ${x+1} ${y-6}M${x+5} ${y-2}Q${x+6} ${y+4} ${x+1} ${y+5}M${x-5} ${y+2}Q${x-4} ${y+5} ${x-2} ${y+5}" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"/>${i%2?dot(x,y,2,mix(a,b,.4)):''}`).join('')),
  P('체스판','Checkerboard',[24,24],(a,b)=>`<rect width="12" height="12" fill="${b}"/><rect x="12" y="12" width="12" height="12" fill="${b}"/>`),
  P('카모','Camo',[60,60],(a,b)=>`<path d="M4 8Q18 -2 26 10T46 14Q40 28 24 24T4 8Z" fill="${b}"/><path d="M34 34Q48 28 58 40T44 56Q30 54 34 34Z" fill="${mix(a,b,.5)}"/><path d="M2 38Q14 32 20 44T6 56Q-4 50 2 38Z" fill="${shade(b,.35)}"/>`),
  P('반짝이','Sequins',[18,18],(a,b)=>dot(4,4,2.6,lite(a,.45))+dot(13,13,2.6,b)+dot(13,4,1.6,'#fff')+dot(4,13,1.8,shade(a,.25))),
  P('반짝 별빛','Twinkle',[44,44],(a,b)=>shape(sparkle(11,12,8),b)+shape(sparkle(33,34,6),b)+dot(32,9,1.6,b)+dot(12,34,1.6,b)),
  P('체리','Cherries',[42,42],(a,b)=>stroke('M8 14Q12 4 18 4M20 15Q18 8 18 4M29 35Q33 25 39 25M41 36Q39 29 39 25','#5f9a57',1.6)+dot(8,16,4,b)+dot(20,17,4,b)+dot(29,37,4,b)+dot(40,38,3.6,b)),
  P('구름','Clouds',[54,40],(a,b)=>`<path d="M8 16a5 5 0 0 1 5-7a7 7 0 0 1 12 0a5 5 0 0 1 4 7ZM34 36a4 4 0 0 1 4-6a6 6 0 0 1 10 0a4 4 0 0 1 3 6Z" fill="${b}"/>`),
  P('레이스','Lace',[20,20],(a,b)=>`<circle cx="10" cy="10" r="6" fill="none" stroke="${b}" stroke-width="1.6"/>${dot(10,10,1.8,b)}${dot(0,0,2.4,b)}${dot(20,0,2.4,b)}${dot(0,20,2.4,b)}${dot(20,20,2.4,b)}`),
  P('그라데이션','Gradient',null,null,{blend:1}),
  P('반반','Half and half',null,null,{split:1}),
  P('퀼팅','Quilted',[26,26],(a,b)=>`<path d="M0 0L26 26M26 0L0 26" stroke="${shade(a,.28)}" stroke-width="1.8"/>${dot(13,13,2,b)}${dot(0,0,2,b)}${dot(26,26,2,b)}${dot(26,0,2,b)}${dot(0,26,2,b)}`),
  P('픽셀 하트','Pixel hearts',[36,36],(a,b)=>`<path d="M6 6h6v3h3v-3h6v3h3v6h-3v3h-3v3h-3v3h-3v-3h-3v-3h-3v-3h-3v-6h3Z" fill="${b}"/>`),
  P('초승달','Crescents',[32,30],(a,b)=>shape('M17 4a11 11 0 1 0 9 17Q10 23 17 4Z',b)+shape(sparkle(24,10,5),b)),
  P('담쟁이','Ivy',[24,36],(a,b)=>stroke('M12 0q-8 9 0 18t0 18',b,2)+shape('M9 10Q8 2 1 3Q1 11 9 10M15 27Q24 26 22 17Q15 19 15 27',b)),
  P('이퀄라이저','Equalizer',[24,22],(a,b)=>stroke('M3 8v9m6 -14v14m6 -9v9m6 -5v5',b,3.8)),
  P('스피드 화살표','Speed arrows',[32,24],(a,b)=>shape('M0 3h8l7 9 -7 9H0l7 -9ZM14 3h8l7 9 -7 9h-8l7 -9Z',b)),
  P('러브레터','Love notes',[34,25],(a,b)=>shape(rect(3,4,25,16,2),b)+stroke('M4 5l12 9 11 -9',a,1.8)+shape(heart(16,13,4),a)),
  P('종이비행기','Paper planes',[34,32],(a,b)=>shape('M2 13L30 3 22 28 13 19 26 7 10 17Z',b)),
  P('물결','Ripples',[38,22],(a,b)=>stroke('M0 6q9 -7 19 0t19 0M0 17q9 -7 19 0t19 0',b,3)),
  P('조가비','Seashells',[32,32],(a,b)=>shape('M13 26Q-3 16 6 10Q8 4 13 6Q18 1 22 8Q34 10 19 26Z',b)+stroke('M9 11l6 12m2 0 6 -12m-7 9V8',a,1.6))
]

export function fabric(id, kind, a, b, list=PATTERNS) {
  const p=list[kind]
  if (p.blend) return {fill:`url(#${id})`,def:`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="${a}"/><stop offset=".95" stop-color="${b}"/></linearGradient>`}
  if (p.split) return {fill:`url(#${id})`,def:`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="200" y1="0" x2="400" y2="0"><stop offset=".5" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/></linearGradient>`}
  if (!p.f) return {fill:a,def:''}
  const [w,h]=p.size
  return {fill:`url(#${id})`,def:`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"${p.turn?` patternTransform="rotate(${p.turn})"`:''}><rect width="${w}" height="${h}" fill="${a}"/>${p.f(a,b)}</pattern>`}
}
