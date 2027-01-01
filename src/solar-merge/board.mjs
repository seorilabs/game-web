import {R,TUNE,landing} from './rules.mjs'
import {orb,brush,ring,gleam,path,bg,tau} from './art.mjs'

const pi=Math.PI
const c=document.getElementById('field').getContext('2d')
c.scale(2,2)

export function paint(g,fx,reduced) {
 c.drawImage(bg,0,0,360,490);
 const high=g.danger>0;
 if(high){
  c.fillStyle="#fd483824";c.fillRect(0,0,360,TUNE.line);
 }
 c.save();
 c.strokeStyle=high?"#fb353b":"#ffa39e";
 c.lineWidth=high?2.5:1.2;c.setLineDash([5,6]);
 c.beginPath();c.moveTo(0,TUNE.line);c.lineTo(360,TUNE.line);c.stroke();
 c.setLineDash([]);
 for(let x of [0,360]){
  c.save();c.translate(x,TUNE.line);c.scale(x?-1:1,1);
  path(c,c.strokeStyle,"M0 -7L10 0L0 7Z");c.restore();
 }
 c.restore();
 if(g.phase==="play"){
  const k=g.up[0],r=R[k],x=g.aim,y=landing(g,k,x);
  const guide="#fbe6a7";
  c.save();c.globalAlpha=g.lock ? .4 : 1;
  if(y>=TUNE.spawn){
   for(let t=TUNE.spawn+r+6;t<y-r;t+=10)brush(c,guide,x,t,1.3);
   c.globalAlpha*=.4;
   ring(c,guide,2,x,y,r-1);
   c.globalAlpha*=.36;orb(c,k,x,y,r);
  }
  c.restore();
  gleam(c,x,11,7,guide);
  c.save();
  if(g.lock)c.globalAlpha=.48;
  orb(c,k,x,TUNE.spawn,r);
  c.restore();
 }
 for(const b of g.p){
   const hit=fx.find(f=>f.k===b.k&&Math.abs(f.x-b.x)<20&&Math.abs(f.y-b.y)<35);
   const factor=!hit||reduced?1:1+.16*Math.sin(pi*Math.min(1,hit.t/21));
   orb(c,b.k,b.x,b.y,R[b.k]*factor,reduced?0:b.angle);
 }
 for(const e of fx){
  const p=e.t/57;
  c.save();c.globalAlpha=Math.min(1,2-2*p);
  const sparkle="#ffefb1";
  if(!reduced) {
   for(let j=0;j<12;j++){
     const a=tau*j/12,l=R[e.k]*(.78+p*.75)+Math.sin(j*45)*5+14*p;
     gleam(c,e.x+l*Math.cos(a),e.y+l*Math.sin(a),5*(1-p)+1,sparkle);
   }
   if(p<.35)ring(c,sparkle,3*(1-p/.35),e.x,e.y,R[e.k]*(.65+p*1.6));
  }
  c.font="900 19px system-ui";c.textAlign="center";c.lineWidth=4;c.lineJoin="round";
  c.fillStyle="#fff9cf";c.strokeStyle="#362349";
  const txt="+"+e.pts,yy=e.y-R[e.k]-9-(reduced?0:p*30);
  c.strokeText(txt,e.x,yy);c.fillText(txt,e.x,yy);c.restore();
 }

}
