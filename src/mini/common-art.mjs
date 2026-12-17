export const range = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('')
export const rect = (x,y,w,h,c,r=6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
export const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const star = (x,y,r) => `<path transform="translate(${x} ${y}) scale(${r/20})" d="M0 -20 L6 -7 20 -6 10 4 13 18 0 11 -13 18 -10 4 -20 -6 -6 -7Z" fill="#ffd955" stroke="#d78028" stroke-width="2.5" stroke-linejoin="round"/>`
export const svg = art => `<svg viewBox="0 0 360 300" aria-hidden="true">${art}</svg>`
export function shuffle(items) {
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
