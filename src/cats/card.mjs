// How a cat stands in a room and on a card, and which paper pieces a look falls apart into.
import {camera} from '../closet/camera.mjs'
import {doll} from './doll.mjs'
import {SCENES,EFFECTS,FRAMES} from './scene.mjs'

const LINES=[
  (i,c)=>[(i-(c-1)/2)*280,(i+(c%2?1:0))%2*150,1],
  (i,c)=>[(i-(c-1)/2)*350,0,1],
  (i,c)=>{ const d=Math.abs(i-(c-1)/2); return [(i-(c-1)/2)*290,Math.floor(d+.1)*84,1.06-d*.05] },
  (i,c)=>{ const back=c>4?2:c>2?1:0, front=c-back; return i<back?[(i-(back-1)/2)*350,280,1]:[(i-back-(front-1)/2)*350,0,1] },
  (i,c)=>[(i-(c-1)/2)*225,(i%2)*210,1]
]
const off=(look,keys)=>({...look,...Object.fromEntries(keys.map(k=>[k,0]))})
const HEADWEAR=['hat','pin','glasses'], BACK=['wing'], HAND=['itemR','itemL','bag'], NECK=['neck'], SEAT=['seat'], PAL=['pal'], TINY=['glove','charm']
export function pieces(look) {
  const plain={...look,arm:0,leg:0,tilt:0}, all=[...HEADWEAR,...BACK,...HAND,...NECK,...SEAT,...PAL,...TINY], keep=g=>off(plain,all.filter(k=>!g.includes(k)))
  const some=g=>g.some(k=>look[k])
  return [
    // Cuffs and tail charms are too small to cut out, so they are printed on the body.
    {key:'body',look:{...off(plain,all.filter(k=>!TINY.includes(k))),top:0,bottom:0,outer:0,sock:0,shoe:0},parts:['body','extra']},
    look.top&&{key:'top',look:plain,parts:['top']},
    look.bottom&&{key:'bottom',look:plain,parts:['bottom']},
    look.outer&&{key:'outer',look:plain,parts:['outer']},
    (look.shoe||look.sock)&&{key:'shoes',look:plain,parts:['shoes']},
    ...[HEADWEAR,BACK,HAND,NECK,SEAT,PAL].map((g,i)=>some(g)&&{key:['head','back','hand','neck','seat','pal'][i],look:keep(g),parts:['extra']})
  ].filter(Boolean)
}

export {sheet,pack,FORMATS} from '../closet/camera.mjs'
// Paws rest at y 694 and the tallest hats reach y -50. A friend or a seat goes below the floor line, and a tail to the side, so pictures keep room for them.
// The head is measured closer, as its parts are small.
export const {spots,compose,footOf,cardSvg,changed,cardPng,paperPng} = camera({doll,SCENES,EFFECTS,FRAMES,pieces,credit:'Cat Atelier · game.seorilabs.com',
  size:{ground:700,tall:750,alone:600,each:620,cut:.9,gap:1,lines:LINES,face:[238,160],near:[88,-60,424,470,424],stand:[214,172]}})
