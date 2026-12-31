import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FLOORS,beside,build,exits,open,steps} from '../src/foxfire/maze.mjs'

test('foxfire AC-2: every floor of 2,000 seeds can be walked in full and starts away from its traps',()=>{
  for(let seed=0;seed<2000;seed++) for(let n=1;n<=FLOORS;n++){
    const f=build(seed,n),far=steps(f,f.start),where=`seed ${seed} floor ${n}`
    assert.ok(far.every(d=>d>=0),where)
    f.ways.forEach((_,i)=>exits(f,i).forEach(d=>assert.ok(open(f,beside(f,i,d),(d+2)%4),where)))
    const special=[f.start,f.door,f.key,...f.gems,...f.chests.map(c=>c.cell)]
    assert.equal(new Set(special).size,special.length,where)
    assert.equal(f.gems.length,3,where)
    const trapped=new Set(f.traps.flatMap(t=>t.cells))
    assert.equal(trapped.size,f.traps.flatMap(t=>t.cells).length,where)
    for(const i of [...special,beside(f,f.start,f.facing),...f.coins.map(c=>c.cell)]) assert.ok(!trapped.has(i),where)
    // The door is a wall until the key turns, and a dart needs a wall on its side to come out of.
    assert.equal(beside(f,f.door,f.gate),-1,where+': nothing but the stairs lies behind the door')
    assert.ok(!open(f,f.door,f.gate)&&f.chests.every(c=>!open(f,c.cell,c.dir)),where)
    for(const t of f.traps) if(t.kind==='darts') assert.ok(!open(f,t.cells[0],(t.dir+t.side)%4),where)
    for(const t of f.traps) if(t.kind==='boulder') assert.ok(t.cells.slice(1,-1).some(i=>exits(f,i).some(d=>d%2!==t.dir%2)),where)
    // No two traps touch, so there is always a place to stand and watch.
    for(const t of f.traps) for(const o of f.traps) if(t!==o) assert.ok(!t.cells.some(i=>exits(f,i).some(d=>o.cells.includes(beside(f,i,d)))),where)
    const kinds=new Set(f.traps.map(t=>t.kind))
    assert.deepEqual([...kinds].sort(),{1:['spikes'],2:['crumble','spikes'],3:['crumble','darts','spikes']}[n]??['boulder','crumble','darts','spikes'],where)
    assert.deepEqual(f.size,n+4)
  }
  assert.deepEqual(build(77,4),build(77,4))
  assert.notDeepEqual(build(77,4).ways,build(78,4).ways)
})
