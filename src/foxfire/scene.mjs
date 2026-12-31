// The maze as the fox sees it. Reads the rules' state every frame and never changes it.
import * as T from '../../assets/foxfire/three.mjs'
import {cell,dirs,open,random} from './maze.mjs'
import {TURN,clear,crumble,dart as rounds,here} from './rules.mjs'
import {block,fuse,glow,group,halo,part,stone,stoneTexture} from './kit.mjs'
import * as M from './models.mjs'

const P=2.62,HALL=1.9,WALL=.72,TALL=2.6,EYE=1.36,SIGHT=17,ROOM=1.15 // one cell, a hall, a wall, its height, the eye, the end of the dark, the least view ahead
const looks=[
  {wall:['#6d645e','#7b716a','#5c544f'],floor:['#4b4643','#55504c','#413c3a'],moss:'#4c6b3a',dark:'#060405',sky:'#8a7a9a'},
  {wall:['#4f6b48','#5e7d54','#425a3d'],floor:['#3d4a38','#475642','#343f30'],moss:'#4f9a34',dark:'#030604',sky:'#6fae7a'},
  {wall:['#4a68a8','#5a7abc','#3d588f'],floor:['#38466a','#42527a','#2f3b5a'],moss:'#2f8a78',dark:'#03050c',sky:'#5f8cf0'},
  {wall:['#93524a','#a4625a','#7f4540'],floor:['#4b4340','#564d49','#403836'],moss:'#7f8a34',dark:'#090304',sky:'#d07a70'},
  {wall:['#5d4cac','#6d5cbe','#4c3e92'],floor:['#40366e','#4b407e','#352c5c'],moss:'#3f9088',dark:'#07040c',sky:'#a06cf0'}]
const GEMS=['#0fa6dc','#d81f74','#1fb85a'],turned=d=>-d*Math.PI/2

// A computer that draws without a graphics chip gets a small, plain picture: slow, but it can be played.
function plain(){
  const probe=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}),who=probe?.getExtension('WEBGL_debug_renderer_info')
  const soft=!probe||/swiftshader|llvmpipe|software|basic render/i.test(who?probe.getParameter(who.UNMASKED_RENDERER_WEBGL):'')
  probe?.getExtension('WEBGL_lose_context')?.loseContext()
  return soft
}
// An ivy leaf: five points around a stalk, folded a little along the middle.
function ivy(){
  const g=new T.CircleGeometry(.075,20),p=g.attributes.position,reach=[1.25,.95,.7,.78,1.05,.8,.62,.66,.82,.6,.42,.6,.82,.66,.62,.8,1.05,.78,.7,.95]
  for(let i=1;i<p.count;i++){ const k=reach[(i-1)%20],x=p.getX(i)*k,y=p.getY(i)*k; p.setXYZ(i,y,-x,Math.abs(y)*.35) }
  g.computeVertexNormals()
  return g
}
export function view(canvas,{calm=()=>false}={}){
  const weak=plain(),gl=new T.WebGLRenderer({canvas,antialias:!weak,powerPreference:'high-performance'})
  gl.shadowMap.enabled=!weak
  gl.toneMapping=T.ACESFilmicToneMapping
  gl.toneMappingExposure=1.25
  gl.autoClear=false
  gl.info.autoReset=false
  const r=random(20261231),map=stoneTexture(r),bricks=stone(map,{shade:true}),slabs=stone(map),leaves=new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.05,40)
  scene.fog=new T.Fog('#000',3.5,SIGHT)
  scene.background=new T.Color('#000')
  const sky=new T.HemisphereLight('#8a7a9a','#1a1210',.6),lamp=new T.SpotLight('#ff9d4d',24,17,1.12,.75,1.1),near=new T.PointLight('#ff9140',2.4,5,1.5)
  lamp.castShadow=!weak
  lamp.shadow.mapSize.set(1024,1024)
  lamp.shadow.bias=-.0015
  lamp.shadow.normalBias=.04
  lamp.shadow.camera.near=.25
  const fires=Array.from({length:weak?1:4},()=>new T.PointLight('#ff8a3a',0,7.5,1.6))
  scene.add(sky,lamp,lamp.target,near,...fires)
  // The paw and lantern are a picture of their own over the maze, so they never sink into a wall.
  const front=new T.Scene(),eye=new T.PerspectiveCamera(50,1,.05,10),paw=M.hand(),key=new T.DirectionalLight('#ffd9a8',1.5),glint=new T.PointLight('#ffb050',.32,2,1.4)
  key.position.set(-1,2,2)
  front.add(new T.HemisphereLight('#b09ab8','#5a3218',1),key,paw)
  paw.children[0].add(glint)
  glint.position.set(0,.14,.2)
  // Dust drifting through the light, and sparks for whatever the fox picks up.
  const dust=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:.034,map:halo(),color:'#ffbe80',transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}))
  const motes=Float32Array.from({length:270},(_,i)=>i%3===1?r()*TALL:(r()-.5)*7)
  dust.geometry.setAttribute('position',new T.Float32BufferAttribute(motes,3))
  dust.frustumCulled=false
  scene.add(dust)
  const sparks=Array.from({length:26},()=>{ const s=glow('#ffd060',.1,1); s.visible=false; s.userData={life:0,v:new T.Vector3()}; scene.add(s); return s })
  const hero=M.fox(),torchlight=M.lantern()
  torchlight.position.set(.36,.42,.36)
  torchlight.scale.setScalar(.8)
  hero.add(torchlight)
  hero.visible=false
  scene.add(hero)
  const prize=M.crown()
  prize.scale.setScalar(.52)
  prize.position.set(0,.3,-.02)
  hero.getObjectByName('head').add(prize)

  let floor,maze,tiles,heaps,look,items=[],torches=[],traps=[],seen=new Set(),from=new T.Vector3(1e9,0,0)
  let yaw=0,shake=0,drop=0,stride=0,room=6,ratio=weak?.35:Math.min(devicePixelRatio,2),slow=0,frames=0,clock=0,wide=false,jump=false,behind=0,slip=0,sway=0,apart=1,thrown=false
  const spot=new T.Object3D(),tint=new T.Color(),pick=list=>list[Math.floor(r()*list.length)],shade=(c,k)=>tint.set(c).multiplyScalar(k).clone()
  const at=g=>(g-1)/2*P,span=g=>g%2?HALL:WALL
  const passage=(gx,gz)=>{
    if(gx<1||gz<1||gx>=maze.size*2||gz>=maze.size*2) return false
    if(gx%2&&gz%2) return true
    if(gx%2===gz%2) return false
    return gx%2?open(maze,(gz/2-1)*maze.size+(gx-1)/2,2):open(maze,(gz-1)/2*maze.size+gx/2-1,1)
  }
  const tileAt=v=>{ const k=Math.floor(v/P+.5),o=v-k*P; return Math.abs(o)<=HALL/2?2*k+1:o<0?2*k:2*k+2 }

  function free(o){ o.traverse(n=>{ n.geometry?.dispose(); if(n.material&&![bricks,slabs,leaves].includes(n.material)) n.material.dispose() }) }
  function place(gx,gz,name,make,x,y,z,ry,color,size=1,rx=0,rz=0){
    heaps[name]??={shape:make(),count:0}
    heaps[name].count++
    spot.position.set(x,y,z)
    spot.rotation.set(rx,ry,rz)
    spot.scale.setScalar(size)
    spot.updateMatrix()
    tiles[gz*(maze.size*2+1)+gx].push([name,spot.matrix.clone(),color])
  }
  function walls(){
    const side=maze.size*2+1,rows=7,tall=TALL/rows
    const door=[2*cell(maze,maze.door).x+1+dirs[maze.gate][0],2*cell(maze,maze.door).z+1+dirs[maze.gate][1]]
    const special=new Set(maze.traps.flatMap(t=>t.kind==='crumble'?t.cells:[]))
    for(let gz=0;gz<side;gz++) for(let gx=0;gx<side;gx++){
      const x=at(gx),z=at(gz),jog=()=>(r()-.5)*.035,moss=k=>shade(look.moss,.3+r()*k*.6)
      if(passage(gx,gz)){
        const w=span(gx),d=span(gz),nx=gx%2?2:1,nz=gz%2?2:1,here=gx%2&&gz%2?(gz-1)/2*maze.size+(gx-1)/2:-1
        if(!special.has(here)) for(let i=0;i<nx;i++) for(let k=0;k<nz;k++) place(gx,gz,`floor${nx}${nz}`,()=>block(w/nx-.03,.2,d/nz-.03,.03),x+(nx>1?(i-.5)*w/2:0),-.1+(r()-.5)*.03,z+(nz>1?(k-.5)*d/2:0),0,shade(pick(look.floor),.82+r()*.34))
        if(!special.has(here)) place(gx,gz,`bed${nx}${nz}`,()=>block(w+.02,.1,d+.02,.01),x,-.12,z,0,shade(look.floor[2],.35))
        // Grass and moss gather along the walls.
        if(r()<.5&&!special.has(here)) for(let i=0;i<9;i++){
          const along=r()<.5,edge=(r()<.5?-1:1)*(HALL/2-.08-r()*.12)
          place(gx,gz,'grass',()=>{ const g=new T.ConeGeometry(.018,.2,3); g.translate(0,.1,0); return g },x+(gx%2&&!along?edge:(r()-.5)*w*.8),0,z+(gz%2&&along?edge:(r()-.5)*d*.8),r()*6,moss(.9),.5+r(),(r()-.5)*.6,(r()-.5)*.6)
        }
        // A stone lintel now and then turns a gap into a doorway.
        if((gx+gz)%2&&r()<.3) place(gx,gz,'lintel',()=>block(HALL+.1,.42,WALL+.1,.05),x,TALL-.22,z,gx%2?0:Math.PI/2,shade(pick(look.wall),.95))
        continue
      }
      if(gx===door[0]&&gz===door[1]){
        const across=gx%2===1
        place(gx,gz,'step',()=>block(HALL,.2,WALL+.2,.03),x,-.09,z,across?0:Math.PI/2,shade(look.floor[1],1))
        continue
      }
      const post=gx%2===0&&gz%2===0,along=gx%2===1
      for(let k=0;k<rows;k++){
        const y=tall*(k+.5),color=shade(pick(look.wall),.78+r()*.4)
        if(post) place(gx,gz,'post',()=>block(WALL+.05,tall-.018,WALL+.05,.026),x+jog()*.6,y,z+jog()*.6,jog(),color)
        else for(const [o,l] of k%2?[[-.48,.93],[.48,.93]]:[[-.68,.52],[0,.8],[.68,.52]]) place(gx,gz,'brick'+l,()=>block(l,tall-.018,WALL-.03,.026),x+(along?o:jog()),y,z+(along?jog():o),(along?0:Math.PI/2)+jog()*.5,k<2&&r()<.22?color.multiplyScalar(.55).lerp(tint.set(look.moss).multiplyScalar(.5),.6).clone():color)
      }
      // Dark mortar behind the blocks and a footing over the floor, so no gap shows the void.
      const dim=shade(look.wall[2],.3)
      if(post) place(gx,gz,'postcore',()=>block(WALL-.08,TALL,WALL-.08,.01),x,TALL/2,z,0,dim)
      else{
        place(gx,gz,'core',()=>block(HALL+.1,TALL,WALL-.14,.01),x,TALL/2,z,along?0:Math.PI/2,dim)
        place(gx,gz,'foot',()=>block(HALL+.02,.15,WALL+.16,.03),x,.03,z,along?0:Math.PI/2,shade(pick(look.floor),1.1))
      }
      if(post) place(gx,gz,'cap',()=>block(WALL+.16,.16,WALL+.16,.04),x,TALL+.05,z,0,shade(pick(look.wall),1.05))
      else place(gx,gz,'coping',()=>block(HALL-.02,.12,WALL+.08,.035),x,TALL+.03,z,along?0:Math.PI/2,shade(pick(look.wall),1.05))
      // Ivy hangs from the top of some walls.
      if(!post&&r()<.34){
        const s=r()<.5?-1:1,o=(r()-.5)*1.3,far=.5+r()*.45
        for(let i=0;i<34;i++){
          const down=Math.pow(i/34,1.2)
          place(gx,gz,'leaf',()=>{ return ivy() },x+(along?o+(r()-.5)*.5*(1-down*.7):s*(WALL/2+.04)),TALL-.02-down*TALL*far,z+(along?s*(WALL/2+.04):o+(r()-.5)*.5*(1-down*.7)),along?(s<0?Math.PI:0)+(r()-.5):s*Math.PI/2+(r()-.5),moss(1),.7+r()*.7,(r()-.5)*.8,(r()-.5)*2)
        }
      }
    }
    for(const t of maze.traps) if(t.kind==='boulder'){
      const lines=t.cells.slice(0,-1).flatMap(i=>{ const {x,z}=cell(maze,i),[dx,dz]=dirs[t.dir]; return [[2*x+1,2*z+1],[2*x+1+dx,2*z+1+dz]] }),{x,z}=cell(maze,t.cells.at(-1))
      for(const [gx,gz] of [...lines,[2*x+1,2*z+1]]){
        const cross=t.dir%2,l=cross?span(gx):span(gz)
        for(const s of [-.4,.4]) place(gx,gz,'rail'+l,()=>block(.13,.05,l+.02,.015),at(gx)+(cross?0:s),.012,at(gz)+(cross?s:0),cross?Math.PI/2:0,tint.set('#a4391f').clone())
      }
    }
    for(const [name,h] of Object.entries(heaps)){
      const mesh=new T.InstancedMesh(h.shape,/leaf|grass/.test(name)?leaves:/^(floor|rail|bed|foot|step)/.test(name)?slabs:bricks,h.count)
      mesh.setColorAt(0,tint)
      mesh.castShadow=!/leaf|grass|^floor|rail|bed|core/.test(name)
      mesh.receiveShadow=true
      mesh.frustumCulled=false
      h.mesh=mesh
      floor.add(mesh)
    }
  }
  // Only what can be seen from here is drawn: rays run down the halls until they meet a wall.
  function reveal(x,z){
    if(Math.hypot(from.x-x,from.z-z)<.22) return
    from.set(x,0,z)
    const side=maze.size*2+1,hit=new Set()
    for(let a=0;a<200;a++){
      const dx=Math.cos(a*Math.PI/100)*.3,dz=Math.sin(a*Math.PI/100)*.3
      for(let k=0,px=x,pz=z;k<SIGHT/.3;k++,px+=dx,pz+=dz){
        const gx=tileAt(px),gz=tileAt(pz)
        hit.add(gz*side+gx)
        if(!passage(gx,gz)) break
      }
    }
    seen=new Set()
    for(const t of hit) for(const n of [0,1,-1,side,-side,side+1,side-1,1-side,-1-side]) if(tiles[t+n]) seen.add(t+n)
    for(const h of Object.values(heaps)) h.mesh.count=0
    for(const t of seen) for(const [name,matrix,color] of tiles[t]){
      const {mesh}=heaps[name]
      mesh.setMatrixAt(mesh.count,matrix)
      mesh.setColorAt(mesh.count++,color)
    }
    for(const h of Object.values(heaps)){ h.mesh.instanceMatrix.needsUpdate=true; h.mesh.instanceColor.needsUpdate=true }
    for(const o of items) o.shown=seen.has(o.tile)
  }
  const put=(o,i,{d=-1,far=0,y=0,...more}={})=>{
    const {x,z}=cell(maze,i),[dx,dz]=dirs[d]??[0,0]
    o.position.set(x*P+dx*far,y,z*P+dz*far)
    if(d>=0) o.rotation.y=turned(d)
    floor.add(o)
    const item={o,tile:(2*z+1)*(maze.size*2+1)+2*x+1,shown:true,...more}
    items.push(item)
    return item
  }
  function furnish(){
    const special=new Set([maze.start,maze.door,maze.key,...maze.gems,...maze.chests.map(c=>c.cell),...maze.traps.flatMap(t=>t.cells)])
    put(M.key(),maze.key,{y:.95,kind:'key'})
    maze.gems.forEach((i,k)=>put(M.gem(GEMS[k%3]),i,{y:.95,kind:'gem',k}))
    maze.chests.forEach((c,k)=>put(M.chest(),c.cell,{d:c.dir,far:.44,kind:'chest',k,lift:0}))
    const last=maze.n===looks.length,door=put(M.gate(stone(map,{color:look.wall[1]}),stone(map,{color:look.wall[2]}),last),maze.door,{d:maze.gate,far:HALL/2+.2,kind:'gate'}),[ox,oz]=dirs[maze.gate]
    // Foxfire shines up the stairs once the door begins to move.
    torches.push({o:door.o,deep:true,x:door.o.position.x+ox*3,z:door.o.position.z+oz*3,wave:0})
    maze.torches.forEach(t=>{ const o=put(M.torch(),t.cell,{d:t.dir,far:HALL/2-.03,y:1.5,kind:'torch'}),[dx,dz]=dirs[t.dir]; torches.push({...o,x:o.o.position.x-dx*.42,z:o.o.position.z-dz*.42,wave:r()*9}) })
    maze.ways.forEach((_,i)=>{
      if(special.has(i)) return
      const corner=()=>[(r()<.5?-1:1)*.7,(r()<.5?-1:1)*.7]
      if(r()<.3){ const [x,z]=corner(),o=put(M.mushrooms(r),i,{kind:'still'}).o; o.position.x+=x; o.position.z+=z }
      else if(r()<.24){ const [x,z]=corner(),o=put(M.pot(r),i,{kind:'still'}).o; o.position.x+=x; o.position.z+=z }
    })
    const gilt=M.coinSkin(),shape=M.coinShape()
    maze.coins.forEach((c,k)=>{ const o=put(part(shape,gilt),c.cell,{y:.8,kind:'coin',k}),[dx,dz]=dirs[c.dir]??[0,0]; o.o.position.x+=dx*P/2; o.o.position.z+=dz*P/2 })
    maze.traps.forEach((t,k)=>{
      const i=t.cells[0],{x,z}=cell(maze,i)
      if(t.kind==='spikes') traps[k]=put(M.spikes(),i,{kind:'trap'})
      if(t.kind==='crumble'){
        const g=new T.Group(),tan=stone(map,{color:'#a08458'}),crack=new T.MeshBasicMaterial({color:'#0b0706'})
        for(let n=0;n<4;n++){
          const p=group(part(block(HALL/2-.035,.2,HALL/2-.035,.03),tan))
          // Cracks run across every slab.
          for(let c=0,cx=-.4,cz=(r()-.5)*.5;c<5;c++){ const nx=cx+.17,nz=cz+(r()-.5)*.3,l=Math.hypot(nx-cx,nz-cz); p.add(part(new T.BoxGeometry(l+.02,.012,.022),crack,(cx+nx)/2,.1,(cz+nz)/2,0,-Math.atan2(nz-cz,nx-cx))); cx=nx; cz=nz }
          p.position.set((n%2-.5)*HALL/2,-.1,((n>>1)-.5)*HALL/2)
          p.userData={x:p.position.x,z:p.position.z,a:r()*6,b:r()-.5}
          g.add(fuse(p))
        }
        const pit=part(new T.BoxGeometry(HALL-.02,2.4,HALL-.02),new T.MeshStandardMaterial({color:'#4a3a30',side:T.BackSide,roughness:1,map}),0,-1.3,0)
        pit.castShadow=false
        g.add(pit)
        traps[k]=put(g,i,{kind:'trap'})
      }
      if(t.kind==='darts'){
        const d=(t.dir+t.side)%4,o=M.face(),line=part(new T.PlaneGeometry(.34,HALL),new T.MeshBasicMaterial({color:'#ff4422',transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}),0,.015,0,-Math.PI/2)
        const beam=line.clone(),flights=Array.from({length:4},()=>{ const a=M.dart(); a.visible=false; return a }),g=group(line,beam,...flights)
        beam.material=line.material.clone()
        beam.rotation.set(0,0,0)
        beam.scale.set(1,1,1)
        beam.geometry=new T.PlaneGeometry(HALL,.05)
        beam.rotation.y=Math.PI/2
        beam.position.y=.94
        line.castShadow=beam.castShadow=line.receiveShadow=beam.receiveShadow=false
        put(o,i,{d,far:HALL/2+.03,y:1.16,kind:'still'})
        traps[k]=Object.assign(put(g,i,{d,kind:'trap'}),{face:o,line,beam,flights})
      }
      if(t.kind==='boulder'){
        const o=M.boulder()
        traps[k]={o,kind:'boulder',x:x*P,z:z*P}
        floor.add(o)
      }
    })
  }
  function load(s){
    const old=floor
    maze=s.maze
    look=looks[maze.n-1]
    tiles=Array.from({length:(maze.size*2+1)**2},()=>[])
    Object.assign(scene.fog,{color:new T.Color(look.dark)})
    scene.background.set(look.dark)
    sky.color.set(look.sky)
    floor=new T.Group()
    heaps={}
    items=[]
    torches=[]
    traps=[]
    from.x=1e9
    walls()
    furnish()
    scene.add(floor)
    if(old) scene.remove(old)
    // Every surface is made ready now, so nothing stalls the first time it comes into view.
    gl.compile(scene,camera)
    if(old) free(old)
    yaw=turned(s.angle)
    slip=sway=behind=0
    camera.position.set(s.x*P,EYE,s.z*P)
    hero.visible=false
  }
  function burst(color,n=12,y=.95,far=.9){
    let left=n
    for(const s of sparks) if(left&&s.userData.life<=0){
      left--
      s.visible=true
      s.material.color.set(color)
      // Spread out from the start: in one spot they would add up to white.
      const off=()=>(Math.random()-.5)*.6
      s.position.set(camera.position.x-Math.sin(yaw)*far+off(),y+off(),camera.position.z-Math.cos(yaw)*far+off())
      s.userData.life=.5+Math.random()*.35
      s.userData.v.set((Math.random()-.5)*2.4,.6+Math.random()*1.9,(Math.random()-.5)*2.4)
    }
  }
  function react(e){
    if(e.type==='coin') burst('#ffb030',5)
    if(e.type==='gem') burst(GEMS[e.k%3],16)
    if(e.type==='key'||e.type==='chest') burst('#ffa020',18)
    if(e.type==='hurt') shake=.32
    if(e.type==='fell') drop=1
    if(e.type==='back'||e.type==='fell') thrown=true
    if(e.type==='back'&&e.by==='boulder') jump=true // never through the stone
  }

  function lick(f,size,wave=0){ f.scale.set(size*(.94+Math.sin(clock*13+wave)*.07),size*(1+Math.sin(clock*17+wave)*.1+Math.sin(clock*7.3+wave)*.06),1); f.material.rotation=Math.sin(clock*6+wave)*.06 }
  function animate(s,dt){
    const spin=clock*2.2
    for(const i of items){
      const {o}=i
      if(i.kind==='coin'){ o.visible=i.shown&&!s.coins[i.k]; o.rotation.y=spin+i.k }
      if(i.kind==='gem'){ o.visible=i.shown&&!s.gems[i.k]; o.rotation.y=spin*.7; o.position.y=.95+Math.sin(clock*2+i.k)*.06 }
      if(i.kind==='key'){ o.visible=i.shown&&!s.key; o.rotation.y=spin*.7; o.position.y=.95+Math.sin(clock*2)*.06 }
      if(i.kind==='still'||i.kind==='torch'||i.kind==='trap') o.visible=i.shown
      if(i.kind==='chest'){
        o.visible=i.shown
        i.lift=Math.min(1,i.lift+(s.opened[i.k]?dt*2.6:0))
        o.getObjectByName('lid').rotation.x=-1.05*(1-(1-i.lift)**3)
        o.getObjectByName('inside').visible=i.lift>.1
      }
      if(i.kind==='gate'){
        o.visible=i.shown
        const up=s.gate*s.gate*(3-2*s.gate),c=o.getObjectByName('crown')
        o.getObjectByName('slab').position.y=-up*2.3
        if(c) c.rotation.y=spin*.4
      }
    }
    s.traps.forEach((t,k)=>{
      const v=traps[k],{o}=v
      if(t.kind==='spikes'){
        const set=o.getObjectByName('set'),goal=t.state==='on'?0:t.state==='warn'?-.55:-.74
        set.position.y+=(goal-set.position.y)*Math.min(1,dt*(t.state==='on'?34:14))
        set.position.x=t.state==='warn'?Math.sin(clock*70)*.008:0
        o.userData.rim.emissiveIntensity=t.state==='warn'?1.3+Math.sin(clock*24)*.7:t.state==='on'?1.6:.04
      }
      if(t.kind==='crumble') o.children.slice(0,4).forEach(p=>{
        const {x,z,a,b}=p.userData,fall=t.state==='gone'?Math.min(1,t.clock*1.5):0,rise=t.state==='gone'?Math.max(0,(t.clock-crumble.gone+.5)*2):0
        const down=fall*fall*(1-rise),j=t.state==='shake'?.012+t.clock*.02:0
        p.position.set(x+Math.sin(clock*61+a)*j,-.1-down*2.6+Math.sin(clock*47+a)*j,z+Math.cos(clock*53+a)*j)
        p.rotation.set(down*b*2+Math.sin(clock*41+a)*j,0,down*(a-3)*.4)
        p.visible=down<.98
      })
      if(t.kind==='darts'){
        const hot=t.state==='warn'?.55+Math.sin(clock*22)*.35:t.state==='on'?1:.12
        v.face.userData.eyes.color.setRGB(.12+hot*.88,hot*.07,.01)
        for(const h of v.face.userData.halos) h.material.opacity=hot*.8
        v.line.material.opacity=.24+hot*.35
        v.beam.material.opacity=t.state==='rest'?0:hot*.5
        v.flights.forEach((a,n)=>{
          const when=(t.clock-rounds.rest-rounds.warn-n*.27)/.2
          a.visible=t.state==='on'&&when>0&&when<1
          a.position.set((n%2-.5)*.12,.94,-(HALL/2-.1)+when*(HALL-.1))
          a.rotation.y=0
        })
      }
      if(t.kind==='boulder'){
        const [dx,dz]=dirs[t.dir],go=t.place*P
        o.position.set(v.x+dx*go,.74+(t.state==='warn'?Math.abs(Math.sin(clock*40))*.02:0),v.z+dz*go)
        o.rotation.set(dz*go/.74,0,-dx*go/.74)
      }
    })
    // The four nearest fires light the walls. Each fades out before another takes its place.
    const by=torches.map(t=>({t,far:Math.hypot(t.x-camera.position.x,t.z-camera.position.z)})).filter(n=>n.t.o.visible&&(!n.t.deep||s.gate>.02)).sort((a,b)=>a.far-b.far),cut=Math.min(15,by[fires.length]?.far??15)
    fires.forEach((l,n)=>{
      const b=by[n]
      l.intensity=b?10*Math.min(1,Math.max(0,(cut-b.far)/2.5))*(1+Math.sin(clock*9+b.t.wave)*.07+Math.sin(clock*23+b.t.wave*2)*.05):0
      if(b){ l.position.set(b.t.x,b.t.deep?1.2:1.95,b.t.z); l.color.set(b.t.deep?'#4fe8cf':'#ff8a3a') }
    })
    for(const {t} of by.slice(0,10)) if(!t.deep) lick(t.o.getObjectByName('flame').children[0],.62,t.wave)
    for(const s2 of sparks) if(s2.userData.life>0){
      s2.userData.life-=dt
      s2.userData.v.y-=4.5*dt
      s2.position.addScaledVector(s2.userData.v,dt)
      s2.material.opacity=Math.min(1,s2.userData.life*3)
      s2.visible=s2.userData.life>0
    }
  }
  // show: the fox faces us between the heights top and bottom (0 to 1), crowned after a win, head down after a loss.
  function draw(s,dt,{show=null,late=0}={}){
    clock+=dt
    const still=calm(),p=camera.position,goal=turned(s.angle+s.spin*TURN*late),was=yaw // late: time since the last step, so a turn is even on any screen
    // The view follows the hand without delay. Only a fox thrown back and turned around by a trap sees the hall swing past.
    if(thrown&&!still&&!jump) slip=yaw-goal
    thrown=false
    slip*=Math.exp(-dt*11)
    yaw=goal+slip
    sway+=((dt?Math.max(-3,Math.min(3,(yaw-was)/dt)):0)*.03-sway)*(1-Math.exp(-dt*9))
    // The eye keeps further from the walls than the feet, so nothing on them comes through the view.
    const [ex,ez]=s.away?[s.x,s.z]:clear(s,s.x,s.z,.23)
    // Before a wall the eye hangs back as far as the hall behind allows, so the floor and the sides stay in view.
    const hx=-Math.sin(yaw),hz=-Math.cos(yaw),reach=(x,z,most)=>{ let far=0; while(far<most&&passage(tileAt(ex*P+x*far),tileAt(ez*P+z*far))) far+=.05; return far }
    const lean=show||s.away?0:Math.max(0,Math.min(ROOM-reach(hx,hz,ROOM),reach(-hx,-hz,ROOM)-.3))
    behind+=(lean-behind)*(1-Math.exp(-dt*9))
    const tx=ex*P+Math.sin(yaw)*behind,tz=ez*P+Math.cos(yaw)*behind
    if(jump||Math.hypot(tx-p.x,tz-p.z)>P*1.6) p.set(tx,EYE,tz)
    jump=false
    const ease=1-Math.exp(-dt*24)
    p.x+=(tx-p.x)*ease
    p.z+=(tz-p.z)*ease
    stride+=s.phase==='running'&&!show?(s.moved??0)*P:0
    shake=Math.max(0,shake-dt)
    drop=Math.max(0,drop-dt*2.2)
    const bob=still?0:Math.sin(stride*3.9),under=s.traps.some(t=>t.kind==='crumble'&&t.state==='shake'&&t.cells[0]===here(s)),rattle=still?0:shake*.1+(under?.014:0)
    // Past the door each step goes down one stair.
    const deep=s.away&&maze.n<looks.length?Math.max(0,Math.hypot(p.x-cell(maze,maze.door).x*P,p.z-cell(maze,maze.door).z*P)-1.5)*.4:0
    p.y=EYE-deep+bob*.028-drop*drop*.7+(show&&!still?Math.sin(clock*.9)*.015:0)
    const tall=!wide
    const gap=show?Math.max(.2,show.bottom-show.top):1,far=tall?Math.min(3.7,Math.max(2.3,.86/gap)):2.5
    if(show){
      const h=1/camera.aspect,t=Math.tan(camera.fov*Math.PI/360),sits=.5+Math.tan(Math.atan((EYE-.68)/far)-(tall?.135:.15))/t/2
      camera.setViewOffset(1,h,wide?-.2:0,tall?(sits-(show.top+show.bottom)/2)*h:0,1,h)
    }
    else camera.clearViewOffset()
    camera.rotation.set((tall?-.135:-.15)+(Math.random()-.5)*rattle,yaw+(Math.random()-.5)*rattle+(show&&!still?Math.sin(clock*.35)*.05:0),0,'YXZ')
    const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=-fz,rz=fx
    // Beside a wall the light moves in and sinks, so stone at the elbow does not burn white.
    const elbow=show?1:Math.min(reach(rx,rz,1),reach(-rx,-rz,1),reach(rx*.7+fx*.7,rz*.7+fz*.7,1)),away=Math.min(1,Math.max(0,(elbow-.35)/.6))
    apart+=(away-apart)*Math.min(1,dt*9)
    lamp.position.set(p.x+rx*.34*apart+fx*.12,p.y-.12,p.z+rz*.34*apart+fz*.12)
    lamp.target.position.set(p.x+fx*6,.55,p.z+fz*6)
    near.position.set(p.x+(rx*.2+fx*.2)*apart,p.y+.1,p.z+(rz*.2+fz*.2)*apart)
    // The lantern turns down in front of a wall, so stone up close keeps its color.
    let free=.3
    while(free<6&&passage(tileAt(p.x+fx*free),tileAt(p.z+fz*free))) free+=.3
    room+=(free-room)*Math.min(1,dt*7)
    const flick=1+Math.sin(clock*11)*.03+Math.sin(clock*27)*.02
    lamp.intensity=(show?11:Math.min(24,5+room*5)*(.55+.45*apart))*flick
    near.intensity=show?1:.7+1.7*apart
    dust.position.set(0,0,0)
    const pos=dust.geometry.attributes.position
    for(let i=0;i<motes.length;i+=3){
      const wrap=(v,c)=>c+((v-c+3.5)%7+7)%7-3.5
      pos.setXYZ(i/3,wrap(motes[i]+Math.sin(clock*.3+i)*.3,p.x),(motes[i+1]+clock*.05)%TALL,wrap(motes[i+2]+Math.cos(clock*.25+i)*.3,p.z))
    }
    pos.needsUpdate=true
    hero.visible=Boolean(show)
    if(show){
      lick(torchlight.getObjectByName('fire'),.24)
      // The fox turns to face us on the title and at the end of a run.
      hero.position.set(p.x+fx*far,Math.abs(Math.sin(clock*1.6))*.012,p.z+fz*far)
      hero.rotation.y=yaw-(tall?.12:.3)+Math.sin(clock*.6)*.06
      hero.getObjectByName('tail').rotation.y=Math.sin(clock*2.1)*.35
      const head=hero.getObjectByName('head')
      head.rotation.set(show.sad?.32:0,0,Math.sin(clock*.8)*.05)
      prize.visible=Boolean(show.crown)
      head.traverse(o=>{ if(o.name==='eye') o.scale.y=show.sad?.45:1.35 })
    }
    if(!s.away) reveal(p.x,p.z) // on the stairs nothing new comes into view
    animate(s,dt)
    gl.info.reset()
    gl.clear()
    gl.render(scene,camera)
    if(!show){
      const lag=still?0:sway
      paw.scale.setScalar(tall?.66:.86)
      paw.position.set((tall?.145:.4)+lag*.4+(still?0:Math.cos(stride*1.95)*.012),(tall?.0:-.06)+(still?0:Math.abs(Math.cos(stride*1.95))*.014)-drop*.2,tall?-1.18:-1.05)
      paw.rotation.set(0,0,lag*.4)
      paw.children[0].position.set(0,-.45,0)
      paw.children[0].rotation.set(still?0:Math.sin(stride*1.95)*.05,.3,(still?0:Math.sin(clock*1.4)*.02+Math.cos(stride*1.95)*.035)-lag*.4)
      lick(paw.getObjectByName('fire'),.24)
      gl.clearDepth()
      gl.render(front,eye)
    }
    // A screen that keeps falling behind gets fewer pixels, then no lantern shadows.
    slow+=dt
    if(++frames===50){
      if(slow/50>.024){ if(ratio>.8){ ratio=Math.max(.75,ratio*.8); size() } else lamp.castShadow=false }
      slow=frames=0
    }
  }
  function size(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight
    gl.setPixelRatio(ratio)
    gl.setSize(w,h,false)
    camera.aspect=eye.aspect=w/h
    camera.fov=w<h?80:64
    wide=w>=h
    camera.updateProjectionMatrix()
    eye.updateProjectionMatrix()
  }
  size()
  return {load,draw,react,size,info:()=>({calls:gl.info.render.calls,triangles:gl.info.render.triangles,ratio,fox:hero.visible}),rest(){ slow=frames=0 }}
}
