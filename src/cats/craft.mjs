// Small pieces that accessories and clothes are built from.
import {shape,star} from '../closet/shape.mjs'
import {line,lite} from '../closet/color.mjs'
export {GOLD,INK,X,none,pearl} from '../closet/items.mjs'

export const SILVER='#d5d9e6'
export const gem=(x,y,r,c)=>shape(star(x,y,r,.72,4),c,line(c),1.6)+shape(star(x-r*.12,y-r*.15,r*.42,.7,4),lite(c,.65))
