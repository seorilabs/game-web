import {FLOORS} from './maze.mjs'
import {HEARTS} from './rules.mjs'

export const KEY='seori:foxfire:v1'
const whole=(n,low,high)=>Number.isSafeInteger(n)&&n>=low&&n<=high
const fresh=calm=>({best:0,deepest:0,run:null,calm,taught:[]})
function read(raw,calm){
  const {best,deepest,run,calm:still,taught}=JSON.parse(raw)
  if(!whole(best,0,1e6)||!whole(deepest,0,FLOORS+1)||typeof still!=='boolean'||!Array.isArray(taught)||!taught.every(x=>typeof x==='string')) throw 0
  if(run!==null&&!(whole(run.seed,0,2**31)&&whole(run.floor,1,FLOORS)&&whole(run.hearts,1,HEARTS)&&whole(run.score,0,1e6))) throw 0
  return {best,deepest,run,calm:still,taught}
}
// A blocked or broken store never stops the game: it plays on, and says so.
export function vault(storage,calm=false){
  let data=fresh(calm),problem=''
  try{
    const raw=storage().getItem(KEY)
    if(raw!==null) try{ data=read(raw,calm) }catch{ problem='damaged' }
  }catch{ problem='blocked' }
  return {
    data,
    get problem(){ return problem },
    keep(change){
      Object.assign(data,change)
      try{ storage().setItem(KEY,JSON.stringify(data)); if(problem==='blocked') problem='' }catch{ problem='blocked' }
    }
  }
}
