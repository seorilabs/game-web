// Puts one look together, back to front, as a single SVG fragment in the 600×900 space.
import {skeleton,armSkin,forearm,heartHands,hand,legSkin,torso,inner,TILTS} from './body.mjs'
import {head,features} from './face.mjs'
import {hair} from './hair.mjs'
import {fabric} from './fabric.mjs'
import * as W from './wear.mjs'
import * as X from './extras.mjs'
import {place} from '../studio/shape.mjs'

let serial=0
export function doll(look, {id='d'+(++serial),parts}={}) {
  const g={id,n:0,look,sk:skeleton(look),fill:{}}, show=k=>!parts||parts.includes(k), h=hair(show('extra')?look:{...look,hat:0,pin:0},id)
  let defs=h.defs+'<defs>'
  for (const k of ['top','bottom','outer']) { const f=fabric(id+k,look[k+'P'],look[k+'A'],look[k+'B']); g.fill[k]=f.fill; defs+=f.def }
  defs+='</defs>'
  const a=TILTS[look.tilt].a, turn=s=>a&&s?`<g transform="rotate(${a} 300 344)">${s}</g>`:s
  const ex=(list,key,layer='f')=>{ const p=list[look[key]]; return p[layer]?.(look[key+'A'],look[key+'B'])??'' }
  const glove=X.gloveHand(look), noArm=W.coversSleeve(look), shown=show('body'), heart=g.sk.pose.heart&&!look.itemR&&!look.itemL
  const arm=s=>{
    const k=g.sk[s]
    let out=shown?armSkin(k,look.skin):''
    const over=k.front&&W.sleeveEnd(look)<.6, gloves=show('extra')?X.glove(g,k):''
    if (!over) out+=gloves
    if (show('top')&&!noArm) out+=W.topSleeve(g,k)
    if (show('outer')) out+=W.outerSleeve(g,k)
    if (show('top')) out+=W.foreSleeve(g,k)
    if (over) out+=(shown?forearm(k,look.skin):'')+gloves
    const item=X.ITEMS[look[s>0?'itemR':'itemL']]
    if (!item.none&&k.hand!=='hide'&&show('extra')) {
      const e=k.strip.at(1), far=k.front?13:12
      out+=place(item.f(look[(s>0?'itemR':'itemL')+'A'],look[(s>0?'itemR':'itemL')+'B']),e.x+e.dx*far,e.y+e.dy*far,s*(k.tilt??(k.front?6:16)),1.18)
    }
    return out+(shown&&!heart?hand(k,look.skin,glove,!item.none):'')
  }
  const when=f=>[-1,1].filter(s=>f(g.sk[s])).map(arm).join('')
  const legs=[-1,1].map(s=>{ const k=g.sk[s]
    return (shown?legSkin(k,look.skin):'')+(show('shoes')?W.sock(g,k)+W.shoe(g,k):'') })
  if (look.leg===3) legs.reverse()
  const top=show('top')?W.top(g):'', bottom=show('bottom')?W.bottom(g):''
  const bodyBack=(show('extra')?ex(X.WINGS,'wing')+(X.TAILS[look.tail].puff?'':ex(X.TAILS,'tail')):'')
  return defs+bodyBack
    +turn((show('extra')?ex(X.HATS,'hat','back'):'')+(show('hair')?h.back:''))
    // A round tail sits right behind the hips, so it peeks out beside whatever is worn there.
    +(show('extra')&&X.TAILS[look.tail].puff?X.TAILS[look.tail].puff(look.tailA,look.tailB,W.hipOf(look)):'')
    +(show('extra')?ex(X.BAGS,'bag','back'):'')+(show('outer')?W.outerBack(g):'')+(show('top')?W.topBack(g):'')
    +when(k=>k.behind)+legs.join('')
    +(shown?torso(look.skin)+inner(look.top===0,!hasPants(look)):'')
    +(W.tucked(look)?top+bottom:bottom+top)
    +(show('extra')?ex(X.BELTS,'belt'):'')+(show('outer')&&!W.lateOuter(look)?W.outer(g):'')
    +(show('extra')?(X.NECKS[look.neck].late?'':ex(X.NECKS,'neck'))+ex(X.BAGS,'bag'):'')
    +when(k=>!k.behind&&!k.front)
    +(show('outer')&&W.lateOuter(look)?W.outer(g):'')+(show('extra')&&X.NECKS[look.neck].late?ex(X.NECKS,'neck'):'')
    +turn((show('hair')?h.over:'')+(shown?h.under(head(look,id)+(show('hair')?h.shadow:'')):'')+(show('extra')?ex(X.EARRINGS,'earring'):'')+(shown?features(look,id):'')
      +(show('extra')?ex(X.GLASSES,'glasses'):'')+(show('extra')&&!X.EARS[look.ears].none?ex(X.EARS,'ears'):'')+(show('hair')?h.side+h.front:'')+(show('extra')?ex(X.PINS,'pin')+ex(X.HATS,'hat'):''))
    +when(k=>k.front)+(heart&&shown?heartHands(look.skin,glove):'')
}
const hasPants = look => W.TOPS[look.top].suit || (look.bottom>=14&&!W.BOTTOMS[look.bottom].skirt)
