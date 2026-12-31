import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,load,moves,play,result,count} from '../src/board/chess/rules.mjs'
import {think} from '../src/board/chess/engine.mjs'

const line=(text,from=start())=>text.trim().split(/\s+/).filter(Boolean).reduce(play,from)
const to=(state,from)=>moves(state).filter(m=>m.startsWith(from)).map(m=>m.slice(2)).sort()

// Published counts of every possible line (chessprogramming.org/Perft_Results), checked against Fairy-Stockfish.
for(const [name,fen,counts] of [
  ['the start','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',[20,400,8902,197281]],
  ['Kiwipete','r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],
  ['a pinned en passant','8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812,43238]],
  ['promotions','r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',[6,264,9467]],
  ['a crowded middle game','rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',[44,1486,62379]]
]) test('AC-3 chess: every possible move from '+name,()=>counts.forEach((n,i)=>assert.equal(count(load(fen),i+1),n)))

test('AC-3 chess: castling moves the rook and needs an unmoved king, a clear and safe way',()=>{
  const open='r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'
  assert.deepEqual(to(load(open),'e1').filter(m=>'cg'.includes(m[0])),['c1','g1'])
  const short=play(load(open),'e1g1'),long=play(load(open),'e1c1')
  assert.deepEqual(['e1','f1','g1','h1'].map(short.at),['','R','K','']); assert.deepEqual(['a1','c1','d1'].map(long.at),['','K','R'])
  for(const [fen,left] of [['4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1',[]],['4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1',['c1']],['1r2k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',['c1','g1']],['4k3/8/8/8/8/8/8/RN2K1NR w KQ - 0 1',[]]])
    assert.deepEqual(to(load(fen),'e1').filter(m=>['c1','g1'].includes(m)),left,fen)
  // Going away and coming back, or losing the rook, ends it.
  assert.ok(!to(line('e1e2 e8e7 e2e1 e7e8',load(open)),'e1').some(m=>['c1','g1'].includes(m)))
  assert.deepEqual(to(line('h1h8 e8d7 h8h1 d7d6',load(open)),'e1').filter(m=>['c1','g1'].includes(m)),['c1'])
})

test('AC-3 chess: en passant is only for the very next move',()=>{
  const s=line('e2e4 a7a6 e4e5 d7d5'); assert.ok(to(s,'e5').includes('d6'))
  const taken=play(s,'e5d6'); assert.equal(taken.at('d5'),''); assert.deepEqual(taken.taken,['p'])
  assert.ok(!to(line('h2h3 h7h6',s),'e5').includes('d6'))
})

test('AC-3 chess: a pawn at the end becomes the chosen piece',()=>{
  const s=load('1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1')
  assert.deepEqual(to(s,'a7'),['a8b','a8n','a8q','a8r','b8b','b8n','b8q','b8r'])
  assert.equal(play(s,'a7b8n').at('b8'),'N'); assert.throws(()=>play(s,'a7a8')); assert.throws(()=>play(s,'a7a8k'))
})

test('AC-3 chess: checkmate, and stalemate as a draw',()=>{
  const fool=line('f2f3 e7e5 g2g4 d8h4')
  assert.deepEqual(result(fool),{winner:1,reason:'mate'}); assert.deepEqual(moves(fool),[]); assert.throws(()=>play(fool,'e2e4'))
  assert.deepEqual(result(load('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')),{winner:null,reason:'stalemate'})
  assert.equal(result(start()),null)
  assert.ok(line('e2e4 f7f6 d1h5').check); assert.ok(!start().check)
})

test('AC-3 chess: the same position three times is a draw, counting castling and en passant rights',()=>{
  const back='g1f3 g8f6 f3g1 f6g8 '
  assert.equal(result(line(back)),null); assert.deepEqual(result(line(back+back)),{winner:null,reason:'repetition'})
  // The first time, White could still castle.
  const rook='h1g1 a8b8 g1h1 b8a8 ',from=load('r3k3/8/8/8/8/8/P7/4K2R w Kq - 0 1')
  assert.equal(result(line(rook+rook+'h1g1',from)),null); assert.equal(result(line(rook+rook+'h1g1 a8b8',from)).reason,'repetition')
  // An en passant that a pin forbids does not make the position different.
  const pinned=load('4k3/8/8/8/1p6/8/P7/4K3 w - - 0 1')
  const free=line('a2a4 e8e7 e1e2 e7e8 e2e1 e8e7 e1e2 e7e8 e2e1',pinned)
  assert.equal(result(free),null,'the first position allowed en passant')
})

test('AC-3 chess: fifty moves each without a capture or a pawn move is a draw, but mate comes first',()=>{
  const s=load('4k3/8/8/8/8/8/8/R3K3 w - - 99 80')
  assert.deepEqual(result(play(s,'a1a2')),{winner:null,reason:'fifty'})
  assert.equal(result(load('7k/8/6K1/8/8/8/8/R7 w - - 99 80')),null)
  assert.equal(result(play(load('7k/8/6K1/8/8/8/8/R7 w - - 99 80'),'a1a8')).reason,'mate')
  assert.equal(result(play(load('4k3/8/8/8/8/8/P7/R3K3 w - - 99 80'),'a2a3')),null)
})

test('AC-3 chess: a draw when neither side has enough to win',()=>{
  for(const fen of ['4k3/8/8/8/8/8/8/4K3 w - - 0 1','4k3/8/8/8/8/8/8/3BK3 w - - 0 1','4kn2/8/8/8/8/8/8/4K3 w - - 0 1','2b1k3/8/8/8/8/8/8/2B1K3 b - - 0 1'.replace('2b1k3','1b2k3')])
    assert.deepEqual(result(load(fen)),{winner:null,reason:'material'},fen)
  for(const fen of ['2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1','4k3/8/8/8/8/8/P7/4K3 w - - 0 1','4k3/8/8/8/8/8/8/3NKN2 w - - 0 1','4k3/8/8/8/8/8/8/3RK3 w - - 0 1','3nk3/8/8/8/8/8/8/3NK3 w - - 0 1'])
    assert.equal(result(load(fen)),null,fen)
})

test('AC-3 chess: wrong moves are refused and the earlier position stays',()=>{
  const s=start()
  for(const bad of ['e2e5','e7e5','e1e2','a1a3','e2e4q','','e2','i2i4','e2e9',null,undefined,5]) assert.throws(()=>play(s,bad),String(bad))
  const before=moves(s).join(); play(s,'e2e4'); assert.equal(moves(s).join(),before)
  assert.throws(()=>play(load('4k3/8/8/8/4r3/8/4B3/4K3 w - - 0 1'),'e2d3'),'pinned')
})

// Counts looks at the clock instead of time, so a busy machine gives the same answers.
const ticks=limit=>{ let n=0; return {limit,now:()=>n++} }
const best=(fen,level=2)=>think(load(fen),level,{random:()=>.5,...ticks(500)})
test('AC-5 chess: hard finds mate in one and in two, and normal finds mate in one',()=>{
  for(const level of [1,2]){
    assert.equal(best('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',level),'d1d8')
    assert.equal(best('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',level),'h5f7')
  }
  let s=load('kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1')
  s=play(s,think(s,2,ticks(1000))); s=play(s,moves(s)[0]); s=play(s,think(s,2,ticks(1000)))
  assert.equal(result(s)?.reason,'mate')
})

test('AC-5 chess: hard stops a mate, takes a free queen and does not give one away',()=>{
  const back='3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',after=play(load(back),best(back))
  assert.ok(!moves(after).some(m=>result(play(after,m))?.reason==='mate'))
  assert.equal(best('4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1'),'c3d5')
  assert.notEqual(best('4k3/2p5/3p4/8/8/8/3Q4/4K3 w - - 0 1').slice(2),'c5')
})

test('AC-5 chess: hard can finish a won ending',()=>{
  let s=load('8/8/8/4k3/8/8/8/3QK3 w - - 0 1')
  for(let i=0;i<60&&!result(s);i++)s=play(s,think(s,2,ticks(200)))
  assert.equal(result(s)?.reason,'mate')
})

test('AC-5 chess: every level plays legal moves to the end of a game',()=>{
  for(const level of [0,1,2]){
    let s=start(),n=0
    for(;n<400&&!result(s);n++)s=play(s,think(s,level,ticks(4)))
    assert.ok(result(s)||n===400)
  }
})

test('AC-5 chess: hard answers within two seconds',()=>{
  for(const fen of ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1']){
    const from=performance.now(); think(load(fen),2); assert.ok(performance.now()-from<2000)
  }
})
