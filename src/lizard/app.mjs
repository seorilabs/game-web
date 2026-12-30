// Lizard Closet: geckos, dragons and chameleons in clothes. This file only says what the shared studio should open with.
import {studio} from '../closet/studio.mjs'
import {doll} from './doll.mjs'
import {PATTERNS,SCENES} from './scene.mjs'
import * as menu from './menu.mjs'
import * as look from './look.mjs'
import * as card from './card.mjs'
import {OUTFITS,CONCEPTS,COLLECTIONS as collections,conceptOf} from './sets.mjs'
import {WORDS as words} from './words.mjs'

studio({
  ...menu,...look,...card,id:'lizard-closet',words,doll,PATTERNS,SCENES,OUTFITS,CONCEPTS,conceptOf,covers:menu.COVERS,collections,
  store:{prefix:'seori:lizard:',concepts:CONCEPTS,freshShow:look.freshShow,cleanShow:look.cleanShow,cleanLook:look.cleanLook},
  subs:{body:'coat',face:'eye',wear:'set',feet:'shoe',extra:'hat',pose:'arm',stage:'scene'},newcomer:['body','face','extra','pose'],
  figure:{
    portrait:[92,92,416],plain:{tilt:0,arm:0,itemR:0,itemL:0,wing:0,buddy:0},arrow:20,shelf:'10 10',mark:'#1f7a4d',
    // The tail swings to one side and a friend stands on the other, so the low part of the figure is wide.
    inside:(x,y)=>y>60&&y<820&&(Math.abs(x-300)<190||(y>520&&x>40&&x<570)),
    part:(x,y,l)=>{ const wide=Math.abs(x-300), tail=l.tailway===1||l.tailway===4?-1:1
      if (y<440) return y<172?'extra/hat':y<305?'face/eye':'face/mouth'
      if (wide>135) return (x-300)*tail>0?'body/tail':l.buddy?'extra/buddy':'body/coat'
      return y<580?'wear/top':y<702?(l.bottom||!l.top?'wear/bottom':'wear/top'):'feet/shoe' }
  }
})
