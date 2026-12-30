// The camera pointed at a lizard, and how that lizard comes apart into paper doll pieces.
import {camera} from '../closet/camera.mjs'
import {doll} from './doll.mjs'
import {SCENES,EFFECTS,FRAMES} from './scene.mjs'
export {sheet,picture,pack,FORMATS} from '../closet/camera.mjs'

const off=(look,keys)=>({...look,...Object.fromEntries(keys.map(k=>[k,0]))})
const HEADWEAR=['hat','pin','glasses'], BACK=['wing'], HAND=['itemR','itemL','bag'], NECK=['neck','belt'], TINY=['glove','tdeco'], FRIEND=['buddy']
export function pieces(look) {
  // Arms held out and the tail to one side, so clothes with paper tabs can go on.
  const plain={...look,arm:0,leg:0,tilt:0}, all=[...HEADWEAR,...BACK,...HAND,...NECK,...TINY,...FRIEND], keep=g=>off(plain,all.filter(k=>!g.includes(k)))
  const some=g=>g.some(k=>look[k])
  return [
    // Bracelets and tail trinkets are too small to cut out, so they are printed on the body.
    {key:'body',look:{...off(plain,all.filter(k=>!TINY.includes(k))),top:0,bottom:0,outer:0,sock:0,shoe:0},parts:['body','face','shoes','extra']},
    look.top&&{key:'top',look:plain,parts:['top']},
    look.bottom&&{key:'bottom',look:plain,parts:['bottom']},
    look.outer&&{key:'outer',look:plain,parts:['outer']},
    (look.shoe||look.sock)&&{key:'shoes',look:plain,parts:['shoes']},
    ...[HEADWEAR,BACK,HAND,NECK,FRIEND].map((g,i)=>some(g)&&{key:['head','back','hand','neck','friend'][i],look:keep(g),parts:['extra']})
  ].filter(Boolean)
}
export const {spots,compose,footOf,cardSvg,changed,cardPng,paperPng} = camera({doll,SCENES,EFFECTS,FRAMES,pieces,credit:'Lizard Closet · game.seorilabs.com',
  size:{ground:786,tall:800,alone:640,each:620,gap:1.36,back:.7,face:[300,190],near:[70,-20,460,500,440],stand:[196,208]}})
