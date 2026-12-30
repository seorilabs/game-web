// The parts catalogue: which list each sub-tab shows, its colors, how thumbnails are cropped and what the stage zooms to.
import {LOOK,SET,EXTRAS,handHidden,behindHead,inFace} from './look.mjs'
import {TOPS,BOTTOMS,isSuit,isDress} from './wear.mjs'
import {HATS,PINS} from './extras.mjs'
import {TAILS} from './body.mjs'
import {FURS} from './face.mjs'
import {doll,lowered} from './doll.mjs'
import {compose} from './card.mjs'
import {BREEDS} from './breeds.mjs'
import {COATS,EYES,NOSES,PALETTE} from './color.mjs'

const still={arm:0,leg:0,tilt:0,build:0}, calm={...still,itemR:0,itemL:0,bag:0,neck:0,seat:0,pal:0,glove:0}, plain={...calm,outer:0,wing:0}
const A=['색 1','Color 1'], B=['색 2','Color 2']
// box: thumbnail crop in figure units, square or 3:4 for the whole cat (see cats.css); hide: slots cleared in thumbnails so the part itself is visible
const T = (key,ko,en,box,o={}) => ({key,name:[ko,en],box,list:(LOOK[key]??SET[key])[0],colors:[],hide:{},...o})
const two = k => [[k+'A',A],[k+'B',B]]
const extra = (key,ko,en,box,o={}) => T(key,ko,en,box,{colors:two(key),hide:{...still},...o})
const bareHead={...still,hat:0,pin:0,glasses:0}, headOff={...bareHead,itemR:0,itemL:0}
const FUR=[['furA',['바탕 털','Main fur'],COATS],['furB',['무늬','Markings'],COATS],['furC',['무늬 2','Second marking'],COATS],['whiteA',['흰 부분','White parts'],COATS],['beans',['젤리','Toe beans'],NOSES]]
const PELT=[96,22,408,408], FACE=[185,125,230,230], WHOLE=[36,8,528,704]
const twoEyes=[['eyeR',['두 눈','Both eyes'],EYES,['eyeR','eyeL']],['eyeL',['한쪽만','One eye'],EYES]]
export const TABS = [
  {id:'cat',name:['고양이','Cat'],zoom:'full',items:[
    {key:'breed',name:['품종','Breeds'],box:WHOLE,custom:'preset',list:BREEDS,colors:FUR,hide:{arm:0,leg:0,tilt:0,itemR:0,itemL:0,wing:0,bag:0,seat:0,pal:0,top:0,bottom:0,outer:0,sock:0,shoe:0,hat:0,pin:0,glasses:0,glove:0}},
    T('coat','털 무늬','Coats',WHOLE,{colors:FUR,hide:{...plain,...headOff,top:0,bottom:0,sock:0,shoe:0}}),
    T('white','흰 털','White fur',[105,110,390,520],{colors:FUR,hide:{...plain,...headOff,top:0,bottom:0}}),
    T('mitt','양말 무늬','Mitts',[120,370,360,360],{colors:FUR,hide:{...plain,arm:6,top:0,bottom:0,sock:0,shoe:0},zoom:'body'}),
    T('ear','귀','Ears',PELT,{colors:FUR,hide:headOff,zoom:'head'}),
    T('tail','꼬리','Tails',[240,370,390,390],{colors:FUR,hide:{...still,wing:0,bag:0,seat:0,charm:0,itemR:0},zoom:'body'}),
    T('fur','털 길이','Fur length',[90,90,420,420],{colors:FUR,hide:{...plain,...headOff,top:0},zoom:'head'}),
    T('build','체형','Build',WHOLE,{hide:{arm:0,leg:0,tilt:0,wing:0,seat:0,pal:0,itemR:0,itemL:0,top:0,bottom:0,outer:0,bag:0}}),
    T('tuft','앞머리','Tufts',[150,10,300,300],{colors:[['tuftA',['머리털','Tuft'],COATS],['tuftB',['끈','Tie']]],hide:headOff,zoom:'head'})]},
  {id:'face',name:['얼굴','Face'],zoom:'head',items:[
    T('head','얼굴형','Face',[120,60,360,360],{colors:FUR,hide:headOff}),
    T('eye','눈매','Eyes',FACE,{hide:bareHead,colors:twoEyes}),
    T('iris','눈동자','Pupils',[186,190,104,104],{hide:{...bareHead,eye:0},colors:twoEyes}),
    T('lash','속눈썹','Lashes',FACE,{hide:bareHead,colors:[['lashA',['속눈썹','Lashes']]]}),
    T('brow','눈썹','Brows',[185,110,230,230],{hide:{...bareHead,tuft:0},colors:[['browA',['눈썹','Brows'],COATS]]}),
    T('nose','코','Nose',[250,240,100,100],{hide:bareHead,colors:[['noseA',['코','Nose'],NOSES]]}),
    T('mouth','입','Mouth',[235,255,130,130],{hide:{...bareHead,neck:0},colors:[['tongue',['혀','Tongue'],['#ff8fa3','#f0607a','#c64a6a','#b98ad8','#6fa8c9']]]}),
    T('whisker','수염','Whiskers',[120,110,360,360],{hide:headOff,colors:[['whiskerA',['수염','Whiskers'],COATS]]}),
    T('cheek','볼','Cheeks',[148,128,304,304],{hide:bareHead,colors:[['blush',['볼','Blush'],['#ffc2cf','#ff9fae','#ff5f94','#ffa77f','#ff7a45','#e8788a','#b9a2ff','#dd8df5']]]}),
    T('mark','점·스티커','Marks',[160,90,280,280],{hide:{...bareHead,tuft:0},colors:[['markA',['스티커','Sticker']]]})]},
  {id:'wear',name:['옷','Clothes'],zoom:'body',items:[
    {key:'set',name:['세트','Outfits'],box:[30,-12,540,720],custom:'outfit',colors:[],hide:{arm:0,leg:0,tilt:0,build:0,itemR:0,itemL:0,wing:0,bag:0,seat:0,pal:0,pin:0,glasses:0,glove:0},zoom:'full'},
    {key:'color',name:['컬러 조합','Color sets'],box:[30,-12,540,720],custom:'scheme',colors:[],hide:{arm:0,leg:0,tilt:0,build:0,wing:0,seat:0},zoom:'full'},
    T('top','상의·원피스','Tops & dresses',[115,330,370,370],{colors:two('top'),pattern:'topP',hide:{...plain,charm:0}}),
    T('sleeve','소매','Sleeves',[140,325,320,320],{colors:two('top'),pattern:'topP',hide:plain,needs:'top'}),
    T('collar','카라','Collars',[195,300,210,210],{colors:two('top'),hide:plain,needs:'top'}),
    T('deco','장식','Details',[200,350,200,200],{colors:[['decoColor',['장식','Detail']]],hide:plain,needs:'top'}),
    T('bottom','하의','Bottoms',[150,430,300,300],{colors:two('bottom'),pattern:'bottomP',hide:{...plain,sock:0},zoom:'legs'}),
    T('outer','겉옷','Outerwear',[110,325,380,380],{colors:two('outer'),pattern:'outerP',hide:{...plain}})]},
  {id:'feet',name:['신발','Shoes'],zoom:'feet',items:[
    T('sock','양말','Socks',[185,485,230,230],{colors:two('sock'),hide:{leg:0,build:0,seat:0,pal:0,shoe:0},zoom:'legs'}),
    T('shoe','신발','Shoes',[190,500,220,220],{colors:two('shoe'),hide:{leg:0,build:0,seat:0,pal:0}})]},
  {id:'extra',name:['소품','Extras'],zoom:'full',items:[
    extra('hat','모자','Hats',[88,-54,424,424],{hide:{...bareHead,itemR:0,itemL:0},zoom:'head'}),
    extra('pin','머리 장식','Head pins',[110,10,380,380],{hide:{...bareHead,itemR:0,itemL:0},zoom:'head'}),
    extra('glasses','안경·마스크','Glasses & masks',[150,90,300,300],{hide:{...bareHead},zoom:'head'}),
    extra('neck','목','Neck',[170,290,260,260],{hide:{...plain},zoom:'body'}),
    extra('itemR','오른쪽 앞발','Right paw',[355,190,240,240],{hide:{...plain,arm:7,itemL:0}}),
    extra('itemL','왼쪽 앞발','Left paw',[20,230,260,260],{hide:{...plain,arm:12,itemR:0}}),
    extra('glove','장갑·팔찌','Mitts & cuffs',[130,330,340,340],{hide:{...plain,arm:6},zoom:'body'}),
    extra('bag','가방·튜브','Bags & floats',[90,310,420,420],{hide:{...still,itemR:0,itemL:0,seat:0,wing:0}}),
    extra('wing','날개·등','Wings & back',[-20,100,640,640],{hide:{...still,itemR:0,itemL:0,bag:0,seat:0}}),
    extra('charm','꼬리 장식','Tail charms',[290,360,310,310],{hide:{...still,wing:0,bag:0,seat:0,itemR:0}}),
    extra('pal','친구','Friends',[12,500,220,220],{hide:{...still,seat:0}}),
    extra('seat','앉는 곳','Seats',[60,250,480,480],{hide:{arm:0,leg:0,tilt:0,build:0,wing:0,pal:0,bag:0}})]},
  {id:'pose',name:['포즈','Pose'],zoom:'full',items:[
    T('arm','앞발','Front paws',[60,110,480,480],{hide:{wing:0,bag:0,seat:0,build:0,leg:0}}),
    T('leg','뒷발','Back paws',[150,440,300,300],{hide:{seat:0,pal:0,build:0}}),
    T('tilt','고개','Head tilt',[80,-10,440,440],{hide:{build:0,leg:0}})]},
  {id:'stage',name:['방','Room'],zoom:'full',items:[
    T('scene','배경','Places',null,{colors:two('scene')}),
    T('effect','효과','Effects',null,{colors:two('effect')}),
    T('frame','카드 테두리','Card frames',null,{colors:two('frame')}),
    T('formation','자리','Places to stand',null)]}
]
// Whether a slot changes the picture as things are now, so the panel never offers a control that does nothing.
export function matters(show, keys, [x,y]=['#123456','#c0ffee']) {
  const stage=keys[0] in show.set, draw=v=>{ const patch=Object.fromEntries(keys.map(k=>[k,v]))
    return stage?compose({...show,set:{...show.set,...patch}},{w:648,h:1001,id:'m',frame:true}).svg:doll({...show.members[show.at].look,...patch},{id:'m'}) }
  return draw(x)!==draw(y)
}
export const colorsOf = (item,show) => show?item.colors.filter(c=>matters(show,c[3]??[c[0]])):item.colors
export const swatches = c => c[2]??PALETTE
// Regions of the figure the stage can frame: center x, center y, height, least width. A small cat's head sits lower.
export const ZOOMS = {head:l=>[300,214+lowered(l),400,390],body:[300,500,380,380],legs:[300,590,300,320],feet:[300,640,220,280],full:null}
// Why a change might not show, with the slot to clear.
export function hidden(item, look) {
  const dressy=isDress(look)||isSuit(look)
  if (item.needs==='top'&&!look.top) return {text:['상의를 먼저 골라 주세요','Pick a top first'],go:'wear/top'}
  if (item.key==='sleeve'&&TOPS[look.top].arm===0) return {text:['이 상의는 소매가 없는 옷이에요','This top has no sleeves'],go:'wear/top'}
  if (item.key==='collar'&&TOPS[look.top].hood) return {text:['이 상의에는 카라가 보이지 않아요','This top hides the collar'],go:'wear/top'}
  if (item.key==='collar'&&FURS[look.fur].mane) return {text:['갈기에 가려질 수 있어요','The mane may cover this'],clear:'fur',action:['짧은 털로','Use short fur']}
  if (item.key==='ear'&&HATS[look.hat].ears===0) return {text:['후드가 귀를 덮고 있어요','The hood covers the ears'],clear:'hat',action:['후드 벗기','Take the hood off']}
  if (item.key==='tuft'&&look.tuft) {
    if (HATS[look.hat].cap) return {text:['모자에 눌려서 보이지 않아요','The hat presses this down'],clear:'hat',action:['모자 벗기','Take the hat off']}
    if (PINS[look.pin].cap) return {text:['두건에 눌려서 보이지 않아요','The bandana presses this down'],clear:'pin',action:['두건 벗기','Take it off']}
  }
  if (item.key==='charm'&&!TAILS[look.tail].p) return {text:['꼬리가 있어야 달 수 있어요','It needs a tail to hang on'],go:'cat/tail'}
  if (['top','sleeve','collar','deco'].includes(item.key)&&look.outer) return {text:['겉옷에 가려질 수 있어요','The outerwear may cover this'],clear:'outer',action:['겉옷 벗기','Take it off']}
  if (item.key==='bottom'&&dressy) return {text:['하의를 고르면 티셔츠로 갈아입어요','Picking a bottom swaps this for a tee'],clear:'top',action:['지금 옷 벗기','Take it off']}
  if (item.key==='sock'&&look.sock&&look.bottom&&!BOTTOMS[look.bottom].skirt&&!BOTTOMS[look.bottom].slim) return {text:['바지에 가려질 수 있어요','The trousers may cover this'],clear:'bottom',action:['바지 벗기','Take them off']}
  if ((item.key==='itemR'||item.key==='itemL')&&look[item.key]&&handHidden(look,item.key)) return {text:['지금 포즈에서는 이 앞발이 가려져요','This pose hides the paw'],clear:'arm',action:['앞발 내리기','Lower the paws']}
  if ((item.key==='itemR'||item.key==='itemL')&&behindHead(look,item.key)) return {text:['이 포즈에서는 물건이 머리 뒤로 가려져요','In this pose the prop is behind the head'],clear:'arm',action:['앞발 내리기','Lower the paws']}
  if (item.key==='color'&&!look.top&&!look.bottom&&!look.outer) return {text:['옷을 입으면 색이 옷에도 들어가요','Dress the cat and the clothes take the colors too'],go:'wear/top'}
  if (item.key==='arm') for (const k of ['itemR','itemL']) if (inFace(look,k)) return {text:['들고 있는 물건이 얼굴을 가려요','The prop covers the face'],clear:k,action:['내려놓기','Put it down']}
  if ((item.key==='itemR'||item.key==='itemL')&&inFace(look,item.key)) return {text:['이 포즈에서는 물건이 얼굴을 가려요','The prop covers the face in this pose'],clear:'arm',action:['앞발 내리기','Lower the paws']}
  return null
}
export const EXTRA_KEYS=Object.keys(EXTRAS)
