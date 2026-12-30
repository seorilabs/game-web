// Daily concepts: four wishes each, checked against what is on stage.
// A wish knows how to check itself, where to find its parts, and one way to meet it (used by tests and hints).
export const NAMES={white:['흰색','white'],black:['검은색','black'],pink:['분홍','pink'],red:['빨강','red'],blue:['파랑','blue'],green:['초록','green'],purple:['보라','purple'],yellow:['노랑','yellow'],brown:['갈색','brown'],orange:['주황','orange']}
const HUES={white:'#ffffff',black:'#24202c',pink:'#ff9fbe',red:'#e0245e',blue:'#4a90f0',green:'#4fbf6b',purple:'#8a63f0',yellow:'#ffdf6b',brown:'#6f4a26',orange:'#ff7a45'}
// worn(look): the color families of the clothes that are actually worn.
// drawn(look, slot): whether the slot shows at all, so a collar without a top earns nothing.
export function wishes({TABS,worn,drawn=()=>true}) {
  // Where the menu keeps each slot, so a wish can always take the player there.
  const slotPath={...Object.fromEntries(TABS.flatMap(t=>t.items.flatMap(i=>[[i.key,`${t.id}/${i.key}`],...(i.pattern?[[i.pattern,`${t.id}/${i.key}`]]:[])]))),item:'extra/itemR',pattern:'wear/top'}
  const any = (ko,en,...pairs) => ({text:[ko,en],go:slotPath[pairs[0][0]],
    test:(l,s)=>pairs.some(([k,...ids])=>(k==='item'?[l.itemR,l.itemL]:k==='pattern'?[l.top?l.topP:0,l.bottom?l.bottomP:0,l.outer?l.outerP:0]:[k in s?s[k]:drawn(l,k)?l[k]:0]).some(v=>ids.includes(v))),
    fix:pairs[0][0]==='item'?{itemR:pairs[0][1]}:pairs[0][0]==='pattern'?{topP:pairs[0][1]}:{[pairs[0][0]]:pairs[0][1]}})
  const item = (ko,en,...ids) => any(ko,en,['item',...ids])
  const print = (ko,en,...ids) => any(ko,en,['pattern',...ids])
  const tone = (...f) => ({text:[`${f.map(k=>NAMES[k][0]).join('·')} 옷이나 신발 2개`,`2 clothes or shoes in ${f.map(k=>NAMES[k][1]).join(' or ')}`],go:'wear/color',test:l=>worn(l).filter(k=>f.includes(k)).length>1,fix:{topA:HUES[f[0]],shoeA:HUES[f.at(-1)],bottomA:HUES[f[0]]}})
  const where = (ko,en,...ids) => any(ko,en,['scene',...ids])
  const K = (id,ko,en,story,storyEn,...wishes) => ({id,name:[ko,en],story:[story,storyEn],wishes})
  return {any,item,print,tone,where,K}
}
// The same day number everywhere, from the UTC date the arcade already uses for its daily puzzle.
export const dayNumber = (now=Date.now()) => Math.floor(now/864e5)
// The list's length must share no factor with 11, so every concept gets its day.
export const rota = list => day => list[((day*11)%list.length+list.length)%list.length]
export const met = (concept,look,set) => concept.wishes.map(w=>!!w.test(look,set))
