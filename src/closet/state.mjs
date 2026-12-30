// What every dress-up game keeps the same: names, checking, share codes and counting. A game brings its own slots.
import {HEX} from './color.mjs'

export const MAX_MEMBERS=5, NAME_MAX=12
// Characters as a person counts them: a family emoji or a letter with its accents is one.
const splitter=globalThis.Intl?.Segmenter&&new Intl.Segmenter('ko',{granularity:'grapheme'})
export const letters = s => splitter?[...splitter.segment(s)].map(x=>x.segment):[...s]
// Controls and line breaks go, except the joiners inside emoji. A share code gives a name one length byte, so piled-up marks are cut too.
export function cleanName(s) {
  const out=letters(String(s??'').slice(0,2000).replace(/(?:(?![\u200c\u200d\u{e0020}-\u{e007f}])[\p{C}\s])+/gu,' ').trim()).slice(0,NAME_MAX).map(c=>[...c].slice(0,14).join(''))
  while (new TextEncoder().encode(out.join('')).length>240) out.pop()
  const name=out.join('').trim(); return /[\p{L}\p{N}\p{P}\p{S}]/u.test(name)?name:''
}
export const checksum = bytes => { let c=0xffff; for (const b of bytes) { c^=b<<8; for (let i=0;i<8;i++) c=(c&0x8000?c<<1^0x1021:c<<1)&0xffff } return [c>>8,c&255] }

// LOOK and SET map a slot to [option list or null for a color, default]. known: colors that fit in one byte of a share code.
// Lists, slots and known colors are append-only. Reordering or removing an entry would change looks people already shared.
export function wardrobe({LOOK,SET,known,version=1}) {
  const defaults = schema => Object.fromEntries(Object.entries(schema).map(([k,[,d]])=>[k,d]))
  const checked = (schema,v) => Object.fromEntries(Object.entries(schema).map(([k,[list,d]])=>[k,
    list ? (Number.isInteger(v?.[k])&&v[k]>=0&&v[k]<list.length?v[k]:d) : (HEX.test(v?.[k])?v[k]:d)]))
  const cleanLook = v => checked(LOOK,v), cleanSet = v => checked(SET,v)
  const freshShow = () => ({group:'',at:0,members:[{name:'',look:defaults(LOOK)}],set:defaults(SET)})
  function cleanShow(v) {
    const m=(Array.isArray(v?.members)?v.members:[]).slice(0,MAX_MEMBERS).map(p=>({name:cleanName(p?.name),look:cleanLook(p?.look)}))
    if (!m.length) return freshShow()
    return {group:cleanName(v.group),at:Number.isInteger(v.at)&&v.at>=0&&v.at<m.length?v.at:0,members:m,set:cleanSet(v.set)}
  }

  // ---------- share code ----------
  // One byte per option, one per known color, four for a custom color. Each block carries its length,
  // so a link made before a new slot existed still opens and the new slot takes its default.
  // The first byte tells the games apart: their lists differ, so a code from the other one would open as a stranger.
  // The last two bytes check the rest: a link changed on the way is refused instead of opening as another look.
  const KNOWN=[...new Set(known)]
  function pack(schema, v) {
    const out=[]
    for (const [k,[list]] of Object.entries(schema)) {
      if (list) { out.push(v[k]); continue }
      const i=KNOWN.indexOf(v[k])
      if (i>=0) out.push(i); else out.push(255,...[1,3,5].map(p=>parseInt(v[k].slice(p,p+2),16)))
    }
    return [out.length>>8,out.length&255,...out]
  }
  function unpack(schema, bytes) {
    const v={}
    let i=0
    for (const [k,[list]] of Object.entries(schema)) {
      if (i>=bytes.length) break
      if (list) v[k]=bytes[i++]
      else if (bytes[i]<255) v[k]=KNOWN[bytes[i++]]
      else { v[k]='#'+[...bytes.slice(i+1,i+4)].map(b=>b.toString(16).padStart(2,'0')).join(''); i+=4 }
    }
    return checked(schema,v)
  }
  const text = s => { const b=[...new TextEncoder().encode(s)]; return [b.length,...b] }
  function encode(show) {
    const bytes=[version,...text(show.group),show.members.length,...pack(SET,show.set),...show.members.flatMap(m=>[...text(m.name),...pack(LOOK,m.look)])]
    return btoa(String.fromCharCode(...bytes,...checksum(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
  }
  function decode(code) {
    try {
      if (!/^[\w-]{20,9000}$/.test(code)) return null
      const all=Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), b=all.slice(0,-2)
      if (String(checksum(b))!==String([...all.slice(-2)])) return null
      let i=0
      const take=k=>{ if (i+k>b.length) throw 0; return b.slice(i,i+=k) }, str=()=>new TextDecoder().decode(take(take(1)[0])), block=()=>{ const [h,l]=take(2); return take(h*256+l) }
      if (take(1)[0]!==version) return null
      const group=str(), count=take(1)[0]
      if (count<1||count>MAX_MEMBERS) return null
      const set=unpack(SET,block()), members=[...Array(count)].map(()=>({name:str(),look:unpack(LOOK,block())}))
      if (i<b.length) return null
      return cleanShow({group,at:0,members,set})
    } catch { return null }
  }

  // ---------- counting ----------
  const partCount = [...new Set(Object.values({...LOOK,...SET}).map(([l])=>l).filter(Boolean))].reduce((s,l)=>s+l.filter(o=>!o.none).length,0)
  // Shapes only for one member: every color choice multiplies this further.
  const shapeCount = Object.values(LOOK).reduce((s,[l])=>l?s*BigInt(l.length):s,1n), digits = String(shapeCount).length-1
  return {cleanLook,cleanSet,freshShow,cleanShow,encode,decode,partCount,shapeCount,digits}
}

export const upTo=(r,n)=>Math.floor(r()*n), from=(r,a)=>a[upTo(r,a.length)]
