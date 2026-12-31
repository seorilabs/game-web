import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,moves,play,result,SIZE} from '../src/board/gomoku/rules.mjs'
import {think,shape} from '../src/board/gomoku/engine.mjs'

const game=text=>text.trim().split(/\s+/).reduce(play,start())
// Black's stones and White's, in turn. White's spare stones stay far from the line being tested.
const spare=['a1','c1','e1','g1','i1','k1','m1','o1']
const line=stones=>game(stones.flatMap((s,i)=>i<stones.length-1?[s,spare[i]]:[s]).join(' '))

test('AC-2 gomoku: black starts on an empty 15 x 15 board and turns alternate',()=>{
  const s=start()
  assert.equal(SIZE,15); assert.equal(moves(s).length,225); assert.equal(s.turn,0); assert.equal(result(s),null)
  const next=play(s,'h8')
  assert.equal(next.turn,1); assert.equal(moves(next).length,224); assert.ok(!moves(next).includes('h8'))
  assert.equal(moves(s).length,225,'playing leaves the earlier position alone')
})

test('AC-2 gomoku: five in a row wins in all four directions, at the edges too',()=>{
  for(const five of [['a8','b8','c8','d8','e8'],['o11','o12','o13','o14','o15'],['a15','b14','c13','d12','e11'],['k11','l12','m13','n14','o15']]){
    assert.equal(result(line(five.slice(0,4))),null)
    const won=line(five)
    assert.deepEqual(result(won),{winner:0,reason:'five',line:five})
    assert.deepEqual(moves(won),[])
    assert.throws(()=>play(won,'h2'))
  }
})

test('AC-2 gomoku: filling the middle counts, six in a row wins, and four does not',()=>{
  assert.equal(result(line(['c9','d9','f9','g9','e9'])).winner,0)
  const six=line(['c9','d9','e9','g9','h9','f9'])
  assert.deepEqual(result(six).line,['c9','d9','e9','f9','g9','h9'])
  assert.equal(result(line(['c9','d9','e9','g9'])),null)
  assert.equal(result(game('h8 a1 h9 b1 k3 c1 k5 d1 o9 e1')).winner,1)
})

test('AC-2 gomoku: a row cannot run around the edge of the board',()=>{
  assert.equal(result(line(['m5','n5','o5','a6','b6'])),null)
  assert.equal(result(line(['m3','n4','o5','a7','b8'])),null)
})

test('AC-2 gomoku: a full board without five is a draw',()=>{
  // Pairs shifted by two on every other row: no column repeats a color and no diagonal has more than two together.
  const stones=[[],[]]
  for(let y=0;y<15;y++)for(let x=0;x<15;x++)stones[(x+2*(y%2))%4<2?0:1].push('abcdefghijklmno'[x]+(y+1))
  assert.deepEqual(stones.map(s=>s.length),[113,112])
  let s=start()
  for(let i=0;i<225;i++){ assert.equal(result(s),null); s=play(s,stones[i%2][i>>1]) }
  assert.deepEqual(result(s),{winner:null,reason:'full'})
})

test('AC-2 gomoku: wrong moves are refused',()=>{
  const s=play(start(),'h8')
  for(const bad of ['h8','p1','a0','a16','','h08','H9',null,undefined,'h8h9',5])assert.throws(()=>play(s,bad),String(bad))
})

test('AC-5 gomoku shapes: what a stone makes depends on its row',()=>{
  // X mine, . empty, # blocked. The stone goes in the middle.
  for(const [row,name] of [['.XXX*....','open4'],['#XXX*....','four'],['.XX.*X...','four'],['..XX*....','open3'],['.#XX*....','three'],['#XX.*...#','three'],
    ['.X.X*....','open3'],['XXXX*....','five'],['XXX.*.XXX','open4'],['..X.*X.X.','open3'],['....*....','one'],['#..#*.#..','none']]){
    assert.equal(shape(row),name,row)
  }
})

const best=(text,level=2)=>think(game(text),level,{random:()=>.5})
test('AC-5 gomoku: every level finishes five, and normal and hard block it',()=>{
  for(const level of [0,1,2])assert.ok(['d8','i8'].includes(best('e8 a1 f8 c1 g8 e1 h8 g1',level)))
  for(const level of [1,2])assert.equal(best('e8 d8 f8 c1 g8 e1 h8',level),'i8')
})

test('AC-5 gomoku: hard stops an open three and finds a win made of fours',()=>{
  const three=best('h8 a1 i8 o15 j8')
  assert.ok(['g8','k8','f8','l8'].includes(three),three)
  // Black has two closed threes that cross at one spot, so one stone there makes two fours.
  let s=game('e8 d8 f8 a15 g8 c15 h5 h4 h6 e15 h7 g15')
  for(let i=0;i<9&&!result(s);i++)s=play(s,think(s,2,{random:()=>.5}))
  assert.equal(result(s)?.winner,0)
})

test('AC-5 gomoku: every level plays legal moves to the end of a game',()=>{
  for(const level of [0,1,2]){
    let s=start()
    for(let i=0;i<225&&!result(s);i++)s=play(s,think(s,level,{limit:40}))
    assert.ok(result(s))
  }
})

test('AC-5 gomoku: hard answers within two seconds',()=>{
  for(const text of ['h8 h9 i8','h8 i9 h10 j8 g7 i7 i10 g9 h6 f10']){
    const from=performance.now(); think(game(text),2)
    assert.ok(performance.now()-from<2000)
  }
})

test('AC-5 gomoku: the first answer stays close to the first stone',()=>{
  for(const level of [0,1,2])for(const first of ['h8','a1','o7']){
    const answer=think(game(first),level,{limit:60}),gap=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a.slice(1)-b.slice(1)))
    assert.ok(gap(answer,first)<=2,`${level} ${first} ${answer}`)
  }
})
