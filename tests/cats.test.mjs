import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import * as closet from '../src/closet/look.mjs'
import {WORDS as DEBUT} from '../src/closet/words.mjs'
import {WORDS as LIZARD} from '../src/lizard/words.mjs'
import {WORDS} from '../src/cats/words.mjs'
import {covered} from '../src/closet/cover.mjs'
import {ICONS} from '../src/closet/icons.mjs'
import {TABS as DEBUT_TABS} from '../src/closet/menu.mjs'
import {TABS as LIZARD_TABS} from '../src/lizard/menu.mjs'
import {LOOK,SET,EXTRAS,GROUPS,SCHEMES,OUTFIT,MAX_MEMBERS,freshShow,cleanShow,cleanLook,encode,decode,choose,hides,handHidden,behindHead,inFace,tint,wearOutfit,shuffle,partCount,shapeCount} from '../src/cats/look.mjs'
import {OUTFITS,CONCEPTS,COLLECTIONS,conceptOf,met,worn} from '../src/cats/sets.mjs'
import {BREEDS} from '../src/cats/breeds.mjs'
import {TABS,ZOOMS,colorsOf,matters,hidden} from '../src/cats/menu.mjs'
import {COVERS} from '../src/cats/cover.mjs'
import {compose,cardSvg,footOf,spots,pieces} from '../src/cats/card.mjs'
import {doll} from '../src/cats/doll.mjs'
import {contrast,colorNames,family,HEX,PALETTE,COATS as FURS,EYES,NOSES} from '../src/cats/color.mjs'
import {WHITES} from '../src/cats/coat.mjs'
import {MOUTHS,ink} from '../src/cats/face.mjs'
import {TAILS,ARMS} from '../src/cats/body.mjs'
import {TOPS,BOTTOMS} from '../src/cats/wear.mjs'
import {HATS,PINS,ITEMS} from '../src/cats/extras.mjs'
import {FRAMES} from '../src/cats/scene.mjs'
import {open,LOOK_MAX} from '../src/cats/store.mjs'

const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const base=()=>freshShow().members[0].look
const dice=(seed=1)=>()=>(seed=seed*48271%2147483647)/2147483647
const lists=[...new Set(Object.values({...LOOK,...SET}).map(([l])=>l).filter(Boolean)),BREEDS,OUTFITS,CONCEPTS,SCHEMES]
const items=TABS.flatMap(t=>t.items), item=k=>items.find(i=>i.key===k), at=(list,en)=>{ const i=list.findIndex(o=>o.name[1]===en); assert.ok(i>=0,en); return i }
const memory=(seed={})=>{ const m=new Map(Object.entries(seed)); return {m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>{ m.set(k,v) },removeItem:k=>{ m.delete(k) }} }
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

test('cats: as rich as Debut Closet, and every name is there once in both languages', () => {
  assert.ok(partCount>=closet.partCount,partCount+' of '+closet.partCount)
  assert.ok(shapeCount>10n**40n)
  assert.ok(OUTFITS.length>=38&&CONCEPTS.length>=36&&SCHEMES.length>=24&&BREEDS.length>=40)
  for (const l of lists) {
    for (const o of l) assert.ok(o.name.length===2&&o.name.every(s=>s?.trim()),JSON.stringify(o.name))
    for (const i of [0,1]) assert.equal(new Set(l.map(o=>o.name[i])).size,l.length,l.map(o=>o.name[i]).join())
  }
  for (const c of [...PALETTE,...FURS,...EYES,...NOSES,...SCHEMES.flatMap(s=>s.c)]) assert.match(c,HEX)
  for (const l of [PALETTE,FURS,EYES,NOSES,[...new Set([...FURS,...PALETTE])]]) for (const i of [0,1]) assert.equal(new Set(colorNames(l).map(x=>x[i])).size,l.length)
})

test('cats: every part draws in every slot, on white and black fur', () => {
  for (const [k,[list]] of Object.entries(LOOK)) if (list) list.forEach((o,i)=>{
    for (const c of ['#ffffff','#24202c']) sound(doll({...choose({...base(),arm:0,furA:c,whiteA:c},k,i),[k+'A']:c,[k+'B']:c},{id:'t'}),`${k} ${o.name[0]} ${c}`)
  })
  for (const b of BREEDS) sound(doll({...base(),...b.look},{id:'t'}),b.name[0])
  for (const [k,[list]] of Object.entries(SET)) if (list) list.forEach((o,i)=>{
    const s=freshShow(); s.set[k]=i; s.members=Array(5).fill(s.members[0])
    sound(compose(s,{w:648,h:1001,id:'t',frame:true}).svg,k+' '+o.name[0]); sound(compose(s,{w:1440,h:1080,id:'t',all:true,frame:true}).svg,k+' all '+o.name[0])
  })
})

// cats_browser.py compares pixels, so a part that is there but cannot be seen is found as well.
test('cats: no entry of a list is a copy of another', () => {
  // Shown on a cat that wears what the part needs, in colors that tell the parts apart.
  const ready={top:1,arm:0,itemL:0}
  for (const [k,[list]] of Object.entries(LOOK)) if (list&&!/P$/.test(k)) {
    const drawn=list.map((o,i)=>doll({...base(),...ready,...(k==='charm'?{tail:0}:k==='bottom'?{top:0}:k==='white'?{coat:0}:{}),[k]:i},{id:'t'}))
    assert.equal(new Set(drawn).size,list.length,k+': '+list.filter((o,i)=>drawn.indexOf(drawn[i])!==i).map(o=>o.name[1]).join())
  }
  LOOK.topP[0].forEach((p,i)=>assert.ok(i===0||doll({...base(),top:1,topP:i},{id:'t'})!==doll({...base(),top:1,topP:0},{id:'t'}),p.name[1]))
})

test('cats: shuffles are drawable, shareable, all different and leave locked tabs alone', () => {
  const r=dice(7), seen=new Set()
  let s=freshShow()
  for (let i=0;i<400;i++) {
    s=shuffle(s,Object.keys(GROUPS),r)
    const l=s.members[0].look
    assert.deepEqual(cleanLook(l),l); assert.deepEqual(decode(encode(s)),s)
    for (const k of ['itemR','itemL']) assert.ok(!l[k]||(!handHidden(l,k)&&!inFace(l,k)),'prop in sight')
    assert.ok(!l.charm||TAILS[l.tail].p,'a charm hangs on a tail'); assert.ok(!(l.bottom&&(TOPS[l.top].dress||TOPS[l.top].suit)),'no bottom over a dress')
    if (i<120) sound(doll(l,{id:'r'}),'shuffle '+i)
    seen.add(JSON.stringify(l))
  }
  assert.equal(seen.size,400)
  assert.deepEqual([...Object.values(GROUPS).flat()].sort(),[...Object.keys(LOOK),...Object.keys(SET).filter(k=>k!=='formation')].sort())
  // A locked tab keeps everything on it, whatever else is shuffled.
  const S=freshShow(), full=Object.assign(S.members[0].look,{hat:3,pin:4,bag:3,wing:1,itemR:2,itemL:5,glove:2,charm:3,seat:2,top:TOPS.findIndex(t=>t.dress),bottom:0,browA:'#123456'})
  for (const g of Object.keys(GROUPS)) for (let i=0;i<120;i++) {
    const rest=Object.keys(GROUPS).filter(k=>k!==g), out=shuffle(S,i%2?rest:[rest[(i>>1)%rest.length]],r), from=g==='stage'?[S.set,out.set]:[full,out.members[0].look]
    for (const k of GROUPS[g]) assert.equal(from[1][k],from[0][k],g+' '+k)
  }
  for (let i=0;i<200;i++) assert.ok(!hides(shuffle(S,['pose'],r).members[0].look))
})

test('cats: links keep their meaning, and the two dress-up games refuse each other', () => {
  // A link somebody already sent. If this fails, a list or field was reordered: append instead.
  const old=decode('ZQzqs6jrqqnrjIDsnqUBABAaKv__n3oPDCgQ_-BFPiIABuuCmOu5hACq_xI0VjQAAAkHAQEABAsI__-fsA0j__-fegMBT0oB_yocIgU0BVIN__-Powj_a0pAAw4O__-fegoDAwwMEBj_4EU-IP__n3oAFAn_4EU-AA4UDP__n3oNAP__n3oI_-BFPgAt_-BFPgAF__-fegAR_-BFPgAJ__-fegAA_-BFPgAF__-fegAr_-BFPgAG__-fegAK_-BFPgAL__-fegAJ_-BFPgAH__-fegBRlw'), look=old.members[0].look
  assert.equal([old.group,old.members[0].name].join(),'골목대장,나비')
  assert.equal(Object.entries(LOOK).filter(([,[l]])=>l).map(([k,[l]])=>l[look[k]].name[0]).join('|'),'반반 얼굴|가슴 하트|흰 양말|날씬|짧은 털|하트|속털 복슬|하트 끝|삐죽 머리|졸린 눈|동그란 동공|살짝|짱구 눈썹|얼룩 코|막대 사탕|굵은 수염|빗금|연지 곤지|뒷짐|한 발 들기|많이 오른쪽|점프수트|줄무늬 팔|별 카라|털실 뭉치|발바닥|나팔바지|별|실험 가운|그라데이션|짝짝이 양말|젤리 슈즈|도토리 모자|꽃 세 송이|돋보기|턱받이 두건|없음|장난감 쥐|마이크|물통|로켓 배낭|물고기 장식|꼬마 유령|딸기 케이크')
  assert.deepEqual([look.furA,look.eyeR,look.blush,old.set.sceneA],['#123456','#e0455a','#ff7a45','#8a63f0'])
  const s=freshShow(); s.group='냥 <b>'; s.members=[{name:'나비🌟',look:{...base(),furA:'#123456',top:33}},{name:'',look:base()}]; s.set.scene=9
  assert.deepEqual(decode(encode(s)),s); assert.match(encode(s),/^[\w-]+$/); assert.ok(encode(freshShow()).length<200)
  const code=encode(s)
  for (const bad of ['',code.slice(0,60),code.slice(3),code.slice(0,-1),code+'AAAA','가나다'.repeat(20)]) assert.equal(decode(bad),null)
  assert.equal(closet.decode(encode(freshShow())),null); assert.equal(decode(closet.encode(closet.freshShow())),null)
})

test('cats: every way to reach a color fits in one byte of a link', () => {
  const s=freshShow(), known=[...new Set([...PALETTE,...FURS,...EYES,...NOSES])]; assert.ok(known.length<255)
  for (const c of [...known,'#010203']) { s.members[0].look.furA=c; assert.equal(decode(encode(s)).members[0].look.furA,c) }
})

test('cats: picking keeps the choice visible', () => {
  const dress=TOPS.findIndex(t=>t.dress), suit=TOPS.findIndex(t=>t.suit)
  for (const t of [dress,suit]) { assert.equal(choose({...base(),bottom:2},'top',t).bottom,0); assert.deepEqual([1,1],(l=>[l.top,l.bottom])(choose({...base(),top:t},'bottom',1))) }
  ARMS.forEach((_,arm)=>{ for (const k of ['itemR','itemL']) ITEMS.forEach((it,i)=>{ if (!i) return; const l=choose({...base(),arm},k,i); assert.ok(!handHidden(l,k)&&!inFace(l,k),[it.name[1],arm]) }) })
  assert.ok(ARMS.some((_,arm)=>inFace({...base(),itemR:at(ITEMS,'Umbrella'),arm},'itemR')))
  const none=at(TAILS,'No tail'); assert.equal(TAILS[choose({...base(),tail:none},'charm',1).tail].p!==undefined,true); assert.equal(hidden({key:'charm'},{...base(),tail:none}).go,'cat/tail')
  assert.equal(choose({...base(),charm:4},'tail',none).charm,0); assert.equal(choose({...base(),charm:4},'tail',1).charm,4)
  assert.ok(hidden({key:'sleeve',needs:'top'},{...base(),top:0}).go); assert.equal(hidden({key:'sleeve'},{...base(),top:1,outer:2}).clear,'outer'); assert.equal(hidden({key:'hat'},base()),null)
  // Untouched accessories arrive in their own colors, chosen colors stay.
  const straw=choose(base(),'hat',at(HATS,'Straw hat')), santa=choose(straw,'hat',at(HATS,'Santa hat')); assert.notEqual(straw.hatA,santa.hatA); assert.equal(choose({...straw,hatA:'#4a90f0'},'hat',15).hatA,'#4a90f0')
})

test('cats: a pattern dresses the cat and tall props stay out from behind the head', () => {
  for (const [k,cloth] of [['topP','top'],['bottomP','bottom'],['outerP','outer']]) { const l=choose(base(),k,4); assert.equal(l[k],4); assert.ok(l[cloth]>0,k); assert.equal(choose({...base(),[cloth]:2},k,4)[cloth],2); assert.equal(choose(base(),k,0)[cloth],0) }
  const pose=at(ARMS,'Pretty please'), balloons=at(ITEMS,'Balloons'), l={...base(),itemR:balloons,arm:pose}
  assert.ok(behindHead(l,'itemR')); assert.ok(hides(l)); assert.equal(hidden(item('itemR'),l).clear,'arm'); assert.equal(choose({...base(),arm:pose},'itemR',balloons).arm,0); assert.equal(choose({...base(),arm:pose},'itemR',at(ITEMS,'Doughnut')).arm,pose)
  assert.equal(hidden(item('color'),base()).go,'wear/top'); assert.equal(hidden(item('color'),{...base(),top:1}),null)
})

test('cats: hats press tufts down and hoods cover the ears, and the panel says so', () => {
  const svg=o=>doll({...base(),...o},{id:'h'}), tuft=1
  HATS.forEach((hat,i)=>{
    assert.equal(svg({hat:i})===svg({hat:i,tuft}),Boolean(hat.cap),hat.name[1]); assert.equal(hidden({key:'tuft'},{...base(),hat:i,tuft})?.clear,hat.cap?'hat':undefined)
    assert.equal(svg({hat:i})===svg({hat:i,ear:2}),hat.ears===0,hat.name[1]+' ears'); assert.equal(hidden({key:'ear'},{...base(),hat:i})?.clear,hat.ears===0?'hat':undefined)
  })
  PINS.forEach((p,pin)=>assert.equal(svg({pin})===svg({pin,tuft}),Boolean(p.cap),p.name[1]))
  // Cut-out sheets draw the head without the hat, so ears and tuft have to be whole there.
  const hood=HATS.findIndex(h=>h.ears===0); assert.equal(doll({...base(),hat:hood,tuft},{id:'h',parts:['body']}),doll({...base(),hat:0,tuft},{id:'h',parts:['body']}))
})

test('cats: a covered part names what covers it', async () => {
  const cuffs=item('glove'), on={...base(),glove:3,outer:2}, by=(...keys)=>async(a,b)=>a.glove===b.glove?0:keys.every(k=>!a[k])?100:0
  assert.equal((await covered(cuffs,on,by('outer'),COVERS)).clear,'outer'); assert.equal(await covered(cuffs,{...on,outer:0},by('outer'),COVERS),null); assert.equal(await covered(cuffs,on,async()=>0,COVERS),null)
})

test('cats: breeds, outfits and color sets only touch what they say', () => {
  const keys=Object.keys(BREEDS[0].look).sort(), looks=new Set()
  for (const b of BREEDS) { assert.deepEqual(Object.keys(b.look).sort(),keys,b.name[0]); const l={...base(),...b.look}; assert.deepEqual(cleanLook(l),l,b.name[0]); looks.add(JSON.stringify(b.look)) }
  assert.equal(looks.size,BREEDS.length)
  for (const k of keys) assert.ok(!OUTFIT.includes(k),k+' stays when clothes change')
  assert.ok(BREEDS.some(b=>Object.entries(b.look).every(([k,v])=>base()[k]===v)),'a new cat is a known breed')
  for (const o of OUTFITS) { assert.deepEqual(Object.keys(o.look).sort(),[...OUTFIT].sort(),o.name[0]); const l={...base(),...o.look}; assert.deepEqual(cleanLook(l),l,o.name[0]); assert.ok(l.top&&!(l.bottom&&(TOPS[l.top].dress||TOPS[l.top].suit)),o.name[0]); assert.ok(COLLECTIONS[o.theme],o.name[0]) }
  for (const t of COLLECTIONS) assert.ok(t.outfits.length>=6,t.name[0])
  assert.deepEqual(COLLECTIONS.flatMap(t=>t.outfits).sort((a,b)=>a-b),OUTFITS.map((_,i)=>i))
  for (const s of SCHEMES) { const l=tint(base(),s.c); assert.deepEqual(cleanLook(l),l); for (const k of ['furA','furB','eyeR','noseA','top','bottomP']) assert.equal(l[k],base()[k]); assert.deepEqual(tint(l,s.c),l) }
  const other=shuffle(freshShow(),Object.keys(GROUPS),dice(5)).members[0].look, same=wearOutfit(base(),other)
  for (const k of Object.keys(LOOK)) assert.equal(same[k],(OUTFIT.includes(k)?other:base())[k])
})

test('cats: each order can be met, is not met by accident, comes round and leads to its parts', () => {
  assert.equal(new Set(CONCEPTS.map(c=>c.id)).size,CONCEPTS.length); assert.equal(new Set(CONCEPTS.map((_,d)=>conceptOf(20000+d).id)).size,CONCEPTS.length); assert.ok(conceptOf(-3))
  for (const c of CONCEPTS) {
    let l=base(), s=freshShow().set
    assert.equal(c.wishes.length,4); assert.ok(met(c,l,s).filter(Boolean).length<2,c.id+' starts too easy')
    assert.ok(c.story.every(Boolean),c.id)
    for (const w of c.wishes) {
      const [tab,sub]=w.go.split('/'); assert.ok(TABS.find(t=>t.id===tab)?.items.some(i=>i.key===sub),c.id+' '+w.go)
      for (const [k,v] of Object.entries(w.fix)) if (k in SET) s={...s,[k]:v}; else l=choose(l,k,v)
    }
    assert.deepEqual(met(c,l,s),[true,true,true,true],c.id)
  }
  assert.deepEqual(worn({...base(),top:TOPS.findIndex(t=>t.dress),topA:'#ff9fbe',bottom:1,shoe:1,shoeA:'#24202c'}),['pink','black'])
})

test('cats: orders accept every part their words describe', () => {
  const ok=(id,n,k,...names)=>{ for (const en of names) assert.ok(CONCEPTS.find(c=>c.id===id).wishes[n].test({...base(),[k]:at((LOOK[k]??SET[k])[0],en)},{...freshShow().set,...(k in SET?{[k]:at(SET[k][0],en)}:{})}),[id,n,en].join()) }
  const no=(id,n,o)=>assert.ok(!CONCEPTS.find(c=>c.id===id).wishes[n].test({...base(),...o},freshShow().set),id)
  ok('puss-boots',0,'shoe','Rain boots','Fluffy boots','Cowboy boots','Wizard boots','Lace-up boots','Robot boots','Ski boots','Duck boots')
  ok('puss-boots',1,'hat','Baseball cap','Bucket hat','Straw hat','Witch hat','Top hat','Captain hat','Pirate hat','Gat','Bamboo hat')
  ok('puss-boots',2,'outer','Short cape','Royal cloak','Lace capelet'); no('puss-boots',2,{wing:at(LOOK.wing[0],'Comet trail')})
  ok('spring-picnic',2,'itemL','Treat tube','Fish bun','Doughnut','Churro','Watermelon','Ice cream','Cotton candy','Bubble tea'); ok('spring-picnic',1,'itemR','Bouquet')
  ok('winter-cabin',1,'top','Sweater','Turtleneck','Knit vest','Festive sweater'); ok('winter-cabin',1,'outer','Cardigan','Puffer','Puffer vest')
  ok('library-cat',1,'glasses','Round','Square','Heart','Star','Cat-eye','Monocle','3D glasses','Disguise')
  ok('box-lover',3,'itemR','Feather wand','Yarn ball','Toy mouse','Laser pointer','Teddy bear','Handheld game')
  ok('new-year',1,'pin','Binyeo'); ok('circus-day',2,'hat','Bunny band','Party hat','Antlers'); ok('circus-day',1,'wing','Balloon bunch'); ok('santa-helper',1,'seat','Gift box'); ok('camp-night',1,'itemL','Paper lantern','Glass lantern')
  // What is chosen but cannot be seen does not count.
  const sailor=at(LOOK.collar[0],'Sailor'); no('sea-captain',2,{top:0,collar:sailor}); ok('sea-captain',2,'top','Sailor dress'); no('spring-picnic',1,{tail:at(TAILS,'No tail'),charm:4}); ok('spring-picnic',1,'charm','Tail flowers'); no('space-cat',3,{arm:2})
  ok('moon-roof',2,'eye','Sparkling','Stars'); ok('library-cat',3,'top','Wrap cardigan','Knit vest','School vest'); ok('autumn-leaves',3,'top','Wrap cardigan'); ok('camp-night',3,'sock','Argyle socks'); ok('spring-picnic',3,'sock','Argyle socks'); ok('winter-cabin',0,'neck','Knit scarf','Neck scarf','Snood'); ok('fairy-forest',3,'scene','Flower field'); ok('halloween',0,'bottom','Bloomers'); ok('grand-ball',1,'hat','Crown','Tiny crown','Flower crown'); ok('yarn-party',2,'outer','Cardigan')
  assert.ok(CONCEPTS.find(c=>c.id==='camp-night').wishes[3].test({...base(),top:1,topP:at(LOOK.topP[0],'Checkerboard')},freshShow().set))
  // The brown and lavender of the color list count as brown and purple, on the parts that start in them too.
  const walk=CONCEPTS.find(c=>c.id==='mushroom-walk').wishes[3], acorn=choose(base(),'hat',at(HATS,'Acorn cap')), green={...acorn,top:1,topA:'#4fbf6b'}
  assert.equal(family(acorn.hatA),'brown'); assert.ok(walk.test(green)); assert.ok(walk.test(tint({...base(),hat:1,top:1,shoe:1},SCHEMES.find(c=>c.name[1]==='Mossy woods').c)))
  assert.equal(family('#b9a2ff'),'purple')
  ok('patrol',2,'pal','Mouse'); ok('patrol',2,'itemL','Toy mouse'); ok('patrol',2,'mouth','Toy mouse'); ok('space-cat',1,'hat','Space helmet','Fishbowl hat')
})

test('cats: every slot is reachable from a menu, every zoom exists and colors that would change nothing are not offered', () => {
  const slots=new Set(items.flatMap(i=>[i.key,i.pattern,...colorsOf(i).flatMap(c=>[c[0],...(c[3]??[])])]))
  for (const k of [...Object.keys(LOOK),...Object.keys(SET)]) assert.ok(slots.has(k),k)
  for (const t of TABS) { assert.ok(t.id in GROUPS); assert.ok(t.zoom in ZOOMS); for (const i of t.items) assert.ok(!i.zoom||i.zoom in ZOOMS) }
  const show=o=>({...freshShow(),members:[{name:'',look:{...base(),...o}}]}), on=(k,o)=>colorsOf(item(k),show(o)).map(c=>c[0])
  assert.deepEqual(on('hat',{hat:0}),[]); assert.deepEqual(on('hat',{hat:1}),['hatA','hatB']); assert.deepEqual(on('tuft',{tuft:0}),[]); assert.ok(!matters(show({top:0}),['topA'])); assert.ok(matters(show({top:1}),['topA']))
  assert.equal(BOTTOMS.length>0&&Object.keys(EXTRAS).length,12)
})

test('cats: nobody leaves the frame or hides behind another in any formation', () => {
  for (const [w,h] of [[648,1001],[1440,1080],[1700,900],[900,1400]]) for (let f=0;f<SET.formation[0].length;f++) for (let c=1;c<=MAX_MEMBERS;c++) {
    const put=spots(c,f,w,h), note=[w,h,f,c].join(); assert.deepEqual(put.map(p=>p.i).sort(),[...Array(c).keys()])
    for (const p of put) { assert.ok(p.x+120*p.s>=-1&&p.x+480*p.s<=w+1,note); assert.ok(p.y-50*p.s>=-1&&p.y+700*p.s<=h,note) }
    for (const a of put) for (const b of put) if (a.i<b.i) assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>150*Math.min(a.s,b.s),note)
  }
  // The lower edge of a polaroid starts at 87% of the height and must not cut the paws.
  FRAMES.forEach((f,frame)=>{ if (f.plate) for (const kind of ['card','poster']) assert.ok(footOf({...freshShow(),set:{...freshShow().set,frame}},kind)<.86,f.name[1]) })
})

test('cats: paper doll pieces cover the look, one standing pose', () => {
  const bare={...base(),neck:0}; assert.deepEqual(pieces(bare).map(p=>p.key),['body'])
  const all=pieces({...bare,top:1,bottom:1,outer:2,shoe:1,hat:1,wing:1,itemR:1,neck:1,seat:2,pal:1,glove:3,charm:2,arm:7,tilt:1}); assert.deepEqual(all.map(p=>p.key),['body','top','bottom','outer','shoes','head','back','hand','neck','seat','pal'])
  assert.ok(all.every(p=>p.look.arm===0&&p.look.tilt===0)); assert.deepEqual([all[0].look.glove,all[0].look.charm],[3,2])
  for (const p of all) sound(doll(p.look,{id:'p',parts:p.parts}),p.key)
})

test('cats: the mouth stays readable on every coat', () => {
  for (const c of FURS) for (const [i] of WHITES.entries()) { const look={...base(),furA:c,whiteA:c,white:i}; assert.ok(contrast(ink(look),c)>=2.6,[c,contrast(ink(look),c)].join()) }
  assert.ok(MOUTHS.length>=20)
})

test('cats: names never become markup', () => {
  const s=freshShow(); s.group='<script>&"'; s.members[0].name='<img src=x>'
  const svg=cardSvg(s,'card'); assert.doesNotMatch(svg,/<script|<img/); sound(svg,'names')
})

test('cats: rooms are stored apart from Debut Closet, and damage never stops the game', () => {
  const box=memory({'seori:closet:active:v2':'"x"','seori:closet:looks:v1':'[1]'}), st=open(box), before=JSON.stringify([...box.m])
  const room=st.start(); assert.deepEqual(room.show,freshShow()); assert.equal(st.save(room),true)
  assert.equal(JSON.stringify([...box.m].filter(([k])=>k.startsWith('seori:closet:'))),before); assert.ok([...box.m.keys()].some(k=>k.startsWith('seori:cats:')))
  st.keepLooks(Array.from({length:60},(_,i)=>({id:i,name:'<b>',look:base()}))); assert.equal(st.looks().length,LOOK_MAX)
  for (const bad of ['{','null','[]','{"show":5}','{"show":{"members":[{"look":{"top":999,"furA":"red"}}],"at":7}}']) { const v=open(memory({'seori:cats:active:v2':'"a"','seori:cats:team:v2:a':bad})).start(); assert.deepEqual(cleanShow(v.show),v.show) }
  const blocked=open({getItem(){ throw new Error() },setItem(){ throw new Error() }}); assert.deepEqual(blocked.start().show,freshShow()); assert.equal(blocked.save(blocked.start()),false)
})

test('cats: the shared screen finds every word it says, and nothing of the other games is loaded', () => {
  const said=new Set([...file('src/closet/studio.mjs').matchAll(/(?:say|words)\('(\w+)'/g)].map(m=>m[1])); assert.ok(said.size>40)
  for (const [game,w] of Object.entries({DEBUT,LIZARD,WORDS})) for (const k of said) { const t=typeof w[k]==='function'?w[k](2,2):w[k]; assert.ok(Array.isArray(t)&&t.length===2&&t.every(Boolean),game+' '+k) }
  assert.deepEqual(Object.keys(WORDS).sort(),Object.keys(DEBUT).sort())
  // Every tab has its picture, and so has every button.
  for (const [game,tabs] of Object.entries({DEBUT_TABS,LIZARD_TABS,TABS})) for (const t of tabs) assert.match(ICONS[t.id]??'',/^<svg/,game+' '+t.id)
  for (const [,k] of file('src/closet/studio.mjs').matchAll(/ICONS\.(\w+)|iconButton\('\w+','(\w+)'/g).map(m=>[0,m[1]??m[2]])) assert.ok(ICONS[k],k)
  for (const f of readdirSync(new URL('../src/cats',import.meta.url))) assert.doesNotMatch(file('src/cats/'+f),/https?:|fetch\(|XMLHttp|import\(/,f)
  // Only the shared parts of the closet: none of the idols' or lizards' own drawings.
  const seen=new Set(), walk=p=>{ if (seen.has(p)) return; seen.add(p); for (const [,q] of file(p).matchAll(/from '(\.[^']+)'/g)) walk(new URL(q,'file:///'+p).pathname.slice(1)) }
  walk('src/cats/app.mjs'); assert.ok(![...seen].some(p=>p.startsWith('src/lizard/')))
  for (const f of ['app','hair','face','body','wear','extras','doll','look','sets','menu','card','store','words']) assert.ok(!seen.has(`src/closet/${f}.mjs`),f)
  // The shared code never reaches into one of the other games.
  for (const p of seen) if (p.startsWith('src/closet/')) assert.doesNotMatch(file(p),/from '\.\.\/(cats|lizard)\//,p)
})

test('cats: page, home card and pictures', () => {
  const page=file('play/cat-atelier/index.html')
  assert.match(page,/src\/cats\/app\.mjs/); assert.match(page,/closet\.css[^]*cats\.css/); assert.doesNotMatch(page,/https?:/); assert.match(file('index.html'),/href="play\/cat-atelier\/"/)
  const png=readFileSync(new URL('../assets/share/cat-atelier.png',import.meta.url)); assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]); assert.ok(png.length<300_000)
})
