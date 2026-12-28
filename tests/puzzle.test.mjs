import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Enumerate simple paths independently of the game's connectivity check.
function routes(board) {
  const { size:n, start, end, tiles } = board
  const solutions = []
  function walk(i, entry, path, turns, cost) {
    const part = tiles[i]
    if (!part || path.includes(i)) return
    const next = [...path, i]
    const options = part.turnable ? (part.bend ? 4 : 2) : 1
    for (let r = 0; r < options; r++) {
      const a = (part.angle + r) % 4, b = (a + (part.bend ? 1 : 2)) % 4
      if (a !== entry && b !== entry) continue
      const dir = a === entry ? b : a
      const moves = r ? { ...turns, [i]:r } : turns
      if (i === end && dir === 0) {
        solutions.push({ cost:cost+r, path:next, moves })
        continue
      }
      const x = i % n + [0,1,0,-1][dir]
      if (x >= 0 && x < n) walk(i + [-n,1,n,-1][dir], (dir+2)%4, next, moves, cost+r)
    }
  }
  walk(start, 2, [], {}, 0)
  return solutions.sort((a,b) => a.cost-b.cost)
}

if (process.argv[2]) {
  const { puzzles } = await import('../src/puzzle.mjs')
  console.log(JSON.stringify(puzzles(process.argv[2]).map(board => routes(board)[0].moves)))
} else {
  test('AC-1 daily boards are reproducible, distinct, solvable and increasingly difficult', async () => {
    const { puzzles, trace, dayAt, selectDay } = await import('../src/puzzle.mjs')
    let previous
    for (let i=0; i<1100; i++) {
      const day = dayAt(Date.UTC(2026,0,1+i))
      const today = puzzles(day)
      assert.deepEqual(today, puzzles(day))
      assert.deepEqual(today.map(b => b.size), [3,4,5])
      let last = 0
      for (const [j,board] of today.entries()) {
        assert.notDeepEqual(board, previous?.[j])
        assert.equal(trace(board, {}).won, false)
        const paths = routes(board)
        const min = paths[0]?.cost
        assert.ok(min > last && (j || min === 1), day + ' ' + min)
        if (j === 2) assert.ok(paths.some(p => p.cost > min), day)
        for (const {path,moves} of paths) assert.deepEqual(trace(board,moves), {path,won:true})
        last = min
      }
      previous = today
    }
    assert.equal(dayAt(Date.parse('2026-12-17T08:59:59+09:00')), '2026-12-16')
    assert.equal(dayAt(Date.parse('2026-12-17T09:00:00+09:00')), '2026-12-17')
    for (const bad of ['2026-02-29','2026-12-18','2026-11-31','0000-01-01','hello','']) {
      assert.equal(selectDay(bad,'2026-12-17'), '2026-12-17')
    }
    assert.equal(selectDay('2024-02-29','2026-12-17'), '2024-02-29')
  })

  test('AC-2 no wrap-around, one-sided bridge or cycle', async () => {
    const { trace } = await import('../src/puzzle.mjs')
    const corner = angle => ({bend:true,angle})
    const line = {bend:false, angle:0}
    const board = {size:2, start:2, end:1, tiles:[line,corner(0),corner(2),line]}
    assert.deepEqual(trace(board,{}), {path:[2],won:false})
    board.tiles = [corner(0),line,line,null]
    assert.deepEqual(trace(board,{}), {path:[2],won:false})
    board.tiles = [corner(1),corner(2),corner(0),corner(3)]
    board.start = 0
    assert.equal(trace(board,{}).won, false)
  })

  test('AC-3 preserve first, best, per-day progress and corrupt saves', async () => {
    const { openSave, finish, fresh } = await import('../src/storage.mjs')
    const { puzzles } = await import('../src/puzzle.mjs')
    const day = '2026-12-17', boards = puzzles(day)
    const data = new Map()
    const open = () => openSave(day, boards, {getItem:k=>data.get(k)??null, setItem:(k,v)=>data.set(k,v)})
    const save = open()
    save.state.turns = routes(boards[0])[0].moves
    save.write()
    assert.deepEqual(open().state, save.state)
    const record = finish({...fresh(), scores:[1,6]}, 10)
    assert.deepEqual(finish({...fresh(record),scores:[1,4]},9), {first:17,best:14})
    assert.deepEqual(finish({...fresh(record),scores:[1,6]},11), {first:17,best:17})
    for (const invalid of ['{', 'null', '{}', JSON.stringify({...fresh(),turns:{500:1}})]) {
      data.set([...data.keys()][0], invalid)
      const saved = open()
      assert.ok(saved.temporary)
      saved.write()
      assert.equal([...data.values()][0],invalid)
    }
  })

  test('AC-4 share only scores, day and public puzzle URL', async () => {
    const { result } = await import('../src/share.mjs')
    const day='2026-12-17', scores=[2,7,9]
    const item=result('ko',day,scores,'https://game.seorilabs.com/play/duckling-crossing/?secret=1#abc')
    assert.equal(item.url,'https://game.seorilabs.com/ko/play/duckling-crossing/?day='+day)
    assert.equal(result('en',day,scores,'https://game.seorilabs.com/ko/play/duckling-crossing/').url,'https://game.seorilabs.com/play/duckling-crossing/?day='+day)
    assert.match(item.text,/2회 . 7회 . 9회 = 총 18회/)
    assert.deepEqual(Object.keys(result('en',day,scores,'file:///Users/demo')),['text'])
    assert.equal(result('ko',day,scores,'http://localhost/').url, undefined)
  })

  test('AC-5 home, direct link, help and recovery exist', () => {
    const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8')
    assert.match(read('index.html'), /href="play\/duckling-crossing\/"/)
    assert.match(read('play/duckling-crossing/index.html'),/다리/)
    assert.match(read('404.html'), /Seori Arcade/)
  })
}
