// UTC midnight is 09:00 in Korea. Keep the v1 mapping stable for shared links.
export const dayAt = (time = Date.now()) => new Date(time).toISOString().slice(0,10)

export function selectDay(value, today) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) || value < '0001-01-01' || value > today) return today
  const time = Date.parse(value)
  return Number.isFinite(time) && dayAt(time) === value ? value : today
}

// The two ports are numbered clockwise from north. Straight pieces repeat every half turn.
export function ports(part, rotations = 0) {
  const a = (part.angle + rotations % 4) % 4
  return [a, (a + (part.bend ? 1 : 2)) % 4]
}

export function trace({size, start, end, tiles}, turns) {
  const path = []
  let i = start, incoming = 2
  while (tiles[i] && !path.includes(i)) {
    const pair = ports(tiles[i], turns[i])
    if (!pair.includes(incoming)) break
    path.push(i)
    const out = pair[0] === incoming ? pair[1] : pair[0]
    if (i === end && out === 0) return {path, won:true}
    if ((out === 1 && i%size === size-1) || (out === 3 && i%size === 0)) break
    i += [-size,1,size,-1][out]
    incoming = (out+2)%4
  }
  return {path, won:false}
}

function generator(seed) {
  let s = 0x811c9dc5
  for (const ch of seed) s = Math.imul(s ^ ch.charCodeAt(0),0x01000193)
  return limit => {
    s = (Math.imul(s,1664525) + 1013904223) >>> 0
    return Math.floor(s * limit / 4294967296)
  }
}

// A waypoint per row, from the duckling to the mother.
function bridge(size, start, columns) {
  const path = []
  let i = start
  for (const x of columns) {
    path.push(i)
    while (i % size !== x) {
      i += Math.sign(x - i%size)
      path.push(i)
    }
    i -= size
  }
  return path.map((index,k) => {
    const dirs = [-size,1,size,-1]
    const from = dirs.indexOf((path[k-1] ?? index+size) - index)
    const to = dirs.indexOf((path[k+1] ?? index-size) - index)
    const bend = (from+2)%4 !== to
    const angle = (from+1)%4 === to ? from : to
    return {index, bend, angle}
  })
}

function boardFor(day, size) {
  const rand = generator('v1/'+day+'/'+size)
  const serial = Date.parse(day)/86400000
  const span = size===5 ? 3 : size
  const x = (serial%span+span)%span + (size===5 ? 1 : 0)
  const start = size*(size-1) + x
  const tiles = Array(size*size).fill(null)

  // Spend exactly 'cost' rotations without wasting a full revolution on a tile.
  function scramble(parts, cost) {
    for (const {index,bend,angle} of parts) tiles[index] = {bend,angle,turnable:false}
    const choices = [...parts]
    while (cost > 0) {
      const j = rand(choices.length)
      const {index, bend, angle} = choices[j]
      const piece = tiles[index]
      piece.angle = (piece.angle+3)%4
      piece.turnable = true
      const turns = (angle-piece.angle+4)%4
      if (turns === (bend ? 3 : 1)) choices.splice(j,1)
      cost--
    }
  }

  let end
  if (size===3) {
    end = rand(3)
    const path = bridge(3,start,[x,end,end])
    scramble(path,0)
    scramble([path[1+rand(path.length-2)]],1)
  } else if (size===4) {
    const mid = (x+1+rand(3))%4
    end = rand(4)
    const path = bridge(4,start,[x,mid,end,end])
    scramble(path,3+rand(4))
  } else {
    // The two arms meet only at the endpoints. Turning both endpoints to
    // the opposite side costs four turns, so the two solutions differ.
    end = x
    const left = rand(x), right = x+1+rand(4-x)
    const arms = [left,right].map((side,j) => {
      const other = j ? x+1+rand(4-x) : rand(x)
      return bridge(5,start,[side,side,other,other,x])
    })
    const short = rand(2)
    scramble(arms[short],0)
    tiles[start].turnable = tiles[end].turnable = true
    const extra = rand(3)
    const pivot = tiles[short ? start : end]
    pivot.angle = (pivot.angle+4-extra)%4
    scramble(arms[short].slice(1,-1),7+rand(3)-extra)
    scramble(arms[1-short].slice(1,-1),6+rand(4))
  }
  return {size,start,end,tiles}
}

export const puzzles = day => [3,4,5].map(n => boardFor(day,n))
