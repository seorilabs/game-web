import {MAPS,LEVELS,FOES,unpack} from './rules.mjs'
export const KEY='seori:flak-reef:v1'
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
// Anything unreadable falls back to a fresh value, one part at a time, so a broken run never costs the records.
export function openSave(storage){
  const data={v:1,prefs:{sound:true,volume:60,motion:true,timed:true},best:{},run:null,seen:[]}
  let works=true,text=null
  try{storage??=globalThis.localStorage;text=storage.getItem(KEY);storage.setItem(KEY+':try','1');storage.removeItem?.(KEY+':try')}catch{works=false}
  try{
    const old=JSON.parse(text)
    if(old?.v===1){
      for(const k of ['sound','motion','timed'])if(typeof old.prefs?.[k]==='boolean')data.prefs[k]=old.prefs[k]
      if(int(old.prefs?.volume,0,100))data.prefs.volume=old.prefs.volume
      for(const {id} of MAPS)for(const level of Object.keys(LEVELS)){
        const b=old.best?.[id]?.[level]
        if(b&&int(b.wave,0,9999)&&int(b.stars,0,3))(data.best[id]??={})[level]={wave:b.wave,stars:b.stars}
      }
      if(Array.isArray(old.seen))data.seen=Object.keys(FOES).filter(k=>old.seen.includes(k))
      if(unpack(old.run))data.run=old.run
    }
  }catch{}
  return {data,
    get works(){return works},
    write(){try{storage.setItem(KEY,JSON.stringify(data));works=true}catch{works=false}return works},
    record(map,level,wave,stars){ // True when the wave is a new best.
      const id=MAPS[map].id,old=data.best[id]?.[level]??{wave:0,stars:0}
      ;(data.best[id]??={})[level]={wave:Math.max(old.wave,wave),stars:Math.max(old.stars,stars)}
      return wave>old.wave
    }}
}
