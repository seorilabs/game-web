import {MAPS,LEVELS,unpack} from './rules.mjs'
export const KEY='seori:flak-reef:v1'
export const BACK=3 // How many waves before the current one can be returned to after a loss.
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
// Records of two saves together: a second tab must not take away what the first one earned.
function best(...all){
  const out={}
  for(const {id} of MAPS)for(const level of Object.keys(LEVELS))for(const from of all){
    const b=from?.[id]?.[level],old=out[id]?.[level]
    if(b&&int(b.wave,0,9999)&&int(b.stars,0,3))(out[id]??={})[level]={wave:Math.max(b.wave,old?.wave??0),stars:Math.max(b.stars,old?.stars??0)}
  }
  return out
}
// run is the run to resume. past holds the start of each of the last preparations, the newest first, before any money was spent.
export function openSave(storage){
  const data={v:1,prefs:{sound:true,volume:60,motion:true,timed:true},best:{},run:null,past:[]}
  let works=true,lost=null
  const read=()=>{try{storage??=globalThis.localStorage;return storage.getItem(KEY)}catch{works=false;return null}}
  // Anything unreadable falls back to a fresh value, one part at a time, so a broken run never costs the records.
  function load(){
    const text=read();let old=null
    lost=null
    try{old=JSON.parse(text)}catch{}
    if(old?.v!==1){if(text!==null)lost='all';return}
    for(const k of ['sound','motion','timed'])if(typeof old.prefs?.[k]==='boolean')data.prefs[k]=old.prefs[k]
    if(int(old.prefs?.volume,0,100))data.prefs.volume=old.prefs.volume
    data.best=best(old.best,data.best)
    data.run=unpack(old.run)?old.run:null
    if(old.run&&!data.run)lost='run'
    data.past=data.run&&Array.isArray(old.past)?old.past.slice(0,BACK+1).filter(r=>unpack(r)&&r.map===data.run.map&&r.level===data.run.level&&r.wave<=data.run.wave):[]
  }
  load()
  if(works)try{storage.setItem(KEY+':try','1');storage.removeItem?.(KEY+':try')}catch{works=false}
  return {data,load,
    get works(){return works},
    get lost(){return lost}, // What could not be read: 'run', 'all' or nothing.
    forget(){lost=null},
    write(){
      try{data.best=best(data.best,JSON.parse(storage.getItem(KEY))?.best)}catch{}
      try{storage.setItem(KEY,JSON.stringify(data));works=true}catch{works=false}
      return works
    },
    record(map,level,wave,stars){data.best=best(data.best,{[MAPS[map].id]:{[level]:{wave,stars}}})}}
}
