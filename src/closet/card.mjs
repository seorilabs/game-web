// The camera pointed at a Debut Closet member, and how that member comes apart into paper doll pieces.
import {camera} from './camera.mjs'
import {doll} from './doll.mjs'
import {SCENES,EFFECTS,FRAMES} from './scene.mjs'
export {sheet,picture,pack,FORMATS} from './camera.mjs'

const off=(look,keys)=>({...look,...Object.fromEntries(keys.map(k=>[k,0]))})
const HEADWEAR=['hat','pin','ears','glasses'], BACK=['wing','tail'], HAND=['itemR','itemL','bag'], NECK=['neck','belt'], TINY=['earring','glove']
export function pieces(look) {
  const plain={...look,arm:0,leg:0,tilt:0}, all=[...HEADWEAR,...BACK,...HAND,...NECK,...TINY], keep=g=>off(plain,all.filter(k=>!g.includes(k)))
  const some=g=>g.some(k=>look[k])
  return [
    // Earrings and gloves are too small to cut out, so they are printed on the body.
    {key:'body',look:{...off(plain,all.filter(k=>!TINY.includes(k))),top:0,bottom:0,outer:0,sock:0,shoe:0},parts:['body','hair','shoes','extra']},
    look.top&&{key:'top',look:plain,parts:['top']},
    look.bottom&&{key:'bottom',look:plain,parts:['bottom']},
    look.outer&&{key:'outer',look:plain,parts:['outer']},
    (look.shoe||look.sock)&&{key:'shoes',look:plain,parts:['shoes']},
    ...[HEADWEAR,BACK,HAND,NECK].map((g,i)=>some(g)&&{key:['head','back','hand','neck'][i],look:keep(g),parts:['extra']})
  ].filter(Boolean)
}
export const {spots,compose,footOf,cardSvg,changed,cardPng,paperPng} = camera({doll,SCENES,EFFECTS,FRAMES,pieces,credit:'Debut Closet · game.seorilabs.com',
  size:{ground:818,tall:850,alone:560,each:480,gap:1,face:[240,132],near:[130,-20,340,380,360],stand:[214,172]}})
