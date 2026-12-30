// Finds out whether the part in hand can be seen, from the drawing itself rather than from a list of known cases,
// so a part added later explains itself too.
const LOUD={A:'#00c853',B:'#aa00ff',Color:'#00c853'}
// changed(a,b,item) → how many pixels differ between two looks. Resolves to the same shape as hidden() in menu.mjs, or null.
export const finder = COVERS => async function covered(item, look, changed) {
  const key=item.key, v=look[key], empty=i=>['없음','한 가지 색'].includes(item.list[i].name[0])
  if (!item.box||!item.list||key==='tuck'||empty(v)) return null
  // The part is painted in loud colors first, so white gloves on a white sleeve still count as seen.
  const base={...look}, other=v?0:1
  for (const [s,c] of Object.entries(LOUD)) if (key+s in base) base[key+s]=c
  const seen=fixes=>{ const l={...base,...Object.fromEntries(fixes.map(c=>[c[0],c[1]]))}; return changed(l,{...l,[key]:other},item) }
  const list=COVERS.filter(([k,to])=>k!==key&&look[k]!==to), now=await seen([]), full=await seen(list), clear=n=>n>=Math.max(6,full*.08)
  if (clear(now)||!clear(full)) return null
  let found
  for (const c of list) if (clear(await seen([c]))) { found=c; break }
  // Two things on top of each other: add them up until the part shows, then drop those that made no difference.
  if (!found) {
    const pile=[]
    for (const c of list) { pile.push(c); if (clear(await seen(pile))) break }
    for (const c of pile.slice(0,-1)) { const less=pile.filter(x=>x!==c); if (clear(await seen(less))) pile.splice(pile.indexOf(c),1) }
    found=pile[0]
  }
  const [clearKey,value,text,action,go]=found
  return go?{text,go}:{text,clear:clearKey,value,action}
}
