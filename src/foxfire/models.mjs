// Everything that stands in the maze, built from simple shapes. Fronts face +z.
import * as T from '../../assets/foxfire/three.mjs'
import {block,flame,fuse,glow,group,limb,mat,named,part} from './kit.mjs'

const gold=()=>mat('#c98a1e',{metalness:.62,roughness:.34,emissive:'#6e4200',emissiveIntensity:.35})
const quiet=g=>{ g.traverse(o=>{ o.castShadow=false }); return g }

export function chest(){
  const wood=mat('#8a4b25'),dark=mat('#5f3118',{side:T.DoubleSide}),trim=Object.assign(gold(),{side:T.DoubleSide}),half=(r,w)=>new T.CylinderGeometry(r,r,w,18,1,false,0,Math.PI)
  const lid=named('lid',fuse(group(part(half(.29,.8),dark,0,0,.28,0,0,Math.PI/2),part(half(.31,.1),trim,-.34,0,.28,0,0,Math.PI/2),part(half(.31,.1),trim,.34,0,.28,0,0,Math.PI/2),part(block(.17,.21,.07,.02),trim,0,.01,.585))))
  lid.position.set(0,.44,-.28)
  // The light and coins inside show only once the lid is up.
  const inside=named('inside',group(...Array.from({length:12},(_,i)=>part(new T.CylinderGeometry(.09,.09,.025,14),trim,Math.sin(i*2.4)*.27,.4+i%3*.025,Math.cos(i*1.7)*.15,1.2+Math.sin(i)*.4,i)),glow('#ffb03a',1.6,.45)))
  inside.children.at(-1).position.y=.62
  inside.visible=false
  fuse(inside)
  return fuse(group(part(block(.84,.4,.56,.03),wood,0,.22,0),part(block(.1,.44,.6,.02),trim,-.34,.22,0),part(block(.1,.44,.6,.02),trim,.34,.22,0),part(block(.88,.07,.6,.02),trim,0,.41,0),lid,inside))
}
export function gem(color){
  const m=new T.MeshStandardMaterial({color,roughness:.18,metalness:.1,emissive:color,emissiveIntensity:.28,flatShading:true})
  return fuse(group(part(new T.CylinderGeometry(.13,.22,.1,6),m,0,.05,0),part(new T.ConeGeometry(.22,.3,6),m,0,-.15,0,Math.PI),glow(color,1.25,.42)))
}
// A raised edge and a boss in the middle keep a coin a coin even right in front of the lantern.
export const coinShape=()=>{ const half=[[0,.03],[.045,.03],[.06,.012],[.105,.012],[.115,.03],[.145,.03],[.155,.02]]; const g=new T.LatheGeometry([...half,...half.map(([x,y])=>[x,-y]).reverse()].map(p=>new T.Vector2(...p)),22); g.rotateX(Math.PI/2); return g }
export const coinSkin=()=>new T.MeshStandardMaterial({color:'#d9a020',metalness:.5,roughness:.36,emissive:'#8a6200',emissiveIntensity:.55,side:T.DoubleSide,flatShading:true})
export function key(){
  const m=mat('#d99a22',{metalness:.62,roughness:.3,emissive:'#b06c00',emissiveIntensity:.6})
  return fuse(group(part(new T.TorusGeometry(.13,.042,10,22),m,0,.2,0),part(new T.CylinderGeometry(.035,.035,.36,10),m,0,-.09,0),
    part(block(.13,.05,.05,.01),m,.07,-.22,0),part(block(.1,.05,.05,.01),m,.06,-.13,0),glow('#ffc94a',1.7,.5)))
}
export function crown(){
  // One band of gold whose upper edge rises to eight points, a stone on each.
  const m=Object.assign(gold(),{side:T.DoubleSide,flatShading:true}),shape=new T.CylinderGeometry(.35,.3,.18,16,1,true),at=shape.attributes.position,tips=[]
  for(let i=0;i<17;i++) if(i%2===0){ at.setXYZ(i,at.getX(i)*1.1,at.getY(i)+.2,at.getZ(i)*1.1); if(i<16) tips.push([at.getX(i),at.getY(i)+.02,at.getZ(i)]) }
  shape.computeVertexNormals()
  const stone=mat('#17b89c',{emissive:'#17b89c',emissiveIntensity:.8})
  return fuse(quiet(group(part(shape,m),part(new T.TorusGeometry(.303,.026,8,32),m,0,-.085,0,Math.PI/2),...tips.map(p=>part(new T.SphereGeometry(.042,10,8),stone,...p)),glow('#4fe8cf',1.7,.4))))
}
export function spikes(size=1.72){
  const plate=mat('#35323b',{metalness:.35,roughness:.6}),steel=mat('#dfe6ee',{metalness:.7,roughness:.26}),rim=mat('#4a1a10',{roughness:.6,emissive:'#ff1e08',emissiveIntensity:.04})
  const set=named('set',new T.Group()),holes=new T.Group(),black=new T.MeshBasicMaterial({color:'#060408'})
  for(let i=0;i<4;i++) for(let j=0;j<4;j++){
    const x=(i-1.5)*size/4.4,z=(j-1.5)*size/4.4
    set.add(part(new T.ConeGeometry(.085,.7,8),steel,x,.35,z))
    holes.add(part(new T.CircleGeometry(.1,10),black,x,.075,z,-Math.PI/2))
  }
  quiet(fuse(holes))
  fuse(set)
  const g=group(part(block(size,.08,size,.03),plate,0,.03,0),holes,set)
  for(const s of [-1,1]) g.add(part(block(size+.06,.1,.09,.02),rim,0,.045,s*size/2),part(block(.09,.1,size+.06,.02),rim,s*size/2,.045,0))
  g.userData.rim=rim
  return fuse(g)
}
export function face(){
  const rock=mat('#5d5450'),hole=new T.MeshBasicMaterial({color:'#080507'}),eyes=new T.MeshBasicMaterial({color:'#ff5a36',toneMapped:false})
  const g=group(part(block(1,1.05,.22,.08),rock),part(block(.84,.15,.18,.04),rock,0,.3,.13),part(block(.16,.3,.16,.04),rock,0,.06,.13),
    part(new T.CylinderGeometry(.17,.2,.14,12),rock,0,-.22,.12,Math.PI/2),part(new T.CylinderGeometry(.115,.115,.16,12),hole,0,-.22,.125,Math.PI/2))
  const halos=[-1,1].map(s=>{ const h=glow('#ff4a22',.6,.7); h.position.set(s*.23,.13,.2); return h })
  for(const s of [-1,1]) g.add(part(new T.SphereGeometry(.066,10,8),eyes,s*.23,.13,.12))
  g.add(...halos)
  Object.assign(g.userData,{eyes,halos})
  return fuse(g)
}
// A rough lump of rock: no two faces alike, so its rolling shows.
export function boulder(){
  const g=new T.IcosahedronGeometry(.74,2),p=g.attributes.position,tint=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.05*Math.sin(x*6.1+1.3)*Math.sin(y*5.3+.4)+.045*Math.sin(z*7.7+x*3.1)+.03*Math.sin(y*11+z*4.7+2)
    p.setXYZ(i,x*k*.97,y*k*.97,z*k*.97)
    // One shade for the three corners of a face, darker in patches.
    const f=i-i%3,a=p.getX(f)*4+p.getY(f)*3,b=.78+.16*Math.sin(a*2.3+p.getZ(f)*5)+.14*Math.sin(f*12.9)
    tint.push(b,b*.97,b*.93)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  g.computeVertexNormals()
  return part(g,new T.MeshStandardMaterial({color:'#8d8781',roughness:1,flatShading:true,vertexColors:true}),0,.74,0)
}
export const dart=()=>quiet(group(part(new T.CylinderGeometry(.018,.018,.42,6),mat('#c9a26a'),0,0,0,Math.PI/2),
  part(new T.ConeGeometry(.045,.13,8),mat('#ffd9c9',{metalness:.5,roughness:.3,emissive:'#ff4a22',emissiveIntensity:.9}),0,0,.26,Math.PI/2),
  part(block(.12,.01,.1,.003),mat('#d8383f'),0,0,-.18),part(block(.01,.12,.1,.003),mat('#d8383f'),0,0,-.18)))
export function torch(){
  const fire=named('flame',group(flame(.62),glow('#ff8a2a',1.7,.5))),iron=mat('#3a3136',{metalness:.5})
  fire.children[1].position.y=.16
  fire.position.set(0,.2,.24)
  return fuse(quiet(group(part(new T.CylinderGeometry(.05,.03,.42,8),mat('#5d3a22'),0,0,.12,.42),part(new T.CylinderGeometry(.09,.06,.1,8),iron,0,.2,.21,.42),part(block(.14,.2,.05,.02),iron,0,-.08,.02),fire)))
}
export function mushrooms(r,color='#1fb59b'){
  const g=new T.Group(),stem=mat('#cfe5d6'),cap=mat(color,{emissive:color,emissiveIntensity:.6})
  for(let i=0;i<5;i++){
    const s=.6+r()*.9,x=(r()-.5)*.42,z=(r()-.5)*.26
    g.add(part(new T.CylinderGeometry(.022*s,.03*s,.16*s,6),stem,x,.08*s,z),part(new T.SphereGeometry(.08*s,12,6,0,7,0,1.6),cap,x,.145*s,z))
  }
  const h=glow(color,.95,.34)
  h.position.y=.14
  g.add(h)
  return fuse(quiet(g))
}
export function pot(r){
  const line=[[0,0],[.13,0],[.2,.1],[.22,.22],[.15,.36],[.11,.4],[.14,.45],[.12,.46],[.08,.4]].map(p=>new T.Vector2(...p)),s=.85+r()*.5
  const g=part(new T.LatheGeometry(line,14),mat(['#a5593a','#8c4c3a','#b5713f'][Math.floor(r()*3)],{side:T.DoubleSide}))
  g.scale.set(s,s,s)
  return g
}
// The slab sinks into the ground. Behind it stairs lead down to a foxfire glow, or on the last floor, a small room holds the crown.
export function gate(rock,dark,last){
  const trim=gold(),hole=new T.MeshBasicMaterial({color:'#120904'}),slab=named('slab',fuse(group(part(block(1.5,2.15,.26,.05),rock,0,1.08,0),...[.35,1.08,1.81].map(y=>part(block(1.52,.12,.3,.03),trim,0,y,0)),
    part(new T.CylinderGeometry(.24,.24,.32,24),trim,0,1.08,.01,Math.PI/2),part(new T.CylinderGeometry(.055,.055,.345,12),hole,0,1.12,.01,Math.PI/2),part(block(.055,.17,.35,.005),hole,0,1.03,.01))))
  const beyond=new T.Group(),down=last?0:.17
  for(let y=last?0:-6;y<7;y++) for(let k=0;k<5;k++){
    const z=-.75-k*.92-(y%2?.3:0)
    for(const s of [-1,1]) beyond.add(part(block(.3,.36,.9,.026),dark,s*1.09,.19+y*.375,z))
    if(k<3) beyond.add(part(block(.8,.36,.3,.026),dark,(k-1)*.81+(y%2?.2:-.1),.19+y*.375,-5))
  }
  for(let i=0;i<11;i++) beyond.add(part(block(1.9,.4,.43,.03),dark,0,-.2-down*(i+1),-.52-i*.42))
  beyond.add(part(block(2.4,.3,4.8,.03),dark,0,2.55,-2.7))
  const light=glow('#4fe8cf',last?3:4.4,.5)
  light.position.set(0,last?1.3:-.9,-4.3)
  const g=group(slab,light,...fuse(quiet(beyond)).children,part(block(.26,2.4,.8,.05),rock,-.86,1.2,0),part(block(.26,2.4,.8,.05),rock,.86,1.2,0),part(block(2,.36,.84,.06),rock,0,2.38,0))
  if(last){
    const prize=named('crown',crown())
    prize.position.set(0,1.28,-3.5)
    g.add(prize,part(new T.CylinderGeometry(.26,.34,1,8),rock,0,.5,-3.5),part(new T.CylinderGeometry(.36,.32,.1,8),trim,0,1.02,-3.5))
  }
  return fuse(g)
}
export function lantern(){
  const brass=mat('#c08a32',{metalness:.55,roughness:.36}),dark=mat('#6b4518',{metalness:.5,roughness:.45})
  const fire=named('fire',flame(.24)),light=glow('#ffa23a',.62,.55)
  fire.position.y=.025
  light.position.y=.12
  return named('lamp',fuse(quiet(group(part(new T.CylinderGeometry(.105,.12,.035,12),brass),part(new T.CylinderGeometry(.09,.09,.03,12),dark,0,.03,0),part(new T.CylinderGeometry(.118,.108,.022,12),brass,0,.235,0),part(new T.ConeGeometry(.118,.09,12),dark,0,.29,0),
    part(new T.CylinderGeometry(.02,.026,.03,10),brass,0,.34,0),part(new T.TorusGeometry(.055,.0085,8,22),brass,0,.4,0),...[0,1,2,3,4].map(i=>part(new T.CylinderGeometry(.0075,.0075,.21,6),brass,Math.cos(i*1.257+.3)*.1,.13,Math.sin(i*1.257+.3)*.1)),fire,light))))
}
// The fox's paw and lantern, drawn over the maze with their own light. The ring of the lantern hangs at the origin.
export function hand(){
  const fur=mat('#e0702a',{roughness:.85}),mitt=mat('#4a2c23',{roughness:.9}),coat=mat('#1c6f6b'),lamp=lantern()
  const palm=part(new T.SphereGeometry(.052,18,14),mitt,.018,.012,.012)
  palm.scale.set(1.05,.86,1)
  lamp.position.y=-.45
  return quiet(group(lamp,palm,...[-1,0,1].map(i=>part(new T.SphereGeometry(.023,12,10),mitt,i*.026-.004,-.012,.05-Math.abs(i)*.008)),
    limb([.03,.008,.0],[.1,-.05,.11],.043,.056,fur),limb([.098,-.048,.106],[.116,-.063,.134],.068,.07,gold()),limb([.112,-.06,.128],[.33,-.24,.46],.064,.115,coat)))
}
// The whole fox, for the title and result pictures.
export function fox(){
  const ball=(r,w=22,h=16)=>new T.SphereGeometry(r,w,h),fur=mat('#e8762c',{roughness:.72}),cream=mat('#ffe9cd'),dark=mat('#3a2320'),coat=mat('#1f8a86',{roughness:.65}),trim=gold(),ink=mat('#1a1216',{roughness:.25}),red=mat('#d8383f')
  const scaled=(o,x,y,z)=>{ o.scale.set(x,y,z); return o },g=new T.Group()
  for(const s of [-1,1]) g.add(part(new T.CapsuleGeometry(.075,.13,4,10),dark,s*.13,.18,0),scaled(part(ball(.1),dark,s*.13,.065,.045),.95,.6,1.35))
  g.add(part(new T.LatheGeometry([[0,0],[.3,0],[.315,.035],[.27,.17],[.2,.36],[.13,.45],[0,.47]].map(p=>new T.Vector2(...p)),26),coat,0,.25,0),part(new T.TorusGeometry(.306,.02,8,30),trim,0,.275,0,Math.PI/2),part(new T.TorusGeometry(.165,.06,10,24),red,0,.7,0,Math.PI/2),part(block(.1,.22,.035,.012),red,-.11,.6,.19,-.28,.1,.18))
  const head=named('head',group(scaled(part(ball(.285,28,20),fur),1.1,.95,1)))
  head.position.set(0,.92,.02)
  for(const s of [-1,1]){
    const ear=group(scaled(part(new T.ConeGeometry(.115,.29,4),fur,0,.1,0,0,Math.PI/4),1,1,.62),scaled(part(new T.ConeGeometry(.06,.13,4),dark,0,.185,0,0,Math.PI/4),1,1,.7),scaled(part(new T.ConeGeometry(.07,.19,4),cream,0,.07,.036,0,Math.PI/4),1,1,.4))
    ear.position.set(s*.185,.2,-.02)
    ear.rotation.set(-.12,s*.12,s*-.26)
    head.add(scaled(part(ball(.155),cream,s*.135,-.075,.15),1,.85,.95),ear,named('eye',scaled(part(ball(.036,12,10),ink,s*.115,.035,.268),.85,1.35,.6)),part(ball(.011,8,6),new T.MeshBasicMaterial({color:'#fff'}),s*.115+.012,.058,.29))
  }
  head.add(scaled(part(new T.ConeGeometry(.105,.22,16),cream,0,-.075,.31,Math.PI/2),1.1,1,.85),part(ball(.036,12,10),ink,0,-.055,.415))
  g.add(head)
  const tail=named('tail',new T.Group())
  tail.position.set(0,.34,-.2)
  for(const [r,z,y,m] of [[.075,-.05,.01,fur],[.115,-.16,.05,fur],[.145,-.28,.12,fur],[.14,-.4,.21,fur],[.11,-.49,.3,cream],[.06,-.555,.38,cream]]) tail.add(part(ball(r,14,10),m,.02,y,z))
  g.add(tail)
  for(const s of [-1,1]){
    const arm=group(part(new T.CapsuleGeometry(.06,.17,4,10),coat,0,-.1,0),part(ball(.066),dark,0,-.22,0))
    arm.position.set(s*.2,.62,.02)
    arm.rotation.set(s>0?-1.35:-.35,0,s*.35)
    arm.name=s>0?'raised':'side'
    g.add(arm)
  }
  return g
}
