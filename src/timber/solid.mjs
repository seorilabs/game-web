// Rigid boxes on a table at y=0: soft contacts solved in small substeps, so a tall stack stands still.
// Everything lives in flat arrays because a full tower solves about 500 contact points many times per step.
const SUB=6,MARGIN=.04,SLOP=.002,PUSH=6,ROUND=.05,B=22,P=26,REST=.6,EASE=.15
// A body: v 0-2, w 3-5, moved 6-8, turned 9-11, 1/mass 12, inverse inertia 13-21.
// A point: arm a 0-2, arm b 3-5, normal 6-8, side 9-11, side 12-14, gap 15, masses 16-18, impulses 19-21, friction 22, place 23-25.
let S=new Float64Array(64*B),now=new Float64Array(1200*P),old=new Float64Array(1200*P)
let ends=new Int32Array(2400),count=0
let places=new Map(),before=new Map()
let poly=new Float64Array(48),next=new Float64Array(48)
const C=new Float64Array(9),D=new Float64Array(9),t=new Float64Array(3),hit=new Float64Array(40),n=new Float64Array(3)

export function solid(p,yaw,half,friction){
  const [x,y,z]=half,m=8*x*y*z
  const b={p:[...p],q:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)],v:[0,0,0],w:[0,0,0],half,friction,mass:m,load:0,
    lean:[3/(m*(y*y+z*z)),3/(m*(x*x+z*z)),3/(m*(x*x+y*y))],R:new Float64Array(9),reach:[0,0,0]}
  turn(b)
  return b
}
// R holds the box axes as columns: R[row*3+axis].
export function turn(b){
  const [x,y,z,w]=b.q,R=b.R
  R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-w*z);R[2]=2*(x*z+w*y)
  R[3]=2*(x*y+w*z);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-w*x)
  R[6]=2*(x*z-w*y);R[7]=2*(y*z+w*x);R[8]=1-2*(x*x+y*y)
}

function clip(count,axis,sign,limit){
  let m=0
  for(let i=0;i<count;i++){
    const a=i*3,b=(i+1)%count*3,da=sign*poly[a+axis]-limit,db=sign*poly[b+axis]-limit
    if(da<=0){ next[m]=poly[a];next[m+1]=poly[a+1];next[m+2]=poly[a+2];m+=3 }
    if(da<0&&db>0||da>0&&db<0){
      const k=da/(da-db)
      for(let c=0;c<3;c++) next[m+c]=poly[a+c]+k*(poly[b+c]-poly[a+c])
      m+=3
    }
  }
  const swap=poly;poly=next;next=swap
  return m/3
}
// Fills hit with points (x, y, z, gap) and n with the direction from a to b; returns how many points there are.
function touch(a,b){
  const A=a.R,Q=b.R,ha=a.half,hb=b.half,dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],dz=b.p[2]-a.p[2]
  let best=-1e9,kind=0,sign=1,over=0,up=1
  for(let i=0;i<3;i++){
    t[i]=A[i]*dx+A[3+i]*dy+A[6+i]*dz
    for(let j=0;j<3;j++){
      const c=A[i]*Q[j]+A[3+i]*Q[3+j]+A[6+i]*Q[6+j]
      C[i*3+j]=c;D[i*3+j]=Math.abs(c)+1e-9
    }
    const gap=Math.abs(t[i])-(ha[i]+D[i*3]*hb[0]+D[i*3+1]*hb[1]+D[i*3+2]*hb[2])
    if(gap>MARGIN) return 0
    if(gap>best+1e-4){ best=gap;kind=i;sign=t[i]<0?-1:1 }
    if(i===1){ over=gap;up=t[i]<0?-1:1 }
  }
  for(let j=0;j<3;j++){
    const d=t[0]*C[j]+t[1]*C[3+j]+t[2]*C[6+j],gap=Math.abs(d)-(hb[j]+D[j]*ha[0]+D[3+j]*ha[1]+D[6+j]*ha[2])
    if(gap>MARGIN) return 0
    if(gap>best+1e-3){ best=gap;kind=3+j;sign=d<0?-1:1 }
  }
  // The edges are round: a block that overlaps the one above or below by less than that rides over it instead of
  // hitting its side, so it can slide back into its own gap.
  const flat=D[4]>.95&&over>-ROUND
  if(flat&&kind!==1&&kind!==4){
    if(best>0) return 0
    best=over;kind=1;sign=up
  }
  if(!flat) for(let i=0;i<3;i++) for(let j=0;j<3;j++){
    const i1=(i+1)%3,i2=(i+2)%3,c1=C[i1*3+j],c2=C[i2*3+j],l=Math.sqrt(c1*c1+c2*c2)
    if(l<.08) continue // Nearly parallel edges are already covered by the faces.
    const d=(t[i2]*c1-t[i1]*c2)/l,j1=(j+1)%3,j2=(j+2)%3
    const gap=Math.abs(d)-(ha[i1]*Math.abs(c2)+ha[i2]*Math.abs(c1)+hb[j1]*D[i*3+j2]+hb[j2]*D[i*3+j1])/l
    if(gap>MARGIN) return 0
    if(gap>best+.004){
      best=gap;kind=6+i*3+j
      const s=d<0?-1:1,u1=-c2/l*s,u2=c1/l*s
      for(let k=0;k<3;k++) n[k]=A[k*3+i1]*u1+A[k*3+i2]*u2
    }
  }
  if(kind>5){
    // Two edges cross: one point halfway between their closest places.
    const i=(kind-6)/3|0,j=(kind-6)%3
    let x=dx,y=dy,z=dz
    for(let k=0;k<3;k++){
      if(k!==i){ const s=n[0]*A[k]+n[1]*A[3+k]+n[2]*A[6+k]>0?ha[k]:-ha[k];x-=s*A[k];y-=s*A[3+k];z-=s*A[6+k] }
      if(k!==j){ const s=n[0]*Q[k]+n[1]*Q[3+k]+n[2]*Q[6+k]>0?-hb[k]:hb[k];x+=s*Q[k];y+=s*Q[3+k];z+=s*Q[6+k] }
    }
    const uw=C[i*3+j],ur=A[i]*x+A[3+i]*y+A[6+i]*z,wr=Q[j]*x+Q[3+j]*y+Q[6+j]*z,m=(uw*ur-wr)/(1-uw*uw)
    // From the middle of b's edge along b, then half the gap back toward a.
    for(let k=0;k<3;k++){
      let e=b.p[k]+m*Q[k*3+j]-n[k]*best/2
      for(let c=0;c<3;c++) if(c!==j) e+=(n[0]*Q[c]+n[1]*Q[3+c]+n[2]*Q[6+c]>0?-hb[c]:hb[c])*Q[k*3+c]
      hit[k]=e
    }
    hit[3]=best
    return 1
  }
  const flip=kind>2,r=flip?b:a,o=flip?a:b,axis=kind%3,s=flip?-sign:sign,F=r.R,G=o.R
  const nx=F[axis]*s,ny=F[3+axis]*s,nz=F[6+axis]*s
  // The face of the other box that looks most toward the reference face, cut to that face's outline.
  let f=0,most=-1,side=1
  for(let k=0;k<3;k++){ const d=nx*G[k]+ny*G[3+k]+nz*G[6+k];if(Math.abs(d)>most){ most=Math.abs(d);f=k;side=d>0?-1:1 } }
  const f1=(f+1)%3,f2=(f+2)%3,u=(axis+1)%3,v=(axis+2)%3
  for(let k=0;k<4;k++){
    const e1=(k===0||k===3?1:-1)*o.half[f1],e2=(k<2?1:-1)*o.half[f2],e0=side*o.half[f]
    const x=o.p[0]+G[f]*e0+G[f1]*e1+G[f2]*e2-r.p[0],y=o.p[1]+G[3+f]*e0+G[3+f1]*e1+G[3+f2]*e2-r.p[1],z=o.p[2]+G[6+f]*e0+G[6+f1]*e1+G[6+f2]*e2-r.p[2]
    poly[k*3]=F[u]*x+F[3+u]*y+F[6+u]*z;poly[k*3+1]=F[v]*x+F[3+v]*y+F[6+v]*z;poly[k*3+2]=nx*x+ny*y+nz*z-r.half[axis]
  }
  let m=clip(4,0,1,r.half[u]);m=clip(m,0,-1,r.half[u]);m=clip(m,1,1,r.half[v]);m=clip(m,1,-1,r.half[v])
  let k=0
  for(let i=0;i<m&&k<8;i++){
    const gap=poly[i*3+2]
    if(gap>MARGIN) continue
    const e=r.half[axis]+gap/2,pu=poly[i*3],pv=poly[i*3+1]
    hit[k*4]=r.p[0]+F[u]*pu+F[v]*pv+nx*e;hit[k*4+1]=r.p[1]+F[3+u]*pu+F[3+v]*pv+ny*e;hit[k*4+2]=r.p[2]+F[6+u]*pu+F[6+v]*pv+nz*e;hit[k*4+3]=gap
    k++
  }
  n[0]=flip?-nx:nx;n[1]=flip?-ny:ny;n[2]=flip?-nz:nz
  return k
}
function table(b){
  const R=b.R,h=b.half
  let k=0
  for(let c=0;c<8;c++){
    const x=c&1?h[0]:-h[0],y=c&2?h[1]:-h[1],z=c&4?h[2]:-h[2],Y=b.p[1]+R[3]*x+R[4]*y+R[5]*z
    if(Y>=MARGIN) continue
    hit[k*4]=b.p[0]+R[0]*x+R[1]*y+R[2]*z;hit[k*4+1]=Y/2;hit[k*4+2]=b.p[2]+R[6]*x+R[7]*y+R[8]*z;hit[k*4+3]=Y
    k++
  }
  n[0]=0;n[1]=1;n[2]=0
  return k
}

// How easily a point moves along a direction, for one body.
function ease(i,rx,ry,rz,x,y,z){
  const a=ry*z-rz*y,b=rz*x-rx*z,c=rx*y-ry*x,I=i+13
  return S[i+12]+a*(S[I]*a+S[I+1]*b+S[I+2]*c)+b*(S[I+3]*a+S[I+4]*b+S[I+5]*c)+c*(S[I+6]*a+S[I+7]*b+S[I+8]*c)
}
function push(i,rx,ry,rz,x,y,z){
  const a=ry*z-rz*y,b=rz*x-rx*z,c=rx*y-ry*x,m=S[i+12],I=i+13
  S[i]+=x*m;S[i+1]+=y*m;S[i+2]+=z*m
  S[i+3]+=S[I]*a+S[I+1]*b+S[I+2]*c;S[i+4]+=S[I+3]*a+S[I+4]*b+S[I+5]*c;S[i+5]+=S[I+6]*a+S[I+7]*b+S[I+8]*c
}
function keep(a,b,points,friction,key){
  if(!points) return 0
  if((count+points)*P>now.length){ const more=new Float64Array(now.length*2);more.set(now);now=more;const e=new Int32Array(ends.length*2);e.set(ends);ends=e }
  const [nx,ny,nz]=n,last=before.get(key),A=a?a.at:0,E=b.at
  let ux=0,uy=0,uz=0
  if(Math.abs(ny)<.8){ const l=Math.sqrt(nx*nx+nz*nz);ux=-nz/l;uz=nx/l } else { const l=Math.sqrt(nx*nx+ny*ny);ux=ny/l;uy=-nx/l }
  const wx=ny*uz-nz*uy,wy=nz*ux-nx*uz,wz=nx*uy-ny*ux
  places.set(key,count*16+points)
  let speed=0
  for(let k=0;k<points;k++){
    const i=count*P,x=hit[k*4],y=hit[k*4+1],z=hit[k*4+2]
    ends[count*2]=A;ends[count*2+1]=E
    const ax=a?x-a.p[0]:0,ay=a?y-a.p[1]:0,az=a?z-a.p[2]:0,bx=x-b.p[0],by=y-b.p[1],bz=z-b.p[2]
    now[i]=ax;now[i+1]=ay;now[i+2]=az;now[i+3]=bx;now[i+4]=by;now[i+5]=bz
    now[i+6]=nx;now[i+7]=ny;now[i+8]=nz;now[i+9]=ux;now[i+10]=uy;now[i+11]=uz;now[i+12]=wx;now[i+13]=wy;now[i+14]=wz
    now[i+15]=hit[k*4+3]
    now[i+16]=1/(ease(A,ax,ay,az,nx,ny,nz)+ease(E,bx,by,bz,nx,ny,nz))
    now[i+17]=1/(ease(A,ax,ay,az,ux,uy,uz)+ease(E,bx,by,bz,ux,uy,uz))
    now[i+18]=1/(ease(A,ax,ay,az,wx,wy,wz)+ease(E,bx,by,bz,wx,wy,wz))
    now[i+19]=now[i+20]=now[i+21]=0
    now[i+22]=friction;now[i+23]=x;now[i+24]=y;now[i+25]=z
    if(last!==undefined){
      // Start from what this place carried a moment ago.
      let near=.05,from=-1
      for(let j=(last>>4)*P,e=j+(last&15)*P;j<e;j+=P){ const d=(old[j+23]-x)**2+(old[j+24]-y)**2+(old[j+25]-z)**2;if(d<near){ near=d;from=j } }
      if(from>=0){ now[i+19]=old[from+19];now[i+20]=old[from+20];now[i+21]=old[from+21] }
    } else speed=Math.max(speed,-(nx*(S[E]-S[A])+ny*(S[E+1]-S[A+1])+nz*(S[E+2]-S[A+2])))
    count++
  }
  return speed
}

function solve(h,soft,rate,scale,give){
  for(let c=0,i=0;c<count;c++,i+=P){
    const a=ends[c*2],b=ends[c*2+1]
    const ax=now[i],ay=now[i+1],az=now[i+2],bx=now[i+3],by=now[i+4],bz=now[i+5],nx=now[i+6],ny=now[i+7],nz=now[i+8]
    const gap=now[i+15]+nx*(S[b+6]-S[a+6]+S[b+10]*bz-S[b+11]*by-S[a+10]*az+S[a+11]*ay)
      +ny*(S[b+7]-S[a+7]+S[b+11]*bx-S[b+9]*bz-S[a+11]*ax+S[a+9]*az)
      +nz*(S[b+8]-S[a+8]+S[b+9]*by-S[b+10]*bx-S[a+9]*ay+S[a+10]*ax)
    let x=S[b]-S[a]+S[b+4]*bz-S[b+5]*by-S[a+4]*az+S[a+5]*ay
    let y=S[b+1]-S[a+1]+S[b+5]*bx-S[b+3]*bz-S[a+5]*ax+S[a+3]*az
    let z=S[b+2]-S[a+2]+S[b+3]*by-S[b+4]*bx-S[a+3]*ay+S[a+4]*ax
    let bias=0,k=1,r=0
    if(gap>0) bias=gap/h
    else if(soft){ bias=Math.max(rate*Math.min(0,gap+SLOP),-PUSH);k=scale;r=give }
    const had=now[i+19],load=Math.max(0,had-now[i+16]*k*(x*nx+y*ny+z*nz+bias)-r*had),j=load-had
    now[i+19]=load
    if(j){ push(a,ax,ay,az,-nx*j,-ny*j,-nz*j);push(b,bx,by,bz,nx*j,ny*j,nz*j) }
    if(!load&&!now[i+20]&&!now[i+21]) continue
    x=S[b]-S[a]+S[b+4]*bz-S[b+5]*by-S[a+4]*az+S[a+5]*ay
    y=S[b+1]-S[a+1]+S[b+5]*bx-S[b+3]*bz-S[a+5]*ax+S[a+3]*az
    z=S[b+2]-S[a+2]+S[b+3]*by-S[b+4]*bx-S[a+3]*ay+S[a+4]*ax
    const ux=now[i+9],uy=now[i+10],uz=now[i+11],wx=now[i+12],wy=now[i+13],wz=now[i+14],su=x*ux+y*uy+z*uz,sw=x*wx+y*wy+z*wz
    let u=now[i+20]-now[i+17]*su,w=now[i+21]-now[i+18]*sw
    // Wood drags its neighbours along more when it slides faster, so a yank shakes the tower.
    const cap=now[i+22]*load*(1+Math.min(1.5,Math.sqrt(su*su+sw*sw)*.1)),len=Math.sqrt(u*u+w*w)
    if(len>cap){ u*=cap/len;w*=cap/len }
    const du=u-now[i+20],dw=w-now[i+21]
    now[i+20]=u;now[i+21]=w
    const X=ux*du+wx*dw,Y=uy*du+wy*dw,Z=uz*du+wz*dw
    push(a,ax,ay,az,-X,-Y,-Z);push(b,bx,by,bz,X,Y,Z)
  }
}

// One step of dt seconds. Only the held block slides with its own friction; other blocks grip each other by rub.
// hand(b, v, w, h) may steer one body; new hard contacts come back as speeds in knocks.
export function step(bodies,{gravity=36,dt=1/60,damp=2.5,rub=REST,held=null,hand=null,knocks=[]}={}){
  const h=dt/SUB
  if(S.length<(bodies.length+1)*B) S=new Float64Array((bodies.length+8)*B)
  S.fill(0,0,B)
  let swap=old;old=now;now=swap
  swap=before;before=places;places=swap;places.clear()
  count=0
  bodies.forEach((b,i)=>{
    const at=b.at=(i+1)*B,R=b.R,[a,c,e]=b.lean
    turn(b)
    for(let k=0;k<3;k++){
      S[at+k]=b.v[k];S[at+3+k]=b.w[k];S[at+6+k]=S[at+9+k]=0
      b.reach[k]=Math.abs(R[k*3])*b.half[0]+Math.abs(R[k*3+1])*b.half[1]+Math.abs(R[k*3+2])*b.half[2]+MARGIN/2
      for(let j=0;j<3;j++) S[at+13+k*3+j]=R[k*3]*a*R[j*3]+R[k*3+1]*c*R[j*3+1]+R[k*3+2]*e*R[j*3+2]
    }
    S[at+12]=1/b.mass
  })
  for(const b of bodies) b.free=true
  for(let i=0;i<bodies.length;i++){
    const a=bodies[i],[x,y,z]=a.p,[rx,ry,rz]=a.reach
    if(y-ry<MARGIN){ const s=keep(null,a,table(a),REST,a.id);if(s>1.2) knocks.push(s) }
    for(let j=i+1;j<bodies.length;j++){
      const b=bodies[j],p=b.p,r=b.reach
      if(Math.abs(y-p[1])>=ry+r[1]||Math.abs(x-p[0])>=rx+r[0]||Math.abs(z-p[2])>=rz+r[2]) continue
      const points=touch(a,b)
      if(points) a.free=b.free=false
      const s=keep(a,b,points,a===held?a.friction:b===held?b.friction:rub,(a.id+1)*4096+b.id)
      if(s>1.2) knocks.push(s)
    }
  }
  // Softer contacts let a heavy tower sink on one side; much stiffer ones make it sway by itself.
  const om=2*Math.PI*80,a1=20+h*om,a2=h*om*a1,a3=1/(1+a2)
  for(let s=0;s<SUB;s++){
    for(const b of bodies){
      // Wood soaks up small sways quickly and lets a real fall run free.
      const i=b.at,speed=S[i]*S[i]+S[i+1]*S[i+1]+S[i+2]*S[i+2]+S[i+3]*S[i+3]+S[i+4]*S[i+4]+S[i+5]*S[i+5],slow=1-h*(.15+damp/(1+speed*6))
      for(let k=0;k<6;k++) S[i+k]*=slow
      S[i+1]-=gravity*h
    }
    if(held&&hand) hand(S,held.at,h)
    for(let c=0,i=0;c<count;c++,i+=P){
      const j=now[i+19],u=now[i+20],w=now[i+21]
      if(!j&&!u&&!w) continue
      const X=now[i+6]*j+now[i+9]*u+now[i+12]*w,Y=now[i+7]*j+now[i+10]*u+now[i+13]*w,Z=now[i+8]*j+now[i+11]*u+now[i+14]*w
      push(ends[c*2],now[i],now[i+1],now[i+2],-X,-Y,-Z);push(ends[c*2+1],now[i+3],now[i+4],now[i+5],X,Y,Z)
    }
    solve(h,true,om/a1,a2*a3,a3)
    for(const b of bodies) for(let k=0,i=b.at;k<6;k++) S[i+6+k]+=S[i+k]*h
    solve(h,false,0,1,0)
  }
  // How much lies on each body, in times its own weight. Smoothed, because single steps jump.
  for(const b of bodies) b.load*=1-EASE
  for(let c=0,i=0;c<count;c++,i+=P){
    const force=now[i+19]*now[i+7]/h,below=ends[c*2+(force>0?0:1)]/B-1
    if(below>=0) bodies[below].load+=Math.abs(force)/(bodies[below].mass*gravity)*EASE
  }
  for(const b of bodies){
    const i=b.at,q=b.q,[x,y,z,w]=q,a=S[i+9],c=S[i+10],e=S[i+11]
    for(let k=0;k<3;k++){ b.v[k]=S[i+k];b.w[k]=S[i+3+k];b.p[k]+=S[i+6+k] }
    q[0]+=.5*(a*w+c*z-e*y);q[1]+=.5*(c*w+e*x-a*z);q[2]+=.5*(e*w+a*y-c*x);q[3]-=.5*(a*x+c*y+e*z)
    const l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3])
    for(let k=0;k<4;k++) q[k]/=l
    turn(b)
  }
  return knocks
}
// A new tower must not start from the impulses of the last one.
export const forget=()=>{ places.clear();before.clear() }
