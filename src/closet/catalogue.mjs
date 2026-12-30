// How a game lists its parts: thumbnails, colors and whether a color control does anything right now.
import {PALETTE} from './color.mjs'

const A=['색 1','Color 1'], B=['색 2','Color 2']
// hair: color controls shared by every item marked hair.
export function catalogue({LOOK,SET,doll,compose,hair=[]}) {
  // box: thumbnail crop in figure units; hide: slots cleared in thumbnails so the part itself is visible
  const T = (key,ko,en,box,o={}) => ({key,name:[ko,en],box,list:(LOOK[key]??SET[key])[0],colors:[],hide:{},...o})
  const two = k => [[k+'A',A],[k+'B',B]]
  // Whether a slot changes the picture as things are now, so the panel never offers a control that does nothing.
  function matters(show, keys, [x,y]=['#123456','#c0ffee']) {
    const stage=keys[0] in show.set, draw=v=>{ const patch=Object.fromEntries(keys.map(k=>[k,v]))
      return stage?compose({...show,set:{...show.set,...patch}},{w:648,h:1001,id:'m',frame:true}).svg:doll({...show.members[show.at].look,...patch},{id:'m'}) }
    return draw(x)!==draw(y)
  }
  const colorsOf = (item,show) => { const list=item.hair?hair:item.colors; return show?list.filter(c=>matters(show,c[3]??[c[0]])):list }
  return {T,two,matters,colorsOf}
}
export const swatches = c => c[2]??PALETTE
