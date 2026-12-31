import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as gomoku from '../src/board/gomoku/rules.mjs'
import {openSave,key} from '../src/board/save.mjs'

const shelf=(first={})=>{
  const data=new Map(Object.entries(first))
  return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))}
}
const open=(store,settings={foe:4,side:3})=>openSave('gomoku',()=>store,gomoku,settings)
const round=(moves=['h8','h9'])=>({foe:1,side:0,options:{},moves})

test('AC-7 save: settings, the game in progress and the record come back',()=>{
  const store=shelf(),a=open(store)
  assert.deepEqual([a.settings,a.game,a.record,a.blocked],[{},null,[[0,0,0],[0,0,0],[0,0,0]],false])
  a.choose({foe:2,side:1}); a.keep(round()); a.count(2,0); a.count(2,2); a.count(0,1)
  const b=open(store)
  assert.deepEqual(b.settings,{foe:2,side:1}); assert.deepEqual(b.game,round())
  assert.deepEqual(b.record,[[0,1,0],[0,0,0],[1,0,1]])
  b.keep(null); assert.equal(open(store).game,null)
})

test('AC-7 save: a game that breaks the rules is dropped and the record stays',()=>{
  const good={settings:{foe:1,side:2},record:[[1,2,3],[4,5,6],[7,8,9]]}
  for(const game of [round(['h8','h8']),round(['z9']),round('h8'),{...round(),foe:4},{...round(),side:2},{...round(),foe:'1'},{moves:[]},7,'x',[],
    round(['a1','a2','b1','b2','c1','c2','d1','d2','e1'])]){
    const save=open(shelf({[key('gomoku')]:JSON.stringify({...good,game})}))
    assert.equal(save.game,null,JSON.stringify(game)); assert.deepEqual(save.record,good.record); assert.deepEqual(save.settings,good.settings)
  }
})

test('AC-7 save: each broken part falls back by itself',()=>{
  for(const raw of ['','{','null','[]','3','"x"']){
    const save=open(shelf({[key('gomoku')]:raw}))
    assert.deepEqual([save.settings,save.game,save.record],[{},null,[[0,0,0],[0,0,0],[0,0,0]]],raw)
  }
  const save=open(shelf({[key('gomoku')]:JSON.stringify({settings:{foe:9,side:1,other:1},record:[[1,2,3],[1,-1,0],'x'],game:round()})}))
  assert.deepEqual(save.settings,{side:1}); assert.deepEqual(save.record,[[1,2,3],[0,0,0],[0,0,0]]); assert.deepEqual(save.game,round())
})

test('AC-7 save: two tabs keep each other’s results, and the last move played stays',()=>{
  const store=shelf(),a=open(store),b=open(store)
  a.count(1,0); b.count(1,0); a.count(1,2)
  assert.deepEqual(open(store).record[1],[2,0,1]); assert.deepEqual(a.record[1],[2,0,1])
  a.keep(round(['h8'])); b.choose({foe:3}); b.keep(round(['a1','b1']))
  assert.deepEqual(open(store).game.moves,['a1','b1']); assert.deepEqual(open(store).settings,{foe:3})
})

test('AC-7 save: blocked or full storage is reported and play goes on in this tab',()=>{
  const blocked=openSave('gomoku',()=>{throw Error('no')},gomoku,{foe:4,side:3})
  assert.ok(blocked.blocked); blocked.count(0,0); blocked.keep(round()); blocked.choose({foe:1})
  assert.deepEqual([blocked.record[0],blocked.game,blocked.settings],[[1,0,0],round(),{foe:1}])
  const full=shelf(); full.setItem=()=>{throw Error('quota')}
  const save=open(full); assert.equal(save.blocked,false); save.count(0,0); assert.ok(save.blocked); save.count(0,0); assert.deepEqual(save.record[0],[2,0,0])
})
