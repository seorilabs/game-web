import * as rules from '../src/clear-skies/rules.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'

const url = file => new URL('../'+file, import.meta.url)
const read = file => readFileSync(url(file),'utf8')

test('AC-006: the arcade offers Clear Skies in both languages with only the approved scenery',()=>{
  const card=read('index.html').match(/<a class="feature" href="play\/clear-skies\/">[\s\S]*?<\/a>/)?.[0] ?? ''
  assert.match(card,/data-en="Clear Skies">창문 너머/)
  const html=read('play/clear-skies/index.html')
  assert.match(html,/data-game="clear-skies"/)
  assert.match(html,/src="..\/..\/src\/clear-skies\/game.mjs"/)
  assert.ok(existsSync(url('assets/clear-skies/morning.webp')))
  assert.ok(!existsSync(url('assets/clear-skies/night.webp')))
  assert.ok(JSON.parse(read('docs/qa/feature-inventory.json')).features.some(f=>f.id==='clear-skies'))
})

test('AC-001: the gull makes two marks on every pane and leaves increase by one',()=>{
  for(let i=0;i<4;i++){
    const g=rules.create(i)
    assert.equal(g.leaves.length,3+i%3)
    assert.equal(g.spots.length,2)
    assert.equal(rules.progress(g),0)
    assert.deepEqual(g.spots,rules.create(i+3).spots)
  }
})
test('AC-002: water releases each leaf once and either order softens a dropping',()=>{
  const {stamp,create}=rules
  for(const initial of [0,1]){
    const g=create(0), {x,y}=g.spots[0]
    const leaf=g.leaves[0]
    for(const tool of [0,2,1,1]){
      const wasGone=leaf.gone
      const events=stamp(g,tool,leaf.x,leaf.y)
      assert.equal(leaf.gone,tool===1)
      assert.equal(events.length, Number(tool===1&&!wasGone))
    }
    stamp(g,initial,x,y)
    stamp(g,2,x,y)
    assert.equal(g.spots[0].gone,false)
    assert.ok(g.clear>0)
    stamp(g,1-initial,x,y)
    assert.equal(stamp(g,2,x,y)[0].type,'pop')
    assert.equal(g.spots[0].gone,true)
    assert.equal(g.spots[1].gone,false)
  }
})
test('AC-003: fast passes only wipe wet glass in the brush path',()=>{
  const {stroke,create}=rules, g=create(0)
  const wipe=(t,y)=>stroke(g,t,{x:0,y},{x:480,y})
  wipe(2,3)
  assert.equal(g.clear,0)
  wipe(1,3); wipe(2,3)
  assert.ok(g.grid.slice(0,120).every(v=>v===4))
  assert.equal(g.grid.at(-1),0)
  const cleared=g.clear
  wipe(2,3)
  assert.equal(g.clear,cleared)
})
test('AC-004: 100% requires every kind of dirt, every tool, and at least 94% dust removal',()=>{
  const {create,stroke,stamp,progress,finalGuide}=rules
  for(const order of [[1,0,2],[0,1,2],[1,2],[0,2],[0,1]]){
    for(let round=0;round<3;round++){
      const g=create(round)
      for(const tool of order)for(let x=0;x<=480;x+=80){
        const before=progress(g)
        stroke(g,tool,{x,y:0},{x,y:600})
        assert.ok(progress(g)>=before)
      }
      assert.equal(g.won,order.length===3)
      assert.equal(progress(g)===100,g.won)
      if(g.won){
        assert.deepEqual(stamp(g,2,370,430),[])
        assert.equal(finalGuide(g),null)
      }
    }
  }
  const g=create(0)
  for(const spot of g.spots)for(const t of [0,1,2])stamp(g,t,spot.x,spot.y)
  for(const leaf of g.leaves)stamp(g,1,leaf.x,leaf.y)
  assert.equal(g.won,false)
})
test('AC-004: at 92% with a dry strip, following the marker makes progress to completion',()=>{
  const {create,stamp,stroke,progress,finalGuide}=rules,g=create(0)
  for(const s of g.spots)stamp(g,0,s.x,s.y)
  for(const y of [70,218,366,407])stroke(g,1,{x:1,y},{x:479,y})
  for(const y of [50,146,242,338,434])stroke(g,2,{x:1,y},{x:479,y})
  assert.equal(progress(g),92)
  assert.equal(finalGuide(g).step,'wet')
  for(let i=0;i<16&&!g.won;i++){
    const {step,marks}=finalGuide(g)
    assert.ok(marks.length>0&&marks.length<=5)
    const previous=g.grid.slice()
    stamp(g,step==='wet'?1:2,marks[0].x,marks[0].y)
    assert.notDeepEqual(g.grid,previous)
  }
  assert.equal(progress(g),100)
})
