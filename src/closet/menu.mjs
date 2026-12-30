// The parts catalogue: which list each sub-tab shows, its colors, how thumbnails are cropped and what the stage zooms to.
import {LOOK,SET,EXTRAS,handHidden,inFace} from './look.mjs'
import {TOPS,SHOES,SOCKS,tuckable,layers} from './wear.mjs'
import {HATS,PINS} from './extras.mjs'
import {BACKS,TOPS_HAIR} from './hair.mjs'
import {doll} from './doll.mjs'
import {compose} from './card.mjs'
import {SKINS,HAIRS,EYES,LIPS,PALETTE} from './color.mjs'

const calm={outer:0,neck:0,itemR:0,itemL:0,bag:0,arm:0,tilt:0}, dressed={...calm,back:0,side:0,wing:0}, still={arm:0,leg:0,tilt:0}
const A=['색 1','Color 1'], B=['색 2','Color 2']
// box: thumbnail crop in figure units; hide: slots cleared in thumbnails so the part itself is visible
const T = (key,ko,en,box,o={}) => ({key,name:[ko,en],box,list:(LOOK[key]??SET[key])[0],colors:[],hide:{},...o})
const two = k => [[k+'A',A],[k+'B',B]]
const extra = (key,ko,en,box,o={}) => T(key,ko,en,box,{colors:two(key),hide:{...still},...o})
const bareHead={hat:0,ears:0,pin:0,glasses:0,tilt:0}
const face=[184,176,232,184]
export const TABS = [
  {id:'face',name:['얼굴','Face'],zoom:'head',items:[
    T('face','얼굴형','Face',[170,150,260,230],{hide:bareHead,colors:[['skin',['피부','Skin'],SKINS]]}),
    T('eye','눈매','Eyes',face,{hide:bareHead,colors:[['eyeR',['두 눈','Both eyes'],EYES,['eyeR','eyeL']],['eyeL',['한쪽만','One eye'],EYES]]}),
    T('iris','눈동자','Iris',[212,196,84,84],{hide:bareHead,colors:[['eyeR',['두 눈','Both eyes'],EYES,['eyeR','eyeL']],['eyeL',['한쪽만','One eye'],EYES]]}),
    T('lash','속눈썹','Lashes',[204,190,100,100],{hide:bareHead,colors:[['lashColor',['속눈썹','Lashes']]]}),
    T('brow','눈썹','Brows',face,{hide:{...bareHead,bangs:0,side:0},colors:[['browColor',['눈썹','Brows'],HAIRS]]}),
    T('nose','코','Nose',[240,230,120,96],{hide:bareHead}),
    T('mouth','입','Mouth',[236,266,128,96],{hide:{...bareHead,neck:0},colors:[['lip',['입술','Lips'],LIPS]]}),
    T('cheek','볼','Cheeks',face,{hide:bareHead,colors:[['blush',['볼','Blush'],['#ffc2cf','#ff9fbe','#ff5f94','#ffa77f','#ff7a45','#e8788a','#b9a2ff','#dd8df5']]]}),
    T('shadow','눈화장','Eye make-up',face,{hide:bareHead,colors:[['shadowColor',['눈화장','Make-up']]]}),
    T('mark','점·스티커','Marks',face,{hide:bareHead,colors:[['markColor',['스티커','Sticker']]]})]},
  {id:'hair',name:['헤어','Hair'],zoom:'head',items:[
    T('bangs','앞머리','Bangs',[164,56,272,272],{hide:bareHead,hair:1}),
    T('side','옆머리','Sides',[150,130,300,330],{hide:{...bareHead,...calm},hair:1}),
    T('back','뒷머리','Back',[20,20,560,680],{hide:{...bareHead,...calm,wing:0},hair:1,zoom:'full'}),
    T('hairTop','정수리','Crown',[170,10,260,220],{hide:bareHead,hair:1}),
    T('dye','염색','Dye',[60,40,480,600],{hide:{...bareHead,...calm,wing:0},hair:1,zoom:'full'})]},
  {id:'wear',name:['옷','Clothes'],zoom:'body',items:[
    {key:'set',name:['세트','Outfits'],box:[110,330,380,540],custom:'outfit',colors:[],hide:{arm:0,tilt:0,itemR:0,itemL:0,wing:0,bag:0,back:0,side:0},zoom:'full'},
    {key:'color',name:['컬러 조합','Color sets'],box:[110,330,380,540],custom:'scheme',colors:[],hide:{arm:0,tilt:0,wing:0,back:0,side:0},zoom:'full'},
    T('top','상의·원피스','Tops & dresses',[120,340,360,400],{colors:two('top'),pattern:'topP',hide:dressed,zoom:'wear'}),
    T('sleeve','소매','Sleeves',[120,350,360,270],{colors:two('top'),pattern:'topP',hide:dressed,needs:'top'}),
    T('collar','카라','Collars',[212,330,176,150],{colors:two('top'),hide:dressed,needs:'top'}),
    T('deco','장식','Details',[214,372,172,150],{colors:[['decoColor',['장식','Detail']]],hide:dressed,needs:'top'}),
    T('bottom','하의','Bottoms',[160,480,280,370],{colors:two('bottom'),pattern:'bottomP',hide:{...dressed,sock:0},zoom:'legs'}),
    T('tuck','넣어 입기','Tuck in',[170,430,260,210],{hide:dressed,zoom:'body'}),
    T('outer','겉옷','Outerwear',[110,330,380,440],{colors:two('outer'),pattern:'outerP',hide:{...dressed,outer:0},zoom:'wear'})]},
  {id:'feet',name:['신발','Shoes'],zoom:'feet',items:[
    T('sock','양말','Socks',[200,590,200,260],{colors:two('sock'),hide:{leg:0},zoom:'legs'}),
    T('shoe','신발','Shoes',[210,696,180,160],{colors:two('shoe'),hide:{leg:0}})]},
  {id:'extra',name:['소품','Extras'],zoom:'full',items:[
    extra('hat','모자','Hats',[150,-10,300,280],{hide:{...bareHead},zoom:'head'}),
    extra('pin','머리 장식','Hair pins',[150,20,300,280],{hide:{hat:0,ears:0,tilt:0},zoom:'head'}),
    extra('ears','귀·뿔','Ears & horns',[140,-20,320,280],{hide:{hat:0,pin:0,tilt:0},zoom:'head'}),
    extra('glasses','안경·마스크','Glasses & masks',[184,170,232,184],{hide:{tilt:0,hat:0},zoom:'head'}),
    extra('earring','귀걸이','Earrings',[160,190,280,180],{hide:{tilt:0,side:7,hat:0},zoom:'head'}),
    extra('neck','목','Neck',[190,320,220,230],{hide:{outer:0,back:0,side:0,...still}}),
    extra('itemR','오른쪽 손','Right hand',[284,330,240,300],{hide:{...still,outer:0,bag:0,back:0,side:0,wing:0}}),
    extra('itemL','왼쪽 손','Left hand',[76,330,240,300],{hide:{...still,outer:0,bag:0,back:0,side:0,wing:0}}),
    extra('glove','장갑·팔찌','Gloves & cuffs',[120,370,360,260],{hide:{...still,outer:0,itemR:0,itemL:0,back:0,side:0}}),
    extra('bag','가방','Bags',[90,340,420,330],{hide:{...still,itemR:0,itemL:0,back:0,side:0}}),
    extra('belt','허리','Waist',[190,440,220,190],{hide:dressed,zoom:'body'}),
    extra('wing','날개·등','Wings & back',[-10,150,620,620],{hide:{...still,itemR:0,itemL:0,bag:0,back:0,side:0}}),
    extra('tail','꼬리','Tails',[60,420,480,420],{hide:{...still,itemR:0,itemL:0}})]},
  {id:'pose',name:['포즈','Pose'],zoom:'full',items:[
    T('arm','팔·손','Arms',[70,80,460,520],{hide:{wing:0,back:0,side:0,bag:0}}),
    T('leg','다리','Legs',[140,560,320,310]),
    T('tilt','고개','Head tilt',[130,40,340,360])]},
  {id:'stage',name:['무대','Stage'],zoom:'full',items:[
    T('scene','배경','Backdrops',null,{colors:two('scene')}),
    T('effect','효과','Effects',null,{colors:two('effect')}),
    T('frame','카드 테두리','Card frames',null,{colors:two('frame')}),
    T('formation','대형','Formation',null)]}
]
const HAIR_COLORS=[['hairA',['머리색','Hair'],HAIRS],['hairB',['염색','Dye'],HAIRS],['hairTie',['머리끈','Hair tie']]]
// Whether a slot changes the picture as things are now, so the panel never offers a control that does nothing.
export function matters(show, keys, [x,y]=['#123456','#c0ffee']) {
  const stage=keys[0] in show.set, draw=v=>{ const patch=Object.fromEntries(keys.map(k=>[k,v]))
    return stage?compose({...show,set:{...show.set,...patch}},{w:648,h:1001,id:'m',frame:true}).svg:doll({...show.members[show.at].look,...patch},{id:'m'}) }
  return draw(x)!==draw(y)
}
export const colorsOf = (item,show) => { const list=item.hair?HAIR_COLORS:item.colors; return show?list.filter(c=>matters(show,c[3]??[c[0]])):list }
export const swatches = c => c[2]??PALETTE
// Regions of the figure the stage can frame: center x, center y, height, least width.
export const ZOOMS = {head:[300,214,350,330],body:[300,470,330,330],wear:[300,570,540,400],legs:[300,680,430,300],feet:[300,760,230,260],full:null}
// Why a change might not show, with the slot to clear.
export function hidden(item, look) {
  if (item.needs==='top'&&!look.top) return {text:['상의를 먼저 골라 주세요','Pick a top first'],go:'wear/top'}
  if (item.key==='collar'&&(TOPS[look.top].hood||(TOPS[look.top].arm==='tube'&&look.collar&&![5,6,13].includes(look.collar)))) return {text:['이 상의에는 카라가 보이지 않아요','This top hides the collar'],go:'wear/top'}
  if (item.key==='hairTop'&&TOPS_HAIR[look.hairTop].up) {
    if (HATS[look.hat].cap) return {text:['모자에 눌려서 보이지 않아요','The hat presses this down'],clear:'hat',action:['모자 벗기','Take the hat off']}
    if (PINS[look.pin].cap) return {text:['두건에 눌려서 보이지 않아요','The bandana presses this down'],clear:'pin',action:['두건 벗기','Take it off']}
  }
  if (item.key==='back'&&BACKS[look.back].up&&HATS[look.hat].cap) return {text:['묶은 머리가 모자에 눌려서 보이지 않아요','The hat presses the bun down'],clear:'hat',action:['모자 벗기','Take the hat off']}
  if (['top','sleeve','collar','deco'].includes(item.key)&&look.outer) return {text:['겉옷에 가려질 수 있어요','The outerwear may cover this'],clear:'outer',action:['겉옷 벗기','Take it off']}
  if (item.key==='bottom'&&TOPS[look.top].dress) return {text:layers(look.top,19)?['긴 바지는 원피스 밑에 입고, 다른 하의는 티셔츠와 입어요','Long pants go under the dress, other bottoms come with a tee']:['하의를 고르면 원피스를 티셔츠로 갈아입어요','Picking a bottom swaps the dress for a tee'],clear:'top',action:['원피스 벗기','Take it off']}
  if (item.key==='tuck'&&!tuckable(look)) return {text:['지금 옷차림은 넣어 입어도 똑같아요','Tucking in changes nothing with these clothes'],go:'wear/top'}
  if (item.key==='sock'&&look.sock&&SHOES[look.shoe].shaft?.[0]<=SOCKS[look.sock].t0+.05) return {text:['부츠에 가려져요','The boots cover this'],clear:'shoe',value:0,action:['부츠 벗기','Take them off']}
  if ((item.key==='itemR'||item.key==='itemL')&&look[item.key]&&handHidden(look,item.key)) return {text:['지금 포즈에서는 이 손이 가려져요','This pose hides the hand'],clear:'arm',action:['팔 내리기','Lower the arms']}
  if (item.key==='arm') for (const k of ['itemR','itemL']) if (inFace(look,k)) return {text:['손에 든 물건이 얼굴을 가려요','The prop covers the face'],clear:k,action:['내려놓기','Put it down']}
  if ((item.key==='itemR'||item.key==='itemL')&&inFace(look,item.key)) return {text:['이 포즈에서는 물건이 얼굴을 가려요','The prop covers the face in this pose'],clear:'arm',action:['팔 내리기','Lower the arms']}
  if (item.key==='earring'&&look.side&&look.side!==7) return {text:['옆머리에 가려질 수 있어요','The side hair may cover this'],clear:'side',action:['옆머리 넘기기','Tuck it back'],value:7}
  return null
}
export const EXTRA_KEYS=Object.keys(EXTRAS)
