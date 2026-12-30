// Puts one lizard together, back to front, as a single SVG fragment in the 600×900 space.
import * as B from './body.mjs'
import {features} from './face.mjs'
import {fabric} from '../closet/fabric.mjs'
import * as W from './wear.mjs'
import * as X from './extras.mjs'
import {PATTERNS} from './scene.mjs'
import {place} from '../closet/shape.mjs'

let serial=0
// parts: draw only these layers, for paper dolls. body, face, top, bottom, outer, shoes or extra.
export function doll(look, {id='z'+(++serial),parts}={}) {
  const show=k=>!parts||parts.includes(k), shown=show('body'), extra=show('extra')
  const g={id,n:0,look,sk:B.skeleton(look),fill:{},hide:{body:!shown}}
  g.skin=B.skin(look,id)
  let defs='<defs>'+g.skin.def
  for (const k of ['top','bottom','outer']) { const f=fabric(id+k,look[k+'P'],look[k+'A'],look[k+'B'],PATTERNS); g.fill[k]=f.fill; if (look[k]) defs+=f.def }
  defs+='</defs>'
  const h=B.HEADS[look.head], a=B.TILTS[look.tilt].a, turn=s=>a&&s?`<g transform="rotate(${a} 300 420)">${s}</g>`:s
  // Under a hat a casque folds away, and inside a helmet frills and horns shrink until they fit.
  const hat=extra?X.HATS[look.hat]:{}, snug=!!(h.low&&hat.covers), low=hat.covers||hat.big?h.low??h.seat:h.seat, fit=s=>s&&hat.big&&h.reach?`<g transform="translate(300 282) scale(${Math.round(19600/h.reach)/100}) translate(-300 -282)">${s}</g>`:s
  const ex=(list,key,layer='f')=>extra?list[look[key]][layer]?.(look[key+'A'],look[key+'B'],g)??'':'', onHead=(list,key,layer,y=low)=>{ const s=ex(list,key,layer); return s&&place(s,300,y) }
  const glove=X.GLOVES[look.glove], noArm=W.coversSleeve(look), item=s=>X.ITEMS[look[s>0?'itemR':'itemL']], heart=g.sk.pose.heart&&!look.itemR&&!look.itemL
  const arm=s=>{
    const k=g.sk[s], mitt=extra&&glove.hand?kind=>glove.hand(look.gloveA,look.gloveB,kind):null
    let out=shown?B.armSkin(g,k):''
    const over=k.front&&W.sleeveEnd(look)<.6, gloves=extra?X.glove(g,k):''
    if (!over) out+=gloves
    if (show('top')&&!noArm&&!(show('outer')&&W.drapes(look,k))) out+=W.topSleeve(g,k)
    if (show('outer')) out+=W.outerSleeve(g,k)
    if (show('top')) out+=W.foreSleeve(g,k)
    if (over) out+=(shown?B.forearm(g,k):'')+gloves
    const it=item(s), held=!it.none&&!B.busy(k.hand)
    if (held&&extra) { const e=k.strip.at(1), far=9, key=s>0?'itemR':'itemL'; out+=place(it.f(look[key+'A'],look[key+'B'],g),e.x+e.dx*far,e.y+e.dy*far,s*(k.tilt??(k.front?8:14)),1.42) }
    return out+(shown&&!heart?B.paw(g,k,held,mitt):'')
  }
  const when=f=>[-1,1].filter(s=>f(g.sk[s])).map(arm).join('')
  const legs=[-1,1].map(s=>(shown?B.legSkin(g,g.sk[s]):'')+(show('shoes')?W.feet(g,g.sk[s]):shown?B.foot(g,g.sk[s]):''))
  const top=show('top')?W.top(g):'', bottom=show('bottom')?W.bottom(g):'', neck=X.NECKS[look.neck]
  // A tall crest would poke through a hat.
  const crest=shown&&B.CRESTS[look.crest].f&&!hat.covers?place(B.CRESTS[look.crest].f(look.crestA,look.crestB),300,low+2,0,hat.big?.94:1.2):''
  return defs+ex(X.WINGS,'wing')+(shown?B.tail(g):'')+(extra?X.tailDeco(g):'')
    +ex(X.BELTS,'belt','back')+ex(X.BAGS,'bag','back')+(show('outer')?W.outerBack(g):'')+(show('top')?W.topBack(g):'')
    +when(k=>k.behind)+legs.join('')+(shown?B.trunk(g):'')
    +(W.tucked(look)?top+bottom:bottom+top)
    +ex(X.BELTS,'belt')+(show('outer')&&!W.lateOuter(look)?W.outer(g):'')
    +ex(X.WINGS,'wing','front')+(neck.late?'':ex(X.NECKS,'neck'))+ex(X.BAGS,'bag')
    +when(k=>!k.behind&&!k.front)
    +(show('outer')&&W.lateOuter(look)?W.outer(g):'')+(neck.late?ex(X.NECKS,'neck'):'')
    +turn(onHead(X.HATS,'hat','back')+(shown?(snug?'':fit(B.headBack(g)))+B.throat(g)+B.head(g)+(h.over?.(g,look.crestA)??''):'')+crest+(show('face')?features(g):'')
      +ex(X.GLASSES,'glasses')+onHead(X.PINS,'pin','f',X.PINS[look.pin].crown?low:h.low??h.seat)+onHead(X.HATS,'hat'))
    +when(k=>k.front)+(heart&&shown?B.heartHands(g):'')+ex(X.BUDDIES,'buddy')
}
