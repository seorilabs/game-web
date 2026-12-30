// Turns a pattern from a list into a fill. blend and split are gradients; the rest are tiles.
export const weave = PATTERNS => (id, kind, a, b) => {
  const p=PATTERNS[kind]
  if (p.blend) return {fill:`url(#${id})`,def:`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="${a}"/><stop offset=".95" stop-color="${b}"/></linearGradient>`}
  if (p.split) return {fill:`url(#${id})`,def:`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="200" y1="0" x2="400" y2="0"><stop offset=".5" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/></linearGradient>`}
  if (!p.f) return {fill:a,def:''}
  const [w,h]=p.size
  return {fill:`url(#${id})`,def:`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"${p.turn?` patternTransform="rotate(${p.turn})"`:''}><rect width="${w}" height="${h}" fill="${a}"/>${p.f(a,b)}</pattern>`}
}
