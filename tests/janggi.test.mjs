import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,load,moves,barred,play,result,facing} from '../src/board/janggi/rules.mjs'
import {think} from '../src/board/janggi/engine.mjs'

const begin=(cho=3,han=3)=>start({setup:[cho,han]})
const line=(text,from=begin())=>text.trim().split(/\s+/).filter(Boolean).reduce(play,from)
const to=(state,from)=>moves(state).filter(m=>m.match(/^[a-i]\d+/)?.[0]===from).map(m=>m.slice(from.length)).sort()
const count=(state,depth)=>depth<2?moves(state).length:moves(state).reduce((sum,move)=>sum+count(play(state,move),depth-1),0)

// Counted with Fairy-Stockfish's janggimodern rules: random games from every setup, and pieces inside the palaces.
test('AC-4 janggi: every possible move from the start, three deep',()=>assert.deepEqual([1,2,3].map(n=>count(begin(),n)),[32,1024,33316]))
test('AC-4 janggi: every possible move in the middle of a game',()=>{
  for(const [fen,...counts] of [
    ['2ba1anbr/r3k4/nc7/p1p1p2p1/8p/6Pc1/P1P1PN2P/1C5CR/4K4/RB1A1ABN1 w',34,1398],
    ['1nbaa2br/4k4/7c1/2p3pnp/2p2p3/5PP2/N2P1B2P/4C2C1/1c2AA2R/R1B1K1N2 w',37,1092],
    ['2bnaanbr/9/r4kcc1/6pp1/p2Cp4/P7P/2P1P2P1/1C3K3/R3AA3/2N2BNBR w',40,1789],
    ['c4kbn1/4a2Rr/3n5/C2b5/1p5p1/3p3PP/1R3P3/1N3A3/5K3/rB3AB2 w',38,1557],
    ['1b3n3/3aa4/3k5/2P1b1P1p/1c1p3C1/P8/5B1N1/2C1NA3/4A2R1/2B2K3 w',44,1126],
    ['1b3abnr/r2a5/4ck1c1/1pp2pp2/3Cn3p/9/1PP2PPP1/2N1C1N2/6R2/R1BAKAB2 w',49,2150],
    ['5k1b1/R3a4/3a1nc2/6pP1/1p1n1ppc1/4P1P2/9/4B4/B2K1ANC1/N2b5 w',37,1269],
    ['2bca2n1/3ar4/r1nk5/2p1p1ppb/7C1/7PP/pP1P1P3/1C4NN1/R7R/1B1KAA1B1 w',55,2149],
    ['3k5/4C4/3P1R3/9/9/9/9/4p4/3Kr4/3c1A3 w',2,12],['3R1k3/4a4/3C1P3/9/9/9/9/3p1c3/4A4/3r1K3 b',2,8],['9/3PP4/5k3/9/N8/2B6/9/9/9/3K5 w',19,31],
    ['3k1a3/4c4/3C1a3/9/9/9/9/3p1K3/4p4/9 b',16,94],['4k4/9/4P4/9/9/4b4/4n4/3A1C3/4C4/3K1c3 w',11,139]
  ]) assert.deepEqual(counts.map((_,i)=>count(load(fen),i+1)),counts,fen)
})

test('AC-4 janggi: the four setups are seen from each player’s own side, and wrong ones are refused',()=>{
  const row=(state,rank)=>['b','c','g','h'].map(file=>state.at(file+rank)).join('')
  assert.deepEqual([0,1,2,3].map(n=>row(begin(n,0),1)),['BNBN','NBNB','BNNB','NBBN'])
  assert.deepEqual([0,1,2,3].map(n=>row(begin(0,n),10)),['nbnb','bnbn','bnnb','nbbn'])
  for(const setup of [undefined,[1],[1,4],[1,-1],['1',1],[1,1,1],[1.5,1]]) assert.throws(()=>start({setup}))
})

test('AC-4 janggi: horses and elephants are blocked, cannons need one piece to jump that is not a cannon',()=>{
  const s=begin(); assert.deepEqual(to(s,'b1'),['a3','c3']); assert.deepEqual(to(s,'c1'),[]); assert.deepEqual(to(s,'b3'),[])
  assert.deepEqual(to(load('3k5/9/9/4C4/9/4c4/9/4P4/4C4/3K5 w'),'e2'),['e4'],'the next cannon cannot be taken')
  assert.deepEqual(to(load('3k5/9/4n4/9/9/4c4/9/9/4C4/3K5 w'),'e2'),[],'a cannon cannot be jumped')
})

test('AC-4 janggi: kings, guards, chariots, cannons and soldiers use the slanted palace lines',()=>{
  assert.deepEqual(to(load('3k5/9/9/p8/9/9/9/9/4K4/9 w'),'e2').length,8)
  assert.deepEqual(to(load('4k4/9/9/p8/9/9/9/9/9/3K1A3 w'),'f1'),['e1','e2','f2'])
  assert.deepEqual(to(load('5k3/9/9/p8/9/9/9/9/3A5/4K4 w'),'d2'),['d1','d3','e2'],'no slanted line from the side')
  assert.ok(to(load('5k3/9/9/9/9/9/9/3R5/9/4K4 w'),'d3').includes('f1'))
  assert.ok(to(load('5k3/9/9/9/9/9/9/3C5/4A4/4K4 w'),'d3').includes('f1'))
  assert.ok(!to(load('5k3/9/9/9/9/9/9/3C5/4c4/4K4 w'),'d3').includes('f1'))
  assert.deepEqual(to(load('3k5/9/5P3/9/9/9/9/9/9/4K4 w'),'f8'),['e8','e9','f9','g8'])
})

test('AC-4 janggi: points start at 72 and 73.5, and what is taken comes off',()=>{
  assert.deepEqual(begin().score,[72,73.5])
  const s=line('a4a5 a7a6 a5a6'); assert.deepEqual(s.score,[72,71.5]); assert.deepEqual(s.taken,['p'])
})

test('AC-4 janggi: resting is a move, not while in check, and two rests in a row end the game on points',()=>{
  const one=play(begin(),'rest'); assert.equal(result(one),null); assert.equal(one.turn,1)
  assert.deepEqual(result(play(one,'rest')),{winner:1,reason:'rests',score:[72,73.5]})
  assert.equal(result(line('rest a7a6 rest c7b7')),null)
  const check=load('4k4/9/9/9/9/9/9/4r4/9/4K4 w'); assert.ok(check.check); assert.ok(!moves(check).includes('rest'))
})

test('AC-4 janggi: checkmate wins',()=>{
  const s=play(load('4k4/R8/7R1/9/9/9/9/9/9/3K5 w'),'h8h10')
  assert.deepEqual(result(s),{winner:0,reason:'mate'}); assert.deepEqual(moves(s),[]); assert.throws(()=>play(s,'rest'))
})

test('AC-4 janggi: facing kings matter only when both sides are under 30 points',()=>{
  const low=load('4k4/9/9/p8/9/9/P8/9/9/R3K3R w') // 28 and 2.
  assert.ok(facing(low.p)); assert.ok(low.called); assert.equal(result(low),null)
  // Leaving the line goes on. Staying, or resting, ends it on points.
  assert.equal(result(play(low,'e1d1')),null); assert.ok(!play(low,'e1d1').called)
  assert.deepEqual(result(play(low,'a4a5')),{winner:0,reason:'facing',score:[28,3.5]}); assert.equal(result(play(low,'rest')).reason,'facing')
  const high=load('4k4/9/9/p8/9/9/P7P/9/9/R3K3R w'); assert.ok(facing(high.p)); assert.ok(!high.called); assert.equal(result(play(high,'a4a5')),null)
  assert.equal(result(play(low,'a1a2')).winner,0)
})

test('AC-4 janggi: the same position cannot be made a third time',()=>{
  const twice=line('a1a2 a10a9 a2a1 a9a10 a1a2 a10a9 a2a1')
  assert.deepEqual(barred(twice),['a9a10']); assert.ok(!moves(twice).includes('a9a10')); assert.throws(()=>play(twice,'a9a10'))
  assert.equal(result(twice),null); assert.ok(moves(twice).includes('rest'))
})

test('AC-4 janggi: a side in check may repeat, so the one giving check has to stop',()=>{
  const s=load('3k5/9/9/9/R8/9/P1P1P1P1P/9/9/4K3R w')
  // d10 e10 and back, with the chariot giving check each time.
  const again=line('a6d6 d10e10 d6e6 e10d10 e6d6 d10e10 d6e6 e10d10',s)
  assert.deepEqual(barred(again),['e6d6']); assert.equal(result(again),null)
  assert.ok(moves(line('a6d6 d10e10 d6e6 e10d10 e6d6 d10e10 d6e6',s)).includes('e10d10'),'the side in check may come back a third time')
})

test('AC-4 janggi: under 30 points a third repetition ends the game on points',()=>{
  const s=load('3k5/9/9/p8/9/9/P8/9/9/R4K3 w'),back='a1a2 d10e10 a2a1 e10d10 '
  assert.equal(result(line(back,s)),null)
  assert.deepEqual(result(line(back+back,s)),{winner:0,reason:'repetition',score:[15,3.5]})
})

test('AC-4 janggi: only kings and guards left, or fifty quiet moves each, ends on points',()=>{
  assert.deepEqual(result(play(load('3k5/9/9/9/9/9/9/9/4p4/5K3 w'),'f1e2')),{winner:1,reason:'material',score:[0,1.5]})
  const late=load('4k4/9/9/p1p1p1p1p/r8/8R/P1P1P1P1P/9/9/4K4 w 99')
  assert.deepEqual(result(play(late,'e1d1')),{winner:1,reason:'quiet',score:[23,24.5]})
  assert.equal(result(play(late,'i5i7')),null,'a capture starts the count again')
  assert.equal(result(play(play(begin(),'a4a5'),'a7a6')),null)
})

test('AC-4 janggi: wrong moves are refused',()=>{
  const s=begin()
  for(const bad of ['a1a4','a7a6','e2e2','','a4a3','a4','j1j2','a0a1','pass',null,undefined,3]) assert.throws(()=>play(s,bad),String(bad))
  assert.throws(()=>play(load('4k4/9/4r4/9/9/9/9/4A4/4K4/9 w'),'e3d3'),'pinned')
})

// Counts looks at the clock instead of time, so a busy machine gives the same answers.
const ticks=limit=>{ let n=0; return {limit,now:()=>n++} }
const best=(fen,level=2)=>think(load(fen),level,{random:()=>.5,...ticks(500)})
const best2=state=>think(state,2,ticks(500))
test('AC-5 janggi: hard and normal find mate in one, and hard does not leave one open',()=>{
  for(const level of [1,2]) assert.equal(result(play(load('4k4/R8/7R1/p7p/9/9/P7P/9/9/3K5 w'),best('4k4/R8/7R1/p7p/9/9/P7P/9/9/3K5 w',level)))?.reason,'mate')
  const fen='4k4/r8/9/p7p/9/9/P7P/7r1/9/R3K4 w',s=load(fen),after=play(s,best(fen))
  assert.ok(!moves(after).some(m=>result(play(after,m))?.reason==='mate'))
})

test('AC-5 janggi: hard takes a free chariot and does not give one away',()=>{
  assert.equal(best('4k4/9/9/p7p/9/3r5/P7P/2N6/9/4K4 w'),'c3d5')
  const fen='4k4/9/9/p3p3p/9/9/P3P3P/9/4R4/3K5 w',after=play(load(fen),best(fen))
  assert.ok(!moves(after).some(m=>play(after,m).taken.includes('R')))
})

test('AC-5 janggi: the computer rests only when it helps, and takes a win on points',()=>{
  // Ahead on points after the other side rests: resting too ends the game, once both sides are down to a few pieces.
  const ahead=play(load('4k4/9/9/p7p/9/9/P7P/9/9/R2K5 b'),'rest'); assert.equal(best2(ahead),'rest')
  // Trying the button on the first move is not a loss.
  for(const level of [0,1,2]) for(let i=0;i<5;i++) assert.notEqual(think(play(begin(),'rest'),level,ticks(100)),'rest')
  // Behind on points, resting would hand the other side the same win.
  assert.notEqual(best2(play(load('r2k4r/9/9/p7p/9/9/P7P/9/9/4K4 b'),'rest')),'rest')
  assert.notEqual(best2(begin()),'rest')
})

test('AC-5 janggi: every level plays legal moves to the end of a game',()=>{
  for(const level of [0,1,2]){
    let s=begin(level,3-level),n=0
    for(;n<500&&!result(s);n++)s=play(s,think(s,level,ticks(4)))
    assert.ok(result(s))
  }
})

test('AC-5 janggi: hard answers within two seconds',()=>{
  const from=performance.now(); think(line('a4b4 a7b7 b1c3 h10g8'),2); assert.ok(performance.now()-from<2000)
})
