// Every turret, creature and deck of Flak Reef as a three.js model. bake.mjs photographs them into assets/flak-reef.
// One tile is one unit. Models face +x. Screen right is +x and screen down is +z.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {MAPS,world,W,H} from '/src/flak-reef/rules.mjs'

const mat=(color,more={})=>new T.MeshStandardMaterial({color,roughness:.48,metalness:.55,...more})
const glow=(color,power=2.2)=>new T.MeshStandardMaterial({color:'#000',emissive:color,emissiveIntensity:power,roughness:1})
export const STEEL=mat('#8f9ba6'),DARK=mat('#2c3642',{roughness:.55}),PALE=mat('#e2e5e4',{roughness:.42,metalness:.25}),BRASS=mat('#c98b3b',{metalness:.8,roughness:.35}),BLACK=mat('#14191f',{roughness:.7})
const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const box=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1))
const cyl=(r,h,n=28,r2=r)=>new T.CylinderGeometry(r2,r,h,n)
const along=Math.PI/2 // turns a cylinder to lie along x
const tube=(g,m,r,len,x,y,z,n=16,r2=r)=>add(g,cyl(r,len,n,r2),m,x,y,z,0,0,-along)

export const ACCENT={gun:'#ffb02e',pulse:'#b98aff',missile:'#ff6a3d',cryo:'#7be4ff',radar:'#74f7a4',rail:'#5b9dff'}

// ---- turret bases and heads, three stages each: new, upgraded, special
export function base(stage){
  const g=new T.Group()
  add(g,cyl(.455,.07,8,.43),DARK,0,.035,0,0,Math.PI/8)
  add(g,cyl(.38,.06,8,.35),STEEL,0,.1,0,0,Math.PI/8)
  add(g,cyl(.25,.07,32),DARK,0,.16,0)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.PI/4,c=Math.cos(a),d=Math.sin(a)
    if(stage>0)add(g,box(.17,.13,.2,.03),stage>1?BRASS:PALE,c*.37,.11,d*.37,0,-a)
    else add(g,cyl(.03,.03,10),BRASS,c*.36,.09,d*.36)
  }
  if(stage>1)add(g,new T.TorusGeometry(.3,.022,10,48),BRASS,0,.14,0,along)
  g.scale.set(1.06,1.2,1.06)
  return g
}
export function head(kind,stage){
  const g=new T.Group(),hot=glow(ACCENT[kind]),paint=mat(ACCENT[kind],{metalness:.2,roughness:.5})
  if(kind==='gun'){
    add(g,cyl(.16,.1),STEEL,0,.22,0)
    add(g,box(.34,.2,.26,.05),PALE,-.03,.35,0)
    add(g,box(.1,.05,.18,.02),DARK,.06,.46,0)
    add(g,box(.03,.02,.1,.01),hot,.1,.49,0)
    for(const side of [-1,1]){
      const z=side*(stage?.2:.17)
      add(g,cyl(.085,.11,20),DARK,-.06,.33,z,along)
      add(g,cyl(.06,.115,20),paint,-.06,.33,z,along)
      if(stage<2){
        const pair=stage?[-.035,.035]:[0]
        for(const q of pair){tube(g,STEEL,.026,.4,.27,.34+q,side*.085);tube(g,BLACK,.036,.09,.46,.34+q,side*.085)}
      }else{
        for(let i=0;i<6;i++){const a=i/6*Math.PI*2;tube(g,STEEL,.017,.44,.3,.35+Math.sin(a)*.052,side*.11+Math.cos(a)*.052,10)}
        for(const x of [.16,.34,.49])tube(g,x>.4?BLACK:BRASS,.075,.035,x,.35,side*.11,20)
      }
    }
    if(stage)add(g,box(.12,.13,.3,.03),paint,-.2,.37,0)
  }
  if(kind==='missile'){
    add(g,cyl(.13,.16),STEEL,0,.24,0)
    add(g,box(.2,.13,.2,.03),PALE,0,.35,0)
    const rows=stage?2:1,cols=stage>1?3:2,tilt=.38
    for(const side of [-1,1]){
      const pod=new T.Group(),d=cols*.095+.03,h=rows*.1+.04
      add(pod,box(.4,h,d,.025),PALE,0,0,0)
      add(pod,box(.1,h+.012,d+.012,.02),paint,-.1,0,0)
      add(pod,box(.03,h+.015,d+.015,.01),DARK,.185,0,0)
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const y=(r-(rows-1)/2)*.1,z=(c-(cols-1)/2)*.095
        tube(pod,BLACK,.04,.03,.2,y,z);tube(pod,mat('#ff8a5c',{metalness:.1,emissive:'#ff4a1f',emissiveIntensity:.5}),.03,.1,.23,y,z,14,.003)
      }
      pod.position.set(.03,.42,side*(d/2+.09));pod.rotation.z=tilt;g.add(pod)
    }
    add(g,box(.05,.04,.06,.01),hot,.09,.43,0)
    if(stage>1)add(g,box(.16,.05,.1,.02),BRASS,-.08,.46,0)
  }
  if(kind==='pulse'){
    add(g,cyl(.24,.1,32,.19),STEEL,0,.23,0)
    add(g,cyl(.07,.34),DARK,0,.4,0)
    for(let i=0;i<=stage;i++){add(g,new T.TorusGeometry(.205-i*.04,.035,14,44),PALE,0,.3+i*.1,0,along);add(g,new T.TorusGeometry(.205-i*.04,.016,10,44),hot,0,.335+i*.1,0,along)}
    add(g,new T.SphereGeometry(.105+stage*.018,30,20),new T.MeshStandardMaterial({color:'#d9c2ff',emissive:'#8f55ff',emissiveIntensity:1.5,roughness:.15}),0,.56+stage*.045,0)
    for(let i=0;i<3+stage;i++){
      const a=i/(3+stage)*Math.PI*2+.5
      const arm=add(g,box(.035,.28,.05,.012),stage>1?BRASS:DARK,Math.cos(a)*.19,.47+stage*.04,Math.sin(a)*.19,0,-a);arm.rotation.z=.22
    }
  }
  if(kind==='cryo'){
    const ice=new T.MeshPhysicalMaterial({color:'#8fe9ff',roughness:.12,metalness:.1,clearcoat:1,emissive:'#1b93c4',emissiveIntensity:.55})
    add(g,cyl(.16,.1),STEEL,0,.22,0)
    add(g,box(.28,.16,.2,.05),PALE,.02,.34,0)
    for(let i=0;i<=stage;i++){const z=(i-stage/2)*.19;add(g,new T.CapsuleGeometry(.085,.13,8,20),ice,-.14,.43,z,0,0,-.25);add(g,new T.TorusGeometry(.088,.014,8,26),BRASS,-.14,.43,z,along,-.25)}
    tube(g,STEEL,.05,.26,.27,.35,0);tube(g,DARK,.05,.1,.42,.35,0,20,.085)
    add(g,new T.SphereGeometry(.05,18,12),hot,.46,.35,0)
    if(stage)for(const s of [-1,1])tube(g,ice,.018,.3,.2,.4,s*.075)
    if(stage>1)for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(g,new T.ConeGeometry(.022,.13,6),ice,.4,.35+Math.cos(a)*.1,Math.sin(a)*.1,0,0,-along)}
  }
  if(kind==='radar'){
    add(g,cyl(.1,.22),STEEL,0,.27,0);add(g,box(.16,.1,.2,.03),PALE,-.03,.4,0)
    const dish=new T.Group(),r=.25+stage*.035
    const bowl=new T.LatheGeometry(Array.from({length:12},(_,i)=>{const q=i/11*r;return new T.Vector2(q,q*q*1.5)}),40)
    add(dish,bowl,mat('#eef1ef',{side:T.DoubleSide,metalness:.15}),0,0,0)
    add(dish,new T.TorusGeometry(r,.014,8,44),paint,0,r*r*1.5,0,along)
    add(dish,cyl(.011,.2,8),DARK,0,.11,0);add(dish,new T.SphereGeometry(.034,16,12),hot,0,.22,0)
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(dish,box(r*.85,.006,.012,.002),STEEL,Math.cos(a)*r*.45,.045,Math.sin(a)*r*.45,0,-a,.33)}
    dish.position.set(.05,.47,0);dish.rotation.z=-.95;g.add(dish)
    if(stage)for(const s of [-1,1]){add(g,cyl(.01,.34,8),DARK,-.14,.5,s*.1);add(g,new T.SphereGeometry(.024,12,10),hot,-.14,.68,s*.1)}
    if(stage>1)add(g,box(.1,.16,.28,.03),BRASS,-.13,.4,0)
  }
  if(kind==='rail'){
    add(g,cyl(.17,.1),STEEL,0,.22,0)
    add(g,box(.34,.17,.24,.04),PALE,-.16,.36,0)
    add(g,box(.14,.2,.28,.04),stage>1?BRASS:DARK,-.27,.37,0)
    const len=.62+stage*.06
    for(const s of [-1,1])add(g,box(len,.07,.045,.012),DARK,len/2-.06,.37,s*.058)
    add(g,box(len-.04,.022,.05,.006),hot,len/2-.04,.37,0)
    for(let i=0;i<2+stage;i++)add(g,box(.055,.14,.2,.02),i%2?STEEL:PALE,.1+i*(len-.16)/(2+stage)+.04,.37,0)
    add(g,box(.1,.05,.07,.015),paint,-.1,.47,0);tube(g,BLACK,.026,.12,-.03,.49,0)
  }
  g.scale.setScalar(kind==='rail'?1.14:1.24)
  return g
}

// ---- creatures
const C=c=>new T.Color(c)
// A body swept along x. rings: [x, half width, half height, lift, sideways]. paint(u,v) gives a colour; v is 0 on the belly and 1 on the back.
function loft(rings,paint,m={},n=28){
  const pos=[],col=[],idx=[]
  rings.forEach(([x,w,h,y=0,z=0],i)=>{
    for(let k=0;k<n;k++){
      const a=k/n*Math.PI*2;pos.push(x,y+Math.sin(a)*h,z+Math.cos(a)*w)
      const c=paint(i/(rings.length-1),(Math.sin(a)+1)/2,Math.cos(a));col.push(c.r,c.g,c.b)
      if(i<rings.length-1){const p=i*n+k,q=i*n+(k+1)%n;idx.push(p,q,p+n,q,q+n,p+n)}
    }
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
  const o=new T.Mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.35,metalness:0,clearcoat:.6,clearcoatRoughness:.3,side:T.DoubleSide,...m}));o.castShadow=o.receiveShadow=true
  return o
}
// A thin fin over a grid: at(u,v) gives a point, u from root to tip and v from front to back.
function fin(at,paint,m={},nu=16,nv=14){
  const pos=[],col=[],idx=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    pos.push(...at(i/nu,j/nv));const c=paint(i/nu,j/nv);col.push(c.r,c.g,c.b)
    if(i<nu&&j<nv){const p=i*(nv+1)+j;idx.push(p,p+1,p+nv+1,p+1,p+nv+2,p+nv+1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
  const o=new T.Mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.4,clearcoat:.5,side:T.DoubleSide,...m}));o.castShadow=o.receiveShadow=true
  return o
}
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
const mix=(a,b,t)=>C(a).lerp(C(b),Math.max(0,Math.min(1,t)))
const dot=(g,x,y,z,r,c,p=2.4)=>add(g,new T.SphereGeometry(r,12,9),glow(c,p),x,y,z)
const eye=(g,x,y,z,r,c='#fff3c4')=>{dot(g,x,y,z,r,c,1.1);add(g,new T.SphereGeometry(r*.6,10,8),BLACK,x+r*.55,y+r*.35,z*1.04)}

// phase runs 0..1 over one beat.
export function creature(kind,phase){
  const g=new T.Group(),w=phase*Math.PI*2
  if(kind==='ray'){
    for(const s of [-1,1])g.add(fin((u,v)=>{
      const x=.3-.16*u-.12*u*u+(v-.02)*-(.52*(1-u)**.8+.015),span=.5*u
      return [x,.035*(1-u)*Math.sin(Math.PI*Math.min(1,v*1.1))+Math.sin(w-u*1.5)*.17*u**1.35,s*span]
    },(u,v)=>mix(mix('#ff5d7a','#ffb08a',u*.9),'#8d1f55',Math.max(0,1-v*5)*.7+(Math.sin(u*19)*Math.sin(v*15)>.72?.9:0))))
    g.add(loft(range(14,t=>[.34-t*.62,.085*Math.sin(Math.PI*(.12+t*.85))+.006,.07*Math.sin(Math.PI*(.15+t*.8)),.02]),(u,v)=>mix('#ffd9b8','#d93a66',v*1.3-.2)))
    g.add(loft(range(12,t=>[-.24-t*.38,.013*(1-t)+.002,.012*(1-t)+.002,.02,Math.sin(w+t*3)*.05*t]),()=>C('#8d1f55'),{},8))
    for(const s of [-1,1]){eye(g,.27,.055,s*.075,.022);for(const k of [0,1,2])dot(g,.1-k*.1,.065-k*.006,s*.05,.013,'#fff0a8',2)}
  }
  if(kind==='needle'){
    const sway=t=>Math.sin(w-t*4.5)*.055*t
    g.add(loft(range(22,t=>[.42-t*.8,.075*Math.sin(Math.PI*Math.min(1,.04+t**.75))**1.1+.004,.085*Math.sin(Math.PI*Math.min(1,.04+t**.75))+.004,0,sway(t)]),(u,v)=>mix(mix('#fff6cc','#ffb31f',v*1.5-.2),'#c43d12',Math.sin(u*34)>.55&&v>.35?.85:0)))
    for(const s of [-1,1]){
      g.add(fin((u,v)=>[-.36-u*.16-v*.03,s*u*.15+.01,sway(1)*(1+u*.5)+(v-.5)*.012],u=>mix('#ff8a1f','#fff0a8',u)))
      g.add(fin((u,v)=>[.1-u*.17-v*.1,-.02+Math.sin(w*2)*.02*u,s*(.05+u*.15)],u=>mix('#ff8a1f','#fff0a8',u)))
      eye(g,.29,.025,s*.045,.02)
    }
    g.add(fin((u,v)=>[.08-v*.26-u*.06,.06+u*.1*Math.sin(Math.PI*v),sway(.5)],u=>mix('#c43d12','#ffd75e',u)))
  }
  if(kind==='jelly'||kind==='polyp'){
    const q=Math.sin(w),r=.27+q*.025,tall=.25-q*.03,young=kind==='polyp'
    const bell=new T.LatheGeometry(range(18,t=>{const a=t*Math.PI*.56;return new T.Vector2(Math.sin(a)*r,Math.cos(a)*tall)}),40)
    const a=young?'#ff9fd8':'#d06bff',b=young?'#ff2f9e':'#8a1fd8'
    const skin=new T.MeshPhysicalMaterial({color:a,emissive:b,emissiveIntensity:.75,roughness:.2,clearcoat:.6,transparent:true,opacity:.82,side:T.DoubleSide})
    add(g,bell,skin,0,.02,0)
    add(g,new T.SphereGeometry(.12,20,14),new T.MeshStandardMaterial({color:b,emissive:'#ff7ad9',emissiveIntensity:1.1,roughness:.4}),0,.08,0).scale.y=.8
    add(g,new T.TorusGeometry(r*.985,.016,8,48),glow(young?'#ffb3e6':'#ffc9fb',1.3),0,-.03,0,along)
    for(let i=0;i<9;i++){const t=i/9*Math.PI*2;dot(g,Math.cos(t)*r*.72,tall*.72,Math.sin(t)*r*.72,.015,'#fff',1.3)}
    const arms=young?6:10
    for(let i=0;i<arms;i++){
      const t=i/arms*Math.PI*2,x=Math.cos(t)*r*.8,z=Math.sin(t)*r*.8
      g.add(loft(range(10,k=>[x-k*.4,.014*(1-k)+.003,.014*(1-k)+.003,-.04-k*.1+Math.sin(w+k*5+i)*.03*k,z*(1-k*.35)+Math.cos(w+k*4+i)*.03*k]),k=>mix(b,'#ffd5f7',k),{transparent:true,opacity:.9},7))
    }
  }
  if(kind==='shell'){
    // The spiral lies flat, so that it can be read from above whichever way the creature swims.
    const turns=74
    for(let i=0;i<=turns;i++){
      const t=i/turns,a=Math.PI*(.5+3.3*(1-t)),r=.035+t*t*.13,d=.02+t*.185
      add(g,new T.SphereGeometry(r,20,14),mat(Math.floor(i/4)%2?'#b5452a':'#ffe2b0',{metalness:.05,roughness:.35}),-.07+Math.cos(a)*d,.05+(1-t)*.07,-Math.sin(a)*d*-1-.06).scale.y=.95
    }
    add(g,new T.SphereGeometry(.045,16,12),mat('#ffe2b0',{metalness:.05}),-.07,.16,-.06)
    const rim=add(g,new T.TorusGeometry(.17,.035,12,32),mat('#6a2618',{roughness:.5}),.13,-.01,0,0,along);rim.scale.set(1.12,1,1)
    for(let i=0;i<9;i++){const t=i/9*Math.PI*2;g.add(loft(range(9,k=>[.14+k*.27,.026*(1-k)+.004,.026*(1-k)+.004,-.02+Math.sin(t)*.08*(1+k*.5)+Math.sin(w+i+k*3)*.025*k,Math.cos(t)*.1*(1+k*.6)+Math.cos(w+i*2+k*3)*.03*k]),k=>mix('#e7784a','#ffe3b0',k),{},8))}
    for(const s of [-1,1])eye(g,.17,.06,s*.15,.035)
    for(let i=0;i<7;i++){const a=i/7*Math.PI*1.25+.6;dot(g,-.06-Math.cos(a)*.3,.07+Math.sin(a)*.26,0,.018,'#ffcf6b',1.6)}
  }
  if(kind==='squid'){
    const m={emissive:'#3a5dff',emissiveIntensity:.25,roughness:.2}
    g.add(loft(range(18,t=>[-.42+t*.5,.125*Math.sin(Math.PI*(.02+t*.62))+.004,.105*Math.sin(Math.PI*(.02+t*.62))+.004,0]),(u,v)=>mix(mix('#cfe0ff','#5b6dff',v*1.2-.1),'#ff6ad5',Math.sin(u*30)*Math.sin(v*25)>.6?.7:0),m))
    for(const s of [-1,1]){g.add(fin((u,v)=>[-.42+v*.27-u*.02,.01+Math.sin(w-v*3)*.05*u,s*(.02+u*.19*Math.sin(Math.PI*Math.min(1,v*1.05+.02)))],u=>mix('#5b6dff','#d9b8ff',u),m));eye(g,.1,.035,s*.1,.036,'#ffe96b')}
    for(let i=0;i<8;i++){const t=i/8*Math.PI*2;g.add(loft(range(11,k=>[.07+k*.34,.024*(1-k)+.004,.024*(1-k)+.004,Math.sin(t)*.05*(1+k)+Math.sin(w*1+i+k*4)*.02*k,Math.cos(t)*.07*(1+k*.9)+Math.sin(w+i+k*3)*.03*k]),k=>mix('#6f7bff','#ffb3ec',k),m,8))}
  }
  if(kind==='eel'){
    const s=t=>Math.sin(w-t*7.5)*.105*(.25+t),r=t=>.062*Math.min(1,t*7+.45)*(1-t*.82)
    g.add(loft(range(40,t=>[.5-t*1.04,r(t)*1.05,r(t),0,s(t)]),(u,v)=>mix(mix('#f4ffc2','#2f9e5b',v*1.5-.25),'#eaff3d',Math.sin(u*44)>.35&&v>.45?.95:0),{emissive:'#173',emissiveIntensity:.25}))
    g.add(fin((u,v)=>[.3-v*.8,r(v*.8+.18)*.8+u*.07,s(v*.77+.19)],u=>mix('#1c7a52','#f0ff66',u),{},5,40))
    for(const q of [-1,1])eye(g,.45,.03,q*.045,.02,'#fff')
    for(let i=0;i<8;i++){const t=.14+i*.1;dot(g,.5-t*1.04,r(t)*.9,s(t),.013,'#f6ff8a',2.6)}
  }
  if(kind==='lantern'){
    g.add(loft(range(20,t=>[.33-t*.64,(.24*Math.sin(Math.PI*(.2+t*.74))**.9+.01)*(t<.06?.85:1),(.2*Math.sin(Math.PI*(.2+t*.74))+.01)*(t<.06?.8:1),0,Math.sin(w)*.03*t*t]),(u,v)=>mix(mix('#ffb08a','#7a1630',v*1.5-.1),'#ff6a4a',Math.sin(u*26+v*8)>.7?.5:0),{roughness:.5}))
    add(g,new T.SphereGeometry(.13,20,12),BLACK,.28,-.02,0).scale.set(.5,.75,1.2)
    for(let i=-4;i<=4;i++)for(const q of [-1,1])add(g,new T.ConeGeometry(.013,.065,6),PALE,.335,-.02+q*.07,i*.033,0,0,q>0?Math.PI:0)
    for(const s of [-1,1]){eye(g,.2,.15,s*.13,.032);g.add(fin((u,v)=>[.02-v*.16-u*.1,-.02+Math.sin(w*2)*.03*u,s*(.2+u*.15)],u=>mix('#7a1630','#ffb08a',u)))}
    g.add(fin((u,v)=>[-.27-u*.19,(v-.5)*(.08+u*.3),Math.sin(w)*.03+Math.sin(w-1)*.06*u],u=>mix('#7a1630','#ff9a6a',u)))
    const bob=Math.sin(w)*.02
    g.add(loft(range(12,t=>[.1+Math.sin(t*2.1)*.42,.012,.012,.17+Math.sin(t*Math.PI*.8)*.22+bob*t]),()=>C('#7a1630'),{},8))
    dot(g,.1+Math.sin(2.1)*.42,.17+Math.sin(Math.PI*.8)*.22+bob-.03,0,.06,'#9dffd0',3)
  }
  if(kind==='whale'){
    const bend=t=>Math.sin(w-t*2.2)*.16*t*t
    const width=t=>t<.34?.44*Math.sin(Math.PI*.5*t/.34)**.55:.44*(1-((t-.34)/.66)**1.35*.93),tall=t=>width(t)*.78
    g.add(loft(range(56,q=>{const t=q**1.7;return [1.2-t*2.15,width(t)+.006,tall(t)+.006,bend(t)]}),(q,v,side)=>{
      const u=q**1.7
      const back=mix('#3d5f86','#22395c',Math.sin(u*9)*.5+.3),belly=Math.sin(Math.acos(Math.max(-1,Math.min(1,side)))*17)>0&&u<.5?C('#bcd3dc'):C('#eef3ea')
      const c=v<.42?belly:back.lerp(C('#c9dcdf'),Math.max(0,1-(v-.42)*6))
      return Math.sin(u*41+side*9)*Math.sin(side*23+u*13)>.8&&v>.5?c.lerp(C('#dff3ef'),.7):c
    },{roughness:.42},64))
    for(const s of [-1,1]){
      g.add(fin((u,v)=>[.42-u*.42-v*(.34*(1-u*.72)),-.12-u*.1+Math.sin(w-.6)*.2*u,s*(.36+u*.72)],(u,v)=>mix('#2b4a70','#dcebea',u*u*.9+(v<.1?.3:0))))
      g.add(fin((u,v)=>[-.88-u*.34-v*.2*(1-u*.7)+.1*u*u,bend(1)*(1+u*.4),s*u*.52],u=>mix('#2b4a70','#dcebea',u*u)))
      eye(g,.78,-.02,s*.4,.034,'#ffe9a8')
      for(let i=0;i<9;i++){const t=.16+i*.075;dot(g,1.2-t*2.15,tall(t)*.72+bend(t),s*width(t)*.66,.024,'#7ff5ff',2.6)}
      for(let i=0;i<7;i++)add(g,new T.ConeGeometry(.045-.003*i,.09,7),mat(i%2?'#ff8f6b':'#ffd08a',{metalness:0,roughness:.8}),.62-i*.13,tall(.28+i*.06)*.97+.01,s*(.07+(i*37%5)*.022))
    }
    g.add(fin((u,v)=>[-.42-v*.26-u*.12,tall(.77)*.9+bend(.77)+u*.17*Math.sin(Math.PI*Math.min(1,v+.1)),0],u=>mix('#22395c','#dcebea',u)))
  }
  return g
}
export function robot(tilt){
  const g=new T.Group(),paint=mat('#ffb02e',{metalness:.2})
  add(g,box(.3,.16,.24,.06),paint,0,0,0);add(g,box(.13,.12,.18,.05),new T.MeshPhysicalMaterial({color:'#123',roughness:.08,clearcoat:1,emissive:'#37c6ff',emissiveIntensity:.35}),.11,.05,0)
  for(const s of [-1,1]){
    add(g,cyl(.085,.05,22),DARK,-.06,.02,s*.2);add(g,cyl(.065,.055,22),glow('#8fe3ff',1+tilt),-.06,.02,s*.2)
    tube(g,STEEL,.018,.2,.2,-.05,s*.08);add(g,box(.05,.06,.03,.01),BRASS,.31,-.05,s*.08)
  }
  add(g,box(.1,.05,.12,.02),DARK,-.14,.08,0);dot(g,-.15,.13,0,.022,'#ff5a3c',2)
  return g
}
export function missile(){
  const g=new T.Group()
  tube(g,PALE,.05,.24,0,0,0,18);tube(g,mat('#ff5a2f',{metalness:.1}),.05,.1,.17,0,0,18,.004)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;add(g,box(.09,.005,.09,.002),DARK,-.1,Math.sin(a)*.05,Math.cos(a)*.05,a)}
  return g
}

// ---- decks. turned swaps the two axes for tall screens.
export function deck(index,turned){
  const g=new T.Group(),map=world(index),cols=turned?H:W,rows=turned?W:H
  const cell=(x,y)=>turned?map.grid[x]?.[y]:map.grid[y]?.[x]
  let seed=index*971+7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
  const shades=range(7,t=>mat(mix('#2f3b47','#465462',t),{metalness:.3,roughness:.68}))
  const under=mat('#3a4856',{roughness:.8,metalness:.3}),wall=mat('#566676',{roughness:.7}),amber=glow('#ffb347',1.7),vent=mat('#222c36',{roughness:.8}),hazard=mat('#d99a2b',{roughness:.6,metalness:.2})
  const plate=box(.955,.14,.955,.035),inner=box(.74,.02,.74,.02),body=box(1.001,.5,1.001,.005)
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const kind=cell(x,y)
    if(kind==='lane')continue
    add(g,body,under,x,-.36,y)
    add(g,plate,shades[Math.floor(rnd()*7)],x,-.07,y)
    const style=rnd()
    if(kind==='deck'){
      if(style<.6)add(g,inner,shades[Math.floor(rnd()*7)],x,.004,y)
      else if(style<.72)for(let i=-2;i<=2;i++)add(g,box(.62,.016,.05,.006),vent,x,.004,y+i*.12)
      else if(style<.86)for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])add(g,box(.38,.02,.38,.02),shades[Math.floor(rnd()*7)],x+i*.21,.004,y+j*.21)
      else add(g,cyl(.3,.02,8),shades[Math.floor(rnd()*7)],x,.004,y,0,Math.PI/8)
      for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])add(g,cyl(.022,.02,8),STEEL,x+i*.425,.004,y+j*.425)
    }
    // Lit, striped edges where the deck falls away into the lane.
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])if(cell(x+u,y+v)==='lane'||cell(x+u,y+v)===undefined){
      const open=cell(x+u,y+v)==='lane'
      add(g,box(u?.07:1.0,.07,v?.07:1.0,.015),wall,x+u*.465,.025,y+v*.465)
      if(open)for(let i=-2;i<=2;i++)if((x+y+i)%2===0)add(g,box(u?.072:.11,.072,v?.072:.11,.012),hazard,x+u*.465+(v?i*.2:0),.027,y+v*.465+(u?i*.2:0))
      if(open&&(x*3+y*5)%4===0)add(g,box(u?.03:.26,.04,v?.03:.26,.01),amber,x+u*.505,-.1,y+v*.505)
      add(g,box(u?.05:.3,.3,v?.05:.3,.01),wall,x+u*.5+(v?.22:0),-.4,y+v*.5+(u?.22:0))
    }
  }
  map.rocks.forEach(([mx,my],i)=>{
    const [x,y]=turned?[my,mx]:[mx,my],c=new T.Group();c.position.set(x,0,y)
    if(i%4===0){for(const s of [-1,1]){add(c,new T.CapsuleGeometry(.17,.3,10,24),PALE,0,.24,s*.21,0,0,along);for(const q of [-.14,.14])add(c,new T.TorusGeometry(.175,.016,8,28),BRASS,q,.24,s*.21,0,along)}add(c,box(.8,.07,.8,.02),DARK,0,.03,0)}
    if(i%4===1){add(c,box(.78,.34,.72,.05),wall,0,.17,0);for(const s of [-1,1]){add(c,cyl(.15,.05,24),DARK,s*.18,.36,0);for(let k=0;k<5;k++)add(c,box(.25,.014,.035,.004),STEEL,s*.18,.39,0,0,k*Math.PI/5)}add(c,box(.5,.04,.02,.005),amber,0,.2,.365)}
    if(i%4===2){add(c,cyl(.33,.12,8),DARK,0,.06,0);add(c,cyl(.05,.9,12,.03),STEEL,0,.55,0);for(const h of [.45,.7,.9])add(c,box(.42-h*.25,.02,.03,.005),STEEL,0,h,0,0,h*2);add(c,new T.SphereGeometry(.045,14,10),glow('#ff4d3a',3),0,1.02,0);add(c,box(.2,.18,.24,.03),PALE,.2,.13,.14)}
    if(i%4===3){for(const [q,z,h,r] of [[-.2,-.18,.44,.3],[.2,-.14,.3,.1],[-.16,.22,.26,-.2],[.19,.22,.5,.05]])add(c,box(.34,h,.34,.02),[hazard,wall,PALE,DARK][Math.round(h*10)%4],q,h/2,z,0,r)}
    g.add(c)
  })
  const [cx,cy]=turned?[map.core[1],map.core[0]]:map.core,core=new T.Group();core.position.set(cx,0,cy)
  add(core,cyl(.49,.16,8),DARK,0,.08,0,0,Math.PI/8);add(core,cyl(.4,.12,8,.34),PALE,0,.2,0,0,Math.PI/8)
  add(core,cyl(.17,.62,28),new T.MeshStandardMaterial({color:'#ffcf7a',emissive:'#ff8a1f',emissiveIntensity:1.5,roughness:.3}),0,.56,0)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;add(core,box(.1,.72,.12,.03),PALE,Math.cos(a)*.26,.5,Math.sin(a)*.26,0,-a)}
  for(const h of [.42,.68])add(core,new T.TorusGeometry(.235,.03,10,36),BRASS,0,h,0,along)
  add(core,cyl(.3,.1,8,.2),DARK,0,.92,0,0,Math.PI/8);add(core,cyl(.1,.06,20),glow('#ffc15a',2.4),0,.99,0)
  g.add(core)
  return g
}

export function stage(renderer){
  const scene=new T.Scene(),env=new T.PMREMGenerator(renderer)
  scene.environment=env.fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.38
  const sun=new T.DirectionalLight('#ffe7c4',2.5);sun.position.set(-4,8,-2.5);scene.add(sun,sun.target)
  const rim=new T.DirectionalLight('#6fc3ff',1.1);rim.position.set(5,3,4);scene.add(rim)
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=3;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02
  return {scene,sun}
}
export {MAPS,W,H,T}
