import {trace} from './puzzle.mjs'

export const fresh = (record = null) => ({scores:[], turns:{}, record})
export const total = counts => counts.reduce((a,b) => a+b,0)

export function finish(state, count) {
  const sum = total(state.scores) + count
  return {first:state.record?.first ?? sum, best:Math.min(state.record?.best ?? sum, sum)}
}

function valid(s, boards) {
  const positive = n => Number.isSafeInteger(n) && n > 0
  if (!Array.isArray(s?.scores) || s.scores.length >= boards.length || !s.scores.every(positive)) return false
  if (!s.turns || typeof s.turns !== 'object' || Array.isArray(s.turns)) return false
  const board = boards[s.scores.length]
  if (!Object.entries(s.turns).every(([k,n]) => board.tiles[k]?.turnable && positive(n))) return false
  const sum = total(s.scores) + total(Object.values(s.turns))
  if (!Number.isSafeInteger(sum)) return false
  const complete = s.scores.length === boards.length-1 && trace(board,s.turns).won
  if (s.record === null) return !complete
  return positive(s.record?.best) && positive(s.record.first) && s.record.best <= s.record.first
    && (!complete || s.record.best <= sum)
}

export function openSave(day, boards, storage) {
  const key = 'duckling:v1:'+day
  let last
  const save = {
    state:fresh(),
    temporary:false,
    write() {
      if (save.temporary) return
      try {
        // Never overwrite another tab's newer record or damaged data.
        if (storage.getItem(key) !== last) throw Error('changed')
        const next = JSON.stringify(save.state)
        storage.setItem(key,next)
        last = next
      } catch {
        save.temporary = true
      }
    }
  }
  try {
    storage ??= window.localStorage
    last = storage.getItem(key)
    if (last !== null) {
      const state = JSON.parse(last)
      if (!valid(state,boards)) throw Error('invalid')
      save.state = state
    }
  } catch {
    save.temporary = true
  }
  return save
}
