// Shared drawings: the light on ivory and stone, the animals on their brass medals, and the button icons.
export const range=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')

export const lights=`<svg class="lights" aria-hidden="true"><defs>
<radialGradient id="ivory" cx=".3" cy=".15" r=".9"><stop stop-color="#fffdf3"/><stop offset=".55" stop-color="#f6ecd6"/><stop offset="1" stop-color="#dccaa9"/></radialGradient>
<radialGradient id="black" cx=".34" cy=".26" r=".8"><stop stop-color="#7a7f86"/><stop offset=".35" stop-color="#33373d"/><stop offset="1" stop-color="#0e1013"/></radialGradient>
<radialGradient id="white" cx=".34" cy=".26" r=".85"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f2efe6"/><stop offset="1" stop-color="#c9c2b2"/></radialGradient>
</defs></svg>`

const eyes=(y,r,gap=9)=>[-gap,gap].map(x=>`<circle cx="${32+x}" cy="${y}" r="${r}" fill="#2a1a0c"/>`).join('')
const duck=(body,tuft)=>`<ellipse cx="32" cy="34" rx="22" ry="21" fill="${body}"/><path d="M28 14c1-7 7-7 8-1" stroke="${tuft}" stroke-width="4" fill="none" stroke-linecap="round"/>${eyes(31,3.4)}<path d="M23 39q9-6 18 0-9 9-18 0z" fill="#8a5f28"/>`
const FACES={
  squirrel:`<path d="M14 25L13 6l13 11zM50 25L51 6 38 17z" fill="#b98a45"/><ellipse cx="32" cy="35" rx="23" ry="21" fill="#d9ad63"/><ellipse cx="21" cy="42" rx="10" ry="9" fill="#f3dba6"/><ellipse cx="43" cy="42" rx="10" ry="9" fill="#f3dba6"/>${eyes(31,3.4)}<path d="M28.6 37h6.8L32 41z" fill="#4a2f14"/><path d="M29 44h6v7h-6z" fill="#fff"/>`,
  raccoon:`<circle cx="15" cy="16" r="8" fill="#a77d3f"/><circle cx="49" cy="16" r="8" fill="#a77d3f"/><ellipse cx="32" cy="35" rx="24" ry="21" fill="#d9ad63"/><path d="M8 34c6-9 17-9 21-1-2 8-14 12-21 1zM56 34c-6-9-17-9-21-1 2 8 14 12 21 1z" fill="#7a5524"/><ellipse cx="32" cy="45" rx="11" ry="8" fill="#f3dba6"/><circle cx="21" cy="33" r="4" fill="#fff"/><circle cx="43" cy="33" r="4" fill="#fff"/>${eyes(33,2.4,10.4)}<ellipse cx="32" cy="42" rx="4" ry="2.8" fill="#3b260f"/>`,
  owl:`<path d="M9 8l15 9H40L55 8l-3 22H12z" fill="#a77d3f"/><ellipse cx="32" cy="36" rx="23" ry="22" fill="#cb9c50"/><circle cx="22" cy="31" r="10.5" fill="#f3dba6"/><circle cx="42" cy="31" r="10.5" fill="#f3dba6"/>${eyes(31,5,9.4)}<circle cx="24" cy="29" r="1.6" fill="#fff"/><circle cx="43" cy="29" r="1.6" fill="#fff"/><path d="M28 38h8l-4 8z" fill="#7a5524"/>`,
  duck:duck('#e6c27a','#b98a45'),
  friend:duck('#b98a45','#e6c27a'),
  pair:`<g transform="translate(-6 6) scale(.72)">${duck('#e6c27a','#b98a45')}</g><g transform="translate(24 14) scale(.72)">${duck('#b98a45','#e6c27a')}</g>`}
export const face=who=>`<svg class="face" viewBox="0 0 64 64" aria-hidden="true">${FACES[who]}</svg>`

const ICONS={undo:'<path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3"/>',flag:'<path d="M6 22V4h12l-3 4.5L18 13H6"/>',
  pass:'<path d="M12 5a8.5 8.5 0 1 0 .1 0M12 9v5l3 2"/>',menu:'<path d="M4 7h16M4 13h16M4 19h16"/>',again:'<path d="M19 9a8 8 0 1 0 1 6M20 4v6h-6"/>'}
export const icon=name=>`<svg class="icon" viewBox="0 0 24 26" aria-hidden="true">${ICONS[name]}</svg>`
