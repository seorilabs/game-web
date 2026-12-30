// Debut Closet: the idol kit for the shared studio.
import {studio} from '../studio/app.mjs'
import {doll} from './doll.mjs'
import {fabric,PATTERNS} from './fabric.mjs'
import * as backdrops from './backdrops.mjs'
import {SCENES} from './scene.mjs'
import * as menu from './menu.mjs'
import * as look from './look.mjs'
import * as sets from './sets.mjs'
import * as card from './card.mjs'
import {covered} from './cover.mjs'
import {open} from './store.mjs'
import {words} from './words.mjs'

studio({
  ...menu,...look,...sets,...card,id:'debut-closet',prefix:'seori:closet:',words,doll,fabric,PATTERNS,SCENES,backdrops,covered,open,
  subs:{face:'eye',hair:'bangs',wear:'set',feet:'shoe',extra:'hat',pose:'arm',stage:'scene'},dressed:['wear','feet'],bare:{top:1},
  portrait:{box:[182,108,236,236],look:{tilt:0,arm:0,itemR:0,itemL:0,wing:0}},shelf:[40,20,520,860],arrow:34,
  hit:(x,y)=>x>150&&x<450&&y>40&&y<860,
  zone:(x,y,l)=>y<170?'hair/bangs':y<350?(Math.abs(x-300)>112?'hair/back':y<285?'face/eye':'face/mouth'):y<520?'wear/top':y<700?(l.bottom||!l.top?'wear/bottom':'wear/top'):y<770?'feet/sock':'feet/shoe',
  told(key,was,now) {
    if (key==='bottom'&&now.top!==was.top) return ['하의가 보이게 티셔츠로 갈아입었어요.','Changed into a tee so the bottom shows.']
    if (key==='arm'&&look.hides(now)&&!look.hides(was)) return ['이 포즈에서는 손에 든 물건이 가려져요.','This pose hides what the hand is holding.']
    if (now.arm!==was.arm&&key!=='arm') return ['물건이 보이게 팔을 내렸어요.','Lowered the arms so the prop shows.']
  }
})
