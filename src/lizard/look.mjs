// The state of a lizard's look: which part and color sits in every slot, how it is checked, packed into a link and shuffled.
// Lists and fields are append-only. Reordering or removing an entry would change looks people already shared.
import {wardrobe,upTo,from} from '../closet/state.mjs'
import {PALETTE,EYES as HUMAN} from '../closet/color.mjs'
import {HEADS,MORPHS,SCALES,MUZZLES,BELLIES,CRESTS,TAILS,TOES,ARMS,LEGS,TILTS,TAILWAYS,skeleton,busy} from './body.mjs'
import {EYESHAPES,IRISES,LASHES,BROWS,NOSES,MOUTHS,CHEEKS,SHADOWS,MARKS} from './face.mjs'
import {TOPS,SLEEVES,COLLARS,DECOS,BOTTOMS,OUTERS,SOCKS,SHOES,layers} from './wear.mjs'
import {HATS,PINS,GLASSES,NECKS,GLOVES,ITEMS,BAGS,BELTS,WINGS,TDECOS,BUDDIES} from './extras.mjs'
import {PATTERNS,SCENES,EFFECTS,FRAMES} from './scene.mjs'

// Skins found on real geckos and dragons first, then ones only this closet has.
export const SKINS = ['#a5dc84','#6fc06a','#3f9a56','#2f7a63','#ffd76e','#f7b955','#ff9a5c','#e8734a','#c98a5a','#8f5f42','#e9dcc0','#f7f1e2','#b9b2a6','#6f6a72','#3a3542','#ffb9c4',
  '#d9c2f5','#a58be0','#a9d8f5','#5fb3dc','#3f7fc4','#7fdcc8','#f4a3d0','#fff2a8']
export const BELLIES_OF = ['#fff2c4','#fffaf0','#ffe3c8','#ffd9dd','#e6f7d0','#d8f3ee','#dcecff','#eadfff','#ffe9a0','#f3e2c6','#d9d5de','#565062']
export const EYES = ['#e08a2a','#ffc53a','#d6324a','#8a5a2f','#5fae4a','#2f9f86','#38a9d6','#3f6fe0','#8a5be0','#ef6fa5',...HUMAN.slice(13)]

export const EXTRAS = {hat:HATS,pin:PINS,glasses:GLASSES,neck:NECKS,glove:GLOVES,itemR:ITEMS,itemL:ITEMS,bag:BAGS,belt:BELTS,wing:WINGS,tdeco:TDECOS,buddy:BUDDIES}
export const TUCKS = [{name:['상의를 밖으로','Top out']},{name:['상의를 안으로','Tucked in']}]
export const FORMATIONS = ['지그재그|Zigzag','한 줄|One line','가운데 앞으로|Center front','두 줄|Two rows','꼭 붙어서|Close together'].map(s=>({name:s.split('|')}))

// Accessories start in these colors, and the parts below in the ones people expect of them.
const PLAIN={glasses:['#24202c','#ff5f94'],glove:['#ffffff','#ff9fbe'],buddy:['#8fc1ff','#ffdf6b']}
const held={1:'#24202c #ffc21f',2:'#ff9fbe #ffffff',3:'#e0245e #ffffff',8:'#a9762f #ffd8c2',9:'#565062 #ff5f94',10:'#24202c #ff9fbe',16:'#ffc21f #ff5f94',19:'#ffffff #ff5f94',20:'#ff7a45 #ffffff',22:'#e0245e #24202c',
  24:'#a9762f #9fdf8a',25:'#ff9fbe #ffdf6b',26:'#ff5f94 #ffdf6b',27:'#4fbf6b #9fdf8a',28:'#8fc1ff #ffffff',29:'#ffffff #a9762f',30:'#6f4a26 #cfe6ff',31:'#ffc21f #6f4a26',32:'#ff5f94 #4fbf6b',33:'#a9762f #ff5f94',34:'#ff5f94 #ffdf6b',
  35:'#d9d5de #a9762f',36:'#2358c8 #ffc21f',37:'#6f4a26 #7fdcd8',38:'#4a90f0 #ffdf6b',39:'#a9762f #ff5f94',40:'#a9762f #ff7a45',41:'#ff5f94 #ffffff',42:'#ffdf6b #ffffff',43:'#ff7a45 #ffdf6b',44:'#a9762f #ffc21f',45:'#fff2b8 #e0245e',
  46:'#a9762f #ffc21f',47:'#e0245e #ffffff',48:'#ffffff #e0245e',49:'#9a94a6 #ff9fbe',50:'#a9762f #6f4a26',51:'#ffffff #9fdf8a'}
export const OWN={
  hat:{1:'#4a90f0 #ffffff',2:'#ff7a45 #ffffff',3:'#5f6b34 #f7efe4',4:'#4a90f0 #ffdf6b',5:'#e0245e #ffffff',7:'#a9762f #24202c',8:'#371f7a #ff7a45',9:'#24202c #e0245e',10:'#24202c #ff5f94',11:'#ffffff #17307d',12:'#ffc21f #e0245e',13:'#ffc21f #ff5f94',14:'#f0d293 #ff5f94',15:'#f7efe4 #6f4a26',16:'#a9762f #ffd8c2',17:'#ffffff #d9d5de',18:'#e0245e #ffffff',19:'#4a90f0 #ffdf6b',20:'#24202c #ffc21f',
    21:'#9a94a6 #fff2b8',22:'#d9d5de #e0245e',23:'#ffffff #ff7a45',24:'#ff9fbe #ffffff',25:'#4fbf6b #ff9fbe',26:'#e0245e #ffffff',27:'#e0245e #4fbf6b',28:'#4fbf6b #0f5f46',29:'#a9762f #6f4a26',30:'#ffffff #ffdf6b',31:'#4fbf6b #ff9fbe',32:'#4a90f0 #ffffff',33:'#24202c #e0245e',34:'#24202c #e0245e',35:'#24202c #ffc21f',36:'#24202c #7fdcd8',37:'#ffc21f #ffffff',38:'#8fc1ff #ffffff',39:'#ffd9e4 #ff5f94',40:'#ff5f94 #ffdf6b'},
  pin:{4:'#ffffff #ffc21f',5:'#ff9fbe #ffffff',6:'#ff9fbe #ffffff',7:'#ffc21f #ffffff',9:'#8fc1ff #ffffff',10:'#e0245e #24202c',11:'#4fbf6b #ffffff',12:'#4fbf6b #ffffff',13:'#e0245e #4fbf6b',14:'#e0245e #4fbf6b',15:'#d9d5de #ff9fbe',17:'#24202c #ff9fbe',18:'#ffffff #ff9fbe',19:'#a9762f #ffd8c2',20:'#ffdf6b #ffffff',21:'#ffdf6b #ffffff',22:'#ffd8c2 #ff9fbe',23:'#ffdf6b #ff7a45',24:'#ffa77f #fff2b8',25:'#24202c #8fc1ff',26:'#2fb7c4 #ffc21f',27:'#24202c #d9d5de',28:'#ffdf6b #ff5f94'},
  glasses:{5:'#ff5f94 #ff9fbe',6:'#ffc21f #ffdf6b',8:'#a9762f #cfe6ff',9:'#ffc21f #ffffff',10:'#24202c #ffc21f',11:'#2fb7c4 #ff7a45',12:'#ff7a45 #8fc1ff',13:'#e0245e #ffffff',14:'#8a63f0 #ffc21f',15:'#ff9fbe #ffdf6b',18:'#4fbf6b #d9f5c9',19:'#ffffff #ff9fbe'},
  neck:{1:'#a9762f #ffc21f',2:'#e0245e #ffc21f',3:'#4a90f0 #ffc21f',4:'#ffffff #d9d5de',5:'#ffc21f #2fb7c4',6:'#6f4a26 #ffffff',7:'#a9762f #ffd9e4',8:'#e0245e #ffffff',9:'#ffffff #ff9fbe',11:'#e0245e #ffffff',12:'#24202c #ffffff',13:'#17307d #ffffff',15:'#ffffff #ff9fbe',16:'#ff5f94 #ffdf6b',17:'#4fbf6b #ffdf6b',18:'#e0245e #ffc21f',19:'#ffc21f #ffffff',20:'#24202c #e0245e',21:'#ffffff #8fc1ff'},
  glove:{3:'#e0245e #ffffff',5:'#e0245e #ffffff',6:'#a9762f #6f4a26',7:'#ff7a45 #ffd8c2',8:'#ffc21f #ffffff',10:'#b9a2ff #ffffff',12:'#24202c #ffffff',13:'#24202c #d9d5de',15:'#ff9fbe #ffffff'},
  itemR:held,itemL:held,
  bag:{1:'#a9762f #ffc21f',3:'#ffc21f #ffffff',4:'#a9762f #6f4a26',5:'#ffd8c2 #a9762f',6:'#4fbf6b #9fdf8a',7:'#4fbf6b #ff9fbe',8:'#e0245e #ffdf6b',9:'#5f6b34 #a9762f',10:'#1f8f58 #9fdf8a',11:'#ffc21f #d9d5de',12:'#a9762f #ff9fbe',13:'#8fc1ff #ffffff',14:'#cfe6ff #4fbf6b'},
  belt:{1:'#6f4a26 #ffc21f',2:'#a9762f #d9d5de',3:'#24202c #ffc21f',6:'#a9762f #d9d5de',7:'#2fb7c4 #ffdf6b',8:'#ffd8c2 #ffffff',9:'#ff9fbe #ffffff',10:'#4fbf6b #9fdf8a',11:'#e0245e #ffc21f',12:'#ff7a45 #ffffff',13:'#ff5f94 #ffdf6b'},
  wing:{1:'#ffffff #ffd9e4',2:'#ffffff #ffd9e4',3:'#1f8f58 #ffdf6b',4:'#24202c #e0245e',5:'#ff9fbe #b9a2ff',6:'#7fdcd8 #cfe6ff',7:'#4fbf6b #9fdf8a',8:'#e0245e #24202c',9:'#1f8f58 #9fdf8a',10:'#ffd8c2 #a9762f',11:'#ffa77f #fff2b8',12:'#ff7a45 #ffdf6b',13:'#e0245e #ffffff',14:'#e0245e #ffc21f',15:'#371f7a #ffdf6b',16:'#1f8f58 #9fdf8a',17:'#d9d5de #ff7a45',18:'#ff5f94 #ffdf6b',19:'#ff5f94 #8fc1ff',20:'#7fdcd8 #ff7a45',22:'#127f9c #9fdf8a',23:'#ffc21f #ff7a45'},
  tdeco:{3:'#ffc21f #ffffff',4:'#ffc21f #e0245e',5:'#ffffff #e0245e',7:'#ff9fbe #ffffff',8:'#0f5f46 #ffdf6b',9:'#ffffff #d9d5de',10:'#ffc21f #ffffff',12:'#ffd8c2 #ffffff',13:'#ffc21f #ff5f94',14:'#ff7a45 #ffffff',15:'#e0245e #ffffff',16:'#8fc1ff #ffffff',17:'#ff7a45 #fff2b8',18:'#ff9fbe #a9762f',19:'#9a94a6 #d9d5de',20:'#cfe6ff #ffffff'},
  buddy:{1:'#ffa77f #fff2b8',2:'#ffffff #9fdf8a',3:'#ffd8c2 #a9762f',4:'#ffdf6b #ff7a45',5:'#b9a2ff #ff9fbe',6:'#ffc21f #ffffff',7:'#e0245e #24202c',8:'#a9762f #ffdf6b',9:'#4fbf6b #d9f5c9',10:'#1f8f58 #9fdf8a',11:'#a9762f #ffd8c2',12:'#4fbf6b #ff7a45',13:'#e0245e #ffffff',14:'#ffffff #ff9fbe',15:'#d9d5de #7fdcd8',16:'#9a94a6 #ff9fbe',17:'#cfe6ff #ff7a45',18:'#ffffff #e0245e',19:'#8a63f0 #ffdf6b'}
}
// slot: [option list or null for a color, default]
export const LOOK = {
  head:[HEADS,0],morph:[MORPHS,1],scale:[SCALES,0],skinA:[null,SKINS[0]],skinB:[null,SKINS[2]],belly:[null,BELLIES_OF[0]],muzzle:[MUZZLES,0],tummy:[BELLIES,0],
  crest:[CRESTS,0],crestA:[null,'#ff9a5c'],crestB:[null,BELLIES_OF[0]],tail:[TAILS,0],toe:[TOES,0],
  eye:[EYESHAPES,0],iris:[IRISES,2],eyeR:[null,EYES[0]],eyeL:[null,EYES[0]],sclera:[null,'#ffffff'],
  lash:[LASHES,0],lashColor:[null,'#24202c'],brow:[BROWS,0],browColor:[null,SKINS[2]],nose:[NOSES,0],noseColor:[null,'#ff9fbe'],mouth:[MOUTHS,0],tongue:[null,'#ff7a9a'],
  cheek:[CHEEKS,0],blush:[null,'#ff9fbe'],shadow:[SHADOWS,0],shadowColor:[null,'#ffa77f'],mark:[MARKS,0],markColor:[null,'#ff5f94'],
  arm:[ARMS,1],leg:[LEGS,0],tilt:[TILTS,0],tailway:[TAILWAYS,0],tuck:[TUCKS,1],
  top:[TOPS,1],sleeve:[SLEEVES,2],collar:[COLLARS,0],deco:[DECOS,0],decoColor:[null,'#ff5f94'],topP:[PATTERNS,1],topA:[null,'#ffffff'],topB:[null,'#ff7a45'],
  bottom:[BOTTOMS,16],bottomP:[PATTERNS,0],bottomA:[null,'#4a90f0'],bottomB:[null,'#ffdf6b'],
  outer:[OUTERS,0],outerP:[PATTERNS,0],outerA:[null,'#ffdf6b'],outerB:[null,'#ffffff'],
  sock:[SOCKS,0],sockA:[null,'#ffffff'],sockB:[null,'#ff7a45'],shoe:[SHOES,1],shoeA:[null,'#e0245e'],shoeB:[null,'#ffffff'],
  ...Object.fromEntries(Object.entries(EXTRAS).flatMap(([k,list])=>{ const [a,b]=PLAIN[k]??['#ff5f94','#ffffff'], d={pin:12,buddy:3}[k]??0, own=OWN[k][d]?.split(' ')??[a,b]; return [[k,[list,d]],[k+'A',[null,own[0]]],[k+'B',[null,own[1]]]] }))
}
export const SET = {scene:[SCENES,21],sceneA:[null,'#8fdcc0'],sceneB:[null,'#b98a5f'],effect:[EFFECTS,0],effectA:[null,'#ff9fbe'],effectB:[null,'#ffffff'],
  frame:[FRAMES,1],frameA:[null,'#4fbf6b'],frameB:[null,'#ffdf6b'],formation:[FORMATIONS,0]}

export {MAX_MEMBERS,NAME_MAX,letters,cleanName,checksum} from '../closet/state.mjs'
export const {cleanLook,cleanSet,freshShow,cleanShow,encode,decode,partCount,shapeCount,digits} = wardrobe({LOOK,SET,version:76,known:[...PALETTE,...SKINS,...BELLIES_OF,...EYES,'#ff9a5c','#ff7a9a','#8fdcc0','#b98a5f']})

// ---------- color sets ----------
const C = (ko,en,...c) => ({name:[ko,en],c})
// Body colors: skin, pattern, belly, crest.
export const COATS = [
  C('새잎 게코','New leaf gecko','#a5dc84','#3f9a56','#fff2c4','#ff9a5c'),
  C('표범 게코','Leopard gecko','#ffd76e','#8f5f42','#fffaf0','#e8734a'),
  C('귤빛 게코','Tangerine gecko','#ff9a5c','#e8734a','#ffe3c8','#ffd76e'),
  C('눈송이 게코','Snow gecko','#f7f1e2','#b9b2a6','#fffaf0','#ffb9c4'),
  C('볏도마뱀 크림','Cream crestie','#c98a5a','#f7f1e2','#f3e2c6','#e9dcc0'),
  C('밤하늘 도마뱀','Midnight lizard','#3a3542','#a58be0','#eadfff','#d9c2f5'),
  C('파란 나무 도마뱀','Blue tree lizard','#5fb3dc','#3f7fc4','#dcecff','#ffd76e'),
  C('라벤더 알비노','Lavender albino','#d9c2f5','#f4a3d0','#fffaf0','#ffb9c4'),
  C('용암 드래곤','Lava dragon','#e8734a','#3a3542','#ffe9a0','#ffd76e'),
  C('사막 드래곤','Desert dragon','#e9dcc0','#c98a5a','#fffaf0','#f7b955'),
  C('정글 카멜레온','Jungle chameleon','#3f9a56','#5fb3dc','#e6f7d0','#ffd76e'),
  C('무지개 카멜레온','Rainbow chameleon','#7fdcc8','#ff9a5c','#fff2c4','#f4a3d0'),
  C('바다이구아나','Marine iguana','#6f6a72','#2f7a63','#d9d5de','#e8734a'),
  C('딸기 우유','Strawberry milk','#ffb9c4','#e8734a','#fffaf0','#a5dc84'),
  C('레몬 사탕','Lemon drop','#fff2a8','#f7b955','#fffaf0','#a5dc84'),
  C('민트 초코','Mint choco','#7fdcc8','#8f5f42','#d8f3ee','#8f5f42'),
  C('솜사탕','Cotton candy','#f4a3d0','#a9d8f5','#ffd9dd','#fff2a8'),
  C('수박','Watermelon','#6fc06a','#2f7a63','#ffd9dd','#e8734a'),
  C('꿀벌','Honey bee','#f7b955','#3a3542','#fff2c4','#fffaf0'),
  C('팝콘','Popcorn','#fff2a8','#e9dcc0','#fffaf0','#ff9a5c'),
  C('심해','Deep sea','#3f7fc4','#7fdcc8','#d8f3ee','#a58be0'),
  C('자갈밭','Pebble','#b9b2a6','#6f6a72','#fffaf0','#a5dc84'),
  C('군고구마','Baked sweet potato','#8f5f42','#ffd76e','#ffe9a0','#f7b955'),
  C('유령 게코','Ghost gecko','#fffaf0','#d9c2f5','#eadfff','#a9d8f5')
]
// Repaints the animal: clothes stay as they are.
export const coat = (look, [a,b,belly,crest]) => ({...look,skinA:a,skinB:b,belly,crestA:crest,crestB:belly,browColor:b})
// Repaints the clothes: the animal stays as it is.
export const SCHEMES = [
  C('새싹 정원','Sprout garden','#ffffff','#9fdf8a','#1f8f58','#ffdf6b'),
  C('수박 여름','Watermelon summer','#ff5f94','#ffffff','#1f8f58','#d9f5c9'),
  C('귤 상자','Box of tangerines','#ff7a45','#fff2b8','#4a90f0','#ffc21f'),
  C('바다 유리','Sea glass','#2fb7c4','#c9f4ef','#127f9c','#ffffff'),
  C('사막 노을','Desert sunset','#ffa77f','#ffd8c2','#a83ec9','#ff5f94'),
  C('숲속 산책','Forest walk','#5f6b34','#f7efe4','#a9762f','#0f5f46'),
  C('연잎과 연꽃','Lily and lotus','#ff9fbe','#ffffff','#4fbf6b','#ffd9e4'),
  C('이끼 바위','Mossy rock','#9a94a6','#d9f5c9','#5f6b34','#565062'),
  C('선인장 꽃','Cactus flower','#4fbf6b','#ffdf6b','#ff5f94','#a9762f'),
  C('화산재','Volcanic ash','#24202c','#ff7a45','#565062','#e0245e'),
  C('도토리 가게','Acorn shop','#a9762f','#f7efe4','#6f4a26','#ffa77f'),
  C('반딧불 밤','Firefly night','#101d4a','#ffdf6b','#371f7a','#7fdcd8'),
  C('딸기 우유','Strawberry milk','#ff9fbe','#ffffff','#e0245e','#ffd9e4'),
  C('소다 팝','Soda pop','#8fc1ff','#ffffff','#2358c8','#c9f4ef'),
  C('레몬 셔벗','Lemon sherbet','#ffdf6b','#ffffff','#ff7a45','#fff2b8'),
  C('민트 초코','Mint choco','#7fdcd8','#f7efe4','#5e2f1e','#c9f4ef'),
  C('라벤더 밤','Lavender night','#b9a2ff','#e2d8ff','#5f35bf','#371f7a'),
  C('카페 라테','Cafe latte','#f7efe4','#ffffff','#a9762f','#6f4a26'),
  C('버섯 마을','Mushroom village','#e0245e','#ffffff','#a9762f','#fff2b8'),
  C('무당벌레','Ladybug','#e0245e','#24202c','#24202c','#ffffff'),
  C('꿀벌 소풍','Bee picnic','#ffc21f','#24202c','#6f4a26','#ffffff'),
  C('솜사탕','Cotton candy','#cfe6ff','#ffd9e4','#b9a2ff','#ffffff'),
  C('단청','Dancheong','#1f8f58','#e0245e','#ffc21f','#2358c8'),
  C('은빛 달','Silver moon','#d9d5de','#ffffff','#9a94a6','#8fc1ff')
]
export function tint(look, c) {
  const [a,b,d,e]=c, out={...look,topA:a,topB:b,decoColor:d,bottomA:d,bottomB:b,outerA:e,outerB:a,sockA:b,sockB:a,shoeA:d,shoeB:b}
  // A friend is an animal of its own, so it keeps its colors.
  Object.keys(EXTRAS).filter(k=>k!=='buddy').forEach((k,i)=>{ out[k+'A']=i%2?a:d; out[k+'B']=b })
  return out
}

// ---------- choosing ----------
// One place for the rules that keep a pick visible: a dress and a skirt replace each other, a prop needs an open hand.
const ownColors = (key,value) => OWN[key]?.[value]?.split(' ')??PLAIN[key]??['#ff5f94','#ffffff']
export function choose(look, key, value) {
  const out={...look,[key]:value}
  if (key==='top'&&(TOPS[value].dress||TOPS[value].suit)) out.bottom=0
  if (key==='bottom'&&value&&(TOPS[look.top].suit||(TOPS[look.top].dress&&!layers(look.top,value)))) out.top=1
  // Colors nobody has touched follow the part: a straw hat is straw, a Santa hat is red.
  if (key in EXTRAS) { const was=ownColors(key,look[key]); if (look[key+'A']===was[0]&&look[key+'B']===was[1]) [out[key+'A'],out[key+'B']]=ownColors(key,value) }
  if ((key==='itemR'||key==='itemL')&&value&&(handHidden(out,key)||inFace(out,key))) out.arm=0
  return out
}
const side = key => key==='itemR'?1:-1
export const handHidden = (look,key) => busy(skeleton(look)[side(key)].hand)
export const hides = look => ['itemR','itemL'].some(k=>look[k]&&handHidden(look,k))
// A tall prop covers the face from a hand beside the head, and a really tall one from the belly too.
export const inFace = (look,key) => { const arm=skeleton(look)[side(key)], e=arm.strip.at(1), tall=ITEMS[look[key]].tall, off=Math.abs(e.x-300); return !!tall&&!busy(arm.hand)&&(off<140&&e.y<520||off<90&&e.y-9-tall*1.42<395) }
const blocks = look => inFace(look,'itemR')||inFace(look,'itemL')
// Clothes only, for matching outfits across the family.
export const OUTFIT=['tuck','top','sleeve','collar','deco','decoColor','topP','topA','topB','bottom','bottomP','bottomA','bottomB','outer','outerP','outerA','outerB','sock','sockA','sockB','shoe','shoeA','shoeB']
export const wearOutfit = (look,other) => ({...look,...Object.fromEntries(OUTFIT.map(k=>[k,other[k]]))})

// ---------- shuffle ----------
export const GROUPS = {
  body:['head','morph','scale','skinA','skinB','belly','muzzle','tummy','crest','crestA','crestB','tail','toe'],
  face:['eye','iris','eyeR','eyeL','sclera','lash','lashColor','brow','browColor','nose','noseColor','mouth','tongue','cheek','blush','shadow','shadowColor','mark','markColor'],
  wear:OUTFIT.filter(k=>!/^sho|^sock/.test(k)),
  feet:['sock','sockA','sockB','shoe','shoeA','shoeB'],
  extra:Object.keys(EXTRAS).flatMap(k=>[k,k+'A',k+'B']),
  pose:['arm','leg','tilt','tailway'],
  stage:Object.keys(SET).filter(k=>k!=='formation')
}
// How often a slot is filled at all. Everything at once would bury the lizard.
const ODDS={scale:.4,crest:.55,lash:.35,brow:.4,shadow:.25,mark:.25,deco:.6,outer:.4,sock:.55,hat:.35,pin:.35,glasses:.15,neck:.35,glove:.18,itemR:.4,itemL:.12,bag:.2,belt:.18,wing:.18,tdeco:.3,buddy:.35,effect:.5}
export function shuffle(show, groups, r=Math.random) {
  const old=show.members[show.at].look, c=from(r,SCHEMES).c, tones=tint(old,c), next={...old}, set={...show.set}
  for (const g of groups) for (const k of GROUPS[g]) {
    const target=g==='stage'?set:next, [list]=(g==='stage'?SET:LOOK)[k]
    if (list) target[k]=k in ODDS&&r()>ODDS[k]?0:k==='tuck'?upTo(r,2):/P$/.test(k)&&r()<.45?0:upTo(r,list.length)
    else if (g==='stage') target[k]=from(r,[...c,'#ffd9e4','#cfe6ff','#d9f5c9'])
    else if (k in tones&&tones[k]!==old[k]) target[k]=tones[k]
  }
  if (groups.includes('body')) Object.assign(next,coat(next,from(r,COATS).c),groups.includes('face')?{}:{browColor:old.browColor})
  if (groups.includes('face')) {
    Object.assign(next,{eyeR:from(r,EYES.slice(0,10)),sclera:'#ffffff',lashColor:'#24202c',tongue:from(r,['#ff7a9a','#ff7a9a','#ff9fbe','#e0245e','#8a63f0']),blush:from(r,['#ff9fbe','#ffa77f','#ff5f94']),noseColor:'#ff9fbe',shadowColor:from(r,c),markColor:from(r,c),browColor:next.skinB})
    next.eyeL=r()<.12?from(r,EYES.slice(0,10)):next.eyeR
  }
  if (groups.includes('wear')) {
    const t=TOPS[next.top]
    if (!next.top) next.top=1
    if (t.dress||t.suit) next.bottom=0; else if (!next.bottom) next.bottom=1+upTo(r,BOTTOMS.length-1)
  }
  if (groups.includes('feet')&&!next.shoe&&r()<.6) next.shoe=1+upTo(r,SHOES.length-1)
  if (groups.includes('extra')) {
    // Accessories mostly keep the colors they are known by; a few follow the clothes.
    for (const k of Object.keys(EXTRAS)) if (k==='buddy'||r()<.5) [next[k+'A'],next[k+'B']]=ownColors(k,next[k])
    if (next.hat&&next.pin) next.pin=0
    if (next.wing&&next.bag) next.bag=0
  }
  // A prop neither behind the back nor over the face. Only what is being shuffled gives way: the arms if they may move, otherwise the props.
  if (hides(next)||blocks(next)) { if (groups.includes('pose')) next.arm=0; else if (groups.includes('extra')) next.itemL=next.itemR=0 }
  if (groups.includes('stage')) { if (SCENES[set.scene].clear) set.scene=1; if (!set.frame) set.frame=1 }
  return {...show,set,members:show.members.map((m,i)=>i===show.at?{...m,look:next}:m)}
}
