// Puts one cat together, back to front, as a single SVG fragment in the 600 wide space.
import {skeleton,pelt,rim,paw,foot,ears,tail,armWidth,legWidth,low,TORSO,BUILDS,TILTS,TAILS,GROUND,NECK} from './body.mjs'
import {COATS,WHITES,MITTS} from './coat.mjs'
import {head,mane,features,tuft,chest} from './face.mjs'
import {fabric} from './fabric.mjs'
import * as W from './wear.mjs'
import * as X from './extras.mjs'
import {Strip,place,shape,heart,n} from '../closet/shape.mjs'
import {line} from '../closet/color.mjs'

let serial=0
// The tail's tip and a point two thirds along, where charms hang.
export function tailPoints(look) {
  const t=TAILS[look.tail]
  if (!t.p) return null
  const s=new Strip(t.p.map(([x,y])=>[x,low(y)]),48)
  return {e:s.at(1),m:s.at(.66)}
}
// How far the whole cat is lowered: a short build brings the head down to it, sitting lowers it further, a hop lifts it.
export const lowered = look => (1-BUILDS[look.build].s[1])*(GROUND-NECK)+skeleton(look).legs.drop

export function doll(look, {id='k'+(++serial),parts}={}) {
  const g={id,n:0,look,sk:skeleton(look),fill:{}}, show=k=>!parts||parts.includes(k), fur=show('body'), extra=show('extra')
  let defs='<defs>'
  for (const k of ['top','bottom','outer']) { const f=fabric(id+k,look[k+'P'],look[k+'A'],look[k+'B']); g.fill[k]=f.fill; defs+=f.def }
  defs+='</defs>'
  const coat=COATS[look.coat], white=WHITES[look.white], mitt=MITTS[look.mitt].t, hat=extra?X.HATS[look.hat]:X.HATS[0]
  const ex=(list,key,layer='f')=>extra?list[look[key]][layer]?.(look[key+'A'],look[key+'B'])??'':''
  const sleek=(s,w,t)=>t<2?shape(s.path(()=>w(1)+6,t,1.6),look.whiteA):''
  const armSkin=(k,again='')=>{ const t=mitt[k.s>0?0:1], c=t<2?look.whiteA:look.furA, e=k.strip.at(1)
    return pelt(id+'a'+(k.s>0?'r':'l')+again,k.strip.path(armWidth,-.06,1,{round:true}),look.furA,(coat.arm?.(k.strip,armWidth,look,k.s)??'')+sleek(k.strip,armWidth,t),3,true)+place(paw(c,k.pad,look.beans),e.x,e.y,e.angle-90) }
  // A prop lies over the arm, and the paw is drawn once more on top so that it holds on.
  const arm=s=>{ const k=g.sk[s], key=s>0?'itemR':'itemL', item=X.ITEMS[look[key]], over=extra?X.glove(g,k):''
    const out=(fur?armSkin(k):'')+(show('top')?W.sleeve(g,k):'')+(show('outer')?W.outerSleeve(g,k):'')+over
    if (item.none||k.hide||!extra) return out
    const prop=item.f(look[key+'A'],look[key+'B']), e=k.strip.at(1), grip=id+'g'+(s>0?'r':'l')
    return out+place(item.up?place(prop,0,-item.up):prop,e.x+e.dx*8,e.y+e.dy*8,s*(k.front?6:18),1.28)
      +(fur?`<clipPath id="${grip}"><circle cx="${n(e.x+e.dx*16)}" cy="${n(e.y+e.dy*16)}" r="27"/></clipPath><g clip-path="url(#${grip})">${armSkin(k,'g')}${over}</g>`:'') }
  const when=f=>[-1,1].filter(s=>f(g.sk[s])).map(arm).join('')
  const legs=[-1,1].map(s=>{ const k={...g.sk[s],s}, t=mitt[s>0?2:3], l=k.leg, side=s>0?'r':'l'
    return {skin:(fur?pelt(id+'l'+side,l.path(legWidth,0,1),look.furA,(coat.leg?.(l,legWidth,look,s)??'')+sleek(l,legWidth,t),3,true)+foot(id+'f'+side,k.foot,s,t<2?look.whiteA:look.furA,null,g.sk.legs.sole,look.beans):'')+(show('shoes')?W.sock(g,k):''),shoe:show('shoes')?W.shoes(g,k):''} })
  if (look.leg===7) legs.reverse()
  // Boots go over tight legwear and bare legs, but under trousers and skirts.
  const over=!look.bottom?!W.isSuit(look)&&!W.isDress(look):W.BOTTOMS[look.bottom].slim
  const body=fur?pelt(id+'b',TORSO,look.furA,`<g transform="translate(0 86) scale(1 .8)">${coat.body?.(look)??''}${white.body?shape(white.body,look.whiteA):''}</g>`):''
  const [sx,sy]=BUILDS[look.build].s, drop=lowered(look), a=TILTS[look.tilt].a
  // Legs and trousers go down into a box or a cup. Skirts and coats are wider than the rim, so they hang over it.
  const rim=extra&&X.SEATS[look.seat].rim, into=s=>rim&&s?`<g clip-path="url(#${id}in)">${s}</g>`:s
  if (rim) defs+=`<clipPath id="${id}in"><path d="M-300 -300H900V${n((rim-drop-NECK+NECK*sy)/sy)}H-300Z"/></clipPath>`
  const suit=W.isSuit(look), top=show('top')?(suit?into:String)(W.top(g))+W.collar(g)+W.deco(g):'', bottom=show('bottom')?(W.BOTTOMS[look.bottom].skirt?String:into)(W.bottom(g)):'', high=W.BOTTOMS[look.bottom].high||W.BOTTOMS[look.bottom].straps
  // The body keeps its shoulders at the chin when it is stretched, and the lowering brings its feet back to the floor.
  const inBody=s=>!s?'':sx===1&&sy===1?s:`<g transform="matrix(${sx} 0 0 ${sy} ${n(300-300*sx)} ${n(NECK-NECK*sy)})">${s}</g>`
  const onHead=s=>!s?'':a?`<g transform="rotate(${a} 300 350)">${s}</g>`:s
  const points=extra&&look.charm?tailPoints(look):null, front=TAILS[look.tail].front, charm=points?X.CHARMS[look.charm].f(look.charmA,look.charmB,points.e,points.m):''
  const tailSvg=f=>(fur?tail(id,look,coat,f):'')+(!!front===!!f?charm:'')
  const cat=inBody(ex(X.WINGS,'wing')+tailSvg(0)+ex(X.BAGS,'bag','back')+(show('outer')?W.outerBack(g):'')+when(k=>k.behind))
    +onHead(ex(X.HATS,'hat','back')+ex(X.NECKS,'neck','back'))
    +inBody(into(legs.map(l=>l.skin+(over?'':l.shoe)).join(''))+body+(fur?chest(look):'')+(high?top+bottom:bottom+top)+(over?into(legs.map(l=>l.shoe).join('')):'')
      +(show('outer')&&!W.late(look)?W.outer(g):'')+tailSvg(1)+when(k=>!k.behind&&!k.front&&!k.late)+(show('outer')&&W.late(look)?W.outer(g):''))
    +onHead(fur?mane(look):'')+inBody(ex(X.NECKS,'neck')+ex(X.BAGS,'bag')+when(k=>k.late&&!k.behind))
    +onHead((fur?ears(id,look,coat,hat.ears===0):'')+(fur?head(id,look,coat)+features(look,id,hat.ears===0):'')+(fur&&!hat.cap&&!(extra&&X.PINS[look.pin].cap)?tuft(look):'')+ex(X.GLASSES,'glasses')+ex(X.PINS,'pin')+ex(X.HATS,'hat'))
    +inBody(when(k=>k.front)+(g.sk.pose.heart&&fur&&!look.itemR&&!look.itemL?shape(heart(300,398,20),'#ff5f86',line('#ff5f86'),2.8):''))
  const pal=extra&&look.pal?place(X.PALS[look.pal].f(look.palA,look.palB),look.seat?92:122,GROUND+20,0,1.12):''
  return defs+ex(X.SEATS,'seat','back')+(drop?`<g transform="translate(0 ${n(drop)})">${cat}</g>`:cat)+ex(X.SEATS,'seat','front')+pal
}
