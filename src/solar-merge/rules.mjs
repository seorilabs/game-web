
const TUNE = {
  width:360,height:490,line:88,spawn:40,hz:90,gravity:1500,cooldown:36,limit:180,
  radii:[13,17,22,28,35,43,51,60,71,82,94], opening:[0,0,1,2,3], bag:[0,1,2,3,4],
  points:[0,5,12,24,45,80,135,220,360,600,1200], chainWindow:72
};
const BODIES = [
  ["달","Moon"],["수성","Mercury"],["화성","Mars"],["금성","Venus"],
  ["지구","Earth"],["해왕성","Neptune"],["천왕성","Uranus"],["토성","Saturn"],
  ["목성","Jupiter"],["태양","Sun"],["블랙홀","Black hole"]
];
const R=TUNE.radii;
const clip=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
function random(g) {
  g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;
  return g.seed/4294967296;
}
function fill(g) {
  if(g.up.length>=2) return;
  const deck=TUNE.bag.slice();
  for(let i=deck.length-1;i>0;i--) {
    const j=Math.floor(random(g)*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  g.up.push(...deck);
}
function piece(k,x,y,vx=0,vy=0) {
  return {k,x,y,vx,vy,angle:0,touched:false};
}
function makeGame(seed=Math.random()*2**32) {
  return {seed:seed>>>0,p:[],up:TUNE.opening.slice(),turn:0,aim:TUNE.width/2,score:0,best:0,
    swap:false,tick:0,lock:0,danger:0,chain:0,last:-999,phase:"play",events:[]};
}
function aim(g,x) {
  const r=R[g.up[0]];
  g.aim=clip(x,r,TUNE.width-r);
}
function landing(g,k,x) {
  let y=TUNE.height-R[k];
  for(const b of g.p) {
    const d=R[b.k]+R[k],dx=x-b.x;
    if(Math.abs(dx)<d) y=Math.min(y,b.y-Math.sqrt(d*d-dx*dx));
  }
  return y;
}
function canDrop(g) {
  return g.phase==="play" && !g.lock && landing(g,g.up[0],g.aim)>=TUNE.spawn;
}
function drop(g) {
  if(!canDrop(g))return false;
  g.p.push(piece(g.up.shift(),g.aim,TUNE.spawn,0,50));
  g.turn++;
  g.best=Math.max(g.best,g.p.at(-1).k);
  g.lock=TUNE.cooldown;
  fill(g);
  aim(g,g.aim);
  return true;
}
function exchange(g) {
  if(g.phase!=="play" || !g.swap || g.up[0]===g.up[1])return false;
  [g.up[0],g.up[1]]=[g.up[1],g.up[0]];
  g.swap=false;
  aim(g,g.aim);
  return true;
}
function merge(g,i,j) {
  const a=g.p[i],b=g.p[j],k=a.k+1,r=R[k];
  const m=piece(k,clip((a.x+b.x)/2,r,TUNE.width-r),Math.min((a.y+b.y)/2,TUNE.height-r),
    (a.vx+b.vx)*.35,Math.min(100,(a.vy+b.vy)*.32));
  m.touched=true;
  g.p.splice(j,1);
  g.p[i]=m;
  g.chain=g.tick-g.last<=TUNE.chainWindow?g.chain+1:1;
  g.last=g.tick;
  const pts=TUNE.points[k]+(g.chain-1)*5;
  g.score+=pts;
  if(k===4)g.swap=true;
  const first=k>g.best;
  g.best=Math.max(g.best,k);
  g.events.push({k,x:m.x,y:m.y,pts,chain:g.chain,first});
  if(k===10)g.phase="won";
}
function walls(a) {
  const r=R[a.k];
  if(a.x<r || a.x>TUNE.width-r) {
    a.x=clip(a.x,r,TUNE.width-r);
    if((a.x===r)===(a.vx<0))a.vx*=-.24;
  }
  if(a.y>=TUNE.height-r) {
    a.y=TUNE.height-r;
    if(a.vy>0) a.vy=a.vy>62?-.16*a.vy:0;
    a.touched=true;
  }
}
function contact(a,b,dx,dy,d2) {
  const d=Math.sqrt(d2),nx=d?dx/d:0,ny=d?dy/d:1;
  // Inverse mass weighting keeps a Moon from pushing a Sun like another Moon.
  const ra=R[a.k],rb=R[b.k],fa=rb*rb/(ra*ra+rb*rb),fb=1-fa;
  const depth=ra+rb-d;
  a.x-=nx*depth*fa; a.y-=ny*depth*fa;
  b.x+=nx*depth*fb; b.y+=ny*depth*fb;
  const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
  if(speed>=0)return;
  const hit=-speed*(speed < -60 ? 1.18:1);
  const slip=clip(((b.vy-a.vy)*nx-(b.vx-a.vx)*ny)*.09,-hit*.14,hit*.14);
  const ix=nx*hit+ny*slip,iy=ny*hit-nx*slip;
  a.vx-=ix*fa; a.vy-=iy*fa;
  b.vx+=ix*fb; b.vy+=iy*fb;
}
// Run exactly one physics tick. A fresh drop counts towards overflow only after its first contact.
function advance(g) {
  if(g.phase!=="play")return;
  g.tick++;
  if(g.lock) g.lock--;
  const h=1/TUNE.hz, p=g.p;
  for(const b of p) {
    b.vy+=TUNE.gravity*h;
    const grounded=b.y>=TUNE.height-R[b.k]-.3;
    b.vx*=grounded ? .92 : .994;
    b.angle+=b.vx*h/R[b.k];
    b.x+=b.vx*h; b.y+=b.vy*h;
    walls(b);
  }
  for(let pass=0;pass<5;pass++) {
    for(let i=0;i<p.length;i++){
      const a=p[i];
      for(let j=i+1;j<p.length;j++){
        const b=p[j],d=R[a.k]+R[b.k],dx=b.x-a.x,dy=b.y-a.y;
        if(Math.abs(dx)>d || Math.abs(dy)>d)continue;
        const d2=dx*dx+dy*dy;
        if(d2>d*d)continue;
        a.touched=b.touched=true;
        if(a.k===b.k) {
          merge(g,i,j);
          if(g.phase==="won")return;
          break;
        }
        contact(a,b,dx,dy,d2);
      }
    }
    for(const b of p)walls(b);
  }
  const high=p.some(b=>b.touched && b.y-R[b.k]<TUNE.line);
  g.danger=high?g.danger+1:0;
  if(g.danger>=TUNE.limit)g.phase="lost";
}

export {TUNE,BODIES,R,piece,makeGame,aim,landing,canDrop,drop,exchange,advance}
