// Debut Closet: idols on a stage. This file only says what the shared studio should open with.
import {studio} from './studio.mjs'
import {doll} from './doll.mjs'
import {PATTERNS} from './fabric.mjs'
import {collections} from './backdrops.mjs'
import {SCENES} from './scene.mjs'
import * as menu from './menu.mjs'
import * as look from './look.mjs'
import * as card from './card.mjs'
import {OUTFITS,CONCEPTS,conceptOf} from './sets.mjs'
import {PREFIX} from './store.mjs'
import {WORDS as words} from './words.mjs'

studio({
  ...menu,...look,...card,id:'debut-closet',words,doll,PATTERNS,collections,SCENES,OUTFITS,CONCEPTS,conceptOf,
  store:{prefix:PREFIX,concepts:CONCEPTS,freshShow:look.freshShow,cleanShow:look.cleanShow,cleanLook:look.cleanLook},
  // The slot each tab opens on, and what a new member draws by chance before the outfit.
  subs:{face:'eye',hair:'bangs',wear:'set',feet:'shoe',extra:'hat',pose:'arm',stage:'scene'},newcomer:['face','hair','extra','pose'],
  figure:{
    // portrait: left, top and size of the head shot. arrow: height of the mark over the chosen member, in the color mark. shelf: how a saved look is moved into its picture.
    portrait:[182,108,236],plain:{tilt:0,arm:0,itemR:0,itemL:0,wing:0},arrow:34,shelf:'-40 -20',mark:'#d6336c',
    inside:(x,y)=>x>150&&x<450&&y>40&&y<860,
    // Tapping a part of the body opens the tab that dresses it.
    part:(x,y,l)=>y<170?'hair/bangs':y<350?(Math.abs(x-300)>112?'hair/back':y<285?'face/eye':'face/mouth'):y<520?'wear/top':y<700?(l.bottom||!l.top?'wear/bottom':'wear/top'):y<770?'feet/sock':'feet/shoe'
  }
})
