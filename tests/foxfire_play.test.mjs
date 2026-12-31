import {test} from 'node:test'
import assert from 'node:assert/strict'
import {HEARTS,start} from '../src/foxfire/rules.mjs'
import {explore} from './foxfire_bot.mjs'

test('foxfire AC-3: a careful explorer finishes all five floors unhurt with every treasure; a hurried one does not',()=>{
  let hurried=0,time=[]
  for(let seed=1;seed<=12;seed++){
    const s=start({seed}); while(['ready','running'].includes(s.phase)) explore(s)
    assert.equal(s.phase,'won',`seed ${seed}`); assert.equal(s.hearts,HEARTS,`seed ${seed}`); assert.ok(s.score>=2500+1000+600,String(s.score)); time.push(s.time)
    const h=start({seed}); while(['ready','running'].includes(h.phase)) explore(h,{careful:false})
    hurried+=h.phase==='won'
  }
  assert.ok(hurried<=4,`hurried wins ${hurried}`)
  time.sort((a,b)=>a-b); assert.ok(time[6]>150&&time[6]<480,`median ${time[6]}`)
})
