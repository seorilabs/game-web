// The state of a look: which part and color sits in every slot, how it is checked, packed into a link and shuffled.
// Lists and fields are append-only. Reordering or removing an entry would change looks people already shared.
import {HEX,PALETTE,SKINS,HAIRS,EYES,LIPS} from './color.mjs'
import {ARMS,LEGS,TILTS,skeleton} from './body.mjs'
import {FACES,EYESHAPES,IRISES,LASHES,BROWS,NOSES,MOUTHS,CHEEKS,SHADOWS,MARKS} from './face.mjs'
import {BANGS,SIDES,BACKS,TOPS_HAIR,DYES} from './hair.mjs'
import {PATTERNS} from './fabric.mjs'
import {TOPS,SLEEVES,COLLARS,DECOS,BOTTOMS,OUTERS,SOCKS,SHOES,layers} from './wear.mjs'
import {HATS,PINS,EARS,GLASSES,EARRINGS,NECKS,GLOVES,ITEMS,BAGS,WINGS,TAILS,BELTS} from './extras.mjs'
import {SCENES,EFFECTS,FRAMES} from './scene.mjs'

export const EXTRAS = {hat:HATS,pin:PINS,ears:EARS,glasses:GLASSES,earring:EARRINGS,neck:NECKS,glove:GLOVES,itemR:ITEMS,itemL:ITEMS,bag:BAGS,belt:BELTS,wing:WINGS,tail:TAILS}
export const TUCKS = [{name:['상의를 밖으로','Top out']},{name:['상의를 안으로','Tucked in']}]
export const FORMATIONS = ['지그재그|Zigzag','한 줄|One line','센터 앞으로|Center front','두 줄|Two rows','꼭 붙어서|Close together'].map(s=>({name:s.split('|')}))

// Accessories start in these colors, and the parts below in the ones people expect of them.
const PLAIN={glasses:['#24202c','#ff5f94'],glove:['#ffffff','#ff9fbe']}
const held={1:'#24202c #ffc21f',7:'#e0245e #ffffff',12:'#a9762f #ffd8c2',13:'#565062 #ff5f94',14:'#24202c #ff9fbe',22:'#ffc21f #ff5f94',25:'#ffffff #ff5f94',26:'#ff7a45 #ffffff',28:'#e0245e #24202c'}
const OWN={
  hat:{8:'#371f7a #ff7a45',9:'#24202c #e0245e',10:'#24202c #ff5f94',11:'#ffffff #17307d',12:'#17307d #101d4a',13:'#ffc21f #e0245e',14:'#ffc21f #ff5f94',15:'#f0d293 #ff5f94',16:'#ffffff #ff9fbe',17:'#a9762f #ffd8c2',20:'#24202c #ffc21f',21:'#24202c #e0245e',23:'#ffffff #ff9fbe',24:'#e0245e #ffffff'},
  pin:{6:'#ffc21f #ff5f94',14:'#e0245e #ffffff',15:'#ffc21f #e0245e',17:'#24202c #565062',20:'#ffc21f #ffffff',21:'#ffdf6b #ffffff',22:'#24202c #ffffff',23:'#ffdf6b #ffffff'},
  ears:{1:'#565062 #ff9fbe',2:'#ffffff #ff9fbe',3:'#ffffff #ff9fbe',4:'#a9762f #6f4a26',5:'#ff7a45 #24202c',6:'#a9762f #ffd8c2',7:'#9a94a6 #ff9fbe',8:'#b3123c #ff5f94',9:'#f7efe4 #a9762f',10:'#a9762f #ffffff',11:'#ffdf6b #ff9fbe',12:'#ffdf6b #ffffff',13:'#9fdf8a #1f8f58',14:'#9fdf8a #4fbf6b',15:'#9fdf8a #ffdf6b'},
  glasses:{12:'#8a63f0 #ffc21f'},
  earring:{2:'#ffc21f #ffffff',3:'#ffc21f #ffffff',5:'#d9d5de #ffffff',6:'#d9d5de #ffffff',8:'#d9d5de #ffffff',9:'#d9d5de #ffffff',10:'#ffdf6b #8fc1ff',11:'#e0245e #ffffff',14:'#ffffff #ffffff'},
  neck:{1:'#24202c #ffffff',2:'#24202c #ff5f94',4:'#24202c #ffffff',6:'#ffc21f #4a90f0',7:'#ffc21f #ffdf6b',8:'#d9d5de #ffffff',11:'#17307d #ffffff',13:'#2358c8 #ffffff',17:'#ffffff #d9d5de'},
  glove:{4:'#24202c #ffffff',5:'#ffc21f #ffffff',6:'#ff9fbe #ffffff',7:'#ff5f94 #ffffff',8:'#24202c #ff5f94'},
  itemR:held,itemL:held,
  bag:{5:'#a9762f #ffffff',6:'#ffffff #ff9fbe',7:'#24202c #ff5f94',10:'#e0245e #ffffff'},
  belt:{1:'#24202c #ffc21f',2:'#24202c #d9d5de',3:'#d9d5de #ffffff',5:'#24202c #ffffff',7:'#a9762f #6f4a26'},
  wing:{1:'#ffffff #ffd9e4',2:'#ffffff #ffd9e4',3:'#24202c #e0245e',4:'#ff9fbe #b9a2ff',5:'#9fdf8a #cfe6ff',6:'#0f5f46 #9fdf8a',7:'#d9d5de #2fb7c4',9:'#ffdf6b #ffffff',10:'#ff9fbe #ffd9e4',11:'#e0245e #ffc21f',12:'#e0245e #ffc21f',13:'#1f8f58 #2358c8'},
  tail:{1:'#565062 #ffffff',2:'#ff7a45 #ffffff',3:'#ffffff #ff9fbe',4:'#ffffff #ffffff',5:'#b3123c #b3123c',6:'#a9762f #ffffff',7:'#1f8f58 #ffdf6b',8:'#2fb7c4 #b9a2ff'}
}
// slot: [option list or null for a color, default]
export const LOOK = {
  skin:[null,SKINS[1]],face:[FACES,0],eye:[EYESHAPES,0],iris:[IRISES,0],eyeR:[null,EYES[1]],eyeL:[null,EYES[1]],
  lash:[LASHES,1],lashColor:[null,'#24202c'],brow:[BROWS,0],browColor:[null,HAIRS[1]],nose:[NOSES,0],mouth:[MOUTHS,1],lip:[null,LIPS[0]],
  cheek:[CHEEKS,0],blush:[null,'#ff9fbe'],shadow:[SHADOWS,1],shadowColor:[null,'#ffa77f'],mark:[MARKS,0],markColor:[null,'#ff5f94'],
  bangs:[BANGS,2],side:[SIDES,2],back:[BACKS,5],hairTop:[TOPS_HAIR,0],dye:[DYES,0],hairA:[null,HAIRS[2]],hairB:[null,HAIRS[9]],hairTie:[null,'#ff5f94'],
  arm:[ARMS,1],leg:[LEGS,0],tilt:[TILTS,0],tuck:[TUCKS,1],
  top:[TOPS,7],sleeve:[SLEEVES,4],collar:[COLLARS,10],deco:[DECOS,1],decoColor:[null,'#ff5f94'],topP:[PATTERNS,0],topA:[null,'#ffffff'],topB:[null,'#ff9fbe'],
  bottom:[BOTTOMS,2],bottomP:[PATTERNS,5],bottomA:[null,'#ff9fbe'],bottomB:[null,'#ffffff'],
  outer:[OUTERS,0],outerP:[PATTERNS,0],outerA:[null,'#8fc1ff'],outerB:[null,'#ffffff'],
  sock:[SOCKS,11],sockA:[null,'#ffffff'],sockB:[null,'#ff9fbe'],shoe:[SHOES,4],shoeA:[null,'#24202c'],shoeB:[null,'#ff9fbe'],
  ...Object.fromEntries(Object.entries(EXTRAS).flatMap(([k,list])=>{ const [a,b]=PLAIN[k]??['#ff5f94','#ffffff']; return [[k,[list,k==='pin'?2:0]],[k+'A',[null,a]],[k+'B',[null,b]]] }))
}
export const SET = {scene:[SCENES,4],sceneA:[null,'#ffd9e4'],sceneB:[null,'#b9a2ff'],effect:[EFFECTS,0],effectA:[null,'#ff9fbe'],effectB:[null,'#ffffff'],
  frame:[FRAMES,1],frameA:[null,'#ff9fbe'],frameB:[null,'#8a63f0'],formation:[FORMATIONS,0]}

export const MAX_MEMBERS=5, NAME_MAX=12
const defaults = schema => Object.fromEntries(Object.entries(schema).map(([k,[,d]])=>[k,d]))
const checked = (schema,v) => Object.fromEntries(Object.entries(schema).map(([k,[list,d]])=>[k,
  list ? (Number.isInteger(v?.[k])&&v[k]>=0&&v[k]<list.length?v[k]:d) : (HEX.test(v?.[k])?v[k]:d)]))
export const cleanLook = v => checked(LOOK,v)
export const cleanSet = v => checked(SET,v)
// Characters as a person counts them: a family emoji or a letter with its accents is one.
const splitter=globalThis.Intl?.Segmenter&&new Intl.Segmenter('ko',{granularity:'grapheme'})
export const letters = s => splitter?[...splitter.segment(s)].map(x=>x.segment):[...s]
// Controls and line breaks go, except the joiners inside emoji. A share code gives a name one length byte, so piled-up marks are cut too.
export function cleanName(s) {
  const out=letters(String(s??'').slice(0,2000).replace(/(?:(?![\u200c\u200d\u{e0020}-\u{e007f}])[\p{C}\s])+/gu,' ').trim()).slice(0,NAME_MAX).map(c=>[...c].slice(0,14).join(''))
  while (new TextEncoder().encode(out.join('')).length>240) out.pop()
  const name=out.join('').trim(); return /[\p{L}\p{N}\p{P}\p{S}]/u.test(name)?name:''
}
export const freshShow = () => ({group:'',at:0,members:[{name:'',look:defaults(LOOK)}],set:defaults(SET)})
export function cleanShow(v) {
  const m=(Array.isArray(v?.members)?v.members:[]).slice(0,MAX_MEMBERS).map(p=>({name:cleanName(p?.name),look:cleanLook(p?.look)}))
  if (!m.length) return freshShow()
  return {group:cleanName(v.group),at:Number.isInteger(v.at)&&v.at>=0&&v.at<m.length?v.at:0,members:m,set:cleanSet(v.set)}
}

// ---------- share code ----------
// One byte per option, one per known color, four for a custom color. Each block carries its length,
// so a link made before a new slot existed still opens and the new slot takes its default.
// The last two bytes check the rest: a link changed on the way is refused instead of opening as another look.
const KNOWN=[...new Set([...PALETTE,...SKINS,...HAIRS,...EYES,...LIPS])], VERSION=1
function pack(schema, v) {
  const out=[]
  for (const [k,[list]] of Object.entries(schema)) {
    if (list) { out.push(v[k]); continue }
    const i=KNOWN.indexOf(v[k])
    if (i>=0) out.push(i); else out.push(255,...[1,3,5].map(p=>parseInt(v[k].slice(p,p+2),16)))
  }
  return [out.length>>8,out.length&255,...out]
}
function unpack(schema, bytes) {
  const v={}
  let i=0
  for (const [k,[list]] of Object.entries(schema)) {
    if (i>=bytes.length) break
    if (list) v[k]=bytes[i++]
    else if (bytes[i]<255) v[k]=KNOWN[bytes[i++]]
    else { v[k]='#'+[...bytes.slice(i+1,i+4)].map(b=>b.toString(16).padStart(2,'0')).join(''); i+=4 }
  }
  return checked(schema,v)
}
const text = s => { const b=[...new TextEncoder().encode(s)]; return [b.length,...b] }
export const checksum = bytes => { let c=0xffff; for (const b of bytes) { c^=b<<8; for (let i=0;i<8;i++) c=(c&0x8000?c<<1^0x1021:c<<1)&0xffff } return [c>>8,c&255] }
export function encode(show) {
  const bytes=[VERSION,...text(show.group),show.members.length,...pack(SET,show.set),...show.members.flatMap(m=>[...text(m.name),...pack(LOOK,m.look)])]
  return btoa(String.fromCharCode(...bytes,...checksum(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
export function decode(code) {
  try {
    if (!/^[\w-]{20,9000}$/.test(code)) return null
    const all=Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), b=all.slice(0,-2)
    if (String(checksum(b))!==String([...all.slice(-2)])) return null
    let i=0
    const take=k=>{ if (i+k>b.length) throw 0; return b.slice(i,i+=k) }, str=()=>new TextDecoder().decode(take(take(1)[0])), block=()=>{ const [h,l]=take(2); return take(h*256+l) }
    if (take(1)[0]!==VERSION) return null
    const group=str(), count=take(1)[0]
    if (count<1||count>MAX_MEMBERS) return null
    const set=unpack(SET,block()), members=[...Array(count)].map(()=>({name:str(),look:unpack(LOOK,block())}))
    if (i<b.length) return null
    return cleanShow({group,at:0,members,set})
  } catch { return null }
}

// ---------- counting ----------
export const partCount = [...new Set(Object.values({...LOOK,...SET}).map(([l])=>l).filter(Boolean))].reduce((s,l)=>s+l.filter(o=>!o.none).length,0)
// Shapes only for one member: every color choice multiplies this further.
export const shapeCount = Object.values(LOOK).reduce((s,[l])=>l?s*BigInt(l.length):s,1n)
export const digits = String(shapeCount).length-1

// ---------- color schemes ----------
const C = (ko,en,...c) => ({name:[ko,en],c})
export const SCHEMES = [
  C('딸기 우유','Strawberry milk','#ff9fbe','#ffffff','#e0245e','#ffd9e4'),
  C('소다 팝','Soda pop','#8fc1ff','#ffffff','#2358c8','#c9f4ef'),
  C('라벤더 밤','Lavender night','#b9a2ff','#e2d8ff','#5f35bf','#371f7a'),
  C('레몬 셔벗','Lemon sherbet','#ffdf6b','#ffffff','#ff7a45','#fff2b8'),
  C('민트 초코','Mint choco','#7fdcd8','#f7efe4','#5e2f1e','#c9f4ef'),
  C('블랙 스완','Black swan','#24202c','#ffffff','#565062','#d9d5de'),
  C('체리 밤','Cherry bomb','#e0245e','#24202c','#b3123c','#ffffff'),
  C('숲속 산책','Forest walk','#5f6b34','#f7efe4','#a9762f','#0f5f46'),
  C('노을 바다','Sunset sea','#ffa77f','#ffd8c2','#a83ec9','#ff5f94'),
  C('네이비 교복','Navy uniform','#17307d','#ffffff','#e0245e','#d9d5de'),
  C('카페 라테','Cafe latte','#f7efe4','#ffffff','#a9762f','#6f4a26'),
  C('사이버 네온','Cyber neon','#24202c','#7fdcd8','#ff5f94','#8a63f0'),
  C('복숭아 크림','Peach cream','#ffa77f','#ffffff','#ff9fbe','#ffd8c2'),
  C('청사과','Green apple','#9fdf8a','#ffffff','#1f8f58','#d9f5c9'),
  C('로열 골드','Royal gold','#101d4a','#ffc21f','#ffffff','#e39a12'),
  C('캔디 믹스','Candy mix','#f3c9ff','#ffdf6b','#8fc1ff','#ff9fbe'),
  C('데님 데이','Denim day','#4a90f0','#ffffff','#17307d','#cfe6ff'),
  C('와인 바','Burgundy','#6d1230','#f7efe4','#24202c','#a9762f'),
  C('솜사탕','Cotton candy','#cfe6ff','#ffd9e4','#b9a2ff','#ffffff'),
  C('호박 파이','Pumpkin pie','#ff7a45','#24202c','#5f35bf','#ffc21f'),
  C('은빛 달','Silver moon','#d9d5de','#ffffff','#9a94a6','#8fc1ff'),
  C('단청','Dancheong','#1f8f58','#e0245e','#ffc21f','#2358c8'),
  C('바다 유리','Sea glass','#2fb7c4','#c9f4ef','#127f9c','#ffffff'),
  C('핑크 블랙 체크','Pink and ink','#ff5f94','#24202c','#ffffff','#565062')
]
// Recolors every garment and accessory at once. Skin, eyes, make-up and hair stay as they are.
export function tint(look, c) {
  const [a,b,d,e]=c, out={...look,topA:a,topB:b,decoColor:d,bottomA:d,bottomB:b,outerA:e,outerB:a,sockA:b,sockB:a,shoeA:d,shoeB:b,hairTie:a}
  Object.keys(EXTRAS).forEach((k,i)=>{ out[k+'A']=i%2?a:d; out[k+'B']=b })
  return out
}

// ---------- choosing ----------
// One place for the rules that keep a pick visible: a dress and a skirt replace each other, a prop needs an open hand.
const ownColors = (key,value) => OWN[key]?.[value]?.split(' ')??[LOOK[key+'A'][1],LOOK[key+'B'][1]]
export function choose(look, key, value) {
  const out={...look,[key]:value}
  if (key==='top'&&(TOPS[value].dress||TOPS[value].suit)) out.bottom=0
  if (key==='bottom'&&value&&(TOPS[look.top].suit||(TOPS[look.top].dress&&!layers(look.top,value)))) out.top=1
  // Colors nobody has touched follow the part: a straw hat is straw, a Santa hat is red.
  if (key in EXTRAS) { const was=ownColors(key,look[key]); if (look[key+'A']===was[0]&&look[key+'B']===was[1]) [out[key+'A'],out[key+'B']]=ownColors(key,value) }
  if ((key==='itemR'||key==='itemL')&&value&&(handHidden(out,key)||inFace(out,key))) out.arm=0
  return out
}
export const handHidden = (look,key) => skeleton(look)[key==='itemR'?1:-1].hand==='hide'
export const hides = look => ['itemR','itemL'].some(k=>look[k]&&handHidden(look,k))
// A tall prop in a hand raised beside the head covers the face.
export const inFace = (look,key) => { const e=skeleton(look)[key==='itemR'?1:-1].strip.at(1); return !!ITEMS[look[key]].tall&&Math.abs(e.x-300)<100&&e.y<430 }
const blocks = look => inFace(look,'itemR')||inFace(look,'itemL')
// Clothes only, for matching stage outfits across members.
export const OUTFIT=['tuck','top','sleeve','collar','deco','decoColor','topP','topA','topB','bottom','bottomP','bottomA','bottomB','outer','outerP','outerA','outerB','sock','sockA','sockB','shoe','shoeA','shoeB']
export const wearOutfit = (look,from) => ({...look,...Object.fromEntries(OUTFIT.map(k=>[k,from[k]]))})

// ---------- shuffle ----------
export const GROUPS = {
  face:['face','eye','iris','eyeR','eyeL','lash','lashColor','brow','browColor','nose','mouth','lip','cheek','blush','shadow','shadowColor','mark','markColor','skin'],
  hair:['bangs','side','back','hairTop','dye','hairA','hairB','hairTie'],
  wear:OUTFIT.filter(k=>!/^sho|^sock/.test(k)),
  feet:['sock','sockA','sockB','shoe','shoeA','shoeB'],
  extra:Object.keys(EXTRAS).flatMap(k=>[k,k+'A',k+'B']),
  pose:['arm','leg','tilt'],
  stage:Object.keys(SET).filter(k=>k!=='formation')
}
// How often a slot is filled at all. Everything at once would bury the character.
const ODDS={hairTop:.2,mark:.25,deco:.6,outer:.45,sock:.8,hat:.3,pin:.45,ears:.15,glasses:.18,earring:.55,neck:.4,glove:.25,itemR:.4,itemL:.12,bag:.25,belt:.2,wing:.12,tail:.08,effect:.5}
const upTo=(r,n)=>Math.floor(r()*n), from=(r,a)=>a[upTo(r,a.length)]
export function shuffle(show, groups, r=Math.random) {
  const old=show.members[show.at].look, c=from(r,SCHEMES).c, tones=tint(old,c), next={...old}, set={...show.set}
  for (const g of groups) for (const k of GROUPS[g]) {
    const target=g==='stage'?set:next, [list]=(g==='stage'?SET:LOOK)[k]
    if (list) target[k]=k in ODDS&&r()>ODDS[k]?0:k==='tuck'?upTo(r,2):/P$/.test(k)&&r()<.45?0:upTo(r,list.length)
    else if (g==='stage') target[k]=from(r,[...c,'#ffd9e4','#cfe6ff','#e2d8ff'])
    else if (k in tones&&tones[k]!==old[k]) target[k]=tones[k]
  }
  if (groups.includes('face')) {
    Object.assign(next,{skin:SKINS[upTo(r,r()<.05?12:10)],eyeR:from(r,EYES),lashColor:'#24202c',lip:from(r,LIPS),blush:from(r,['#ff9fbe','#ffa77f','#ff5f94']),shadowColor:from(r,c),markColor:from(r,c)})
    next.eyeL=r()<.12?from(r,EYES):next.eyeR
    if (next.eye===13&&r()<.7) next.eye=0
  }
  if (groups.includes('hair')) { next.hairA=from(r,HAIRS); next.hairB=from(r,HAIRS); if (r()<.45) next.dye=0 }
  if (groups.includes('face')) next.browColor=next.hairA
  if (groups.includes('wear')) {
    const t=TOPS[next.top]
    if (!next.top) next.top=1
    if (t.dress||t.suit) next.bottom=0; else if (!next.bottom) next.bottom=1+upTo(r,BOTTOMS.length-1)
  }
  if (groups.includes('feet')&&!next.shoe&&r()<.8) next.shoe=1+upTo(r,SHOES.length-1)
  if (groups.includes('extra')) {
    if (next.hat&&next.ears) next.ears=0
    if (next.hat&&next.pin&&r()<.7) next.pin=0
    if (next.wing&&next.bag) next.bag=0
  }
  // A prop neither behind the back nor over the face. Only what is being shuffled gives way: the arms if they may move, otherwise the props.
  if (hides(next)||blocks(next)) { if (groups.includes('pose')) next.arm=0; else if (groups.includes('extra')) next.itemL=next.itemR=0 }
  if (groups.includes('stage')) { if (set.scene===SCENES.length-1) set.scene=2; if (!set.frame) set.frame=1 }
  return {...show,set,members:show.members.map((m,i)=>i===show.at?{...m,look:next}:m)}
}
