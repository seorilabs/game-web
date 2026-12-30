// The state of a cat: which part and color sits in every slot, how it is checked, packed into a link and shuffled.
// Lists and fields are append-only. Reordering or removing an entry would change looks people already shared.
import {PALETTE,COATS as FURS_COLORS,EYES as EYE_COLORS,NOSES as NOSE_COLORS} from './color.mjs'
import {looks} from '../studio/looks.mjs'
import {ARMS,LEGS,TILTS,BUILDS,EARS,TAILS,skeleton} from './body.mjs'
import {COATS,WHITES,MITTS} from './coat.mjs'
import {HEADS,FURS,EYES,PUPILS,LASHES,BROWS,NOSES,MOUTHS,WHISKERS,CHEEKS,MARKS,TUFTS} from './face.mjs'
import {PATTERNS} from './fabric.mjs'
import {TOPS,SLEEVES,COLLARS,DECOS,BOTTOMS,OUTERS,SOCKS,SHOES,isSuit,isDress} from './wear.mjs'
import {HATS,PINS,GLASSES,NECKS,GLOVES,ITEMS,BAGS,WINGS,CHARMS,PALS,SEATS} from './extras.mjs'
import {SCENES,EFFECTS,FRAMES,CLEAR} from './scene.mjs'
import {BREEDS} from './breeds.mjs'

export const EXTRAS = {hat:HATS,pin:PINS,glasses:GLASSES,neck:NECKS,glove:GLOVES,itemR:ITEMS,itemL:ITEMS,bag:BAGS,wing:WINGS,charm:CHARMS,pal:PALS,seat:SEATS}
export const FORMATIONS = ['지그재그|Zigzag','한 줄|One line','가운데 앞으로|Center front','두 줄|Two rows','꼭 붙어서|Cuddled up'].map(s=>({name:s.split('|')}))

// Accessories start in these colors, and the parts below in the ones people expect of them.
const PLAIN={glasses:['#24202c','#ff5f94'],neck:['#e0245e','#ffc21f'],glove:['#ffffff','#ff9fbe'],pal:['#ffdf6b','#ff7a45'],seat:['#ff9fbe','#ffffff']}
const held={1:'#8fc1ff #ffffff',2:'#ff7a45 #ffffff',3:'#ff5f94 #ffdf6b',5:'#9a94a6 #ff9fbe',6:'#4a90f0 #ffffff',7:'#4a90f0 #ffffff',8:'#4a90f0 #ffffff',9:'#ff7a45 #9fdf8a',10:'#d99a4e #a9662f',11:'#ff9fbe #d99a4e',12:'#ffc21f #a9762f',13:'#24202c #ffc21f',14:'#b9a2ff #ffffff',16:'#d9d5de #ff7a45',17:'#ffc21f #e0245e',18:'#e0245e #ffc21f',20:'#5f35bf #ffc21f',21:'#7fdcd8 #ff5f94',22:'#ffc21f #ffffff',23:'#7fdcd8 #cfe6ff',24:'#8a63f0 #a9762f',25:'#d99a4e #6f4a26',26:'#ff5a6e #1f8f58',27:'#4a90f0 #ffffff',28:'#ff9fbe #ffffff',29:'#e0245e #ffffff',31:'#ff9fbe #a9762f',32:'#a9762f #ffd8c2',33:'#a9762f #ffd8c2',34:'#24202c #ff9fbe',35:'#ffc21f #ff5f94',40:'#ffffff #ff5f94',42:'#e0245e #24202c',43:'#24202c #ffc21f'}
const OWN={
  hat:{1:'#2358c8 #ffffff',2:'#e0245e #ffffff',4:'#f0d293 #ff5f94',5:'#b3123c #24202c',6:'#371f7a #ff7a45',7:'#24202c #e0245e',8:'#ffc21f #e0245e',9:'#ffc21f #ff5f94',10:'#8fc1ff #ffdf6b',11:'#ffffff #d9d5de',12:'#ffffff #17307d',13:'#ffffff #2358c8',14:'#ff7a45 #ffffff',15:'#e0245e #ffffff',16:'#24202c #ffc21f',17:'#24202c #e0245e',18:'#24202c #e0245e',19:'#d9b36a #a9762f',20:'#a9762f #8fc1ff',21:'#7cc46a #ff9fbe',22:'#7f9cc4 #5a7aa8',23:'#6fbf7a #ffb340',24:'#ffffff #ff9fbe',25:'#a9762f #ffd8c2',26:'#ffdf6b #ff9f43',27:'#c9742a #8a4f2a',28:'#ffd34d #8a5a2c',29:'#ff5a6e #ffe27a',30:'#e0453e #ffffff',31:'#8fd07f #5f9a57',32:'#ffffff #ffc21f',33:'#c98a4a #fbe6bf',34:'#d9d5de #bfe6ff',35:'#ff7a45 #4a90f0',36:'#24202c #ff5f94',37:'#ffffff #ff9fbe',38:'#a9762f #e0245e',39:'#fff2b8 #ff9fbe',40:'#b3123c #ff5f94',41:'#ffdf6b #ffffff',42:'#ffffff #8fc1ff',43:'#17307d #ffdf6b',44:'#ff9fbe #ffffff',45:'#a9662f #6f4a26'},
  pin:{6:'#ffb7c9 #e0245e',7:'#ffc21f #ff5f94',10:'#ffffff #ffffff',13:'#ffffff #24202c',14:'#e0245e #ffffff',15:'#e0245e #ffc21f',16:'#ffc21f #e0245e',18:'#8fc1ff #ff9fbe',19:'#ffdf6b #ffffff',20:'#e0245e #1f8f58',21:'#ffc21f #8fc1ff',22:'#ffc21f #e0245e',26:'#7cc46a #ffdf6b',28:'#5fb35a #2f7f4a'},
  glasses:{4:'#ffc21f #ff9fbe',9:'#ff7a45 #8fd8ff',11:'#8a63f0 #ffc21f',12:'#24202c #565062',13:'#ffffff #d9d5de',14:'#ff4d5e #3f9fe8',16:'#ffdf6b #8fd8ff',17:'#a9762f #bfe6ff'},
  neck:{3:'#4a90f0 #d9d5de',5:'#e0245e #ffffff',7:'#e0245e #ffffff',8:'#f7efe4 #a9762f',9:'#2358c8 #ffffff',11:'#24202c #8fc1ff',13:'#ff9fbe #ffffff',14:'#24202c #ffffff',15:'#e8f4ff #8fc1ff',16:'#565062 #d9d5de',17:'#e0245e #d9d5de',18:'#a9662f #ffc21f',19:'#24202c #d9d5de',22:'#ff9fbe #8fc1ff',23:'#e8702f #ffb340',24:'#2358c8 #ffdf6b'},
  glove:{1:'#ffc21f #ffffff',3:'#24202c #ffffff',5:'#e0245e #ffffff',6:'#e0245e #ffffff',7:'#ff9fbe #ffffff',8:'#8fc1ff #ffffff',12:'#a9762f #ffd8c2'},
  itemR:held,itemL:held,
  bag:{1:'#8fc1ff #a9762f',2:'#a9762f #ffc21f',4:'#1f8f58 #ffffff',5:'#e8c08a #ffffff',6:'#7fdcd8 #2358c8',7:'#ffffff #ff9fbe',8:'#ff7a45 #ffdf6b',9:'#e0245e #ffdf6b',10:'#5fb35a #d9b36a',11:'#ff5f94 #ffffff',12:'#ffdf6b #ff9f43',13:'#24202c #ff5f94',14:'#ff7a45 #ffffff',15:'#5f6b34 #e8c08a'},
  wing:{1:'#ffffff #ffd9e4',2:'#ffffff #ffd9e4',3:'#371f7a #8a63f0',4:'#ff9fbe #b9a2ff',5:'#cfe6ff #4a90f0',6:'#e8f6ff #8fb8e8',7:'#e2d8ff #a5e3ff',8:'#b3123c #ff7a45',9:'#ff9fbe #ffd9e4',10:'#d9d5de #e0245e',11:'#2358c8 #ffc21f',12:'#2fb7c4 #2358c8',14:'#ffdf6b #8fc1ff',15:'#ffffff #8fc1ff'},
  charm:{2:'#ffc21f #e0245e',5:'#ffdf6b #ffffff',6:'#ff7a45 #ffdf6b',9:'#ffffff #ff5f94',10:'#ffdf6b #ff5f94',11:'#ff7a45 #ffffff'},
  pal:{1:'#c9c9d8 #ff9fbe',2:'#ffdf6b #ff7a45',3:'#ffffff #ff9f43',4:'#f7efe4 #a9762f',5:'#d9d5de #ff9fbe',6:'#a9762f #ffe6d6',7:'#9fdf8a #ff9fbe',8:'#ff9fbe #ffe6b8',9:'#ffffff #ff9fbe',10:'#7fdcd8 #ff9fbe',11:'#ff7a45 #ffffff',12:'#e0245e #24202c',13:'#ff7a45 #ff9fbe',14:'#ff7a8c #ffd9e4',15:'#363566 #ff9f43',16:'#f4f0ff #7fdcd8',17:'#8fc1ff #ffffff',18:'#ffdf6b #a9662f',19:'#a9762f #ffd8c2',20:'#d9b8ff #ff9fbe'},
  seat:{1:'#e0245e #ffc21f',2:'#d9a566 #f0d293',3:'#e8c08a #ff9fbe',4:'#ffffff #ff9fbe',5:'#d98a5a #ff9fbe',6:'#ffffff #b9c8e8',7:'#fff6e8 #ffb7c9',8:'#ff9fbe #ffffff',9:'#ffdf6b #ffffff',10:'#a9662f #e8c08a',11:'#8fd8c4 #e8cfa4',12:'#8fc1ff #a9762f',14:'#ffffff #ffc21f',15:'#d9d5de #7fdcd8'}
}
// slot: [option list or null for a color, default]
export const LOOK = {
  furA:[null,'#f6b26b'],furB:[null,'#c9743a'],furC:[null,'#ffffff'],whiteA:[null,'#ffffff'],coat:[COATS,1],white:[WHITES,5],mitt:[MITTS,1],
  build:[BUILDS,0],fur:[FURS,0],head:[HEADS,0],ear:[EARS,0],tail:[TAILS,0],beans:[null,'#ff9fb0'],tuft:[TUFTS,0],tuftA:[null,'#c9743a'],tuftB:[null,'#ff5f94'],
  eye:[EYES,0],iris:[PUPILS,0],eyeR:[null,EYE_COLORS[0]],eyeL:[null,EYE_COLORS[0]],lash:[LASHES,0],lashA:[null,'#2a1c22'],brow:[BROWS,0],browA:[null,'#6f4a26'],
  nose:[NOSES,0],noseA:[null,NOSE_COLORS[0]],mouth:[MOUTHS,0],tongue:[null,'#ff8fa3'],whisker:[WHISKERS,0],whiskerA:[null,'#6b4a40'],
  cheek:[CHEEKS,1],blush:[null,'#ff9fae'],mark:[MARKS,0],markA:[null,'#ff5f94'],
  arm:[ARMS,0],leg:[LEGS,0],tilt:[TILTS,0],
  top:[TOPS,0],sleeve:[SLEEVES,2],collar:[COLLARS,0],deco:[DECOS,0],decoColor:[null,'#ff5f94'],topP:[PATTERNS,0],topA:[null,'#ffffff'],topB:[null,'#ff9fbe'],
  bottom:[BOTTOMS,0],bottomP:[PATTERNS,0],bottomA:[null,'#4a90f0'],bottomB:[null,'#ffffff'],
  outer:[OUTERS,0],outerP:[PATTERNS,0],outerA:[null,'#8fc1ff'],outerB:[null,'#ffffff'],
  sock:[SOCKS,0],sockA:[null,'#ffffff'],sockB:[null,'#ff9fbe'],shoe:[SHOES,0],shoeA:[null,'#e0245e'],shoeB:[null,'#ffffff'],
  ...Object.fromEntries(Object.entries(EXTRAS).flatMap(([k,list])=>{ const [a,b]=PLAIN[k]??['#ff5f94','#ffffff']; return [[k,[list,k==='neck'?1:0]],[k+'A',[null,a]],[k+'B',[null,b]]] }))
}
export const SET = {scene:[SCENES,3],sceneA:[null,'#ffd9e4'],sceneB:[null,'#8fc1ff'],effect:[EFFECTS,0],effectA:[null,'#ff9fbe'],effectB:[null,'#ffffff'],
  frame:[FRAMES,1],frameA:[null,'#ff9fbe'],frameB:[null,'#8a63f0'],formation:[FORMATIONS,0]}

export {MAX_MEMBERS,NAME_MAX,letters,cleanName,checksum} from '../studio/looks.mjs'
// A version of its own, so a link made in the other dress-up game is refused instead of opening as a random cat.
export const {cleanLook,cleanSet,freshShow,cleanShow,encode,decode,partCount,shapeCount} = looks({LOOK,SET,VERSION:101,KNOWN:[...new Set([...PALETTE,...FURS_COLORS,...EYE_COLORS,...NOSE_COLORS])]})

// ---------- color schemes ----------
const C = (ko,en,...c) => ({name:[ko,en],c})
export const SCHEMES = [
  C('연어 초밥','Salmon sushi','#ff9f7a','#ffffff','#e0453e','#ffd8c2'),
  C('참치캔','Tuna can','#4a90f0','#ffffff','#17307d','#cfe6ff'),
  C('우유 수염','Milk mustache','#ffffff','#f7efe4','#8fc1ff','#d9d5de'),
  C('캣닢 정원','Catnip garden','#9fdf8a','#ffffff','#1f8f58','#d9f5c9'),
  C('분홍 젤리','Pink toe beans','#ff9fbe','#ffffff','#e0245e','#ffd9e4'),
  C('달밤 지붕','Moonlit roof','#17307d','#ffdf6b','#5f35bf','#b9a2ff'),
  C('치즈 한 조각','Slice of cheese','#ffdf6b','#ffffff','#ff9f43','#fff2b8'),
  C('까만 양말','Black socks','#24202c','#ffffff','#565062','#d9d5de'),
  C('붕어빵 봉투','Warm fish buns','#d99a4e','#f7efe4','#6f4a26','#ffd8c2'),
  C('털실 바구니','Yarn basket','#ff7a8c','#ffdf6b','#7fdcd8','#b9a2ff'),
  C('빨간 목줄','Red collar','#e0245e','#ffc21f','#b3123c','#ffffff'),
  C('비 오는 골목','Rainy alley','#7f9cc4','#ffffff','#2743a8','#d9d5de'),
  C('박하 사탕','Peppermint','#7fdcd8','#ffffff','#ff5f94','#c9f4ef'),
  C('라벤더 낮잠','Lavender nap','#b9a2ff','#ffffff','#8a63f0','#e2d8ff'),
  C('고구마 말랭이','Dried sweet potato','#ff7a45','#fff2b8','#a83ec9','#ffc21f'),
  C('이끼 숲','Mossy woods','#5f6b34','#f7efe4','#a9762f','#0f5f46'),
  C('딸기 우유','Strawberry milk','#ffd9e4','#ffffff','#ff5f94','#ffb7c9'),
  C('왕실 고양이','Royal cat','#6d1230','#ffc21f','#101d4a','#f7efe4'),
  C('바다 유리','Sea glass','#2fb7c4','#ffffff','#127f9c','#c9f4ef'),
  C('복숭아 솜털','Peach fuzz','#ffc2a1','#ffffff','#ff7a8c','#ffe6d6'),
  C('카페 라테','Cafe latte','#f7efe4','#ffffff','#a9762f','#6f4a26'),
  C('할로윈 밤','Halloween night','#ff7a45','#24202c','#5f35bf','#ffc21f'),
  C('단청 처마','Painted eaves','#1f8f58','#ffc21f','#e0245e','#2358c8'),
  C('솜사탕 구름','Cotton candy cloud','#cfe6ff','#ffd9e4','#b9a2ff','#ffffff')
]
// Recolors every garment and accessory at once. Fur, eyes and face stay as they are.
export function tint(look, c) {
  const [a,b,d,e]=c, out={...look,topA:a,topB:b,decoColor:d,bottomA:d,bottomB:b,outerA:e,outerB:a,sockA:b,sockB:a,shoeA:d,shoeB:b,tuftB:a}
  Object.keys(EXTRAS).forEach((k,i)=>{ out[k+'A']=i%2?a:d; out[k+'B']=b })
  return out
}

// ---------- choosing ----------
// One place for the rules that keep a pick visible: a dress and a skirt replace each other, a prop needs an open paw.
const ownColors = (key,value) => OWN[key]?.[value]?.split(' ')??[LOOK[key+'A'][1],LOOK[key+'B'][1]]
export function choose(look, key, value) {
  const out={...look,[key]:value}
  if (key==='top'&&(TOPS[value].dress||TOPS[value].suit)) out.bottom=0
  if (key==='bottom'&&value&&(isSuit(look)||isDress(look))) out.top=1
  // Colors nobody has touched follow the part: a straw hat is straw, a Santa hat is red.
  if (key in EXTRAS) { const was=ownColors(key,look[key]); if (look[key+'A']===was[0]&&look[key+'B']===was[1]) [out[key+'A'],out[key+'B']]=ownColors(key,value) }
  // A pattern needs cloth to be on.
  const cloth={topP:'top',bottomP:'bottom',outerP:'outer'}[key]
  if (cloth&&value&&!look[cloth]) return {...choose(look,cloth,1),[key]:value}
  if ((key==='itemR'||key==='itemL')&&value&&(handHidden(out,key)||behindHead(out,key)||inFace(out,key))) out.arm=0
  // A charm needs a tail to hang on.
  if (key==='charm'&&value&&!TAILS[look.tail].p) out.tail=0
  if (key==='tail'&&!TAILS[value].p) out.charm=0
  return out
}
export const handHidden = (look,key) => !!skeleton(look)[key==='itemR'?1:-1].hide
export const behindHead = (look,key) => { const k=skeleton(look)[key==='itemR'?1:-1], e=k.strip.at(1); return !!ITEMS[look[key]].tall&&!k.front&&e.y<475&&Math.abs(e.x-300)<63 }
export const hides = look => ['itemR','itemL'].some(k=>look[k]&&(handHidden(look,k)||behindHead(look,k)))
// A prop in a paw raised in front of the face covers it.
export const inFace = (look,key) => { const k=skeleton(look)[key==='itemR'?1:-1], e=k.strip.at(1); return !!look[key]&&!!k.front&&e.y<400&&Math.abs(e.x-300)<(ITEMS[look[key]].reach??115) }
const blocks = look => inFace(look,'itemR')||inFace(look,'itemL')
// What an outfit brings: clothes, shoes, and the hat and collar that finish a costume. Also what matching outfits copy.
export const OUTFIT=['top','sleeve','collar','deco','decoColor','topP','topA','topB','bottom','bottomP','bottomA','bottomB','outer','outerP','outerA','outerB','sock','sockA','sockB','shoe','shoeA','shoeB','hat','hatA','hatB','neck','neckA','neckB']
export const wearOutfit = (look,from) => ({...look,...Object.fromEntries(OUTFIT.map(k=>[k,from[k]]))})

// ---------- shuffle ----------
export const GROUPS = {
  cat:['furA','furB','furC','whiteA','coat','white','mitt','build','fur','head','ear','tail','beans','tuft','tuftA','tuftB'],
  face:['eye','iris','eyeR','eyeL','lash','lashA','brow','browA','nose','noseA','mouth','tongue','whisker','whiskerA','cheek','blush','mark','markA'],
  wear:OUTFIT.filter(k=>!/^(sho|sock|hat|neck)/.test(k)),
  feet:['sock','sockA','sockB','shoe','shoeA','shoeB'],
  extra:Object.keys(EXTRAS).flatMap(k=>[k,k+'A',k+'B']),
  pose:['arm','leg','tilt'],
  stage:Object.keys(SET).filter(k=>k!=='formation')
}
// How often a slot is filled at all. Everything at once would bury the cat.
const ODDS={white:.5,mitt:.45,build:.5,fur:.4,tuft:.25,lash:.35,brow:.3,mark:.2,cheek:.8,collar:.6,deco:.55,outer:.35,sock:.4,hat:.4,pin:.3,glasses:.18,neck:.55,glove:.18,itemR:.4,itemL:.1,bag:.18,wing:.14,charm:.2,pal:.35,seat:.22,effect:.5,leg:.6,tilt:.5}
const upTo=(r,n)=>Math.floor(r()*n), from=(r,a)=>a[upTo(r,a.length)]
export function shuffle(show, groups, r=Math.random) {
  const old=show.members[show.at].look, c=from(r,SCHEMES).c, tones=tint(old,c), next={...old}, set={...show.set}
  for (const g of groups) for (const k of GROUPS[g]) {
    const target=g==='stage'?set:next, [list]=(g==='stage'?SET:LOOK)[k]
    if (list) target[k]=k in ODDS&&r()>ODDS[k]?0:/P$/.test(k)&&r()<.45?0:upTo(r,list.length)
    else if (g==='stage') target[k]=from(r,[...c,'#ffd9e4','#cfe6ff','#e2d8ff'])
    else if (k in tones&&tones[k]!==old[k]) target[k]=tones[k]
  }
  if (groups.includes('cat')) {
    // Most cats are a known kind with a twist of their own. The rest mix coats and colors freely.
    const kind=from(r,BREEDS).look, face=groups.includes('face')
    if (r()<.7) for (const [k,v] of Object.entries(kind)) { if (GROUPS.cat.includes(k)||face) next[k]=v }
    else {
      const [a,b,d]=r()<.75?[0,1,2].map(()=>FURS_COLORS[upTo(r,16)]):[0,1,2].map(()=>from(r,FURS_COLORS))
      Object.assign(next,{furA:a,furB:b,furC:d,whiteA:r()<.8?'#ffffff':'#fff6e8',beans:from(r,['#ff9fb0','#f7a8d8','#c97a6a','#8a6a72'])})
    }
    if (r()<.25) next.ear=upTo(r,EARS.length)
    if (r()<.3) next.tail=upTo(r,TAILS.length)
    next.tuftA=r()<.7?next.furB:from(r,FURS_COLORS)
  }
  if (groups.includes('face')) {
    if (!groups.includes('cat')||r()<.4) { next.eyeR=from(r,EYE_COLORS); next.eyeL=r()<.12?from(r,EYE_COLORS):next.eyeR }
    Object.assign(next,{lashA:'#2a1c22',tongue:'#ff8fa3',blush:from(r,['#ff9fae','#ffa77f','#ff7a8c']),markA:from(r,c),browA:next.furB===next.furA?'#6f4a26':next.furB})
    if (!groups.includes('cat')) next.noseA=from(r,NOSE_COLORS)
    // Round pupils read best, so half of the time the eyes stay simple.
    if (r()<.5) next.iris=upTo(r,3)
    if (r()<.5) next.whisker=0
  }
  if (groups.includes('wear')) {
    if (!next.top&&r()<.8) next.top=1+upTo(r,TOPS.length-1)
    if (isDress(next)||isSuit(next)) next.bottom=0; else if (!next.bottom&&r()<.6) next.bottom=1+upTo(r,BOTTOMS.length-1)
  }
  if (groups.includes('extra')) {
    if (next.hat&&next.pin) next[r()<.5?'hat':'pin']=0
    if (next.wing&&next.bag) next.bag=0
    if (next.seat&&next.pal&&r()<.5) next.pal=0
    if (next.charm&&!TAILS[next.tail].p) next.charm=0
  } else if (next.charm&&!TAILS[next.tail].p&&groups.includes('cat')) next.tail=0
  // A prop neither behind the back nor over the face. Only what is being shuffled gives way: the arms if they may move, otherwise the props.
  if (hides(next)||blocks(next)) { if (groups.includes('pose')) next.arm=0; else if (groups.includes('extra')) next.itemL=next.itemR=0 }
  if (groups.includes('stage')) { if (set.scene===CLEAR) set.scene=3; if (!set.frame) set.frame=1 }
  return {...show,set,members:show.members.map((m,i)=>i===show.at?{...m,look:next}:m)}
}
