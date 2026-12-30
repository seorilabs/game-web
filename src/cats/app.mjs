// Cat Atelier: the cat kit for the shared studio.
import {studio} from '../studio/app.mjs'
import {doll,lowered} from './doll.mjs'
import {fabric,PATTERNS} from './fabric.mjs'
import {SCENES} from './scene.mjs'
import * as menu from './menu.mjs'
import * as look from './look.mjs'
import * as sets from './sets.mjs'
import * as card from './card.mjs'
import {covered} from './cover.mjs'
import {open} from './store.mjs'
import {words} from './words.mjs'

studio({
  ...menu,...look,...sets,...card,id:'cat-atelier',prefix:'seori:cats:',words,doll,fabric,PATTERNS,SCENES,covered,open,
  subs:{cat:'breed',face:'eye',wear:'set',feet:'shoe',extra:'hat',pose:'arm',stage:'scene'},dressed:['wear','feet'],
  portrait:{box:[106,2,388,388],look:{tilt:0,arm:0,leg:0,build:0,itemR:0,itemL:0,wing:0,seat:0,pal:0}},shelf:[60,-40,480,794],arrow:-26,
  hit:(x,y)=>x>130&&x<490&&y>0&&y<720,
  zone(x,down,l) {
    const y=down-lowered(l), side=Math.abs(x-300)
    if (y<176) return y>30&&side>58?'cat/ear':'extra/hat'
    if (y<356) return y<270?'face/eye':side>96?'face/whisker':'face/mouth'
    if (x>425&&y>380&&y<660) return 'cat/tail'
    return y<540?'wear/top':y<612?(l.bottom||!l.top?'wear/bottom':'wear/top'):'feet/shoe'
  },
  told(key,was,now) {
    if ((key==='topP'||key==='outerP')&&now[key.slice(0,-1)]!==was[key.slice(0,-1)]) return ['무늬가 보이게 옷을 입혔어요.','Put clothes on so the pattern shows.']
    if (key==='bottomP'&&now.bottom!==was.bottom) return ['무늬가 보이게 하의를 입혔어요.','Put a bottom on so the pattern shows.']
    if (key==='bottom'&&now.top!==was.top) return ['하의가 보이게 티셔츠로 갈아입었어요.','Changed into a tee so the bottom shows.']
    if (key==='charm'&&now.tail!==was.tail) return ['장식을 달 수 있게 꼬리가 생겼어요.','Grew a tail to hang it on.']
    if (key==='tail'&&now.charm!==was.charm) return ['꼬리가 없어서 꼬리 장식을 뺐어요.','Took the tail charm off, as there is no tail.']
    if (key==='arm'&&look.hides(now)&&!look.hides(was)) return ['이 포즈에서는 들고 있던 물건이 가려져요.','This pose hides what the paw is holding.']
    if (now.arm!==was.arm&&key!=='arm') return ['물건이 보이게 앞발을 내렸어요.','Lowered the paws so the prop shows.']
  }
})
