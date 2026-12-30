// The parts catalogue: which list each sub-tab shows, its colors, how thumbnails are cropped and what the stage zooms to.
import {LOOK,SET,EXTRAS,SKINS,BELLIES_OF,EYES,SCHEMES,COATS,tint,coat,handHidden,inFace} from './look.mjs'
import {TOPS,SHOES,SOCKS,tuckable,layers} from './wear.mjs'
import {HATS} from './extras.mjs'
import {CRESTS} from './body.mjs'
import {doll} from './doll.mjs'
import {compose} from './card.mjs'
import {catalogue} from '../closet/catalogue.mjs'
export {matters,colorsOf}

const {T,two,matters,colorsOf} = catalogue({LOOK,SET,doll,compose})
const still={arm:0,leg:0,tilt:0}, free={itemR:0,itemL:0,buddy:0}, calm={...still,...free,outer:0,neck:0,bag:0,wing:0,belt:0}
const bareHead={...still,...free,hat:0,pin:0,glasses:0}, bareBody={...calm,...bareHead,top:0,bottom:0,tdeco:0,shoe:0,sock:0,glove:0}, plain={...calm,bottom:16}
const extra = (key,ko,en,box,o={}) => T(key,ko,en,box,{colors:two(key),hide:{...still,buddy:0},...o})
// Species, tails and toes share one accent with the crest.
const ACCENT=['crestA',['볏·포인트','Accent']], SKIN=[['skinA',['몸 색','Skin'],SKINS],['skinB',['무늬 색','Pattern'],SKINS]], BELLY=['belly',['배 색','Belly'],BELLIES_OF]
const EYE=[['eyeR',['두 눈','Both eyes'],EYES,['eyeR','eyeL']],['eyeL',['한쪽만','One eye'],EYES],['sclera',['흰자','Eye white'],['#ffffff','#fff2c4','#ffe3a8','#dff5c9','#cfe6ff','#ffd9e4','#e2d8ff','#24202c']]]
const face=[122,136,356,322], whole=[-20,120,660,700], dressing=[90,400,420,400]
export const TABS = [
  {id:'body',name:['몸','Body'],zoom:'full',items:[
    {key:'coat',name:['몸 색 조합','Body colors'],box:whole,custom:'scheme',list:COATS,paint:coat,colors:[],hide:{...bareBody}},
    T('head','종','Species',[60,60,480,400],{hide:{...bareHead},colors:[...SKIN,ACCENT],zoom:'head'}),
    T('morph','무늬','Morphs',whole,{hide:bareBody,colors:SKIN}),
    T('scale','비늘','Scales',[96,140,408,560],{hide:bareBody,colors:SKIN}),
    T('muzzle','주둥이','Muzzles',face,{hide:bareHead,colors:[BELLY],zoom:'head'}),
    T('tummy','배 무늬','Tummies',[140,420,320,330],{hide:bareBody,colors:[BELLY],zoom:'body'}),
    T('crest','볏·뿔','Crests & horns',[60,-20,480,400],{hide:bareHead,colors:two('crest'),zoom:'head'}),
    T('tail','꼬리','Tails',[270,430,350,390],{hide:{...bareBody,tailway:0},colors:[...SKIN,ACCENT]}),
    T('toe','발가락','Toes',[176,700,248,100],{hide:bareBody,colors:[...SKIN,ACCENT],zoom:'feet'})]},
  {id:'face',name:['얼굴','Face'],zoom:'head',items:[
    T('eye','눈매','Eyes',face,{hide:bareHead,colors:EYE}),
    T('iris','눈동자','Pupils',[148,190,124,124],{hide:{...bareHead,lash:0,shadow:0},colors:EYE}),
    T('lash','속눈썹','Lashes',[118,160,180,170],{hide:bareHead,colors:[['lashColor',['속눈썹','Lashes']]]}),
    T('brow','눈썹','Brows',[124,146,352,210],{hide:bareHead,colors:[['browColor',['눈썹','Brows']]]}),
    T('nose','코','Noses',[210,250,180,110],{hide:bareHead,colors:[['noseColor',['코','Nose']]]}),
    T('mouth','입','Mouths',[170,280,260,170],{hide:{...bareHead,neck:0},colors:[['tongue',['혀·입술','Tongue & lips'],['#ff7a9a','#ff9fbe','#e0245e','#b3123c','#ffa77f','#8a63f0','#4a90f0','#2fb7c4','#24202c']]]}),
    T('cheek','볼','Cheeks',[296,226,190,170],{hide:bareHead,colors:[['blush',['볼','Blush'],['#ffc2cf','#ff9fbe','#ff5f94','#ffa77f','#ff7a45','#ffdf6b','#b9a2ff','#8fc1ff']]]}),
    T('shadow','눈화장','Eye make-up',[296,166,190,170],{hide:bareHead,colors:[['shadowColor',['눈화장','Make-up']]]}),
    T('mark','점·스티커','Marks',face,{hide:bareHead,colors:[['markColor',['스티커','Sticker']]]})]},
  {id:'wear',name:['옷','Clothes'],zoom:'body',items:[
    {key:'set',name:['세트','Outfits'],box:[90,400,420,420],custom:'outfit',colors:[],hide:{...still,...free,wing:0,bag:0,neck:0,belt:0},zoom:'full'},
    {key:'color',name:['컬러 조합','Color sets'],box:[90,400,420,420],custom:'scheme',list:SCHEMES,paint:tint,colors:[],hide:{...still,...free,wing:0},zoom:'full'},
    T('top','상의·원피스','Tops & dresses',[90,390,420,400],{colors:two('top'),pattern:'topP',hide:plain,zoom:'wear'}),
    T('sleeve','소매','Sleeves',[110,400,380,240],{colors:two('top'),pattern:'topP',hide:plain,needs:'top'}),
    T('collar','카라','Collars',[190,390,220,160],{colors:two('top'),hide:plain,needs:'top'}),
    T('deco','장식','Details',[190,430,220,200],{colors:[['decoColor',['장식','Detail']]],hide:plain,needs:'top'}),
    T('bottom','하의','Bottoms',[140,540,320,260],{colors:two('bottom'),pattern:'bottomP',hide:{...calm,sock:0},zoom:'legs'}),
    T('tuck','넣어 입기','Tuck in',[150,480,300,240],{hide:calm,zoom:'body'}),
    T('outer','겉옷','Outerwear',[80,390,440,400],{colors:two('outer'),pattern:'outerP',hide:{...calm,outer:0},zoom:'wear'})]},
  {id:'feet',name:['신발','Shoes'],zoom:'feet',items:[
    T('sock','양말','Socks',[166,650,268,146],{colors:two('sock'),hide:{leg:0,buddy:0,top:0,bottom:0,outer:0,shoe:0},zoom:'legs'}),
    T('shoe','신발','Shoes',[166,664,268,132],{colors:two('shoe'),hide:{leg:0,buddy:0,top:0,bottom:0,outer:0}})]},
  {id:'extra',name:['소품','Extras'],zoom:'full',items:[
    extra('hat','모자','Hats',[70,-10,460,410],{hide:{...bareHead},zoom:'head'}),
    extra('pin','머리 장식','Head pieces',[90,20,420,360],{hide:{...still,buddy:0,hat:0},zoom:'head'}),
    extra('glasses','안경·마스크','Glasses & masks',[96,140,408,310],{hide:{...still,hat:0,buddy:0},zoom:'head'}),
    extra('neck','목','Neck',[160,380,280,230],{hide:plain,zoom:'body'}),
    extra('itemR','오른쪽 손','Right hand',[300,330,280,360],{hide:{...calm,tailway:1}}),
    extra('itemL','왼쪽 손','Left hand',[20,330,280,360],{hide:{...calm,tailway:0}}),
    extra('glove','장갑·팔찌','Gloves & cuffs',[366,500,150,130],{hide:{...calm,tailway:1}}),
    extra('bag','가방','Bags',[70,390,460,390],{hide:{...calm}}),
    extra('belt','허리','Waist',[150,520,300,220],{hide:calm,zoom:'body'}),
    extra('wing','날개·등','Wings & back',[-20,80,640,740],{hide:{...still,...free,bag:0,neck:0}}),
    extra('tdeco','꼬리 장식','Tail trinkets',[280,430,350,380],{hide:{...calm,tailway:0,tail:0}}),
    extra('buddy','친구','Friends',[-65,420,330,390],{hide:{...calm,tailway:0}})]},
  {id:'pose',name:['포즈','Pose'],zoom:'full',items:[
    T('arm','팔·손','Arms',[50,120,500,560],{hide:{wing:0,bag:0,buddy:0}}),
    T('leg','다리','Legs',[100,540,400,270],{hide:{buddy:0}}),
    T('tilt','고개','Head tilt',[60,60,480,420],{hide:{buddy:0,arm:0}}),
    T('tailway','꼬리 방향','Tail pose',whole,{hide:{buddy:0,wing:0}})]},
  {id:'stage',name:['무대','Stage'],zoom:'full',items:[
    T('scene','배경','Backdrops',null,{colors:two('scene')}),
    T('effect','효과','Effects',null,{colors:two('effect')}),
    T('frame','카드 테두리','Card frames',null,{colors:two('frame')}),
    T('formation','대형','Formation',null)]}
]
// Regions of the figure the stage can frame: center x, center y, height, least width.
export const ZOOMS = {head:[300,250,470,470],body:[300,560,400,440],wear:[300,590,470,470],legs:[300,690,310,400],feet:[300,725,190,330],full:null}
const open=look=>{ const s=SHOES[look.shoe]; return !!(s.none||s.bare||s.low) }
// Why a change might not show, with the slot to clear.
export function hidden(item, look) {
  if (item.needs==='top'&&!look.top) return {text:['상의를 먼저 골라 주세요','Pick a top first'],go:'wear/top'}
  if (item.key==='collar'&&(TOPS[look.top].hood||(TOPS[look.top].arm==='tube'&&look.collar&&![5,6,13].includes(look.collar)))) return {text:['이 상의에는 카라가 보이지 않아요','This top hides the collar'],go:'wear/top'}
  if (item.key==='crest'&&CRESTS[look.crest].f&&HATS[look.hat].covers) return {text:['모자에 눌려서 보이지 않아요','The hat presses this down'],clear:'hat',action:['모자 벗기','Take the hat off']}
  if (item.key==='toe'&&!open(look)) return {text:['신발을 신으면 손에만 보여요','With shoes on, only the hands show'],clear:'shoe',action:['신발 벗기','Take them off']}
  if (['top','sleeve','collar','deco'].includes(item.key)&&look.outer) return {text:['겉옷에 가려질 수 있어요','The outerwear may cover this'],clear:'outer',action:['겉옷 벗기','Take it off']}
  if (item.key==='bottom'&&TOPS[look.top].dress) return {text:layers(look.top,18)?['긴 바지는 원피스 밑에 입고, 다른 하의는 티셔츠와 입어요','Long pants go under the dress, other bottoms come with a tee']:['하의를 고르면 원피스를 티셔츠로 갈아입어요','Picking a bottom swaps the dress for a tee'],go:'wear/top'}
  if (item.key==='bottom'&&TOPS[look.top].suit) return {text:['하의를 고르면 우주복 대신 티셔츠를 입어요','Picking a bottom swaps the suit for a tee'],go:'wear/top'}
  if (item.key==='tuck'&&!tuckable(look)) return {text:['지금 옷차림은 넣어 입어도 똑같아요','Tucking in changes nothing with these clothes'],go:'wear/top'}
  if (item.key==='sock'&&look.sock&&SHOES[look.shoe].shaft?.[0]<=SOCKS[look.sock].t0+.05) return {text:['부츠에 가려져요','The boots cover this'],clear:'shoe',value:0,action:['부츠 벗기','Take them off']}
  if (item.key==='sock'&&SOCKS[look.sock].toes&&!open(look)) return {text:['발가락 색이 신발에 가려져요','The shoes cover the colorful toes'],clear:'shoe',value:0,action:['신발 벗기','Take them off']}
  if ((item.key==='itemR'||item.key==='itemL')&&look[item.key]&&handHidden(look,item.key)) return {text:['지금 포즈에서는 이 손이 가려져요','This pose hides the hand'],clear:'arm',action:['팔 내리기','Lower the arms']}
  if (item.key==='arm') for (const k of ['itemR','itemL']) if (inFace(look,k)) return {text:['손에 든 물건이 얼굴을 가려요','The prop covers the face'],clear:k,action:['내려놓기','Put it down']}
  if ((item.key==='itemR'||item.key==='itemL')&&inFace(look,item.key)) return {text:['이 포즈에서는 물건이 얼굴을 가려요','The prop covers the face in this pose'],clear:'arm',action:['팔 내리기','Lower the arms']}
  return null
}
// What else may lie on top of a part, tried one by one when it cannot be seen: [slot, value without it, text, action, where to go instead].
export const COVERS = [
  ['arm',0,['지금 포즈에 가려져요','This pose hides it'],['팔 내리기','Lower the arms']],
  ['outer',0,['겉옷에 가려져요','The outerwear covers this'],['겉옷 벗기','Take it off']],
  ['hat',0,['모자에 가려져요','The hat covers this'],['모자 벗기','Take the hat off']],
  ['glasses',0,['안경·마스크에 가려져요','The glasses or mask cover this'],['벗기','Take them off']],
  ['pin',0,['머리 장식에 가려져요','The head piece covers this'],['장식 빼기','Take it off']],
  ['bag',0,['가방에 가려져요','The bag covers this'],['가방 내려놓기','Put it down']],
  ['wing',0,['날개에 가려져요','The wings cover this'],['날개 떼기','Take them off']],
  ['itemR',0,['손에 든 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['itemL',0,['손에 든 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['neck',0,['목에 두른 것에 가려져요','The neckwear covers this'],['풀기','Take it off']],
  ['belt',0,['허리 장식에 가려져요','The belt covers this'],['풀기','Take it off']],
  ['buddy',0,['친구에게 가려져요','The friend is in the way'],['친구 보내기','Send the friend home']],
  ['glove',0,['장갑에 가려져요','The gloves cover this'],['장갑 벗기','Take them off']],
  ['tdeco',0,['꼬리 장식에 가려져요','The tail trinket covers this'],['장식 빼기','Take it off']],
  ['sleeve',2,['긴소매에 가려져요','The long sleeves cover this'],['반팔로 바꾸기','Wear short sleeves']],
  ['bottom',2,['하의에 가려져요','The bottom covers this'],null,'wear/bottom'],
  ['top',0,['지금 상의에 가려져요','The top covers this'],['상의 벗기','Take the top off']],
  ['shoe',0,['신발에 가려져요','The shoes cover this'],['신발 벗기','Take them off']],
  ['sock',0,['양말에 가려져요','The socks cover this'],['양말 벗기','Take them off']],
  ['eye',0,['지금 눈매에서는 보이지 않아요','These eyes hide it'],['눈 뜨기','Open the eyes']],
  ['crest',0,['볏에 가려져요','The crest covers this'],['볏 떼기','Take it off']]
]
