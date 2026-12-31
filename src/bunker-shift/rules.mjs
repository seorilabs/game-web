// 한 틱은 1/30초다. 배치와 전투 판정은 표시 언어, 프레임 속도와 분리한다.

const TUNE = {
  fps:30,seats:4,cap:20,reward:3,repair:70,boost:120,
  lift:[640,607],sites:[[274,425],[640,353],[1006,425]],
  team:[
    {cost:2,hp:76,range:261,power:7,rate:6,hits:1,speed:182},
    {cost:3,hp:112,range:137,power:9,rate:10,hits:7,speed:154,cos:0.70},
    {cost:4,hp:55,range:495,power:81,rate:47,hits:4,speed:179,width:16}
  ],
  foes:[
    {hp:26,armor:0,speed:93,hit:6,size:1},
    {hp:17,armor:0,speed:157,hit:4,size:.86},
    {hp:194,armor:4,speed:64,hit:13,size:1.58},
    {hp:1220,armor:4,speed:49,hit:25,size:2.3}
  ]
};
const WAVES = [
  {gap:75,lanes:[[6],[22],[6]]},
  {gap:53,lanes:[[15,24],[9],[8]]},
  {gap:64,lanes:[[13],[14],[12,6,4]]},
  {gap:45,lanes:[[21,14,2],[6],[21,14,2]]},
  {gap:41,lanes:[[12,9],[28,5,1,1],[12,9]]},
  {gap:33,lanes:[[19,23],[29,25],[15,22]]},
  {gap:40,lanes:[[18,10,9],[21,15,3],[15,20,4]]},
  {gap:36,lanes:[[22,10,3,1],[40,28,3],[22,10,3,1]]}
];
const DEPLOYMENTS = [
  {wave:0,lift:100,hp:[100,100,100],cash:4,slots:[[0],[0],[0]],field:[[0,375,332],[1,522,256],[0,640,226],[1,758,256],[2,905,332]],kills:0},
  {wave:7,lift:55,hp:[65,88,65],cash:4,slots:[[0,2,1],[1,0,1,0],[0,2,1]],field:[[2,389,396],[1,498,296],[0,640,230],[1,782,296],[2,891,396]],kills:544}
];
const xy=([x,y])=>({x,y}),limit=(n,a,b)=>Math.min(b,Math.max(a,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const count=a=>a.reduce((x,y)=>x+y,0),alive=u=>u.hp>0,field=u=>alive(u)&&u.base<0;
const post=(s,i)=>s.units.filter(u=>u.base===i),booked=(s,i)=>s.units.filter(u=>u.to===i);
function fresh(practice=false){
  const n=practice?1:0, p=DEPLOYMENTS[n];
  const s={phase:"prep",wave:p.wave,t:0,clock:0,firstBreach:null,repairs:0,drill:!!n,lift:p.lift,cash:p.cash,kills:p.kills,units:[],nextId:0,
    spent:false,boost:0,queue:[],next:0,foes:[],bases:TUNE.sites.map(([x,y],i)=>({x,y,hp:p.hp[i]}))};
  p.slots.forEach((a,i)=>a.forEach(k=>spawn(s,k,s.bases[i],i)));
  for(const [k,x,y] of p.field)spawn(s,k,{x,y}).face=-Math.PI/2+Math.sign(x-640)*Math.PI/4;
  return s;
}
function spawn(s,kind,p,base=-1){
  const u={kind,x:p.x,y:p.y,id:++s.nextId,hp:TUNE.team[kind].hp,face:-Math.PI/2,base,wait:0,to:-1,order:"hold",goal:null,target:null,walking:false,flash:0};
  s.units.push(u);return u;
}
function halt(u){u.to=-1;u.order="hold";u.walking=false;u.target=null;u.goal=null;}
function hire(s,k){
  const a=TUNE.team[k];
  if(s.phase!=="prep"||s.units.length>=TUNE.cap||s.cash<a.cost)return null;
  s.cash-=a.cost;
  return spawn(s,k,freePoint(s,{x:640,y:502}));
}
function repair(s,i){
  const b=s.bases[i];
  if(s.phase!=="prep"||!b||b.hp>=100||s.cash<1)return false;
  s.cash--;s.repairs++;b.hp=Math.min(100,b.hp+TUNE.repair);return true;
}
// 건물 바닥을 타원으로 취급한다. 벙커 옆을 돌아서 가고 도착 지점은 구조물과 겹치지 않는다.
const blocks=[...TUNE.sites,TUNE.lift].map(([x,y],i)=>({x,y,r:i<3?92:108}));
function ground(p){
  const q={x:limit(p.x,142,1138),y:limit(p.y,46,656)};
  for(const b of blocks){
    const dx=q.x-b.x,dy=(q.y-b.y)*1.38,r=Math.hypot(dx,dy);
    if(r<b.r){const phi=r?Math.atan2(dy,dx):-Math.PI/2;q.x=b.x+Math.cos(phi)*b.r;q.y=b.y+Math.sin(phi)*b.r/1.38;}
  }
  if(q.y>656){
    const b=blocks[3],dx=Math.sqrt(b.r**2-((656-b.y)*1.38)**2);
    q.y=656;q.x=b.x+(p.x<b.x?-1:1)*dx;
  }
  return q;
}
function freePoint(s,p,ignore=[],others=[]){
  let q=ground(p);
  for(let j=1;j<=120;j++){
    if(!s.units.some(u=>field(u)&&!ignore.includes(u)&&dist(q,u)<46)&&!others.some(m=>dist(q,m)<46))break;
    q=ground({x:p.x+50*Math.ceil(j/7)*Math.cos(j*2.4),y:p.y+45*Math.ceil(j/7)*Math.sin(j*2.4)});
  }
  return q;
}
function move(s,group,p,type="move"){
  const troops=group.filter(field),cols=Math.ceil(Math.sqrt(troops.length)),pts=[];
  troops.sort((a,b)=>a.y-b.y||a.x-b.x);
  troops.forEach((u,j)=>{
    const x=p.x+(j%cols-(Math.min(cols,troops.length-Math.floor(j/cols)*cols)-1)/2)*54;
    const y=p.y+(Math.floor(j/cols)-(Math.ceil(troops.length/cols)-1)/2)*48;
    halt(u);u.order=type;u.goal=freePoint(s,{x,y},troops,pts);pts.push(u.goal);
  });
  return pts;
}
function load(s,group,i){
  if(!s.bases[i]?.hp)return 0;
  let left=TUNE.seats-post(s,i).length-booked(s,i).length,n=0;
  for(const u of group.filter(field).sort((a,b)=>dist(a,s.bases[i])-dist(b,s.bases[i]))){
    if(u.to===i){n++;continue;}
    if(!left)continue;
    halt(u);u.to=i;u.order="enter";u.goal=ground(s.bases[i]);n++;left--;
  }
  return n;
}
function unload(s,group){
  for(const u of group){
    if(u.base<0)continue;
    const b=s.bases[u.base],pt=freePoint(s,{x:b.x,y:b.y+85});
    halt(u);u.base=-1;u.x=pt.x;u.y=pt.y;u.face=-Math.PI/2;
  }
}
function pursue(u,f){if(field(u)){halt(u);u.order="focus";u.target=f;}}
function walk(u,p,d){
  const dx=p.x-u.x,dy=p.y-u.y;
  u.face=Math.atan2(dy,dx);u.walking=true;
  let nx=u.x+Math.cos(u.face)*d,ny=u.y+Math.sin(u.face)*d;
  for(const b of blocks){
    const rx=nx-b.x,ry=(ny-b.y)*1.38;
    if(Math.hypot(rx,ry)>=b.r-3)continue;
    const a=Math.atan2((u.y-b.y)*1.38,u.x-b.x);
    const end=Math.atan2((p.y-b.y)*1.38,p.x-b.x);
    const an=a+(Math.sin(end-a)<0?-1:1)*d/b.r;
    nx=b.x+Math.cos(an)*b.r;ny=b.y+Math.sin(an)*b.r/1.38;
    u.face=Math.atan2(ny-u.y,nx-u.x);
  }
  u.x=nx;u.y=ny;
}
function boost(s){
  if(s.phase!=="fight"||s.spent)return false;
  s.boost=TUNE.boost;s.spent=true;return true;
}
function inbound(wave){
  const out=[],w=WAVES[wave];
  w.lanes.forEach((counts,lane)=>{
    const total=count(counts),order=[];
    counts.forEach((n,k)=>{for(let m=0;m<n;m++)order.push([k,(m+[0.5,0.67,0.24,0.14][k])/n]);});
    order.sort((a,b)=>a[1]-b[1]);
    const packs=Math.min(7,Math.ceil(total/6));
    order.forEach(([kind],j)=>{
      const g=TUNE.foes[kind],pack=Math.floor(j*packs/total),seed=j*67+lane*73+wave*89;
      const x=TUNE.sites[lane][0]+((seed*17)%215-107),y=-22-(seed*37%42);
      out.push({kind,lane,x,y,born:pack*w.gap+(j%3)*4,hp:g.hp,angle:(seed*31%270-135)/95,seed,face:Math.PI/2,cd:5,flash:0});
    });
  });
  return out.sort((a,b)=>a.born-b.born);
}
function start(s){
  if(s.phase!=="prep")return false;
  s.phase="fight";s.t=0;s.spent=false;s.next=0;s.queue=inbound(s.wave);s.foes=[];
  return true;
}
function aim(s,u,range){
  if(u.target&&alive(u.target))return dist(u,u.target)<=range?u.target:null;
  let best=Infinity,f=null;
  for(const e of s.foes){
    if(e.hp<=0||e.y<7)continue;
    const d=dist(e,u);
    if(d>range)continue;
    const v=d-(u.kind===2&&e.kind>=2?e.kind*1000:0);
    if(v<best){f=e;best=v;}
  }
  return f;
}
function fire(s,u,foe,range,effect){
  const k=u.kind,a=TUNE.team[k];
  u.wait=a.rate;
  const cx=Math.cos(u.face),cy=Math.sin(u.face);
  let n=0;
  function damage(f){
    const p=k===2?a.power:Math.max(1,a.power-TUNE.foes[f.kind].armor);
    f.hp-=p;f.flash=3;n++;
    if(f.hp<=0){s.kills++;effect("burst",f.x,f.y,f.kind);}
  }
  damage(foe);
  if(k!==0)for(const f of s.foes){
    if(n>=a.hits)break;
    if(f===foe||f.hp<=0||f.y<7)continue;
    const dx=f.x-u.x,dy=f.y-u.y,d=Math.hypot(dx,dy),dot=dx*cx+dy*cy;
    if(d<=range&&dot>0&&(k===1?dot>=a.cos*d:Math.abs(dx*cy-dy*cx)<=a.width))damage(f);
  }
  effect("shot",u.x,u.y,k,u.face,k===0?dist(u,foe):range,u.base);
}
function orders(s,u,effect){
  if(!alive(u))return;
  if(u.flash)u.flash--;
  u.walking=false;
  if(u.wait>0)u.wait-=s.boost?2:1;
  if(u.target&&!alive(u.target))halt(u);
  const a=TUNE.team[u.kind],range=a.range+(u.base<0?0:70);
  if(s.phase==="fight"&&u.order!=="move"&&u.order!=="enter"){
    const e=aim(s,u,range);
    if(e){
      u.face=Math.atan2(e.y-u.y,e.x-u.x);
      if(u.wait<=0)fire(s,u,e,range,effect);
      return;
    }
  }
  const p=u.target||u.goal;
  if(!p)return;
  const b=s.bases[u.to];
  if(u.to>=0&&(!b||!b.hp)){halt(u);return;}
  const d=a.speed/TUNE.fps;
  if(b&&Math.hypot(u.x-b.x,(u.y-b.y)*1.38)<=blocks[u.to].r+10){u.base=u.to;u.x=b.x;u.y=b.y;halt(u);effect("enter",u.x,u.y);return;}
  if(dist(u,p)<=d){u.x=p.x;u.y=p.y;halt(u);return;}
  walk(u,p,d);
}
function swarm(s,f,effect){
  const g=TUNE.foes[f.kind],b=s.bases[f.lane];
  if(f.flash)f.flash--;
  let prey=null,close=103;
  for(const u of s.units)if(field(u)){
    const d=dist(u,f);if(d<close){prey=u;close=d;}
  }
  const p=prey||(b.hp?b:xy(TUNE.lift)),r=prey?13+g.size*9:(b.hp?64:83)+g.size*8+f.seed%17;
  const x=p.x+Math.sin(f.angle)*r,y=p.y-Math.cos(f.angle)*r*.77;
  const dx=x-f.x,dy=y-f.y,d=Math.hypot(dx,dy);
  f.walking=d>4;
  if(f.walking){
    const v=Math.min(1,g.speed/(TUNE.fps*d));
    f.x+=dx*v+Math.sin(f.seed+s.t*.13)*Math.min(.45,d/100);f.y+=dy*v;
    f.face=Math.atan2(dy,dx);
  }else if(--f.cd<=0){
    f.face=Math.atan2(p.y-f.y,p.x-f.x);f.cd=24;
    if(prey){
      prey.hp=Math.max(0,prey.hp-g.hit);prey.flash=4;
      if(!prey.hp){halt(prey);effect("down",prey.x,prey.y);}
    }else if(b.hp){
      b.hp=Math.max(0,b.hp-g.hit);
      if(!b.hp){
        s.firstBreach ??= f.lane;
        unload(s,post(s,f.lane));booked(s,f.lane).forEach(halt);
        effect("wreck",b.x,b.y,f.lane);
      }
    }else s.lift=Math.max(0,s.lift-g.hit);
    effect("hit",x,y);
  }
}
function step(s,effect=()=>{}){
  if(s.phase!=="fight"&&s.phase!=="prep")return;
  s.clock++;
  if(s.phase==="fight"){
    while(s.next<s.queue.length&&s.queue[s.next].born<=s.t)s.foes.push(s.queue[s.next++]);
    s.t++;
    for(const f of s.foes){
      swarm(s,f,effect);
      if(!s.lift){s.phase="lost";return;}
    }
  }
  for(const u of s.units)orders(s,u,effect);
  if(s.phase!=="fight")return;
  if(s.boost)s.boost--;
  s.foes=s.foes.filter(alive);
  if(s.next===s.queue.length&&!s.foes.length){
    if(s.wave===WAVES.length-1){s.phase="won";return;}
    s.cash+=TUNE.reward;s.wave++;s.phase="prep";s.spent=false;s.boost=0;
    for(const u of s.units){
      if(!alive(u))Object.assign(u,freePoint(s,{x:640,y:500}));
      u.hp=TUNE.team[u.kind].hp;u.wait=0;u.flash=0;
      if(u.target)halt(u);
    }
  }
}
function priority(s,i){
  let target=null;
  for(const f of s.foes){
    if(f.lane!==i||!alive(f)||f.y<7)continue;
    if(!target||target.kind<f.kind||target.kind===f.kind&&f.y>target.y)target=f;
  }
  return target;
}

export { TUNE, WAVES, fresh, xy, limit, dist, count, alive, field, post, booked, halt, hire, repair, move, load, unload, pursue, boost, start, step, priority }
