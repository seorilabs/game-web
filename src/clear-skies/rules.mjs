const TUNE = {"width":480,"height":600,"cell":4,"soap":84,"water":88,"sponge":58,"step":9,"done":0.94,"intro":3.6};
const LAYOUTS = [
 {"spots":[[139,212],[345,324]],"leaves":[[377,129,0.48],[79,392,-0.73],[294,493,1.12]]},
 {"spots":[[102,359],[303,188]],"leaves":[[161,118,-0.7],[387,391,0.91],[190,509,-0.25],[218,276,1.67]]},
 {"spots":[[186,282],[382,429]],"leaves":[[103,142,-0.52],[335,207,0.77],[101,414,-1.35],[243,503,1.94],[401,87,0.3]]}
];
const {width:W,height:H,cell:C}=TUNE, COLS=W/C, ROWS=H/C, N=COLS*ROWS;
// A cell holds a bit per spray. CLEAN replaces both bits and stays clean.
const SOAP=1,WATER=2,CLEAN=4;
function create(round){
 const {spots,leaves}=LAYOUTS[round%LAYOUTS.length];
 return {round,grid:new Uint8Array(N),clear:0,spots:spots.map(([x,y])=>({x,y,coat:0,gone:false})),
  leaves:leaves.map(([x,y,angle])=>({x,y,angle,gone:false})),won:false};
}
function progress(g){
 if(g.won) return 100;
 const removed=a=>a.filter(v=>v.gone).length/a.length;
 return Math.min(99,Math.floor(60*g.clear/(N*TUNE.done)+24*removed(g.spots)+16*removed(g.leaves)));
}
function stamp(g,tool,x,y){
 const events=[];
 if(g.won) return events;
 const r=[TUNE.soap,TUNE.water,TUNE.sponge][tool];
 const bit=1<<tool;
 for(let a=Math.max(0,Math.floor((y-r)/C));a<Math.min(ROWS,Math.ceil((y+r)/C));a++){
  const dy=(a+.5)*C-y, reach=Math.sqrt(Math.max(0,r*r-dy*dy));
  const l=Math.max(0,Math.ceil((x-reach)/C-.5)), h=Math.min(COLS-1,Math.floor((x+reach)/C-.5));
  for(let b=l;b<=h;b++){
   const i=a*COLS+b,old=g.grid[i];
   if(old===CLEAN) continue;
   if(tool!==2) g.grid[i]|=bit;
   else if(old){g.grid[i]=CLEAN;g.clear++}
  }
 }
 for(const s of g.spots){
  if(s.gone || (s.x-x)**2+(s.y-y)**2>r*r)continue;
  if(tool!==2) s.coat|=bit;
  else if(s.coat===3){s.gone=true;events.push({type:'pop',spot:s})}
 }
 if(tool===1)for(const l of g.leaves){
  if(!l.gone && (l.x-x)**2+(l.y-y)**2<=r*r){l.gone=true;events.push({type:'slide',spot:l})}
 }
 g.won=g.clear>=N*TUNE.done&&g.spots.every(v=>v.gone)&&g.leaves.every(v=>v.gone);
 return events;
}
// Sample in glass coordinates so sparse pointer events never leave holes.
function stroke(g,tool,from,to){
 const dx=to.x-from.x,dy=to.y-from.y,events=[];
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/TUNE.step));
 for(let i=1;i<=count&&!g.won;i++) events.push(...stamp(g,tool,from.x+dx*i/count,from.y+dy*i/count));
 return events;
}
function finalGuide(g){
 if(g.won||g.clear<N*.68)return null;
 const spots=g.spots.filter(s=>!s.gone);
 const soap=spots.filter(s=>!(s.coat&SOAP));
 if(soap.length)return {step:'soap',marks:soap};
 const leaves=g.leaves.filter(l=>!l.gone);
 if(leaves.length)return {step:'leaves',marks:leaves};
 const water=spots.filter(s=>!(s.coat&WATER));
 if(water.length)return {step:'soak',marks:water};
 if(spots.length)return {step:'scrub',marks:spots};

 // 마른 곳을 그대로 둬도 끝낼 수 있을 때만 스펀지를 권한다.
 let dry=0;
 for(const value of g.grid)if(value===0)dry++;
 const needsWater=N-dry<N*TUNE.done;
 const groups=[];
 for(let y=0;y<ROWS;y+=12)for(let x=0;x<COLS;x+=12){
  let sx=0,sy=0,n=0;
  for(let j=y;j<Math.min(y+12,ROWS);j++)for(let i=x;i<Math.min(x+12,COLS);i++){
   const state=g.grid[j*COLS+i];
   if(state!==CLEAN&&((state===0)===needsWater)){sx+=i;sy+=j;n++}
  }
  if(n)groups.push({x:C*(sx/n+.5),y:C*(sy/n+.5),n});
 }
 const points=[];
 for(const p of groups.sort((a,b)=>b.n-a.n)){
  if(points.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=60))points.push(p);
  if(points.length===5)break;
 }
 return {step:needsWater?'wet':'wipe',marks:points};
}

export { create, stroke, stamp, progress, finalGuide, TUNE, W, H, C, N, COLS, ROWS, SOAP, WATER, CLEAN }
