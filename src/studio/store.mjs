// Everything stays in this browser: the group being styled, saved looks and concept stamps.
import {MAX_MEMBERS,LOOK_MAX,cleanName} from './looks.mjs'

const read=(box,k)=>{ try { return JSON.parse(box.getItem(k)) } catch { return null } }
const write=(box,k,v)=>{ try { box.setItem(k,JSON.stringify(v)); return true } catch { return false } }
const valid=v=>Array.isArray(v?.show?.members)&&v.show.members.length>0&&v.show.members.length<=MAX_MEMBERS&&v.show.members.every(m=>m?.look&&typeof m.look==='object')

// prefix: where this game keeps its things in the browser. NOW is the single group kept before there were several.
// One record per stage. A delayed save must match the version this tab actually opened.
// Keep unsaved changes in this tab if browser storage is unavailable or full.
export const store = ({prefix,CONCEPTS,freshShow,cleanShow,cleanLook}) => function open(box) {
  const known=new Set(CONCEPTS.map(c=>c.id)), NOW=prefix+'now:v1', LOOKS=prefix+'looks:v1', STAMPS=prefix+'stamps:v1', ACTIVE=prefix+'active:v2', TEAM=prefix+'team:v2:'
  const state=v=>({show:cleanShow(v.show),locks:Array.isArray(v.locks)?v.locks.filter(k=>typeof k==='string'):[],concept:known.has(v.concept?.id)&&Number.isInteger(v.concept.day)?v.concept:null})
  const temporary=new Map()
  function raw(id) { try { return box.getItem(TEAM+id) } catch { return null } }
  function get(id) {
    if (temporary.has(id)) {
      const cached=temporary.get(id)
      if (raw(id)===(cached.raw??null)) return cached
      temporary.delete(id)
    }
    const text=raw(id)
    if (!text) return null
    let v
    try { v=JSON.parse(text) } catch { return null }
    return valid(v)?{id,number:v.number,edited:v.edited,raw:text,...state(v)}:null
  }
  function teams() {
    const ids=new Set(temporary.keys())
    try {
      for (let i=0;i<box.length;i++) {
        const key=box.key(i)
        if (key?.startsWith(TEAM)) ids.add(key.slice(TEAM.length))
      }
    } catch { /* Private browsing can reject enumeration. */ }
    return [...ids].map(get).filter(Boolean).sort((a,b)=>b.edited-a.edited)
  }
  function start() {
    const active=read(box,ACTIVE)
    const current=(typeof active==='string'&&get(active))||teams()[0]
    if (current) return current
    const old=!active&&read(box,NOW)
    const first={id:raw('first')===null?'first':crypto.randomUUID(),number:1,...state(valid(old)?old:{show:freshShow()})}
    return first
  }
  function save(team) {
    if (raw(team.id)!==(team.raw??null)) return 'conflict'
    const {id,number,show,locks,concept}=team
    const data={number,show,locks,concept,edited:Date.now()}
    team.edited=data.edited
    if (!write(box,TEAM+id,data)) { temporary.set(id,{...team}); return false }
    team.raw=JSON.stringify(data)
    temporary.delete(id)
    return write(box,ACTIVE,id)
  }
  function remove(team) {
    const others=teams().filter(row=>row.id!==team.id)
    if (!others.length||(team.raw!=null&&!others.some(row=>row.raw!=null))||raw(team.id)!==(team.raw??null)) return false
    try { if (team.raw!=null) box.removeItem(TEAM+team.id) } catch { return false }
    temporary.delete(team.id)
    team.raw=null
    return true
  }
  return {
    start,teams,save,get,remove,raw,
    select:id=>write(box,ACTIVE,id),
    unsaved:id=>temporary.has(id),
    looks() {
      const v=read(box,LOOKS)
      return (Array.isArray(v)?v:[]).filter(p=>p&&typeof p==='object'&&p.look).slice(0,LOOK_MAX).map(p=>({id:String(p.id),name:cleanName(p.name),look:cleanLook(p.look)}))
    },
    keepLooks:v=>write(box,LOOKS,v),
    stamps() {
      const v=read(box,STAMPS)
      return v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,d])=>known.has(k)&&Number.isInteger(d))):{}
    },
    keepStamps:v=>write(box,STAMPS,v)
  }
}
