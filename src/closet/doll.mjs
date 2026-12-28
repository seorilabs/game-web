// Puts one look together, back to front, as a single SVG fragment in the 600×900 space.
import {skeleton,armSkin,hand,legSkin,torso,inner,TILTS} from './body.mjs'
import {head,features} from './face.mjs'
import {hair} from './hair.mjs'
import {fabric} from './fabric.mjs'
import * as W from './wear.mjs'
import * as X from './extras.mjs'
import {place} from './shape.mjs'

let serial=0
export function doll(look, {id='d'+(++serial),parts}={}) {
  const g={id,n:0,look,sk:skeleton(look),fill:{}}, h=hair(look,id), show=k=>!parts||parts.includes(k)
  let defs=h.defs+'<defs>'
  for (const k of ['top','bottom','outer']) { const f=fabric(id+k,look[k+'P'],look[k+'A'],look[k+'B']); g.fill[k]=f.fill; defs+=f.def }
  defs+='</defs>'
  const a=TILTS[look.tilt].a, turn=s=>a&&s?`<g transform="rotate(${a} 300 344)">${s}</g>`:s
  const ex=(list,key,layer='f')=>{ const p=list[look[key]]; return p[layer]?.(look[key+'A'],look[key+'B'])??'' }
  const glove=X.gloveHand(look), noArm=W.coversSleeve(look), shown=show('body')
  const arm=s=>{
    const k=g.sk[s]
    let out=shown?armSkin(k,look.skin):''
    if (show('extra')) out+=X.glove(g,k)
    if (show('top')&&!noArm) out+=W.topSleeve(g,k)
    if (show('outer')) out+=W.outerSleeve(g,k)
    const item=X.ITEMS[look[s>0?'itemR':'itemL']]
    if (!item.none&&k.hand!=='hide'&&show('extra')) {
      const e=k.strip.at(1), far=k.front?13:12
      out+=place(item.f(look[(s>0?'itemR':'itemL')+'A'],look[(s>0?'itemR':'itemL')+'B']),e.x+e.dx*far,e.y+e.dy*far,s*(k.tilt??(k.front?6:16)),1.18)
    }
    return out+(shown?hand(k,look.skin,glove,!item.none):'')
  }
  const when=f=>[-1,1].filter(s=>f(g.sk[s])).map(arm).join('')
  const legs=[-1,1].map(s=>{ const k=g.sk[s]
    return (shown?legSkin(k,look.skin):'')+(show('shoes')?W.sock(g,k)+W.shoe(g,k):'') })
  if (look.leg===3) legs.reverse()
  const top=show('top')?W.top(g):'', bottom=show('bottom')?W.bottom(g):''
  const bodyBack=(show('extra')?ex(X.WINGS,'wing')+ex(X.TAILS,'tail'):'')
  return defs+bodyBack
    +turn((show('extra')?ex(X.HATS,'hat','back'):'')+(show('hair')?h.back:''))
    +(show('extra')?ex(X.BAGS,'bag','back'):'')+(show('outer')?W.outerBack(g):'')+(show('top')?W.topBack(g):'')
    +when(k=>k.behind)+legs.join('')
    +(shown?torso(look.skin)+inner(look.top===0,!hasTrousers(look)):'')
    +(look.tuck?top+bottom:bottom+top)
    +(show('extra')?ex(X.BELTS,'belt'):'')+(show('outer')&&!W.lateOuter(look)?W.outer(g):'')
    +(show('extra')?(X.NECKS[look.neck].late?'':ex(X.NECKS,'neck'))+ex(X.BAGS,'bag'):'')
    +when(k=>!k.behind&&!k.front)
    +(show('outer')&&W.lateOuter(look)?W.outer(g):'')+(show('extra')&&X.NECKS[look.neck].late?ex(X.NECKS,'neck'):'')
    +turn((show('hair')?h.over:'')+(shown?head(look,id)+(show('hair')?h.shadow:''):'')+(show('extra')?X.EARRINGS[look.earring].f(look.earringA):'')+(shown?features(look,id):'')
      +(show('extra')?ex(X.GLASSES,'glasses'):'')+(show('extra')&&!X.EARS[look.ears].none?ex(X.EARS,'ears'):'')+(show('hair')?h.side+h.front:'')+(show('extra')?ex(X.PINS,'pin')+ex(X.HATS,'hat'):''))
    +when(k=>k.front)
}
const hasTrousers = look => W.TOPS[look.top].suit || (look.bottom>=14&&!W.BOTTOMS[look.bottom].skirt)
