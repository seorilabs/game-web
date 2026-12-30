import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LOOK,SET,EXTRAS,GROUPS,SCHEMES,OUTFIT,MAX_MEMBERS,NAME_MAX,freshShow,cleanShow,cleanLook,cleanName,letters,encode,decode,checksum,choose,hides,handHidden,inFace,tint,wearOutfit,shuffle,partCount,shapeCount} from '../src/closet/look.mjs'
import {OUTFITS,CONCEPTS,conceptOf,dayNumber,met,worn} from '../src/closet/sets.mjs'
import {TABS,ZOOMS,colorsOf,matters,hidden} from '../src/closet/menu.mjs'
import {covered} from '../src/closet/cover.mjs'
import {compose,cardSvg,footOf,spots,pieces,pack,FORMATS} from '../src/closet/card.mjs'
import {doll} from '../src/closet/doll.mjs'
import {family,hsl,contrast,colorNames,HEX,PALETTE,SKINS,HAIRS,EYES,LIPS} from '../src/closet/color.mjs'
import {TOPS,BOTTOMS,SHOES,SOCKS,tucked} from '../src/closet/wear.mjs'
import {HATS,PINS,ITEMS} from '../src/closet/extras.mjs'
import {BACKS,TOPS_HAIR} from '../src/closet/hair.mjs'
import {FRAMES} from '../src/closet/scene.mjs'
import {ARMS} from '../src/closet/body.mjs'
import {Strip,untangle} from '../src/studio/shape.mjs'
import {MOUTHS,mouth} from '../src/closet/face.mjs'
import {open,LOOK_MAX} from '../src/closet/store.mjs'

const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const base=()=>freshShow().members[0].look
const dice=(seed=1)=>()=>(seed=seed*48271%2147483647)/2147483647
const lists=[...new Set(Object.values({...LOOK,...SET}).map(([l])=>l).filter(Boolean))]
const memory=(seed={})=>{ const m={...seed}; return {m,getItem:k=>m[k]??null,setItem:(k,v)=>{ m[k]=v }} }
// Well-formed enough to be drawn as an image: tags close in order and no value went missing.
function sound(svg, note) {
  assert.doesNotMatch(svg,/NaN|undefined|null|Infinity|\[object/,note)
  const open=[]
  for (const [,shut,tag,self] of svg.matchAll(/<(\/?)([a-zA-Z]+)[^<>]*?(\/?)>/g)) {
    if (shut) assert.equal(open.pop(),tag,note); else if (!self) open.push(tag)
  }
  assert.deepEqual(open,[],note)
  const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length,note+' ids')
  for (const [,id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id),note+' missing '+id)
}

test('closet: far more parts and combinations than color-baked dress-up sheets', () => {
  assert.ok(partCount>=600,String(partCount))
  assert.ok(shapeCount>10n**40n)
  for (const l of lists) {
    for (const o of l) assert.ok(o.name.length===2&&o.name.every(s=>s.trim()),JSON.stringify(o.name))
    for (const i of [0,1]) assert.equal(new Set(l.map(o=>o.name[i])).size,l.length,l.map(o=>o.name[i]).join())
  }
  for (const c of [...PALETTE,...SKINS,...HAIRS,...EYES,...LIPS,...SCHEMES.flatMap(s=>s.c)]) assert.match(c,HEX)
})

test('closet: every part draws in every slot, on light and dark colors', () => {
  for (const [k,[list]] of Object.entries(LOOK)) if (list) list.forEach((o,i)=>{
    for (const c of ['#ffffff','#24202c']) sound(doll({...choose({...base(),arm:0},k,i),[k+'A']:c,[k+'B']:c},{id:'t'}),`${k} ${o.name[0]} ${c}`)
  })
  for (const [k,[list]] of Object.entries(SET)) if (list) list.forEach((o,i)=>{
    const s=freshShow(); s.set[k]=i; s.members=Array(5).fill(s.members[0])
    sound(compose(s,{w:648,h:1001,id:'t',frame:true}).svg,k+' '+o.name[0]); sound(compose(s,{w:1440,h:1080,id:'t',all:true,frame:true}).svg,k+' all '+o.name[0])
  })
})

test('closet: shuffles stay dressed, drawable, shareable and leave locked tabs alone', () => {
  const r=dice(7), seen=new Set()
  let s=freshShow()
  for (let i=0;i<400;i++) {
    s=shuffle(s,Object.keys(GROUPS),r)
    const l=s.members[0].look
    assert.deepEqual(cleanLook(l),l); assert.deepEqual(decode(encode(s)),s)
    assert.ok(l.top&&(l.bottom||TOPS[l.top].dress||TOPS[l.top].suit),'dressed')
    for (const k of ['itemR','itemL']) assert.ok(!l[k]||!handHidden(l,k),'prop in a visible hand')
    for (const k of ['itemR','itemL']) assert.ok(!inFace(l,k),'prop beside the face')
    if (i<120) sound(doll(l,{id:'r'}),'shuffle '+i)
    seen.add(JSON.stringify(l))
  }
  assert.equal(seen.size,400)
  assert.deepEqual([...Object.values(GROUPS).flat()].sort(),[...Object.keys(LOOK),...Object.keys(SET).filter(k=>k!=='formation')].sort())
  for (const only of Object.keys(GROUPS)) {
    const next=shuffle(s,[only],r), old=s.members[0].look, now=next.members[0].look
    // A prop may lower the arms or leave with a pose that hides the hand. Nothing else crosses tabs.
    const free=new Set([...GROUPS[only],...(only==='pose'?['itemR','itemL','hat','ears','pin','bag']:[]),...(only==='extra'?['arm']:[])])
    for (const k of Object.keys(LOOK)) if (!free.has(k)) assert.equal(now[k],old[k],only+' kept '+k)
    if (only!=='stage') assert.deepEqual(next.set,s.set)
  }
})

test('closet: share codes round-trip, keep their meaning and reject damage', () => {
  // A link somebody already sent. If this fails, a list or field was reordered: append instead.
  const old=decode('AQbri6jssq0BAAobKioMKioMKioEBu2VmOuKmACe_xI0VgMTCgkfBgkL_xI0VgQQ_xI0VgYfBQkO_xI0VhALGQcH_xI0VgkfEAUDASATEBYfFwkfGxcf_xI0VhMX_xI0VgkP_xI0VgkV_xI0VgkY_xI0VgkX_xI0VgkO_xI0VgkN_xI0VgkN_xI0VgkR_xI0VgkI_xI0Vgkc_xI0Vgkb_xI0VgkL_xI0VgkI_xI0VgkN_xI0VgkH_xI0VgkO9g'), look=old.members[0].look
  assert.equal([old.group,old.members[0].name].join(),'단청,하늘')
  assert.equal(Object.entries(LOOK).filter(([,[l]])=>l).map(([k,[l]])=>l[look[k]].name[0]).join('|'),'통통 볼살|처진 졸린 눈|달|없음|갈매기|없음|막대사탕|별 볼|그래픽 라인|초승달|히메 뱅|뻗친 옆머리|낮은 포니테일|양쪽 미니 땋기|무지개|춤추기|옆으로 스텝|많이 오른쪽|상의를 안으로|턱시도 드레스|손등 덮는 소매|한복 깃|응원 배지|픽셀 하트|바지 위 치마|픽셀 하트|연미복|픽셀 하트|스포츠 양말|날개 운동화|산타 모자|반짝이 가루|새싹|마스크|나비|이어폰 줄|손목 시계|전자 기타|접는 부채|투명 응원 가방|노리개|공작 깃털|용 꼬리')
  assert.deepEqual([look.skin,look.eyeR,look.blush,old.set.sceneA],['#123456','#e0245e','#7fdcd8','#8a63f0'])
  const s=freshShow(); s.group='별빛 <b>'; s.members=[{name:'하늘🌟',look:{...base(),topA:'#123456',top:33}},{name:'',look:base()}]; s.set.scene=9
  assert.deepEqual(decode(encode(s)),s)
  assert.match(encode(s),/^[\w-]+$/); assert.ok(encode(freshShow()).length<200)
  for (const bad of ['','abc','A'.repeat(40),encode(s).slice(0,60),encode(s).slice(3),'Ag'+encode(s).slice(2),'가나다'.repeat(20),'A'.repeat(99999)]) assert.equal(decode(bad),null)
  // One changed, lost or added character is noticed, whatever it was.
  const code=encode(s), abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', spare=code.length%4
  for (let at=0;at<code.length;at++) {
    for (const c of [abc[(abc.indexOf(code[at])+1)%64],abc[(abc.indexOf(code[at])+32)%64]]) if (at<code.length-1||!spare) assert.equal(decode(code.slice(0,at)+c+code.slice(at+1)),null,'changed at '+at)
    assert.equal(decode(code.slice(0,at)),null)
  }
  for (const more of ['AAAA','abcd1234']) assert.equal(decode(code+more),null)
})

test('closet: links made before a new slot was added still open', () => {
  const s=freshShow(), bytes=[...atob(encode(s).replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0))
  // version, group length, member count, then the length-prefixed set block and the member name.
  const at=3+2+(bytes[3]<<8|bytes[4])+1, len=bytes[at]<<8|bytes[at+1], cut=[...bytes.slice(0,at),0,len-3,...bytes.slice(at+2,-5)]
  const out=decode(btoa(String.fromCharCode(...cut,...checksum(cut))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''))
  assert.deepEqual(out,s)
})

test('closet: names are trimmed by character and never become markup', () => {
  assert.equal(cleanName('  하늘\n\t별 '),'하늘 별'); assert.equal([...cleanName('🌟'.repeat(30))].length,NAME_MAX); assert.equal(cleanName(null),'')
  // Joined emoji and accents count once and stay whole; a name still fits the one length byte of a share code.
  const family='👨‍👩‍👧‍👦', singer='👩🏽‍🎤'
  assert.equal(cleanName(family),family); assert.equal(cleanName(singer+' 하늘'),singer+' 하늘'); assert.equal(letters(cleanName((family+'가').repeat(9))).length<=NAME_MAX,true); assert.equal(cleanName('é'.repeat(20)),'é'.repeat(NAME_MAX))
  for (const name of [family.repeat(30),'a'+'\u0301'.repeat(3000),'🏴󠁧󠁢󠁥󠁮󠁧󠁿'.repeat(20),'가'.repeat(99)]) { const x=freshShow(); x.group=x.members[0].name=cleanName(name); assert.ok(x.group); assert.equal(cleanName(x.group),x.group); assert.deepEqual(decode(encode(x)),x) }
  for (const none of ['\u200d\u200d',' \u200c ','\u0000\u202e']) assert.equal(cleanName(none),'')
  const s=freshShow(); s.group='<script>&"'; s.members[0].name=`<img src=x>`
  const svg=cardSvg(s,'card'); assert.doesNotMatch(svg,/<script|<img/); sound(svg,'names')
})

test('closet: picking keeps the choice visible', () => {
  const dress=TOPS.findIndex(t=>t.dress), suit=TOPS.findIndex(t=>t.suit)
  assert.equal(choose(base(),'top',dress).bottom,0); assert.equal(choose(choose(base(),'top',suit),'bottom',1).top,1)
  // A bottom is never drawn over a dress: long pants go under a short one, anything else swaps it for a tee.
  TOPS.forEach((t,top)=>{ if (t.dress) BOTTOMS.forEach((b,bottom)=>{ if (!bottom) return
    const l=choose(choose(base(),'top',top),'bottom',bottom); assert.equal(l.bottom,bottom); assert.ok(l.top===1||(l.top===top&&b.long&&t.dress.y1<660),t.name[0]+' '+b.name[0])
    const drawn=doll({...base(),top,bottom,topA:'#010203',bottomA:'#a0b0c0',tuck:1},{id:'d'}); assert.ok(drawn.lastIndexOf('fill="#a0b0c0"')<drawn.lastIndexOf('fill="#010203"'),t.name[0]+' over '+b.name[0]) }) })
  LOOK.arm[0].forEach((_,arm)=>{ for (const k of ['itemR','itemL']) assert.ok(!handHidden(choose({...base(),arm},k,1),k)) })
  const l=choose(base(),'hat',3); assert.deepEqual(base(),freshShow().members[0].look); assert.equal(l.hat,3)
  assert.ok(hidden({key:'sleeve',needs:'top'},{...base(),top:0}).go); assert.equal(hidden({key:'sleeve'},{...base(),outer:2}).clear,'outer'); assert.equal(hidden({key:'hat'},base()),null)
})

test('closet: a covered part names what covers it, one layer at a time', async () => {
  const watch=TABS.flatMap(t=>t.items).find(i=>i.key==='glove'), on={...base(),glove:8}, by=(...keys)=>async(a,b)=>a.glove===b.glove?0:keys.every(k=>!a[k]||(k==='sleeve'&&a[k]===2))?100:0
  assert.equal(await covered(watch,on,by('hat')),null); assert.equal(await covered(watch,{...on,glove:0,outer:2},by('outer')),null)
  assert.equal((await covered(watch,{...on,outer:2},by('outer'))).clear,'outer')
  const deep={...on,outer:2,sleeve:7}, w=await covered(watch,deep,by('outer','sleeve')); assert.equal(w.clear,'outer'); assert.deepEqual([(await covered(watch,{...deep,outer:0},by('outer','sleeve')))].map(x=>[x.clear,x.value]),[['sleeve',2]])
  // Nothing to say when no change would help.
  assert.equal(await covered(watch,{...on,outer:2},async()=>0),null)
})

test('closet: a tall prop never ends up over the face without a word', () => {
  const list=LOOK.arm[0].map((_,arm)=>arm), item=k=>({key:k})
  ITEMS.forEach((it,i)=>{ if (it.tall) for (const k of ['itemR','itemL']) for (const arm of list) {
    assert.ok(!inFace(choose({...base(),arm},k,i),k))
    const l={...base(),[k]:i,arm}; if (inFace(l,k)) { assert.equal(hidden(item('arm'),l).clear,k); assert.equal(hidden(item(k),l).clear,'arm') } } })
  assert.ok(list.some(arm=>inFace({...base(),itemR:ITEMS.findIndex(i=>i.tall),arm},'itemR')))
  const at=(list,en)=>list.findIndex(i=>i.name[1]===en), arm=en=>LOOK.arm[0].findIndex(a=>a.name[1]===en), over=(en,pose,k='itemR')=>inFace({...base(),[k]:at(ITEMS,en),arm:arm(pose)},k)
  assert.deepEqual([over('Umbrella','Singing'),over('Umbrella','Flower cup','itemL'),over('Flag','Singing'),over('Umbrella','Hand heart'),over('Umbrella','Thumbs up')],[true,true,true,true,true])
  assert.deepEqual([over('Umbrella','Relaxed'),over('Umbrella','Peace sign'),over('Flag','Thumbs up'),over('Microphone','Singing')],[false,false,false,false])
})

test('closet: sheer tights and fishnets cover the foot in an open shoe', () => {
  // The foot under an open shoe: skin first, then the sock's own colour over it.
  const FOOT='M-14 -5C-16 7', NET='M286 635', at=en=>SOCKS.findIndex(k=>k.name[1]===en), feet=(sock,shoe)=>{ const svg=doll({...base(),bottom:1,sock,shoe},{id:'f'}); return [svg.split(FOOT).length-1,svg.split(NET).length-1] }
  const open=SHOES.flatMap((k,i)=>k.bare||k.low?[i]:[]); assert.ok(open.length>=5)
  for (const i of open) {
    assert.deepEqual([feet(at('None'),i),feet(at('Sheer tights'),i),feet(at('Tights'),i)],[[0,0],[2,0],[2,0]],'shoe '+i)
    assert.deepEqual(feet(at('Fishnet'),i),[0,2],'shoe '+i)
  }
})

test('closet: a hat presses tufts down and hides what is above its brim', () => {
  const svg=o=>doll({...base(),pin:0,...o},{id:'h'}), tuft=TOPS_HAIR.findIndex(t=>t.up), hint=o=>hidden({key:'hairTop'},{...base(),...o})
  HATS.forEach((hat,i)=>{
    const flat=svg({hat:i})===svg({hat:i,hairTop:tuft}); assert.equal(flat,Boolean(hat.cap),hat.name[1])
    assert.equal(hint({hat:i,hairTop:tuft})?.clear,hat.cap?'hat':undefined); assert.equal(hint({hat:i}),null)
    BACKS.forEach((b,back)=>sound(svg({hat:i,back,dye:1}),hat.name[1]+' '+b.name[1]))
  })
  PINS.forEach((p,pin)=>{ assert.equal(svg({pin})===svg({pin,hairTop:tuft}),Boolean(p.cap),p.name[1]); assert.equal(hint({hat:0,pin,hairTop:tuft})?.clear,p.cap?'pin':undefined) })
  // Cut-out sheets draw the hair without the hat, so it has to be whole there.
  assert.equal(doll({...base(),hat:8,hairTop:tuft},{id:'h',parts:['body','hair']}),doll({...base(),hat:0,hairTop:tuft},{id:'h',parts:['body','hair']}))
})

test('closet: streaks stay inside the hair and a hat presses a bun down', () => {
  const svg=o=>doll({...base(),pin:0,...o},{id:'s'}), at=en=>BACKS.findIndex(b=>b.name[1]===en), loose='M392 250C410 330'
  // The long strand behind the shoulders needs hair hanging there; tied hair has its streak in the tail.
  for (const en of ['Long straight','Half up','Wolf cut']) assert.ok(svg({back:at(en),dye:5}).includes(loose),en)
  for (const en of ['High twin tails','High ponytail','Curly twin tails','Side braid','Loops','Low ponytail','Top bun']) assert.ok(!svg({back:at(en),dye:5}).includes(loose),en)
  for (const en of ['Top bun','Half up']) for (const [i,hat] of HATS.entries()) {
    const l={...base(),pin:0,back:at(en),hat:i}, w=hidden({key:'back'},l); assert.equal(w?.clear,hat.cap?'hat':undefined,en+' '+hat.name[1]) }
  assert.notEqual(svg({back:at('Top bun'),hat:7}).length,svg({back:at('Top bun'),hat:0}).length)
})

test('closet: outfits and colorways only touch what they say', () => {
  assert.ok(OUTFITS.length>=24&&SCHEMES.length>=24)
  for (const o of OUTFITS) { assert.deepEqual(Object.keys(o.look).sort(),[...OUTFIT].sort(),o.name[0]); const l={...base(),...o.look}; assert.deepEqual(cleanLook(l),l,o.name[0]); assert.ok(l.top&&(l.bottom||TOPS[l.top].dress||TOPS[l.top].suit),o.name[0]) }
  for (const s of SCHEMES) { const l=tint(base(),s.c); assert.deepEqual(cleanLook(l),l); for (const k of ['skin','eyeR','hairA','lip','top','bottomP']) assert.equal(l[k],base()[k]); assert.deepEqual(tint(l,s.c),l) }
  const other=shuffle(freshShow(),Object.keys(GROUPS),dice(5)).members[0].look, same=wearOutfit(base(),other)
  for (const k of Object.keys(LOOK)) assert.equal(same[k],(OUTFIT.includes(k)?other:base())[k])
})

test('closet: each concept can be met, is not met by accident, and comes round', () => {
  assert.equal(new Set(CONCEPTS.map(c=>c.id)).size,CONCEPTS.length)
  assert.equal(new Set(CONCEPTS.map((_,d)=>conceptOf(20000+d).id)).size,CONCEPTS.length)
  assert.equal(dayNumber(Date.UTC(2026,11,28,23,59)),dayNumber(Date.UTC(2026,11,28))); assert.ok(conceptOf(-3))
  for (const c of CONCEPTS) {
    let l=base(), s=freshShow().set
    assert.equal(c.wishes.length,4); assert.ok(met(c,l,s).filter(Boolean).length<3,c.id+' starts too easy')
    for (const w of c.wishes) {
      const [tab,sub]=w.go.split('/'); assert.ok(TABS.find(t=>t.id===tab)?.items.some(i=>i.key===sub),c.id+' '+w.go)
      for (const [k,v] of Object.entries(w.fix)) if (k in SET) s={...s,[k]:v}; else l=choose(l,k,v)
    }
    assert.deepEqual(met(c,l,s),[true,true,true,true],c.id)
  }
})

test('closet: colors carry the names people use', () => {
  const want={'#ffffff':'white','#24202c':'black','#9a94a6':'gray','#e0245e':'red','#ff9fbe':'pink','#ff5f94':'pink','#ffdf6b':'yellow','#ff7a45':'orange','#4fbf6b':'green','#5f6b34':'green','#4a90f0':'blue','#17307d':'blue','#8a63f0':'purple','#6f4a26':'brown','#a9762f':'brown','#e39a12':'orange','#b9a2ff':'purple','#ffd9e4':'white'}
  for (const [c,f] of Object.entries(want)) assert.equal(family(c),f,c+' '+hsl(c))
  assert.deepEqual(worn({...base(),top:TOPS.findIndex(t=>t.dress),topA:'#ff9fbe',bottom:1,outer:0,shoe:1,shoeA:'#24202c'}),['pink','black'])
})

test('closet: every slot is reachable from a menu and every zoom exists', () => {
  const items=TABS.flatMap(t=>t.items), slots=new Set(items.flatMap(i=>[i.key,i.pattern,...colorsOf(i).flatMap(c=>[c[0],...(c[3]??[])])]))
  for (const k of [...Object.keys(LOOK),...Object.keys(SET)]) assert.ok(slots.has(k),k)
  for (const t of TABS) { assert.ok(t.id in GROUPS); assert.ok(t.zoom in ZOOMS); for (const i of t.items) assert.ok(!i.zoom||i.zoom in ZOOMS) }
  assert.ok(BOTTOMS.length&&Object.keys(EXTRAS).length===13)
})

test('closet: members never leave the frame in any formation', () => {
  for (const [w,h] of [[648,1001],[1440,1080],[1700,900],[900,1400]]) for (let f=0;f<SET.formation[0].length;f++) for (let c=1;c<=MAX_MEMBERS;c++) {
    const at=spots(c,f,w,h); assert.equal(at.length,c); assert.deepEqual(at.map(p=>p.i).sort(),[...Array(c).keys()])
    for (const p of at) { assert.ok(p.x+110*p.s>=-1&&p.x+490*p.s<=w+1,[w,h,f,c].join()); assert.ok(p.y-30*p.s>=-1&&p.y+818*p.s<=h,[w,h,f,c].join()) }
    // Nobody hides straight behind somebody else.
    for (const a of at) for (const b of at) if (a.i<b.i) assert.ok(Math.hypot(a.x+300*a.s-b.x-300*b.s,a.y+230*a.s-b.y-230*b.s)>110*a.s,[f,c].join())
  }
})

test('closet: paper doll pieces cover the look and never overlap on the page', () => {
  const bare=pieces({...base(),top:0,bottom:0,outer:0,sock:0,shoe:0,pin:0}); assert.deepEqual(bare.map(p=>p.key),['body'])
  const all=pieces({...base(),outer:2,hat:1,wing:1,itemR:1,neck:1}); assert.deepEqual(all.map(p=>p.key),['body','top','bottom','outer','shoes','head','back','hand','neck'])
  // Earrings and gloves are too small to cut out, so they print on the body.
  assert.deepEqual(pieces({...base(),top:0,bottom:0,outer:0,sock:0,shoe:0,pin:0,earring:3,glove:6}).map(p=>[p.key,p.look.earring,p.look.glove]),[['body',3,6]])
  assert.equal(all.every(p=>p.look.arm===0&&p.look.tilt===0),true)
  assert.match(doll(bare[0].look,{id:'b',parts:bare[0].parts}),/#f4f0f6/)
  const size=[[300,740],[330,460],[250,320],[300,400],[160,230],[300,300],[560,560],[260,300],[200,240]], list=all.map((p,i)=>({...p,w:size[i][0],h:size[i][1]}))
  let s=2.1, plan; while (!(plan=pack(list,s))) s-=.05
  assert.ok(s>.5); assert.equal(plan.length,9)
  for (const a of plan) { assert.ok(a.px>=0&&a.py>=0&&a.px+a.w*s<=1654&&a.py+a.h*s<=2339); for (const b of plan) if (a!==b) assert.ok(a.px+a.w*s<=b.px||b.px+b.w*s<=a.px||a.py+a.h*s<=b.py||b.py+b.h*s<=a.py,a.key+' '+b.key) }
  assert.ok(Math.abs(FORMATS.card.vw/FORMATS.card.vh-55/85)<.001)
  // The lower edge of a polaroid starts at 87% of the height and must not cut the shoes.
  FRAMES.forEach((f,frame)=>{ if (f.plate) for (const kind of ['card','poster']) assert.ok(footOf({...freshShow(),set:{...freshShow().set,frame}},kind)<.86,f.name[1]) })
})

test('closet: damaged or blocked storage never stops the studio', () => {
  for (const bad of ['{','null','[]','{"show":5}','{"show":{"members":[{"look":{"top":999,"topA":"red"}}],"at":7}}']) { const v=open(memory({'seori:closet:now:v1':bad})).start(); if (v) assert.deepEqual(cleanShow(v.show),v.show) }
  const blocked=open({getItem(){ throw new Error() },setItem(){ throw new Error() }})
  assert.deepEqual(blocked.start().show,freshShow()); assert.equal(blocked.save(blocked.start()),false); assert.deepEqual(blocked.looks(),[]); assert.deepEqual(blocked.stamps(),{})
  const box=memory(), st=open(box); assert.ok(st.save({...st.start(),locks:['face']})); assert.deepEqual(st.start().locks,['face'])
  st.keepLooks(Array.from({length:60},(_,i)=>({id:i,name:'<b>',look:base()}))); assert.equal(st.looks().length,LOOK_MAX)
  box.m['seori:closet:stamps:v1']='{"rock-band":20815,"nope":1,"picnic":"x"}'; assert.deepEqual(st.stamps(),{'rock-band':20815})
})

test('closet: page, home card and files', () => {
  const page=file('play/debut-closet/index.html')
  assert.match(page,/src\/closet\/app\.mjs/); assert.match(page,/closet\.css/); assert.doesNotMatch(page.replaceAll('https://game.seorilabs.com/',''),/https?:/)
  assert.match(file('index.html'),/href="play\/debut-closet\/"/)
  const png=readFileSync(new URL('../assets/share/debut-closet.png',import.meta.url)); assert.equal(png.readUInt32BE(16),1200); assert.equal(png.readUInt32BE(20),630)
  for (const f of [...['app','body','card','color','cover','doll','extras','fabric','face','hair','look','menu','scene','sets','store','wear','words'].map(f=>'closet/'+f),...['app','card','color','cover','fabric','icons','looks','patterns','props','shape','stage','store'].map(f=>'studio/'+f)]) assert.doesNotMatch(file(`src/${f}.mjs`).replaceAll('http://www.w3.org/2000/svg',''),/https?:|fetch\(|XMLHttp|import\(/,f)
})

test('closet: tucking in is a choice and hides the whole hem', () => {
  // Widest point below the waistband: nothing of a tucked top may stick out beside slim pants.
  const reach=l=>Math.max(0,...[...doll({...l,shoe:0,sock:0},{id:'t',parts:['top']}).matchAll(/ d="([^"]+)"/g)].filter(m=>!m[1].includes('H')).flatMap(([,d])=>[...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(([,x,y])=>+y>505&&+y<570?Math.abs(x-300):0)))
  const slim=BOTTOMS.findIndex(b=>b.name[1]==='Skinny')
  for (const top of [3,7,8,9,15,16]) {
    const l={...base(),top,bottom:slim,sleeve:0,deco:0}
    assert.ok(tucked({...l,tuck:1})&&!tucked({...l,tuck:0}),TOPS[top].name[0])
    assert.ok(reach({...l,tuck:0})>58,TOPS[top].name[0]+' hangs out'); assert.ok(reach({...l,tuck:1})<=46,TOPS[top].name[0]+' '+reach({...l,tuck:1}))
  }
  for (const [name,tuck] of [['Peplum',1],['Jeogori',1],['Corset',1]]) assert.ok(!tucked({...base(),top:TOPS.findIndex(t=>t.name[1]===name),bottom:slim,tuck}),name)
})

test('closet: sleeves never fold over themselves in a bent elbow', () => {
  const cross=p=>{ for (let i=0;i<p.length-1;i++) for (let j=i+2;j<p.length-1;j++) { const [[a,b],[c,d],[e,f],[g,h]]=[p[i],p[i+1],p[j],p[j+1]], o=(x1,y1,x2,y2,x3,y3)=>Math.sign((x2-x1)*(y3-y1)-(y2-y1)*(x3-x1))
    if (o(a,b,c,d,e,f)*o(a,b,c,d,g,h)<0&&o(e,f,g,h,a,b)*o(e,f,g,h,c,d)<0) return true } return false }
  assert.deepEqual(untangle([[0,0],[10,0],[10,10],[5,10],[5,-10]]).length,3)
  ARMS.forEach(o=>{ for (const a of [o.r,o.l]) for (const w of [11,15,18,21,25,30]) {
    const k=new Strip([[349,398],[300+a.p[0][0],a.p[0][1]],[300+a.p[1][0],a.p[1][1]]]), {out,inn}=k.setIn(1,w,1,[356,391],[353,427])
    assert.ok(!cross(out)&&!cross(inn),o.name[0]+' '+w)
  } })
})

test('closet: mouths stay readable on every skin', () => {
  // The berry is a prop with its own colors, so only mouths that take the line tone count.
  for (const skin of SKINS) for (const lip of LIPS) MOUTHS.forEach((m,i)=>{
    if (m.f(lip,'#000000')===m.f(lip,'#ffffff')) return
    const lines=[...mouth({mouth:i,lip,skin}).matchAll(/ stroke="(#[0-9a-f]{6})"/g)].map(x=>contrast(x[1],skin))
    assert.ok(Math.max(...lines)>=2.6,[m.name[0],lip,skin,Math.max(...lines)].join())
  })
})

test('closet: concepts accept every part their words describe', () => {
  const wish=(id,n)=>CONCEPTS.find(c=>c.id===id).wishes[n], all=(id,n,k,...ids)=>{ for (const v of ids) assert.ok(wish(id,n).test({...base(),[k]:v},freshShow().set),[id,k,LOOK[k][0][v].name[0]].join()) }
  const sneakers=[1,2,3,21], range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
  all('cheer-up',2,'itemR',3,4,5,15,16,18,20,23); all('cheer-up',2,'itemL',5); all('cheer-up',3,'shoe',...sneakers)
  all('sports-day',3,'shoe',...sneakers); all('picnic',2,'shoe',14,15,...sneakers)
  all('airport',0,'glasses',4,5,6,13); all('airport',2,'bag',...range(1,11)); all('airport',3,'hat',1,2,3,4,5,6,7,15,18,19)
  all('dark-star',2,'neck',1,2,3,4,8,16)
})

test('closet: a color control always changes the drawing', () => {
  const s=(o)=>({...freshShow(),members:[{name:'',look:{...base(),...o}}]}), on=(key,o)=>{ const it=TABS.flatMap(t=>t.items).find(i=>i.key===key); return colorsOf(it,s(o)).map(c=>c[0]) }
  assert.deepEqual(on('earring',{earring:1}),[]); assert.deepEqual(on('earring',{earring:3}),['earringA']); assert.deepEqual(on('hat',{hat:0}),[]); assert.deepEqual(on('hat',{hat:1}),['hatA','hatB'])
  assert.ok(matters(s({}),['topA'])); assert.ok(!matters(s({top:0}),['topA'])); assert.ok(matters(freshShow(),['sceneA']))
})

test('closet: untouched accessories arrive in their own colors, chosen colors stay', () => {
  const straw=choose(base(),'hat',15), santa=choose(straw,'hat',24); assert.notEqual(straw.hatA,base().hatA); assert.deepEqual([santa.hatA,santa.hatB],['#e0245e','#ffffff'])
  const mine=choose({...straw,hatA:'#4a90f0'},'hat',24); assert.equal(mine.hatA,'#4a90f0'); assert.deepEqual(choose(straw,'hat',0).hatA,base().hatA)
  assert.equal(family(choose(base(),'glove',1).gloveA),'white'); assert.equal(family(choose(base(),'glasses',4).glassesA),'black')
})

test('closet: bulky socks stay out of boots', () => {
  const boots=SHOES.findIndex(o=>o.name[1]==='Knee boots'), slouch=SOCKS.findIndex(o=>o.bulk), item=TABS.flatMap(t=>t.items).find(i=>i.key==='sock')
  const drawn=l=>doll({...base(),...l,sockA:'#010203'},{id:'s',parts:['shoes']}); assert.match(drawn({shoe:1,sock:slouch}),/#010203/); assert.doesNotMatch(drawn({shoe:boots,sock:slouch}),/#010203/)
  assert.equal(hidden(item,{...base(),shoe:boots,sock:slouch}).clear,'shoe')
})

test('closet: a locked tab keeps everything on it, whatever else is shuffled', () => {
  const r=dice(41), full=base(), S=freshShow()
  Object.assign(full,{hat:3,ears:2,pin:4,bag:3,wing:1,itemR:2,itemL:5,glove:2,top:TOPS.findIndex(t=>t.dress),bottom:0,sock:0,shoe:0,dye:0,browColor:'#123456'}); S.members[0].look=full
  for (const g of Object.keys(GROUPS)) for (let i=0;i<120;i++) {
    const rest=Object.keys(GROUPS).filter(k=>k!==g), out=shuffle(S,i%2?rest:[rest[i%rest.length]],r), from=g==='stage'?[S.set,out.set]:[full,out.members[0].look]
    for (const k of GROUPS[g]) assert.equal(from[1][k],from[0][k],g+' '+k)
  }
  // Props still stay in sight when the pose moves around them.
  for (let i=0;i<200;i++) assert.ok(!hides(shuffle(S,['pose'],r).members[0].look))
})

test('closet: every color has its own name in both languages', () => {
  for (const list of [PALETTE,SKINS,HAIRS,EYES,LIPS,[...new Set([...HAIRS,...PALETTE])]]) for (const i of [0,1]) {
    assert.deepEqual(colorNames(['#ffd9e4','#cfe6ff','#ffffff']).map(x=>x[1]),['pale pink','pale blue','white'])
    const names=colorNames(list).map(x=>x[i]); assert.equal(new Set(names).size,list.length); for (const x of names) assert.match(x,i?/^[a-z ]+\d*$/:/^[가-힣 ]+\d*$/)
  }
})

test('AC-1/2: teams survive migration, rapid switches, stale tabs, damage and quota errors',()=>{
  const legacy={show:{...freshShow(),group:'First'},locks:['face'],concept:null}
  const key='seori:closet:now:v1', disk=new Map([[key,JSON.stringify(legacy)]])
  const box={get length(){return disk.size},key:i=>[...disk.keys()][i],getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  const a=open(box)
  assert.equal(typeof a.teams,'function')
  const first=a.start()
  assert.deepEqual(first.show,legacy.show)
  assert.equal(a.save(first),true)
  const b=open(box), stale=b.start()
  for(let i=2;i<=50;i++) assert.equal(a.save({id:'id'+i,number:i,show:{...freshShow(),group:'Band '+i},locks:[]}),true)
  assert.equal(open(box).start().show.group,'Band 50')
  assert.equal(a.teams().length,50)
  assert.equal(disk.get(key),JSON.stringify(legacy))
  assert.ok(a.remove(first))
  assert.equal(b.save(stale),'conflict')
  assert.equal(open(box).teams().length,49)
  assert.ok(a.save(first))
  const bad='seori:closet:team:v2:id4'
  disk.set(bad,'{broken')
  assert.equal(a.teams().length,49)
  assert.equal(a.teams().find(x=>x.id==='id3').show.group,'Band 3')
  box.setItem=()=>{throw Error('quota')}
  assert.equal(a.save({id:'last',number:51,show:freshShow(),locks:[]}),false)
  assert.equal(a.teams().length,50)
  assert.equal(disk.get(bad),'{broken')
  assert.equal(open(box).teams().length,49)
  const copy=a.get('id3')
  copy.show.group='Unsaved'
  assert.equal(a.save(copy),false)
  disk.delete('seori:closet:team:v2:id3')
  assert.equal(a.get('id3'),null)
})

test('AC-3/4: each collection adds twenty parts, three coordinated outfits and two playable concepts',()=>{
  assert.equal(partCount,744)
  assert.equal(OUTFITS.length,38)
  assert.equal(CONCEPTS.length,36)
  assert.equal(SET.scene[0].length,32)
  const seen=new Set()
  for(const [i,scene] of SET.scene[0].slice(28).entries()){
    assert.ok(scene.art)
    assert.ok(readFileSync(new URL('../assets/closet/'+scene.art+'.webp',import.meta.url)).length>10000)
    for(const [key,index] of scene.parts){
      const id=key+':'+index
      assert.ok(!seen.has(id)&&((LOOK[key]??SET[key])[0][index]?.name[1]),id)
      seen.add(id)
    }
    assert.equal(scene.parts.length,20)
    const show=freshShow()
    show.set.scene=i+28
    assert.equal(decode(encode(show)).set.scene,i+28)
    assert.ok(!cardSvg(show,'cut').includes(scene.art+'.webp'))
  }
  assert.equal(seen.size,80)
})
