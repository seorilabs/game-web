// Only the selected, same-origin illustration is loaded at full size. A standalone
// SVG cannot depend on a linked image when the browser decodes it for a PNG.
const files=new Map(), loading=new Map()
export const small=art=>'/assets/closet/'+art+'-small.webp'
export const ready=art=>!art||files.has(art)
export function prepare(art) {
  if (ready(art)) return Promise.resolve()
  if (!loading.has(art)) loading.set(art,load(art).finally(()=>loading.delete(art)))
  return loading.get(art)
}
async function load(art) {
  const result=await fetch('/assets/closet/'+art+'.webp')
  if (!result.ok) throw Error('Backdrop unavailable')
  const blob=await result.blob()
  const data=await new Promise((resolve,reject)=>{
    const file=new FileReader()
    file.onload=()=>resolve(file.result); file.onerror=()=>reject(file.error)
    file.readAsDataURL(blob)
  })
  const img=new Image()
  img.src=data
  await img.decode()
  files.set(art,data)
}

// Preserve the original option numbers, including Transparent (27).
export const collections=[
  ['moonflower','달빛 온실','Moon garden'],['neon','네온 롤러장','Neon rink'],
  ['cloud','구름 우체국','Sky post'],['coral','산호 극장','Coral theater']
].map(([art,ko,en],i)=>({
  art,name:[ko,en],outfits:[26+i*3,27+i*3,28+i*3],
  parts:[['mark',16+i],['bangs',18+i],['side',12+i],['top',34+i],['sleeve',20+i],['collar',18+i],['deco',23+i],['bottom',29+i],['outer',21+i],['shoe',22+i],
    ['hat',26+i],['pin',24+i],['earring',15+i],['itemR',29+i],['bag',12+i],['topP',24+i*2],['topP',25+i*2],['scene',28+i],['effect',13+i],['frame',13+i]],
  f:(w,h)=>'<image width="'+w+'" height="'+h+'" preserveAspectRatio="none" href="'+(files.get(art)??small(art))+'"/>'
}))
