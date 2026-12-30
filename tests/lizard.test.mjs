import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LOOK,SET,EXTRAS,GROUPS,SCHEMES,COATS,OUTFIT,SKINS,BELLIES_OF,EYES,OWN,freshShow,cleanLook,encode,decode,choose,hides,handHidden,inFace,tint,coat,wearOutfit,shuffle,partCount,shapeCount} from '../src/lizard/look.mjs'
import {OUTFITS,CONCEPTS,COLLECTIONS,conceptOf,met} from '../src/lizard/sets.mjs'
import {TABS,ZOOMS,COVERS,colorsOf,matters,hidden} from '../src/lizard/menu.mjs'
import {compose,cardSvg,footOf,spots,pieces,pack} from '../src/lizard/card.mjs'
import {doll} from '../src/lizard/doll.mjs'
import {WORDS} from '../src/lizard/words.mjs'
import {TOPS,BOTTOMS,SHOES,SOCKS} from '../src/lizard/wear.mjs'
import {HATS,ITEMS,WINGS,TDECOS,BUDDIES} from '../src/lizard/extras.mjs'
import {CRESTS} from '../src/lizard/body.mjs'
import {FRAMES,PATTERNS} from '../src/lizard/scene.mjs'
import {PATTERNS as SHARED} from '../src/closet/fabric.mjs'
import {HEX,colorNames} from '../src/closet/color.mjs'
import {MAX_MEMBERS} from '../src/closet/state.mjs'
import {covered} from '../src/closet/cover.mjs'
import {vault} from '../src/closet/vault.mjs'
import {WORDS as DEBUT} from '../src/closet/words.mjs'
import * as closet from '../src/closet/look.mjs'

const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const base=()=>freshShow().members[0].look
const dice=(seed=1)=>()=>(seed=seed*48271%2147483647)/2147483647
const lists=[...new Set(Object.values({...LOOK,...SET}).map(([l])=>l).filter(Boolean))]
const items=TABS.flatMap(t=>t.items), at=(list,en)=>{ const i=list.findIndex(o=>o.name[1]===en); assert.ok(i>=0,en); return i }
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
  // An arc or curve that lost a number still parses as text, so the count is checked per command.
  for (const [,d] of svg.matchAll(/ d="([^"]*)"/g)) for (const [,c,rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const size={m:2,l:2,h:1,v:1,c:6,s:4,q:4,t:2,a:7,z:0}[c.toLowerCase()], n=(rest.match(/-?(?:\d+\.?\d*|\.\d+)/g)??[]).length
    assert.ok(size===0?n===0:n>0&&n%size===0,note+' path '+c+rest)
  }
}

test('lizard: as many parts as Debut Closet, all named in both languages', () => {
  assert.equal(partCount,888); assert.ok(partCount>closet.partCount); assert.ok(shapeCount>10n**50n)
  assert.ok(OUTFITS.length>=40&&CONCEPTS.length>=36&&SCHEMES.length>=24&&COATS.length>=24)
  for (const l of [...lists,OUTFITS,SCHEMES,COATS,CONCEPTS,COLLECTIONS]) {
    for (const o of l) { assert.ok(o.name.length===2&&o.name.every(s=>s.trim()),JSON.stringify(o.name)); assert.match(o.name[0],/[가-힣]/); assert.doesNotMatch(o.name[1],/[가-힣]/) }
    for (const i of [0,1]) assert.equal(new Set(l.map(o=>o.name[i])).size,l.length,l.map(o=>o.name[i]).join())
  }
  for (const c of [...SKINS,...BELLIES_OF,...EYES,...SCHEMES.flatMap(s=>s.c),...COATS.flatMap(s=>s.c),...Object.values(OWN).flatMap(Object.values).flatMap(s=>s.split(' '))]) assert.match(c,HEX)
  for (const list of [SKINS,BELLIES_OF,EYES]) for (const i of [0,1]) assert.equal(new Set(colorNames(list).map(x=>x[i])).size,list.length)
  for (const [k,own] of Object.entries(OWN)) for (const i of Object.keys(own)) assert.ok(LOOK[k][0][i]&&!LOOK[k][0][i].none,k+' '+i)
})

test('lizard: every part draws in every slot, on light and dark colors', () => {
  for (const [k,[list]] of Object.entries(LOOK)) if (list) list.forEach((o,i)=>{
    for (const c of ['#ffffff','#24202c']) sound(doll({...choose({...base(),arm:0},k,i),skinA:c,skinB:c,[k+'A']:c,[k+'B']:c},{id:'t'}),`${k} ${o.name[0]} ${c}`)
  })
  for (const [k,[list]] of Object.entries(SET)) if (list) list.forEach((o,i)=>{
    const s=freshShow(); s.set[k]=i; s.members=Array(5).fill(s.members[0])
    sound(compose(s,{w:648,h:1001,id:'t',frame:true}).svg,k+' '+o.name[0]); sound(compose(s,{w:1440,h:1080,id:'t',all:true,frame:true}).svg,k+' all '+o.name[0])
  })
})

test('lizard: every part changes the drawing, so no two choices look the same', () => {
  // Pieces that only show with something else to hold them.
  const need={tuck:{top:9,bottom:16},sleeve:{top:1,topP:0},topP:{top:1},bottomP:{bottom:16},outerP:{outer:1},toe:{shoe:0},sock:{shoe:0,bottom:0},tummy:{top:0,bottom:0}}
  for (const [k,[list]] of Object.entries(LOOK)) if (list) {
    const l={...base(),arm:0,hat:0,pin:0,glasses:0,...need[k]}, seen=new Map()
    list.forEach((o,i)=>{ const svg=doll({...l,[k]:i,...(EXTRAS[k]?{[k+'A']:'#4a90f0',[k+'B']:'#ffdf6b'}:{})},{id:'u'}); assert.ok(!seen.has(svg),`${k}: ${o.name[0]} = ${seen.get(svg)}`); seen.set(svg,o.name[0]) })
  }
})

test('lizard: shuffles stay dressed, drawable, shareable and leave locked tabs alone', () => {
  const r=dice(7), seen=new Set()
  let s=freshShow()
  for (let i=0;i<400;i++) {
    s=shuffle(s,Object.keys(GROUPS),r)
    const l=s.members[0].look
    assert.deepEqual(cleanLook(l),l); assert.deepEqual(decode(encode(s)),s)
    assert.ok(l.top&&(l.bottom||TOPS[l.top].dress||TOPS[l.top].suit),'dressed')
    for (const k of ['itemR','itemL']) assert.ok(!l[k]||(!handHidden(l,k)&&!inFace(l,k)),'prop in sight, beside the face')
    if (i<120) sound(doll(l,{id:'r'}),'shuffle '+i)
    seen.add(JSON.stringify(l))
  }
  assert.equal(seen.size,400)
  assert.deepEqual([...Object.values(GROUPS).flat()].sort(),[...Object.keys(LOOK),...Object.keys(SET).filter(k=>k!=='formation')].sort())
  const full={...base(),hat:3,pin:4,bag:3,wing:1,itemR:2,itemL:5,glove:2,tdeco:3,buddy:4,top:TOPS.findIndex(t=>t.dress),bottom:0,sock:0,shoe:0,browColor:'#123456'}, S={...freshShow(),members:[{name:'',look:full}]}
  for (const g of Object.keys(GROUPS)) for (let i=0;i<120;i++) {
    const rest=Object.keys(GROUPS).filter(k=>k!==g), out=shuffle(S,i%2?rest:[rest[i%rest.length]],r), from=g==='stage'?[S.set,out.set]:[full,out.members[0].look]
    for (const k of GROUPS[g]) assert.equal(from[1][k],from[0][k],g+' '+k)
  }
  for (let i=0;i<200;i++) assert.ok(!hides(shuffle(S,['pose'],r).members[0].look))
})

test('lizard: share codes round-trip, keep their meaning and are not mistaken for a Debut Closet link', () => {
  // A link somebody already sent, wearing the last part of every list. If this fails, a list or field was reordered: append instead.
  const old=decode('TAbstIjroZ0BAAolKmEVBwAUGhMEBuqyjOy9lABiCx8H_xI0VjJIBwcTNkgTBxMRCVIACQUKMgoHF18MBwsNFAgRBQQEAS8XFRsIJwAOHCckExknEwAOAA4ZCQAoCAAcGgATBQgVCAAPAAczCAAzCAAOCAANCAAXCAAVCAATDCp9LA'), worn={...old.members[0].look,...old.set}
  assert.equal([old.group,old.members[0].name].join(),'초록,게코')
  assert.equal(Object.entries({...LOOK,...SET}).filter(([,[l]])=>l).map(([k,[l]])=>l[worn[k]].name[0]).join('|'),'꼬마 용|나뭇결|마른 땅|콧수염|점박이 배|꽃잎 볏|상어 꼬리|별 발끝|네모 눈|과녁|꽃잎 속눈썹|잎사귀 눈썹|콧수염 코|혀 날름|연지 곤지|해적 줄|딸기 스티커|치즈!|한 발 앞으로|많이 왼쪽|왼쪽으로 번쩍|상의를 안으로|우편 조끼|해파리 소매|꽃목걸이 깃|멜빵|달걀|작업 앞치마|달걀|파도 망토|달걀|발가락 양말|젤리 슈즈|바람개비 모자|안테나 머리띠|마스크|턱받이|꽃 팔찌|알|알|곤충 채집통|훌라후프|해님 후광|캐릭터 스티커|아기 공룡|투명|물안개|수조 유리|꼭 붙어서')
  assert.deepEqual([worn.skinA,worn.eyeR,worn.buddyB,worn.sceneA],['#123456','#e0245e','#8a63f0','#8a63f0'])
  const s=freshShow(); s.group='초록 <b>'; s.members=[{name:'게코🦎',look:{...base(),topA:'#123456',top:33}},{name:'',look:base()}]; s.set.scene=9
  assert.deepEqual(decode(encode(s)),s); assert.match(encode(s),/^[\w-]+$/); assert.ok(encode(freshShow()).length<200)
  for (const bad of ['','abc','A'.repeat(40),encode(s).slice(0,60),'가나다'.repeat(20)]) assert.equal(decode(bad),null)
  // Same bytes, other lists: a code pasted into the other game is refused instead of opening as a stranger.
  const r=dice(3); let mine=freshShow(), idol=closet.freshShow()
  for (let i=0;i<60;i++) { mine=shuffle(mine,Object.keys(GROUPS),r); idol=closet.shuffle(idol,Object.keys(closet.GROUPS),r); assert.equal(closet.decode(encode(mine)),null); assert.equal(decode(closet.encode(idol)),null) }
  const code=encode(s), abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  for (let i=0;i<code.length-1;i++) assert.equal(decode(code.slice(0,i)+abc[(abc.indexOf(code[i])+1)%64]+code.slice(i+1)),null,'changed at '+i)
})

test('lizard: picking keeps the choice visible', () => {
  const dress=TOPS.findIndex(t=>t.dress), suit=TOPS.findIndex(t=>t.suit)
  assert.equal(choose(base(),'top',dress).bottom,0); assert.equal(choose(choose(base(),'top',suit),'bottom',1).top,1)
  TOPS.forEach((t,top)=>{ if (t.dress||t.suit) BOTTOMS.forEach((b,bottom)=>{ if (!bottom) return
    const l=choose(choose(base(),'top',top),'bottom',bottom); assert.equal(l.bottom,bottom); assert.ok(l.top===1||(l.top===top&&b.long&&t.dress),t.name[0]+' '+b.name[0]) }) })
  LOOK.arm[0].forEach((_,arm)=>{ for (const k of ['itemR','itemL']) assert.ok(!handHidden(choose({...base(),arm},k,1),k)) })
  // A hat that sits on the crown presses the crest down and says so; the others leave it alone.
  CRESTS.forEach((c,crest)=>{ if (!c.f) return; HATS.forEach((hat,i)=>{
    const w=hidden(items.find(x=>x.key==='crest'),{...base(),crest,hat:i}); assert.equal(w?.clear,hat.covers?'hat':undefined,c.name[0]+' '+hat.name[0])
    if (crest===1) assert.equal(doll({...base(),crest,hat:i},{id:'h'})===doll({...base(),crest:0,hat:i},{id:'h'}),!!hat.covers,hat.name[0]) }) })
  for (const [key,l,clear] of [['toe',{shoe:1},'shoe'],['toe',{shoe:at(SHOES,'Sandals')},undefined],['toe',{shoe:0},undefined],['sleeve',{outer:2},'outer'],['sock',{shoe:at(SHOES,'Long boots'),sock:at(SOCKS,'Slouch socks')},'shoe'],['sock',{shoe:1,sock:at(SOCKS,'Toe socks')},'shoe']]) assert.equal(hidden(items.find(i=>i.key===key),{...base(),...l})?.clear,clear,key)
  // Untouched accessories arrive in their own colors, chosen colors stay.
  const straw=choose(base(),'hat',at(HATS,'Straw hat')), santa=choose(straw,'hat',at(HATS,'Santa hat')); assert.deepEqual([santa.hatA,santa.hatB],['#e0245e','#ffffff'])
  assert.equal(choose({...straw,hatA:'#4a90f0'},'hat',at(HATS,'Santa hat')).hatA,'#4a90f0')
})

test('lizard: a tall prop never ends up over the face without a word', () => {
  ITEMS.forEach((it,i)=>{ if (it.tall) LOOK.arm[0].forEach((_,arm)=>{ for (const k of ['itemR','itemL']) {
    assert.ok(!inFace(choose({...base(),arm},k,i),k))
    const l={...base(),[k]:i,arm}; if (inFace(l,k)) { assert.equal(hidden({key:'arm'},l).clear,k); assert.equal(hidden({key:k},l).clear,'arm') } } }) })
  const over=(item,pose,k='itemR')=>inFace({...base(),[k]:at(ITEMS,item),arm:at(LOOK.arm[0],pose)},k)
  assert.deepEqual([over('Umbrella','Singing'),over('Kite','Hands on cheeks'),over('Umbrella','Relaxed'),over('Kite','Wave'),over('Microphone','Singing'),over('Umbrella','Hands on belly'),over('Toy sword','Hands on belly')],[true,true,false,false,false,true,false])
})

test('lizard: outfits, body colors and color sets only touch what they say', () => {
  for (const o of OUTFITS) { assert.deepEqual(Object.keys(o.look).sort(),[...OUTFIT].sort(),o.name[0]); const l={...base(),...o.look}; assert.deepEqual(cleanLook(l),l,o.name[0]); assert.ok(l.top&&(l.bottom||TOPS[l.top].dress||TOPS[l.top].suit),o.name[0]) }
  for (const s of SCHEMES) { const l=tint(base(),s.c); assert.deepEqual(cleanLook(l),l); for (const k of ['skinA','belly','eyeR','crestA','buddyA','top','bottomP']) assert.equal(l[k],base()[k]); assert.deepEqual(tint(l,s.c),l) }
  for (const s of COATS) { const l=coat(base(),s.c); assert.deepEqual(cleanLook(l),l); for (const k of ['topA','eyeR','morph','shoeA','hatA']) assert.equal(l[k],base()[k]); assert.deepEqual(coat(l,s.c),l) }
  const other=shuffle(freshShow(),Object.keys(GROUPS),dice(5)).members[0].look, same=wearOutfit(base(),other)
  for (const k of Object.keys(LOOK)) assert.equal(same[k],(OUTFIT.includes(k)?other:base())[k])
})

test('lizard: each concept can be met, is not met by accident, and comes round', () => {
  assert.equal(new Set(CONCEPTS.map(c=>c.id)).size,CONCEPTS.length)
  assert.equal(new Set(CONCEPTS.map((_,d)=>conceptOf(20000+d).id)).size,CONCEPTS.length)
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

test('lizard: a wish accepts every part it names and nothing that is not drawn', () => {
  const bare={...base(),pin:0,buddy:0}, set=freshShow().set, odd=['circus-day hat Top hat']
  for (const c of CONCEPTS) for (const w of c.wishes) for (const [k,[list]] of Object.entries({...LOOK,...SET})) if (list) list.forEach((o,i)=>{
    const [ko,en]=o.name.map(s=>s.toLowerCase()), said=(en.includes(' ')&&w.text[1].toLowerCase().includes(en))||(ko.includes(' ')&&w.text[0].includes(ko))
    if (said&&!odd.includes([c.id,k,o.name[1]].join(' '))) assert.ok(w.test(k in SET?bare:{...bare,outer:k==='outerP'?1:0,[k]:i},k in SET?{...set,[k]:i}:set),[c.id,w.text[0],k,o.name[0]].join()) })
  const wish=(id,n)=>CONCEPTS.find(c=>c.id===id).wishes[n], all=(id,n,k,...ids)=>{ for (const v of ids) assert.ok(wish(id,n).test({...bare,[k]:v},set),[id,k,LOOK[k][0][v].name[0]].join()) }, none=(id,n,l)=>assert.ok(!wish(id,n).test({...bare,...l},set),id+JSON.stringify(l))
  all('dragon-castle',2,'hat',12,13,21,22); all('city-gecko',2,'glasses',4,5,6,17); all('city-gecko',2,'pin',25); all('space-gecko',2,'crest',9); all('circus-day',1,'mark',2,3); all('chef-day',2,'mouth',8,9,10,11,23); all('chef-day',3,'itemL',15,41); all('sleepy-nest',2,'eye',6,11,14)
  all('family-photo',3,'mouth',6,7,17); all('family-photo',2,'neck',14); none('family-photo',3,{mouth:1}); none('family-photo',1,{collar:11}); none('detective-gecko',3,{eye:7})
  assert.ok(wish('family-photo',1).test({...bare,collar:8},set)); none('family-photo',1,{collar:8,top:0}); none('cactus-fiesta',2,{deco:13,top:0})
})

test('lizard: each theme gathers its outfits and twenty parts, and every outfit has one home', () => {
  assert.deepEqual(COLLECTIONS.flatMap(c=>c.outfits).sort((a,b)=>a-b),OUTFITS.map((_,i)=>i))
  for (const c of COLLECTIONS) {
    assert.equal(c.parts.length,20); assert.equal(new Set(c.parts.map(String)).size,20)
    for (const [k,i] of c.parts) { assert.ok((LOOK[k]??SET[k])[0][i]&&!(LOOK[k]??SET[k])[0][i].none,c.name[0]+' '+k+i); assert.ok(k==='topP'||items.some(x=>x.key===k),k) }
    assert.deepEqual(c.parts.slice(-3).map(p=>p[0]),['scene','effect','frame'])
  }
})

test('lizard: every slot is reachable from a menu, shows its colors, and every zoom exists', () => {
  const slots=new Set(items.flatMap(i=>[i.key,i.pattern,...colorsOf(i).flatMap(c=>[c[0],...(c[3]??[])])]))
  for (const k of [...Object.keys(LOOK),...Object.keys(SET)]) assert.ok(slots.has(k),k)
  for (const t of TABS) { assert.ok(t.id in GROUPS); assert.ok(t.zoom in ZOOMS); for (const i of t.items) { assert.ok(!i.zoom||i.zoom in ZOOMS); for (const k of Object.keys(i.hide)) assert.ok(k in LOOK,i.key+' hides '+k) } }
  for (const [k,to] of COVERS) assert.ok(LOOK[k][0][to],k)
  assert.deepEqual(COATS.filter(s=>JSON.stringify(coat(base(),s.c))===JSON.stringify(base())).map(s=>s.name[1]),['New leaf gecko'])
  const show=o=>({...freshShow(),members:[{name:'',look:{...base(),...o}}]}), on=(key,o)=>colorsOf(items.find(i=>i.key===key),show(o)).map(c=>c[0])
  assert.deepEqual(on('hat',{hat:0}),[]); assert.deepEqual(on('hat',{hat:1}),['hatA','hatB']); assert.deepEqual(on('morph',{morph:0}),['skinA']); assert.deepEqual(on('morph',{morph:1}),['skinA','skinB'])
  // Painted nails, a dragon tail and a frill take the accent color, so their own tabs offer it.
  for (const [k,v] of [['toe',6],['tail',8],['head',6]]) assert.ok(on(k,{[k]:v,crest:0,shoe:0}).includes('crestA'),k)
  assert.ok(!on('toe',{crest:0}).includes('crestA'))
  assert.ok(matters(show({}),['topA'])); assert.ok(!matters(show({top:0}),['topA']))
})

test('lizard: a covered part names what covers it', async () => {
  const glove=items.find(i=>i.key==='glove'), on={...base(),glove:8,outer:15}, by=key=>async(a,b)=>a.glove===b.glove||a[key]?0:100
  assert.equal((await covered(glove,on,by('outer'),COVERS)).clear,'outer')
  assert.equal(await covered(glove,on,async()=>0,COVERS),null)
})

test('lizard: a family never leaves the frame in any formation', () => {
  for (const [w,h] of [[648,1001],[1440,1080],[1700,900],[900,1400]]) for (let f=0;f<SET.formation[0].length;f++) for (let c=1;c<=MAX_MEMBERS;c++) {
    const list=spots(c,f,w,h); assert.deepEqual(list.map(p=>p.i).sort(),[...Array(c).keys()])
    for (const p of list) { assert.ok(p.x+20*p.s>=-1&&p.x+580*p.s<=w+1,[w,h,f,c].join()); assert.ok(p.y>=-1&&p.y+786*p.s<=h,[w,h,f,c].join()) }
    for (const a of list) for (const b of list) if (a.i<b.i) assert.ok(Math.hypot(a.x+300*a.s-b.x-300*b.s,a.y+300*a.s-b.y-300*b.s)>150*a.s,[f,c].join())
  }
})

test('lizard: paper doll pieces cover the look and never overlap on the page', () => {
  const none={top:0,bottom:0,outer:0,sock:0,shoe:0,pin:0,buddy:0}
  assert.deepEqual(pieces({...base(),...none}).map(p=>p.key),['body'])
  assert.deepEqual(pieces({...base(),...none,tdeco:3,glove:6}).map(p=>[p.key,p.look.tdeco,p.look.glove]),[['body',3,6]])
  const all=pieces({...base(),outer:2,hat:1,wing:1,itemR:1,neck:1}); assert.deepEqual(all.map(p=>p.key),['body','top','bottom','outer','shoes','head','back','hand','neck','friend'])
  assert.ok(all.every(p=>p.look.arm===0&&p.look.tilt===0))
  const size=[[560,680],[300,260],[260,200],[360,330],[260,110],[330,300],[620,560],[200,260],[240,200],[230,230]], list=all.map((p,i)=>({...p,w:size[i][0],h:size[i][1]}))
  let s=2.1, plan; while (!(plan=pack(list,s))) s-=.05
  assert.ok(s>.5); assert.equal(plan.length,10)
  for (const a of plan) for (const b of plan) if (a!==b) assert.ok(a.px+a.w*s<=b.px||b.px+b.w*s<=a.px||a.py+a.h*s<=b.py||b.py+b.h*s<=a.py,a.key+' '+b.key)
  FRAMES.forEach((f,frame)=>{ if (f.plate) for (const kind of ['card','poster']) assert.ok(footOf({...freshShow(),set:{...freshShow().set,frame}},kind)<.86,f.name[1]) })
  const s2=freshShow(); s2.group='<script>&"'; s2.members[0].name='<img src=x>'; const svg=cardSvg(s2,'card'); assert.doesNotMatch(svg,/<script|<img/); sound(svg,'names')
})

test('lizard: families are kept apart from Debut Closet teams', () => {
  const disk=new Map(), box={get length(){return disk.size},key:i=>[...disk.keys()][i],getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  const mine=vault(box,{prefix:'seori:lizard:',concepts:CONCEPTS,freshShow,cleanShow:s=>s,cleanLook}), debut=vault(box,{prefix:'seori:closet:',concepts:[],...closet})
  assert.ok(mine.save({...mine.start(),show:{...freshShow(),group:'초록 가족'}})); assert.ok(debut.save(debut.start()))
  assert.equal(mine.teams().length,1); assert.equal(debut.teams().length,1); assert.equal(mine.start().show.group,'초록 가족')
  assert.ok([...disk.keys()].every(k=>/^seori:(lizard|closet):/.test(k)))
})

test('lizard: the page says the same things as Debut Closet, in its own words', () => {
  assert.deepEqual(Object.keys(WORDS).sort(),Object.keys(DEBUT).sort())
  for (const [k,w] of Object.entries(WORDS)) { const [ko,en]=typeof w==='function'?w(2,3):w; assert.equal(typeof w,typeof DEBUT[k],k); assert.match(ko,/[가-힣]/,k); assert.doesNotMatch(en,/[가-힣]|undefined/,k); assert.doesNotMatch(ko,/멤버|아이돌|솔로|그룹|undefined/,k) }
  const page=file('play/lizard-closet/index.html'); assert.match(page,/src\/lizard\/app\.mjs/); assert.match(file('index.html'),/href="play\/lizard-closet\/"/)
  for (const f of ['app','body','card','doll','extras','face','gear','hats','look','menu','scene','sets','wear','words']) assert.doesNotMatch(file(`src/lizard/${f}.mjs`),/https?:|fetch\(|XMLHttp|import\(/,f)
  for (const f of ['camera','catalogue','concepts','items','state','studio','tailor','vault','words']) assert.doesNotMatch(file(`src/closet/${f}.mjs`).replaceAll('http://www.w3.org/2000/svg',''),/https?:|XMLHttp|import\(/,f)
  // Only the shared parts of the closet are loaded: none of the idols' own drawings.
  const seen=new Set(), walk=p=>{ if (seen.has(p)) return; seen.add(p); for (const [,q] of file(p).matchAll(/from '(\.[^']+)'/g)) walk(new URL(q,'file:///'+p).pathname.slice(1)) }
  walk('src/lizard/app.mjs'); for (const f of ['hair','face','body','wear','extras','doll','look','sets','menu','card']) assert.ok(!seen.has(`src/closet/${f}.mjs`),f)
  assert.deepEqual(PATTERNS.slice(0,SHARED.length),SHARED)
  assert.ok(WINGS.length>=20&&TDECOS.length>=20&&BUDDIES.length>=18)
})
