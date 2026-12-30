// How an idol stands on a stage and a card, and which paper pieces a look falls apart into.
import {cards} from '../studio/card.mjs'
import {prepare} from './backdrops.mjs'
import {doll} from './doll.mjs'
import {SCENES,EFFECTS,FRAMES} from './scene.mjs'

const LINES=[
  (i,c)=>[(i-(c-1)/2)*250,(i+(c%2?1:0))%2*132,1],
  (i,c)=>[(i-(c-1)/2)*300,0,1],
  (i,c)=>{ const d=Math.abs(i-(c-1)/2); return [(i-(c-1)/2)*250,Math.floor(d+.1)*74,1.06-d*.05] },
  (i,c)=>{ const back=c>4?2:c>2?1:0, front=c-back; return i<back?[(i-(back-1)/2)*300,240,1]:[(i-back-(front-1)/2)*300,0,1] },
  (i,c)=>[(i-(c-1)/2)*200,(i%2)*204,1]
]
// Shoes rest at y 818 and the tallest ears reach y -30, so that span is what has to fit above the floor line.
const figure={ground:818,tall:850,wide:[560,480],lines:LINES,face:[240,132],base:[214,-8,172,46],page:'Debut Closet · game.seorilabs.com',
  // The head is measured closer, as its parts are small.
  close:[130,-20,340,380],full:[-90,-50,780,960],near:item=>item.box[3]<=360&&item.box[1]<220}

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

export {sheet,pack,FORMATS} from '../studio/card.mjs'
export const {spots,compose,footOf,cardSvg,changed,cardPng,paperPng} = cards({doll,SCENES,EFFECTS,FRAMES,figure,pieces,prepare})
