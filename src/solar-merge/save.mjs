import {R,TUNE} from './rules.mjs'

export const KEY='seori:solar-merge:v1'
const whole=(v,max=Number.MAX_SAFE_INTEGER,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const inRange=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
function validBody(b) {
  return b && whole(b.k,9) && inRange(b.x,R[b.k],TUNE.width-R[b.k]) &&
    inRange(b.y,-TUNE.height,TUNE.height-R[b.k]) && inRange(b.vx,-5000,5000) &&
    inRange(b.vy,-5000,5000) && Number.isFinite(b.angle) && typeof b.touched==='boolean'
}
function validGame(g) {
  if(!g || g.phase!=='play' || !Array.isArray(g.up) || g.up.length<2 || g.up.length>6 ||
    !g.up.every(k=>whole(k,4)) || !Array.isArray(g.p) || !whole(g.p.length,360) ||
    !g.p.every(validBody))return false
  const r=R[g.up[0]]
  return whole(g.seed,4294967295) && whole(g.turn) && whole(g.tick) && whole(g.score) &&
    whole(g.best,9) && whole(g.lock,TUNE.cooldown) && whole(g.danger,TUNE.limit-1) &&
    whole(g.chain) && whole(g.last,g.tick,-999) && typeof g.swap==='boolean' &&
    inRange(g.aim,r,TUNE.width-r)
}

export function readGame(store,reduce=false) {
  const profile={record:0,sound:true,reduced:reduce,game:null}
  try {
    const stored=JSON.parse(store.getItem(KEY))
    if(stored?.version!==1)return profile
    if(whole(stored.record))profile.record=stored.record
    if(typeof stored.sound==='boolean')profile.sound=stored.sound
    if(typeof stored.reduced==='boolean')profile.reduced=stored.reduced
    if(validGame(stored.game))profile.game={...stored.game,events:[]}
  } catch { /* Storage can be disabled, or contain invalid JSON. */ }
  return profile
}

export function writeGame(store,{record,sound,reduced,game}) {
  const live=game?.phase==='play' ? {...game,events:undefined} : null
  try {
    store.setItem(KEY,JSON.stringify({version:1,record,sound,reduced,game:live}))
    return true
  } catch { return false }
}
