// Everything stays in this browser: the group being styled, saved looks and concept stamps.
import {cleanShow,cleanLook,cleanName} from './look.mjs'
import {CONCEPTS} from './sets.mjs'

const NOW='seori:closet:now:v1', LOOKS='seori:closet:looks:v1', STAMPS='seori:closet:stamps:v1'
export const LOOK_MAX=40
const read=(box,k)=>{ try { return JSON.parse(box.getItem(k)) } catch { return null } }
const write=(box,k,v)=>{ try { box.setItem(k,JSON.stringify(v)); return true } catch { return false } }
const known=new Set(CONCEPTS.map(c=>c.id))

export function open(box) {
  return {
    now() {
      const v=read(box,NOW)
      return v?.show ? {show:cleanShow(v.show),locks:Array.isArray(v.locks)?v.locks.filter(k=>typeof k==='string'):[],concept:v.concept&&known.has(v.concept.id)&&Number.isInteger(v.concept.day)?v.concept:null} : null
    },
    keep:v=>write(box,NOW,v),
    // The saved text itself, to notice that another tab has written.
    raw() { try { return box.getItem(NOW) } catch { return null } },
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
