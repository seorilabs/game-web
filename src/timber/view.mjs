// Draws the tower with WebGL 2: one rounded block, a table, one shadow map. The wood is painted in the shader.
import {HALF} from './tower.mjs'

const VERTEX=`#version 300 es
layout(location=0) in vec3 at;layout(location=1) in vec3 face;
uniform mat4 eyes,light;uniform vec3 place,size;uniform mat3 turn;
out vec3 local,flat_,normal,world;out vec4 shaded;
void main(){local=at*size;flat_=face;world=place+turn*local;normal=turn*face;shaded=light*vec4(world,1);gl_Position=eyes*vec4(world,1);}`
const FRAGMENT=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 local,flat_,normal,world;in vec4 shaded;out vec4 color;
uniform sampler2DShadow shadow;uniform vec3 eye,sun,tint;uniform float seed,glow,alpha,table;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.15;}
float lit(){vec3 s=shaded.xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float sum=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)sum+=texture(shadow,vec3(s.xy+vec2(x,y)*.0011,s.z-.0016));return sum/9.;}
void main(){
  vec3 n=normalize(normal),v=normalize(eye-world),wood;float seen=lit(),day=max(dot(n,sun),0.),gloss=.12;
  if(table>.5){
    float plank=world.x/4.2+100.,b=floor(plank);vec2 g=vec2(world.x*1.3+b*7.,world.z*.16+b*3.);
    float f=cloud(g*2.+vec2(cloud(g)*1.6,0)),ring=.5+.5*sin((f*9.+world.x*2.)*3.);
    wood=mix(vec3(.135,.058,.026),vec3(.27,.125,.058),f*.75+ring*.25);
    wood*=1.-.65*smoothstep(.045,0.,min(fract(plank),1.-fract(plank)));gloss=.3;
  }else if(abs(flat_.z)>.7){
    vec2 c=local.xy-vec2(sin(seed*9.)*.5,-1.1-fract(seed*7.)*.8);
    float f=.5+.5*sin((length(c)+cloud(local.xy*3.+seed)*.12)*46.);
    wood=tint*mix(.66,.86,f*.6+.4*noise(local.xy*22.+seed));
  }else{
    vec2 g=(abs(flat_.y)>.7?local.xz:vec2(local.y+3.,local.z))+seed*13.;
    float w=cloud(vec2(g.x*1.4,g.y*.35)),f=cloud(vec2(g.x*7.+w*5.,g.y*.45));
    wood=tint*(.8+.26*f)*(.93+.1*noise(vec2(g.x*60.,g.y*2.2)));
    wood=mix(wood,wood*vec3(.86,.72,.56),smoothstep(.58,.72,cloud(vec2(g.x*3.+w*3.,g.y*.3+9.)))*.55);
  }
  vec3 sky=mix(vec3(.30,.20,.14),vec3(.62,.60,.60),n.y*.5+.5);
  float near=table>.5?1.-.55*exp(-max(0.,length(max(abs(world.xz)-1.45,0.)))*1.6):clamp(.62+world.y*.05,.6,1.);
  vec3 c=wood*(sky*.62*near+vec3(1.55,1.32,1.04)*day*seen)+vec3(1.,.9,.72)*pow(max(dot(n,normalize(sun+v)),0.),42.)*gloss*seen;
  c+=wood*pow(1.-max(dot(n,v),0.),3.)*.25;
  if(table>.5)c*=mix(1.,.16,smoothstep(3.,15.,length(world.xz-vec2(-.6,.6))));
  c=mix(c,c*vec3(1.45,1.05,.5)+vec3(.30,.13,.0),glow)+vec3(1.,.62,.12)*pow(1.-max(dot(n,v),0.),1.5)*.6*glow;
  c=pow(max(c/(c+.62)*1.32,0.),vec3(1./2.2));
  if(table>.5)c=mix(c,vec3(.055,.028,.018),smoothstep(9.,24.,length(world.xz)));
  color=vec4(c,1)*alpha;}`
const SHADE=`#version 300 es
layout(location=0) in vec3 at;uniform mat4 light;uniform vec3 place,size;uniform mat3 turn;
void main(){gl_Position=light*vec4(place+turn*(at*size),1);}`
const EMPTY=`#version 300 es
precision mediump float;void main(){}`

const SHADOW=2048,FOV=.46,STILL=[1,0,0,0,1,0,0,0,1],SUN=[-.4815,.8025,.3531]
const TINTS=[[.86,.60,.33],[.80,.52,.27],[.92,.69,.42],[.76,.50,.28]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{ const l=Math.hypot(...a);return a.map(v=>v/l) }
function times(a,b){
  const o=new Float32Array(16)
  for(let c=0;c<4;c++) for(let r=0;r<4;r++) for(let k=0;k<4;k++) o[c*4+r]+=a[k*4+r]*b[c*4+k]
  return o
}
function look(eye,to){
  const z=unit(eye.map((v,k)=>v-to[k])),x=unit(cross([0,1,0],z)),y=cross(z,x)
  return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]
}
const LIGHT=times([1/11,0,0,0,0,1/11,0,0,0,0,-2/59,0,0,0,-61/59,1],look(SUN.map((v,k)=>v*30+(k===1?5:0)),[0,5,0]))

// A box whose edges are rounded by r, in units of its own half size.
function mesh(size,r){
  const at=[],faces=[],index=[]
  for(let axis=0;axis<3;axis++) for(const s of [-1,1]){
    const u=(axis+1)%3,v=(axis+2)%3,base=at.length/3,cut=k=>[-size[k],r-size[k],size[k]-r,size[k]]
    for(const a of cut(u)) for(const b of cut(v)){
      const p=[0,0,0]
      p[axis]=s*size[axis];p[u]=a;p[v]=b
      const core=p.map((c,k)=>Math.max(r-size[k],Math.min(size[k]-r,c))),n=unit(p.map((c,k)=>c-core[k]))
      at.push(...core.map((c,k)=>(c+n[k]*r)/size[k]))
      faces.push(...n)
    }
    for(let i=0;i<3;i++) for(let j=0;j<3;j++){
      const a=base+i*4+j,quad=[a,a+4,a+5,a,a+5,a+1]
      index.push(...(s>0?quad:quad.reverse()))
    }
  }
  return {at,faces,index}
}

// Where the camera stands so the tower fills the free part of the screen. All sizes are in CSS pixels.
export function camera({width,height,free,yaw,pitch,zoom,high,tall,wide,x,z}){
  const focal=height/2/Math.tan(FOV/2),scale=Math.min(free.height/(tall+1.4+wide*.47*Math.sin(pitch)),free.width/wide)*zoom,far=focal/scale
  const close=Math.min(1,(zoom-1)*2),to=[x,high*close+(tall/2+.15)*(1-close),z]
  const eye=[x+far*Math.cos(pitch)*Math.sin(yaw),to[1]+far*Math.sin(pitch),z+far*Math.cos(pitch)*Math.cos(yaw)]
  const k=1/Math.tan(FOV/2),sx=(free.x+free.width/2-width/2)*2/width,sy=(free.y+free.height/2-height/2)*2/height
  const eyes=times([k*height/width,0,0,0,0,k,0,0,-sx,sy,-121/119,-1,0,0,-240/119,0],look(eye,to))
  const project=p=>{
    const at=r=>eyes[r]*p[0]+eyes[4+r]*p[1]+eyes[8+r]*p[2]+eyes[12+r],w=at(3)
    return [(at(0)/w+1)*width/2,(1-at(1)/w)*height/2,w]
  }
  // The direction from the eye through a place on the screen.
  const back=unit(eye.map((v,i)=>v-to[i])),side=unit(cross([0,1,0],back)),above=cross(back,side)
  const ray=(px,py)=>{
    const a=((px*2/width-1)-sx)*width/height/k,b=((1-py*2/height)+sy)/k
    return unit([0,1,2].map(i=>side[i]*a+above[i]*b-back[i]))
  }
  // How many pixels one unit takes at a distance that project gave.
  const unitAt=w=>focal/w
  return {eye,eyes,project,ray,unitAt}
}
// The distance along a ray to a block, or Infinity.
export function strike(eye,ray,b){
  const from=eye.map((v,k)=>v-b.p[k])
  let near=0,far=Infinity
  for(let k=0;k<3;k++){
    const axis=[b.R[k],b.R[3+k],b.R[6+k]],o=dot(axis,from),d=dot(axis,ray)||1e-9,a=(-HALF[k]-o)/d,c=(HALF[k]-o)/d
    near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c))
  }
  return near<=far?near:Infinity
}

export function view(canvas){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!gl) return null
  function program(...sources){
    const p=gl.createProgram(),at={}
    sources.forEach((source,i)=>{
      const s=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER)
      gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(p,s)
    })
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()) throw Error(gl.getProgramInfoLog(p))
    for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)??0;i<n;i++){ const {name}=gl.getActiveUniform(p,i);at[name]=gl.getUniformLocation(p,name) }
    return {p,at}
  }
  function load({at,faces,index}){
    const shape=gl.createVertexArray()
    gl.bindVertexArray(shape)
    for(const [i,data] of [at,faces].entries()){
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(index),gl.STATIC_DRAW)
    return {shape,count:index.length}
  }
  let main,dark,block,table,depth
  function build(){
    main=program(VERTEX,FRAGMENT)
    dark=program(SHADE,EMPTY)
    block=load(mesh(HALF,.045))
    table=load(mesh([1,1,1],.01))
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHADOW,SHADOW)
    for(const [k,v] of [['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])
      gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v])
    depth=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,depth)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  }
  build()
  // Phones may drop the drawing of a page in the background and give it back later.
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
  canvas.addEventListener('webglcontextrestored',()=>{ build();canvas.dispatchEvent(new Event('redraw')) })

  function put({at},shape,p,R,size){
    gl.uniform3fv(at.place,p)
    gl.uniform3fv(at.size,size)
    gl.uniformMatrix3fv(at.turn,true,R)
    gl.drawElements(gl.TRIANGLES,shape.count,gl.UNSIGNED_SHORT,0)
  }
  // glow(b) is how brightly a block is lit up; ghosts are places drawn see-through.
  return function draw(blocks,{eye,eyes},glow,ghosts){
    if(gl.isContextLost()) return
    gl.bindFramebuffer(gl.FRAMEBUFFER,depth)
    gl.viewport(0,0,SHADOW,SHADOW)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(dark.p)
    gl.uniformMatrix4fv(dark.at.light,false,LIGHT)
    gl.enable(gl.POLYGON_OFFSET_FILL)
    gl.polygonOffset(1.5,2)
    gl.bindVertexArray(block.shape)
    for(const b of blocks) put(dark,block,b.p,b.R,HALF)
    gl.disable(gl.POLYGON_OFFSET_FILL)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clearColor(.055,.028,.018,1)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const {at}=main
    gl.useProgram(main.p)
    gl.uniformMatrix4fv(at.eyes,false,eyes)
    gl.uniformMatrix4fv(at.light,false,LIGHT)
    gl.uniform3fv(at.eye,eye)
    gl.uniform3fv(at.sun,SUN)
    gl.uniform1f(at.alpha,1)
    gl.uniform1f(at.table,0)
    const wood=(b,light)=>{
      gl.uniform3fv(at.tint,TINTS[Math.floor(b.shade*TINTS.length)])
      gl.uniform1f(at.seed,b.seed*10)
      gl.uniform1f(at.glow,light)
      put(main,block,b.p,b.R,HALF)
    }
    for(const b of blocks) wood(b,glow(b))
    gl.bindVertexArray(table.shape)
    gl.uniform1f(at.table,1)
    gl.uniform1f(at.glow,0)
    put(main,table,[0,-.5,0],STILL,[60,.5,60])
    if(!ghosts.length) return
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    gl.bindVertexArray(block.shape)
    gl.uniform1f(at.table,0)
    for(const g of ghosts){ gl.uniform1f(at.alpha,g.alpha);wood(g,1) }
    gl.depthMask(true)
    gl.disable(gl.BLEND)
  }
}
