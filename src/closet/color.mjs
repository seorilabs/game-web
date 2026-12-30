// Color helpers. Every part derives its outline, shadow and highlight from one or two base colors,
// so any color a player picks still looks drawn by the same hand.
export const HEX = /^#[0-9a-f]{6}$/
const parts = c => [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const join = v => '#'+v.map(n=>Math.round(Math.max(0,Math.min(255,n))).toString(16).padStart(2,'0')).join('')

export const mix = (a,b,t) => { const x=parts(a),y=parts(b); return join(x.map((n,i)=>n+(y[i]-n)*t)) }
export const lum = c => { const [r,g,b]=parts(c); return (r*.3+g*.59+b*.11)/255 }
const bright = c => parts(c).map(v=>v/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
export const contrast = (a,b) => { const [x,y]=[bright(a),bright(b)]; return (Math.max(x,y)+.05)/(Math.min(x,y)+.05) }
export const line = c => mix(c,'#2b1536',lum(c)<.2 ? .5 : .64)
export const shade = (c,t=.2) => mix(c,'#40206a',t)
export const lite = (c,t=.4) => mix(c,'#ffffff',t)
export const crease = c => lum(c)<.26 ? mix(c,'#ffffff',.24) : mix(c,'#40206a',.34)
export const skinShade = c => mix(c,'#d0506a',.24)

export function hsl(c) {
  const [r,g,b]=parts(c).map(n=>n/255), hi=Math.max(r,g,b), lo=Math.min(r,g,b), d=hi-lo, l=(hi+lo)/2
  if (!d) return [0,0,l]
  const h = hi===r ? (g-b)/d+(g<b?6:0) : hi===g ? (b-r)/d+2 : (r-g)/d+4
  return [h*60, d/(1-Math.abs(2*l-1)), l]
}

// Color families for concept wishes: what a person would call the color, not its code.
export function family(c) {
  const [h,s,l]=hsl(c)
  if (l>.9 || (s<.14 && l>.78)) return 'white'
  if (l<.17 || (s<.12 && l<.3)) return 'black'
  if (s<.13) return 'gray'
  if (h>=12 && h<48 && l<.45) return 'brown'
  if (h<12 || h>=338) return l>.64 ? 'pink' : 'red'
  if (h<40) return l>.84 ? 'yellow' : 'orange'
  if (h<68) return 'yellow'
  if (h<165) return 'green'
  if (h<250) return 'blue'
  if (h<292) return 'purple'
  return 'pink'
}

// The same families as words, for people who hear a color instead of seeing it.
const WORDS={white:['흰색','white'],black:['검정','black'],gray:['회색','gray'],brown:['갈색','brown'],pink:['분홍','pink'],red:['빨강','red'],orange:['주황','orange'],yellow:['노랑','yellow'],green:['초록','green'],blue:['파랑','blue'],purple:['보라','purple']}
function word(c) {
  // A pale pink counts as white for a wish, but it is still called pink.
  const l=hsl(c)[2], tint=Math.max(...parts(c))-Math.min(...parts(c))>30, f=family(l>.9&&tint?mix(c,'#000000',.12):c), [ko,en]=WORDS[f]
  if (f==='white'||f==='black') return [ko,en]
  const tone=l>.82?['아주 연한 ','pale ']:l>.68?['연한 ','light ']:l<.36?['진한 ','dark ']:['','']
  return [tone[0]+ko,tone[1]+en]
}
export function colorNames(list) {
  const seen={}
  return list.map(c=>{ const [ko,en]=word(c), k=seen[en]=(seen[en]??0)+1; return k>1?[`${ko} ${k}`,`${en} ${k}`]:[ko,en] })
}

export const PALETTE = [
  '#ffffff','#f7efe4','#d9d5de','#9a94a6','#565062','#24202c',
  '#ffd9e4','#ff9fbe','#ff5f94','#e0245e','#b3123c','#6d1230',
  '#ffd8c2','#ffa77f','#ff7a45','#e8501f','#a8431f','#5e2f1e',
  '#fff2b8','#ffdf6b','#ffc21f','#e39a12','#a9762f','#6f4a26',
  '#d9f5c9','#9fdf8a','#4fbf6b','#1f8f58','#0f5f46','#5f6b34',
  '#c9f4ef','#7fdcd8','#2fb7c4','#127f9c','#cfe6ff','#8fc1ff',
  '#4a90f0','#2358c8','#17307d','#101d4a','#e2d8ff','#b9a2ff',
  '#8a63f0','#5f35bf','#371f7a','#f3c9ff','#dd8df5','#a83ec9'
]
export const SKINS = ['#fff1e6','#ffe6d6','#fddcc6','#f7cfb2','#eebc98','#dda27a','#c58660','#a86a47','#844f34','#5f3825','#d8f0e4','#ddd6ff']
export const HAIRS = ['#2a2027','#4a3029','#74472f','#a56a3f','#d3a062','#f0d293','#fbf3e2','#c9c9d8','#8b8b9e','#ff9fc0','#ff5f94','#d92b45',
  '#ff8b4a','#ffd34d','#8fdc9a','#2f9f86','#7fd6ea','#4a90f0','#2743a8','#b9a2ff','#8a55e0','#5a2a86','#f3b6ff','#7a2238']
export const EYES = ['#4a2f2a','#7d4b2c','#b9772d','#e0a83a','#3f7f4f','#53b48a','#3aa9c9','#3f7de0','#2b3f9c','#7a5be0','#b06be8','#ef6fa5','#d6324a','#7d8494','#2a2430','#e8e2f5']
export const LIPS = ['#e8788a','#d94a63','#b72a48','#f29c8c','#e06a4a','#f7a8c0','#c65a9c','#8a2f4a','#6a4a8a','#c98a78']

export function fromHsl(h,s,l) {
  const k=i=>(i+h/30)%12, a=s*Math.min(l,1-l), f=i=>l-a*Math.max(-1,Math.min(k(i)-3,9-k(i),1))
  return join([f(0),f(8),f(4)].map(v=>v*255))
}
export const spin = (c,deg) => { const [h,s,l]=hsl(c); return fromHsl((h+deg+360)%360,Math.max(s,.55),Math.min(.8,Math.max(.62,l))) }
