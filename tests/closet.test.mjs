import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LOOK,SET,EXTRAS,GROUPS,SCHEMES,OUTFIT,MAX_MEMBERS,NAME_MAX,freshShow,cleanShow,cleanLook,cleanName,encode,decode,choose,handHidden,tint,wearOutfit,shuffle,partCount,shapeCount} from '../src/closet/look.mjs'
import {OUTFITS,CONCEPTS,conceptOf,dayNumber,met,worn} from '../src/closet/sets.mjs'
import {TABS,ZOOMS,colorsOf,hidden} from '../src/closet/menu.mjs'
import {compose,cardSvg,spots,pieces,pack,FORMATS} from '../src/closet/card.mjs'
import {doll} from '../src/closet/doll.mjs'
import {family,hsl,HEX,PALETTE,SKINS,HAIRS,EYES,LIPS} from '../src/closet/color.mjs'
import {TOPS,BOTTOMS} from '../src/closet/wear.mjs'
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

test('closet: far more parts and combinations than colour-baked dress-up sheets', () => {
  assert.ok(partCount>=600,String(partCount))
  assert.ok(shapeCount>10n**40n)
  for (const l of lists) {
    for (const o of l) assert.ok(o.name.length===2&&o.name.every(s=>s.trim()),JSON.stringify(o.name))
    for (const i of [0,1]) assert.equal(new Set(l.map(o=>o.name[i])).size,l.length,l.map(o=>o.name[i]).join())
  }
  for (const c of [...PALETTE,...SKINS,...HAIRS,...EYES,...LIPS,...SCHEMES.flatMap(s=>s.c)]) assert.match(c,HEX)
})

test('closet: every part draws in every slot, on light and dark colours', () => {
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
    if (i<120) sound(doll(l,{id:'r'}),'shuffle '+i)
    seen.add(JSON.stringify(l))
  }
  assert.equal(seen.size,400)
  assert.deepEqual([...Object.values(GROUPS).flat()].sort(),[...Object.keys(LOOK),...Object.keys(SET).filter(k=>k!=='formation')].sort())
  for (const only of Object.keys(GROUPS)) {
    const next=shuffle(s,[only],r), old=s.members[0].look, now=next.members[0].look
    // Brows follow the hair colour, and a prop may lower the arms or leave with a pose that hides the hand.
    const free=new Set([...GROUPS[only],...(only==='hair'?['browColor']:[]),...(only==='pose'?['itemR','itemL','hat','ears','pin','bag']:[]),...(only==='extra'?['arm']:[])])
    for (const k of Object.keys(LOOK)) if (!free.has(k)) assert.equal(now[k],old[k],only+' kept '+k)
    if (only!=='stage') assert.deepEqual(next.set,s.set)
  }
})

test('closet: share codes round-trip, keep their meaning and reject damage', () => {
  // A link somebody already sent. If this fails, a list or field was reordered: append instead.
  const old=decode('AQbri6jssq0BAAobKioMKioMKioEBu2VmOuKmACe_xI0VgMTCgkfBgkL_xI0VgQQ_xI0VgYfBQkO_xI0VhALGQcH_xI0VgkfEAUDASATEBYfFwkfGxcf_xI0VhMX_xI0VgkP_xI0VgkV_xI0VgkY_xI0VgkX_xI0VgkO_xI0VgkN_xI0VgkN_xI0VgkR_xI0VgkI_xI0Vgkc_xI0Vgkb_xI0VgkL_xI0VgkI_xI0VgkN_xI0VgkH_xI0Vgk'), look=old.members[0].look
  assert.equal([old.group,old.members[0].name].join(),'단청,하늘')
  assert.equal(Object.entries(LOOK).filter(([,[l]])=>l).map(([k,[l]])=>l[look[k]].name[0]).join('|'),'통통 볼살|처진 졸린 눈|달|없음|갈매기|없음|막대사탕|별 볼|그래픽 라인|초승달|히메 뱅|뻗친 옆머리|낮은 포니테일|양쪽 미니 땋기|무지개|춤추기|옆으로 스텝|많이 오른쪽|상의를 안으로|턱시도 드레스|손등 덮는 소매|한복 깃|응원 배지|픽셀 하트|바지 위 치마|픽셀 하트|연미복|픽셀 하트|스포츠 양말|날개 운동화|산타 모자|반짝이 가루|새싹|마스크|나비|이어폰 줄|손목 시계|전자 기타|접는 부채|투명 응원 가방|노리개|공작 깃털|용 꼬리')
  assert.deepEqual([look.skin,look.eyeR,look.blush,old.set.sceneA],['#123456','#e0245e','#7fdcd8','#8a63f0'])
  const s=freshShow(); s.group='별빛 <b>'; s.members=[{name:'하늘🌟',look:{...base(),topA:'#123456',top:33}},{name:'',look:base()}]; s.set.scene=9
  assert.deepEqual(decode(encode(s)),s)
  assert.match(encode(s),/^[\w-]+$/); assert.ok(encode(freshShow()).length<200)
  for (const bad of ['','abc','A'.repeat(40),encode(s).slice(0,60),encode(s).slice(3),'Ag'+encode(s).slice(2),'가나다'.repeat(20),'A'.repeat(99999)]) assert.equal(decode(bad),null)
  const r=dice(3), code=encode(s)
  for (let i=0;i<600;i++) { const at=Math.floor(r()*code.length), out=decode(code.slice(0,at)+'AZaz09-_'[Math.floor(r()*8)]+code.slice(at+1)); if (out) assert.deepEqual(cleanShow(out),out) }
})

test('closet: links made before a new slot was added still open', () => {
  const s=freshShow(), bytes=[...atob(encode(s).replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0))
  // version, group length, member count, then the length-prefixed set block and the member name.
  const at=3+2+(bytes[3]<<8|bytes[4])+1, len=bytes[at]<<8|bytes[at+1], cut=[...bytes.slice(0,at),0,len-3,...bytes.slice(at+2,-3)]
  const out=decode(btoa(String.fromCharCode(...cut)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''))
  assert.deepEqual(out,s)
})

test('closet: names are trimmed by character and never become markup', () => {
  assert.equal(cleanName('  하늘\n\t별 '),'하늘 별'); assert.equal([...cleanName('🌟'.repeat(30))].length,NAME_MAX); assert.equal(cleanName(null),'')
  const s=freshShow(); s.group='<script>&"'; s.members[0].name=`<img src=x>`
  const svg=cardSvg(s,'card'); assert.doesNotMatch(svg,/<script|<img/); sound(svg,'names')
})

test('closet: picking keeps the choice visible', () => {
  const dress=TOPS.findIndex(t=>t.dress), suit=TOPS.findIndex(t=>t.suit)
  assert.equal(choose(base(),'top',dress).bottom,0); assert.equal(choose(choose(base(),'top',suit),'bottom',1).top,1)
  LOOK.arm[0].forEach((_,arm)=>{ for (const k of ['itemR','itemL']) assert.ok(!handHidden(choose({...base(),arm},k,1),k)) })
  const l=choose(base(),'hat',3); assert.deepEqual(base(),freshShow().members[0].look); assert.equal(l.hat,3)
  assert.ok(hidden({key:'sleeve',needs:'top'},{...base(),top:0}).go); assert.equal(hidden({key:'sleeve'},{...base(),outer:2}).clear,'outer'); assert.equal(hidden({key:'hat'},base()),null)
})

test('closet: outfits and colourways only touch what they say', () => {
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

test('closet: colours carry the names people use', () => {
  const want={'#ffffff':'white','#24202c':'black','#9a94a6':'gray','#e0245e':'red','#ff9fbe':'pink','#ff5f94':'pink','#ffdf6b':'yellow','#ff7a45':'orange','#4fbf6b':'green','#5f6b34':'green','#4a90f0':'blue','#17307d':'blue','#8a63f0':'purple','#6f4a26':'brown'}
  for (const [c,f] of Object.entries(want)) assert.equal(family(c),f,c+' '+hsl(c))
  assert.deepEqual(worn({...base(),top:TOPS.findIndex(t=>t.dress),topA:'#ff9fbe',bottom:1,outer:0,shoe:1,shoeA:'#24202c'}),['pink','black'])
})

test('closet: every slot is reachable from a menu and every zoom exists', () => {
  const items=TABS.flatMap(t=>t.items), slots=new Set(items.flatMap(i=>[i.key,i.pattern,...colorsOf(i).flatMap(c=>[c[0],...(c[3]??[])])]))
  for (const k of [...Object.keys(LOOK),...Object.keys(SET)]) if (k!=='tuck') assert.ok(slots.has(k),k)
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
  assert.equal(all.every(p=>p.look.arm===0&&p.look.tilt===0),true)
  assert.match(doll(bare[0].look,{id:'b',parts:bare[0].parts}),/#f4f0f6/)
  const size=[[300,740],[330,460],[250,320],[300,400],[160,230],[300,300],[560,560],[260,300],[200,240]], list=all.map((p,i)=>({...p,w:size[i][0],h:size[i][1]}))
  let s=2.1, plan; while (!(plan=pack(list,s))) s-=.05
  assert.ok(s>.5); assert.equal(plan.length,9)
  for (const a of plan) { assert.ok(a.px>=0&&a.py>=0&&a.px+a.w*s<=1654&&a.py+a.h*s<=2339); for (const b of plan) if (a!==b) assert.ok(a.px+a.w*s<=b.px||b.px+b.w*s<=a.px||a.py+a.h*s<=b.py||b.py+b.h*s<=a.py,a.key+' '+b.key) }
  assert.ok(Math.abs(FORMATS.card.vw/FORMATS.card.vh-55/85)<.001)
})

test('closet: damaged or blocked storage never stops the studio', () => {
  for (const bad of ['{','null','[]','{"show":5}','{"show":{"members":[{"look":{"top":999,"topA":"red"}}],"at":7}}']) { const v=open(memory({'seori:closet:now:v1':bad})).now(); if (v) assert.deepEqual(cleanShow(v.show),v.show) }
  const blocked=open({getItem(){ throw new Error() },setItem(){ throw new Error() }})
  assert.equal(blocked.now(),null); assert.equal(blocked.keep({}),false); assert.deepEqual(blocked.looks(),[]); assert.deepEqual(blocked.stamps(),{})
  const box=memory(), st=open(box); assert.ok(st.keep({show:freshShow(),locks:['face'],concept:null})); assert.deepEqual(st.now(),{show:freshShow(),locks:['face'],concept:null})
  st.keepLooks(Array.from({length:60},(_,i)=>({id:i,name:'<b>',look:base()}))); assert.equal(st.looks().length,LOOK_MAX)
  box.m['seori:closet:stamps:v1']='{"rock-band":20815,"nope":1,"picnic":"x"}'; assert.deepEqual(st.stamps(),{'rock-band':20815})
})

test('closet: page, home card and files', () => {
  const page=file('play/debut-closet/index.html')
  assert.match(page,/src\/closet\/app\.mjs/); assert.match(page,/closet\.css/); assert.doesNotMatch(page.replaceAll('https://game.seorilabs.com/',''),/https?:/)
  assert.match(file('index.html'),/href="play\/debut-closet\/"/)
  const png=readFileSync(new URL('../assets/debut-closet.png',import.meta.url)); assert.equal(png.readUInt32BE(16),1200); assert.equal(png.readUInt32BE(20),630)
  for (const f of ['app','body','card','color','doll','extras','fabric','face','hair','icons','look','menu','scene','sets','shape','store','wear']) assert.doesNotMatch(file(`src/closet/${f}.mjs`).replaceAll('http://www.w3.org/2000/svg',''),/https?:|fetch\(|XMLHttp|import\(/,f)
})
