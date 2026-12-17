export function records(id, lower, storage) {
  const key = 'seori:mini:v1:'+id
  function read() {
    const text = storage.getItem(key)
    if (text===null) return null
    if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text))) throw Error('invalid')
    return Number(text)
  }
  function better(a,b) {
    if (a===null || b===null) return a??b
    return lower ? Math.min(a,b) : Math.max(a,b)
  }
  const result = {
    best:null, temporary:false,
    update(n) {
      this.best = better(this.best,n)
      if (this.temporary) return
      try {
        this.best = better(this.best,read())
        storage.setItem(key,String(this.best))
      } catch { this.temporary = true }
    }
  }
  try {
    storage ??= window.localStorage
    result.best = read()
  } catch { result.temporary = true }
  return result
}
