// Finds out whether the part in hand can be seen, from the drawing itself rather than from a list of known cases,
// so a part added later explains itself too.
const COVERS = [
  ['arm',0,['지금 포즈에 가려져요','This pose hides it'],['팔 내리기','Lower the arms']],
  ['outer',0,['겉옷에 가려져요','The outerwear covers this'],['겉옷 벗기','Take it off']],
  ['hat',0,['모자에 가려져요','The hat covers this'],['모자 벗기','Take the hat off']],
  ['glasses',0,['안경·마스크에 가려져요','The glasses or mask cover this'],['벗기','Take them off']],
  ['pin',0,['머리 장식에 가려져요','The hair pin covers this'],['장식 빼기','Take it off']],
  ['ears',0,['귀·뿔에 가려져요','The ears or horns cover this'],['빼기','Take them off']],
  ['bag',0,['가방에 가려져요','The bag covers this'],['가방 내려놓기','Put it down']],
  ['wing',0,['날개에 가려져요','The wings cover this'],['날개 떼기','Take them off']],
  ['itemR',0,['손에 든 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['itemL',0,['손에 든 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['neck',0,['목에 두른 것에 가려져요','The neckwear covers this'],['풀기','Take it off']],
  ['belt',0,['허리 장식에 가려져요','The belt covers this'],['풀기','Take it off']],
  ['side',7,['옆머리에 가려져요','The side hair covers this'],['옆머리 넘기기','Tuck it back']],
  ['bangs',0,['앞머리에 가려져요','The fringe covers this'],['앞머리 넘기기','Sweep it back']],
  ['back',14,['뒷머리에 가려져요','The back hair covers this'],['머리 올리기','Put the hair up']],
  ['sleeve',2,['긴소매에 가려져요','The long sleeves cover this'],['반팔로 바꾸기','Wear short sleeves']],
  ['bottom',2,['하의에 가려져요','The bottom covers this'],null,'wear/bottom'],
  ['top',1,['지금 상의에 가려져요','The top covers this'],null,'wear/top'],
  ['shoe',0,['신발에 가려져요','The shoes cover this'],['신발 벗기','Take them off']],
  ['sock',0,['양말에 가려져요','The socks cover this'],['양말 벗기','Take them off']]
]
const LOUD={A:'#00c853',B:'#aa00ff',Color:'#00c853'}
// changed(a,b,item) → how many pixels differ between two looks. Resolves to the same shape as hidden() in menu.mjs, or null.
// covers: what may lie on top, as [slot, value without it, text, action, where to go instead].
export async function covered(item, look, changed, covers=COVERS) {
  const key=item.key, v=look[key], empty=i=>['없음','한 가지 색'].includes(item.list[i].name[0])
  if (!item.box||!item.list||key==='tuck'||empty(v)) return null
  // The part is painted in loud colors first, so white gloves on a white sleeve still count as seen.
  const base={...look}, other=v?0:1
  for (const [s,c] of Object.entries(LOUD)) if (key+s in base) base[key+s]=c
  const seen=fixes=>{ const l={...base,...Object.fromEntries(fixes.map(c=>[c[0],c[1]]))}; return changed(l,{...l,[key]:other},item) }
  const list=covers.filter(([k,to])=>k!==key&&look[k]!==to), now=await seen([]), full=await seen(list), clear=n=>n>=Math.max(6,full*.08)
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
