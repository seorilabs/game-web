// Small tools the models share: cut stone blocks, a stone texture drawn in code, and glows.
import * as T from '../../assets/foxfire/three.mjs'

// A box with cut edges. Flat faces catch the light along the rims, so plain boxes read as stone.
export function block(w,h,d,cut=.05){
  const half=[w/2,h/2,d/2],pos=[],uv=[]
  const corner=(s,axis)=>s.map((n,i)=>n*(half[i]-(i===axis?0:cut)))
  const tri=(a,b,c)=>{
    const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i])
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    const out=[0,1,2].reduce((sum,i)=>sum+n[i]*(a[i]+b[i]+c[i]),0)>=0?[a,b,c]:[a,c,b]
    const size=n.map(Math.abs),big=size.indexOf(Math.max(...size))
    for(const p of out){ pos.push(...p); uv.push(p[(big+1)%3]*.6+.5,p[(big+2)%3]*.6+.5) }
  }
  const quad=(a,b,c,e)=>{ tri(a,b,c); tri(a,c,e) }
  for(let axis=0;axis<3;axis++){
    const p=(axis+1)%3,q=(axis+2)%3,spot=(a,i,j,face)=>{ const o=[0,0,0]; o[axis]=a; o[p]=i; o[q]=j; return corner(o,face) }
    for(const a of [-1,1]) quad(spot(a,-1,-1,axis),spot(a,1,-1,axis),spot(a,1,1,axis),spot(a,-1,1,axis))
    for(const i of [-1,1]) for(const j of [-1,1]) quad(spot(-1,i,j,p),spot(1,i,j,p),spot(1,i,j,q),spot(-1,i,j,q))
  }
  for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]) tri(corner([x,y,z],0),corner([x,y,z],1),corner([x,y,z],2))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  return g
}

// Layers of noise that repeat at the edges, with pits and scratches: used for both color and bumps.
export function stoneTexture(r,size=256){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const pen=canvas.getContext('2d'),image=pen.createImageData(size,size),sum=new Float32Array(size*size)
  for(const [cells,weight] of [[4,.42],[9,.28],[21,.2],[52,.17],[110,.12]]){
    const grid=Float32Array.from({length:cells*cells},r)
    for(let y=0;y<size;y++) for(let x=0;x<size;x++){
      const u=x/size*cells,v=y/size*cells,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),q=b*b*(3-2*b)
      const at=(m,n)=>grid[(n%cells)*cells+m%cells]
      sum[y*size+x]+=weight*((at(i,j)*(1-p)+at(i+1,j)*p)*(1-q)+(at(i,j+1)*(1-p)+at(i+1,j+1)*p)*q)
    }
  }
  sum.forEach((n,i)=>{ const k=Math.min(255,Math.max(0,70+(n-.32)*330)); image.data.set([k,k,k,255],i*4) })
  pen.putImageData(image,0,0)
  for(let i=0;i<70;i++){
    pen.fillStyle=`rgba(20,16,14,${.12+r()*.3})`
    pen.beginPath()
    pen.ellipse(r()*size,r()*size,.6+r()*2.6,.6+r()*1.8,r()*3,0,7)
    pen.fill()
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}
// Stone for many copies of one block: each copy shows another piece of the texture, and walls darken toward the ground and the roof.
export function stone(map,{shade=false,...more}={}){
  const m=new T.MeshStandardMaterial({roughness:.92,map,bumpMap:map,bumpScale:2.4,...more})
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float vUp;')
      .replace('#include <uv_vertex>',`#include <uv_vertex>
      vec4 spot=vec4(position,1.);
      #ifdef USE_INSTANCING
        spot=instanceMatrix*spot;
        vec2 slide=fract(vec2(instanceMatrix[3].x*.37+instanceMatrix[3].y*.73,instanceMatrix[3].z*.41+instanceMatrix[3].y*.57)*1.7);
        vMapUv+=slide; vBumpMapUv+=slide;
      #endif
      vUp=(modelMatrix*spot).y;`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vUp;')
    if(shade) shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb*=mix(.42,1.,smoothstep(-.05,.75,vUp))*mix(1.,.5,smoothstep(1.7,2.7,vUp));`)
  }
  m.customProgramCacheKey=()=>'stone'+shade
  return m
}

function picture(draw){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  draw(canvas.getContext('2d'))
  return new T.CanvasTexture(canvas)
}
let round,tongue
export const halo=()=>round??=picture(pen=>{
  const fade=pen.createRadialGradient(64,64,0,64,64,64)
  for(const [at,a] of [[0,1],[.2,.5],[.5,.13],[1,0]]) fade.addColorStop(at,`rgba(255,255,255,${a})`)
  pen.fillStyle=fade
  pen.fillRect(0,0,128,128)
})
const shine=(map,color,opacity,more)=>new T.Sprite(new T.SpriteMaterial({map,color,opacity,depthWrite:false,fog:false,...more}))
export function glow(color,size,opacity=.8){
  const s=shine(halo(),color,opacity,{blending:T.AdditiveBlending})
  s.scale.setScalar(size)
  return s
}
// A flame is a painted tongue, hot at the root, that always faces the eye.
export function flame(size){
  tongue??=picture(pen=>{
    for(const [wide,high,color,blur] of [[30,104,'#ff5a10',10],[22,82,'#ff9a1c',7],[14,54,'#ffd84a',5],[8,28,'#fff6cf',3]]){
      pen.fillStyle=color
      pen.filter=`blur(${blur}px)`
      pen.beginPath()
      pen.moveTo(64,118-high)
      pen.bezierCurveTo(64+wide*.35,118-high*.62,64+wide*1.25,118-high*.36,64+wide*.72,112)
      pen.quadraticCurveTo(64,124,64-wide*.72,112)
      pen.bezierCurveTo(64-wide*1.25,118-high*.36,64-wide*.35,118-high*.62,64,118-high)
      pen.fill()
    }
  })
  const s=shine(tongue,'#ffffff',1,{toneMapped:false})
  s.center.set(.5,.08)
  s.scale.setScalar(size)
  return s
}
// Parts that never move on their own become one shape for each material, so a phone draws a torch in two strokes and not seven.
export function fuse(g){
  const kinds=new Map()
  for(const o of g.children) if(o.isMesh&&!o.name) kinds.set(o.material,[...kinds.get(o.material)??[],o])
  for(const [material,list] of kinds){
    if(list.length<2) continue
    const shape=new T.BufferGeometry(),flat=list.map(o=>{ o.updateMatrix(); return (o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix) })
    for(const [name,size] of [['position',3],['normal',3],['uv',2]]) shape.setAttribute(name,new T.Float32BufferAttribute(flat.flatMap(f=>[...f.attributes[name].array]),size))
    const one=part(shape,material)
    one.castShadow=list[0].castShadow
    g.remove(...list)
    g.add(one)
  }
  return g
}
// A round limb from one point to another.
export function limb(a,b,thin,thick,material){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),o=part(new T.CylinderGeometry(thin,thick,from.distanceTo(to),16),material)
  o.position.copy(from).add(to).multiplyScalar(.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),from.sub(to).normalize())
  return o
}
export const mat=(color,more={})=>new T.MeshStandardMaterial({color,roughness:.8,...more})
export function part(shape,material,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const o=new T.Mesh(shape,material)
  o.position.set(x,y,z)
  o.rotation.set(rx,ry,rz)
  o.castShadow=o.receiveShadow=true
  return o
}
export const group=(...parts)=>{ const g=new T.Group(); g.add(...parts); return g }
export function named(name,o){ o.name=name; return o }
