import {language,t} from '../../assets/language.mjs'
import {box} from '../../assets/stats.mjs'
import {create,stroke,progress,finalGuide,TUNE,W,H,C,N,COLS,ROWS,SOAP,WATER,CLEAN} from './rules.mjs'

const $=q=>document.querySelector(q),canvas=$('#glass'), ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const info=$('#info');
const pickers=[...document.querySelectorAll('[data-tool]')];
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, clamp=(x,high=1)=>Math.max(0,Math.min(x,high));
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
const haze=mk(),tiny=mk(65,81),mask=mk(COLS,ROWS),smudges=mk(),film=mk(),tint=mk(COLS,ROWS);
const pixel=mask.createImageData(COLS,ROWS),paint=tint.createImageData(COLS,ROWS);
let seed=1728;
const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
const art=new Image();
const asset=file=>new URL('../../assets/clear-skies/'+file,import.meta.url).href;
const dropAudio=['tap','pop'].map(k=>new Audio(asset(k+'.wav')));
const soundKey='seori:clear-skies:v1';
let muted=false,hasInput=false,lastPop=-1;
try {muted=localStorage.getItem(soundKey)==='true'} catch { /* Storage is optional. */ }
$('#mute').setAttribute('aria-pressed',String(muted));
function play(k=0,rate=1,volume=.32){
 if(muted||!hasInput||document.hidden)return;
 const a=dropAudio[k];
 a.volume=volume;a.playbackRate=rate;a.currentTime=0;
 a.play().catch(()=>{});
}
function ellipse(c,x,y,rx,ry,fill,angle=0){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill();
}
function draw(path,fill,stroke,width=2){
 const p=new Path2D(path);
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p)}
}
function glint(x,y,r,color='#fffce3'){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);
 draw('M0-1 Q.08-.07 .82 0 Q.08.08 0 1 Q-.08.08-.82 0 Q-.08-.08 0-1',color);ctx.restore();
}
function bubble(c,x,y,r,wet){
 const color=wet?'#6ab8ee':'#ff96c2';
 const grd=c.createRadialGradient(x-r*.25,y-r*.32,r*.18,x,y,r);
 grd.addColorStop(0,'#ffffff33');grd.addColorStop(.68,wet?'#92ecff50':'#fffcf8a8');grd.addColorStop(.9,color+'cc');grd.addColorStop(1,'#fffffff7');
 ellipse(c,x,y,r,r,grd);
 ellipse(c,x-r*.29,y-r*.44,r*.32,r*.16,'white',-.55);
}
function bead(c,x,y,r){
 ellipse(c,x+.7,y+1.6,r,r*1.15,'#14467872');
 ellipse(c,x,y,r,r*1.2,'#80ecffb8');
 ellipse(c,x-r*.28,y-r*.44,.36*r,.29*r,'#ffffffee');
}
const beads=Array.from({length:1450},()=>{const x=rand()*W,y=rand()*H;return {x,y,i:Math.floor(y/C)*COLS+Math.floor(x/C),r:rand()**2*9+2}});
function makeDust(){
 tiny.drawImage(art,0,0,65,81);
 haze.imageSmoothingEnabled=true;haze.drawImage(tiny.canvas,0,0,W,H);
 haze.fillStyle='#b99e77a3';haze.fillRect(0,0,W,H);
 for(let i=0;i<130;i++){
  const x=rand()*W,y=rand()*H,r=rand()*58+22;
  const stain=haze.createRadialGradient(x,y,0,x,y,r);
  stain.addColorStop(0,i%4?'#76513563':'#ffe9bc65');stain.addColorStop(1,'#ae795400');
  ellipse(haze,x,y,r,r,stain);
 }
 for(let i=0;i<20500;i++){
  const x=rand()*W,y=rand()*H,r=rand()**8*1.8+.35;
  ellipse(haze,x,y,r,r*(.55+rand()),i%4?'#58381836':'#fffbda63',rand());
 }
 for(let j=0;j<22;j++){
  const x=rand()*W,y=rand()*H;
  for(let i=0;i<48;i++){
   const dx=rand()-.5,dy=rand()-.5;
   ellipse(haze,x+dx*dx*dx*380,y+dy*dy*dy*270,rand()*3+.6,rand()*2+1,i%4?'#71492670':'#e7cca696',-1);
  }
  haze.strokeStyle='#5d381c24';haze.lineWidth=rand()*2+1;haze.beginPath();haze.moveTo(x,y);haze.quadraticCurveTo(x+2,y+16,x-1,y+rand()*55);haze.stroke();
 }
}
function updateFilm(){
 for(let i=0,j=0;i<N;i++,j+=4){
  const v=g.grid[i];
  pixel.data[j+3]=v===CLEAN?0:255;
  paint.data[j]=v===1?255:120;paint.data[j+1]=v===1?210:230;paint.data[j+2]=v===1?226:255;
  paint.data[j+3]=v===3?116:v===1?94:v===2?76:0;
 }
 mask.putImageData(pixel,0,0);tint.putImageData(paint,0,0);
 smudges.globalCompositeOperation='copy';smudges.drawImage(haze.canvas,0,0);
 smudges.globalCompositeOperation='destination-in';smudges.drawImage(mask.canvas,0,0,W,H);
 film.clearRect(0,0,W,H);film.drawImage(tint.canvas,0,0,W,H);
 for(const b of beads){
  const state=g.grid[b.i];
  if(state&SOAP)bubble(film,b.x,b.y,b.r*(state===3?1.22:1),state===3);
  else if(state===WATER)bead(film,b.x,b.y,b.r*.6);
 }
 needFilm=false;
}
function leaf(l,x,y,angle,size=1){
 const colors=[['#fcac26','#e55621','#873719'],['#fff582','#eca21e','#955420'],['#fd8854','#c72e34','#812131']];
 const [bright,deep,line]=colors[g.leaves.indexOf(l)%3];
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
 ctx.shadowColor='#402011aa';ctx.shadowBlur=9;ctx.shadowOffsetY=5;
 const gradient=ctx.createLinearGradient(-17,-33,6,26);gradient.addColorStop(0,bright);gradient.addColorStop(1,deep);
 if(g.leaves.indexOf(l)%2===0){
  draw('M0 31 Q-8 22-26 26 L-20 16 L-43 4 L-32 0 L-38-16 L-16-9 L-19-27 L-10-22 L0-47 L10-23 L17-27 L14-5 L35-15 L32 0 L42 5 L21 16 L24 25 Q10 22 0 31Z',gradient,line,2);
  ctx.shadowColor='transparent';
  draw('M0 22 L-30 3 M0 14 L-11-11 M0 7 L13-9 M0 21 L30 3',null,line+'b2',1.8);
 }else{
  draw('M0 33 C-34 21-41-17 3-48 Q55-1 0 33Z',gradient,line,2);ctx.shadowColor='transparent';
  draw('M0-11 L-16-20 M1-2 L18-17 M1 5 L-23-6 M0 14 L21 0 M0 20 L-15 11',null,line+'aa',2);
 }
 draw('M-4 45Q5 20 0-35',null,line,3.2);draw('M-3 40Q3 20-1-25',null,'#ffeda3',1.5);
 ctx.restore();
}
function splat(s,scale=1,drip=1,old=false){
 const coat=old?0:s.coat;
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(scale,scale);
 ctx.shadowColor='#462e2999';ctx.shadowBlur=7;ctx.shadowOffsetY=4;
 draw('M-22-8 C-51-29-31-35-14-20 Q-8-23-10-34 C-13-50 2-46 1-35 Q1-16 14-24 C34-40 42-24 25-17 Q16-7 30-7 C57-13 55 6 33 3 Q19 4 28 15 C45 32 31 40 16 25 Q10 21 9 34 C8 48-4 45-5 31 Q-9 16-23 26 C-42 38-43 18-31 16 Q-17 8-37 7 C-61 8-57-10-40-7 Q-24-1-22-8Z','#fffbed','#a58768',1.8);
 ctx.shadowColor='transparent';
 ellipse(ctx,1,28+drip*15,4,9+drip*15,'#fffbed');
 ellipse(ctx,1,34+drip*30,5,7,'#fffbed');
 for(const [x,y,r] of [[-35,-36,4],[-24,-43,2],[24,40,3],[41,-23,4],[-48,18,3],[52,9,2]]){
  ellipse(ctx,x,y,r,r*1.28,'#fbfaed');
 }
 draw('M-17 4Q-23-8-10-10Q-11-23 4-16Q13-18 13-9C31-3 14 18 3 16Q-14 21-17 4Z','#84705b','#645344',2);
 ellipse(ctx,-5,-8,6,3,'#b4a48c',-.7);
 if(coat&SOAP)for(let i=0;i<9;i++)bubble(ctx,cos(i*2.1)*25,sin(i*2.1)*24,5+i*.8,coat===3);
 if(coat&WATER)for(let i=0;i<7;i++)bead(ctx,cos(i*2.5)*19,10+sin(i*2.5)*19,5);
 if(coat===3){
  glint(22,-24,20,'#956f35');
  glint(22,-24,16);
  glint(36,-12,8);
 }
 ctx.restore();
}
function gull(x,y,t,perched=false){
 ctx.save();ctx.translate(x,y);ctx.scale(perched ? .78 : 1,perched ? .78 : 1);
 const ink='#384459',white='#fffcf1',tip='#ed8534';
 const wing=sin(t*13),lift=wing*24;
 ctx.rotate(perched?0:sin(t*6)*.07);
 if(!perched)draw('M-6 -4 Q-6 '+(-44+lift)+' 25 '+(-53+lift)+' Q17 '+(-26+lift)+' 25 2Z','#ccddea',ink,2.3);
 draw('M-26-4 L-64-12 L-54-2 L-62 6 L-31 12Z','#dce3ea',ink,2.4);
 draw(perched?'M-9 17v13l8 2M9 16v13l10 3':'M-11 17l-7 8-9-1 M-1 17l-7 9-6 0',null,tip,5);
 draw('M-42 1 Q-32-12 3-12C4-43 44-45 44-19Q45 8 25 16Q-10 33-42 1Z',white,ink,2.8);
 draw('M39-21 Q56-23 63-14 Q53-9 38-12Z','#ffa93c',ink,2.2);
 ellipse(ctx,29,-21,4.5,5.7,ink);ellipse(ctx,30,-23,1.7,1.7,'white');
 ellipse(ctx,22,-10,7,3,'#ffac88');
 ctx.save();ctx.translate(-6,0);
 if(perched)ctx.rotate(-.32);else ctx.rotate(.73-.90*wing);
 ctx.scale(1,perched ? .6 : 1);
 draw('M16 7Q7-27-57-20L-47-9Q-52 0-39 3Q-36 13-27 10Q-11 20 16 7Z','#bacfdf',ink,2.6);
 draw('M-57-19L-48-9 Q-50 0-39 2 L-33-7 -21-16Z','#485574');
 draw('M-25-7Q-15-12 1-1',null,'#f2f9fc',4);
 ctx.restore();ctx.restore();
}
function opening(){
 const t=age, flight=(t-.1)/2.7;
 const bx=-90+flight*680,by=91+sin(flight*TAU)*20;
 if(flight>=0&&flight<=1)gull(bx,by,t);
 for(const s of g.spots){
  const p=(s.x+90+19)/680,drop=t-.1-p*2.7;
  if(drop<0)continue;
  if(drop<.46){
   const y0=91+sin(p*TAU)*20+18;
   const y=y0+(s.y-y0)*(drop/.46)**2;
   ellipse(ctx,s.x,y,8+drop*5,10+drop*10,'#fff9dc');ellipse(ctx,s.x,y+1,5,7,'#776558');
  }else{
   const a=drop-.46;
   splat(s,a<.16?.24+Math.sin(a*12)*.82:1,clamp(a*1.1));
  }
 }
 g.leaves.forEach((l,i)=>{
  const u=clamp((t-1.17-i*.21)/1.25);
  if(!u)return;
  const from=i%2?-50:530,v=(1-u)**2;
  leaf(l,l.x+(from-l.x)*v+sin(u*TAU)*65*(1-u),l.y*(1-v)-60*v+sin(u*PI*3)*30,l.angle+v*8+sin(u*TAU)*.4,.8+.2*u);
 });
 const dust=clamp((age-1.38)/1.96);
 if(dust>0&&dust<1){
  for(let i=0;i<116;i++){
   const x=(i*332.6+t*244)%650-70,y=(i*13.13+sin(t*3+i)*52+t*68)%640;
   ellipse(ctx,x,y,2+i%4,1+i%4,'#ead7a669',.5);
  }
 }
}
const effects=[];
function waterTrails(){
 if(reduced.matches)return;
 for(let i=0;i<36;i++){
  const x=12+(i*149.3)%455, y=30+(i*83.1)%492;
  const cycle=(age*.64+i*.347)%1;
  if(cycle>.86)continue;
  const length=54*cycle*cycle;
  const wet=yy=>g.grid[Math.floor(yy/C)*COLS+Math.floor(x/C)]&WATER;
  if(!wet(y)||!wet(y+length)||!wet(y+length*.5))continue;
  ctx.save();ctx.globalAlpha=sin(cycle/.86*PI)*.95;
  ctx.strokeStyle='#b8f1ffad';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+1.6,y+length*.45,x,y+length);ctx.stroke();
  bead(ctx,x,y+length,3.7);ctx.restore();
 }
}
function emit(kind,x,y,num){
 if(reduced.matches)return;
 for(let i=0;i<num;i++){
  const a=Math.random()*TAU, speed=25+Math.random()*(kind==='drop'?160:105);
  effects.push({kind,x,y,vx:cos(a)*speed,vy:sin(a)*speed-55,t:age,duration:.24+Math.random()*.39,r:3+Math.random()*7});
 }
 if(effects.length>180)effects.splice(0,effects.length-180);
}
function drawFx(){
 for(let j=effects.length-1;j>=0;j--){
  const f=effects[j],dt=age-f.t,k=dt/f.duration;
  if(k>=1){effects.splice(j,1);continue}
  ctx.save();ctx.globalAlpha=clamp((1-k)*2);
  const x=f.x+dt*f.vx,y=f.y+dt*f.vy;
  if(f.kind==='slide')leaf(f.leaf,x,y+940*k*k,f.leaf.angle+k*3,1-.2*k);
  if(f.kind==='drop')bead(ctx,x,y+330*dt*dt,f.r*.7);
  if(f.kind==='foam')bubble(ctx,x,y,f.r*(1+k*.4),false);
  if(f.kind==='star')glint(x,y,f.r*1.8*sin(PI*k));
  ctx.restore();
 }
}
function cursor(p){
 ctx.save();ctx.translate(p.x,p.y);
 if(keyCursor){
  ctx.strokeStyle='#153947';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,19,0,TAU);ctx.stroke();
  ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
 }
 if(tool===2){
  ctx.rotate(Math.max(-.42,Math.min(.42,tilt))-.15);
  ctx.scale(active!==null ? .91 : 1,active!==null ? .91 : 1);
  const pad=(y,h,c,line)=>{
   ctx.beginPath();ctx.roundRect(-53,y,106,h,19);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=3;ctx.stroke();
  };
  pad(-19,64,'#23867c','#194f59');
  const yellow=ctx.createLinearGradient(-30,-39,0,31);yellow.addColorStop(0,'#fff68a');yellow.addColorStop(.8,'#ffc92d');yellow.addColorStop(1,'#eba333');
  pad(-36,64,yellow,'#7c5224');
  for(const [x,y,r] of [[-32,7,8],[-17,-13,5],[-1,14,4],[18,-9,8],[32,11,5],[36,-21,4],[-39,-15,3],[0,-24,2]]){
   ellipse(ctx,x,y,r,r,'#cc832e');ellipse(ctx,x,y+2,r-1,r-1,'#e6a134');
  }
  draw('M-43-22Q-39-30-22-29',null,'#fffedf',5);
 }else {
  ctx.lineWidth=2.5;ctx.strokeStyle='#ffffffde';ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.stroke();
  ellipse(ctx,0,0,4,4,tool===0?'#ffaaca':'#45c6f7');
  if(p.x>350)ctx.scale(-1,1);
  if(p.y>H-83)ctx.rotate(-1.37);
  if(!reduced.matches&&(active!==null||holding))for(let i=0;i<5;i++){
   const k=(i/5+age*3)%1;
   const x=35-k*31,y=35-k*(17+6*i);
   if(tool===0)bubble(ctx,x,y,4+k*3,false);else bead(ctx,x,y,3);
  }
  ctx.translate(37,33);ctx.rotate(.38);
  draw('M1-4H34Q49-4 51 10H30L27 24H15L13 7H1Z',tool===0?'#ffadc7':'#7de8f6','#274461',2.5);
  draw('M8 8Q6 19 0 21Q14 25 16 8Z','#ffac52','#274461');
  draw('M11 21H30L41 36V55Q41 62 31 62H2Q-6 62-6 52Z',tool===0?'#ee769c':'#2eaedf','#274461',3);
  draw('M0-5H7V8H0Z M10 19H32V25H10Z','#ffc75d','#274461');
  ellipse(ctx,18,43,10,10,'#fff7de');ellipse(ctx,15,41,5,5,tool===0?'#f892b7':'#64c6fc');
 }
 ctx.restore();
}
let g,tool=0,age=0,ready=false,before=false,intro=true,needFilm=true,wonAt=0;
let redraw=false,active=null,point=null,keyCursor=false,holding=false,tilt=0,changed=false,last=0;
let hasWater=false,guide=null,marks=[],hintUntil=0,lastHint='',hintTime=0;
const keyPoint={x:W/2,y:H/2};
function percent(p){
 $('.meter').setAttribute('aria-valuenow',p);
 $('#percent').textContent=p+'%';$('#fill').style.width=p+'%';
}
function hint(s){
 if(lastHint!==s){$('#hint').textContent=s;lastHint=s}
}
function updateHint(){
 if(intro){hint(age<1.1?t('갈매기가 다가와요!','Here comes a seagull!'):age<2.25?t('앗, 새똥이 떨어졌어요!','Oops! Bird droppings!'):t('바람에 낙엽과 먼지도 붙었어요','The wind blew in leaves and dust.'));return}
 if(g.won){hint(before?t('닦기 전에는 이랬어요','Here’s how it looked before.'):t('반짝반짝! 창문이 맑아졌어요','Sparkling clean!'));return}
 if(age<hintUntil)return;
 if(guide){
  const steps={soap:t('새똥에 비누를 뿌려요','Spray soap on the droppings.'),leaves:t('낙엽에 물을 뿌려요','Spray water on the leaves.'),soak:t('새똥에 물도 뿌려요','Add water to the droppings.'),scrub:t('스펀지로 새똥을 문질러요','Scrub the droppings with the sponge.'),
   wet:t('반짝이는 곳에 물을 뿌려요','Spray water inside the rings.'),wipe:t('반짝이는 곳을 스펀지로 닦아요','Wipe inside the rings with the sponge.')};
  hint(steps[guide.step]);return;
 }
 const dirty=g.spots.filter(s=>!s.gone);
 const soap=dirty.some(s=>!(s.coat&SOAP)),water=dirty.some(s=>!(s.coat&WATER)),leaves=g.leaves.some(l=>!l.gone);
 const damp=g.grid.some(n=>n>0&&n<CLEAN);
 if(tool===0&&soap)hint(t('새똥에 비누를 뿌려요','Spray soap on the droppings.'));
 else if(tool===2&&damp)hint(t('스펀지로 젖은 곳을 문질러요','Wipe wet areas with the sponge.'));
 else if(leaves)hint(tool===1?t('낙엽에 물을 뿌려 떨어뜨려요','Wash off the leaves with water.'):t('이제 창 전체에 물을 뿌려요','Now spray water all over the glass.'));
 else if(water)hint(t('새똥에도 물을 뿌려요','Spray water on the droppings too.'));
 else if(soap)hint(t('새똥엔 비누도 필요해요','The droppings need soap too.'));
 else if(dirty.length&&!damp)hint(t('스펀지로 새똥을 문질러요','Scrub the droppings with the sponge.'));
 else if(!damp)hint(t('남은 먼지에 물을 뿌려요','Spray water on the remaining dust.'));
 else hint(t('스펀지로 젖은 곳을 문질러요','Wipe wet areas with the sponge.'));
}
function drawAll(){
 if(!ready)return;
 redraw=false;
 ctx.setTransform(2,0,0,2,0,0);ctx.lineCap='round';ctx.lineJoin='round';
 ctx.drawImage(art,0,0,W,H);
 if(needFilm)updateFilm();
 if(intro){
  ctx.globalAlpha=clamp((age-1.18)/2.16);ctx.drawImage(haze.canvas,0,0);ctx.globalAlpha=1;
  opening();
 }else if(before||!g.won){
  ctx.drawImage(before?haze.canvas:smudges.canvas,0,0);
  if(!before){
   ctx.drawImage(film.canvas,0,0);
   if(hasWater)waterTrails();
  }
  // Each stain has its own foam. Keep its outline visible above the mist.
  for(const s of g.spots)if(before||!s.gone)splat(s,1,1,before);
  for(const l of g.leaves)if(before||!l.gone)leaf(l,l.x,l.y,l.angle);
  if(!before){
   for(const p of marks){
    ctx.beginPath();ctx.arc(p.x,p.y,23+(reduced.matches?0:3*sin(age*5)),0,TAU);
    ctx.lineWidth=5;ctx.strokeStyle='#664534a1';ctx.stroke();ctx.strokeStyle='#fff3ac';ctx.lineWidth=2.6;ctx.stroke();glint(p.x+16,p.y-18,9);
   }
  }
 }else{
  const dt=age-wonAt;
  if(!reduced.matches&&dt<1.2){
   const x=dt*(W+460)-240;
   const beam=ctx.createLinearGradient(x-128,0,x+65,80);
   beam.addColorStop(0,'#fff0');beam.addColorStop(.55,'#fffee979');beam.addColorStop(1,'#fff0');
   ctx.fillStyle=beam;ctx.fillRect(0,0,W,H);
  }
  if(!reduced.matches)for(let i=0;i<14;i++){
   const v=sin(dt*3.6+i*19.82);
   if(v>.59)glint((i*137)%420+30,(i*209)%525+33,(v-.59)*41);
  }
  if(dt>.5||reduced.matches)gull(reduced.matches?398:398+160*(1-clamp((dt-.5)/.75))**2,574,0,true);
 }
 if(!before)drawFx();
 if(point&&!intro&&!g.won)cursor(point);
}
function tick(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(!document.hidden&&!info.open&&$('#replay').hidden&&ready){
  age+=dt;
  if(intro&&age>=TUNE.intro)skip();
  if(intro||age>=hintTime){updateHint();hintTime=age+.25}
  const moving=!before&&!reduced.matches&&(marks.length||hasWater||g.won||holding||active!==null);
  if(intro||needFilm||redraw||moving||(!before&&effects.length))drawAll();
 }
 requestAnimationFrame(tick);
}
function end(){
 if(active!==null&&canvas.hasPointerCapture(active))canvas.releasePointerCapture(active);
 active=null;point=null;holding=false;keyCursor=false;tilt=0;canvas.classList.remove('hover');redraw=true;
}
function select(n){
 if(!ready||g.won)return;
 if(intro)skip();
 end();tool=n;hintUntil=0;
 pickers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 updateHint();
}
function start(round){
 age=0;g=create(round);needFilm=true;hasWater=false;intro=!reduced.matches;changed=false;end();tool=0;
 hintTime=hintUntil=wonAt=0;lastPop=-1;guide=null;marks=[];effects.length=0;before=false;
 keyPoint.x=W/2;keyPoint.y=H/2;
 $('#skip').hidden=!intro;$('#tools').hidden=false;$('#finish').hidden=true;
 $('#compare').textContent=t('청소 전 보기','Show before');$('#compare').setAttribute('aria-pressed','false');
 pickers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)));
 percent(0);updateHint();drawAll();
}
function skip(){
 intro=false;age=Math.max(age,TUNE.intro);$('#skip').hidden=true;needFilm=true;updateHint();
}
function win(){
 const keyFocus=keyCursor;
 wonAt=age;marks=[];end();
 $('#tools').hidden=true;$('#finish').hidden=false;
 if(!reduced.matches){
  for(let j=0;j<7;j++) emit('star',65+j*56,100+Math.random()*350,9);
 }
 play(1,1.2);updateHint();
 if(keyFocus)$('#compare').focus({preventScroll:true});
}
function apply(p,initial){
 if(!ready||info.open||g.won||!$('#replay').hidden)return;
 if(intro)skip();
 const from=initial?p:point;
 const old=g.clear;
 const events=stroke(g,tool,from,p);
 if(tool===1)hasWater=true;
 if(events.length||old!==g.clear)hintUntil=0;
 changed=true;needFilm=true;tilt=(p.x-from.x)/40;
 point=p;
 for(const event of events){
  const l=event.spot;
  if(event.type==='slide'&&!reduced.matches)effects.push({kind:'slide',leaf:l,t:age,duration:.71,x:l.x,y:l.y,vx:l.x<240?-61:61,vy:-45});
  emit('star',l.x,l.y,10);
 }
 if(events.length||age-lastPop>.19&&initial){play(1,[1.38,1.06,.82][tool],.18);lastPop=age}
 if(tool<2)emit(tool===0?'foam':'drop',p.x,p.y,initial?11:4);
 else if(g.clear!==old)emit('foam',p.x,p.y,3);
 if(tool===2&&g.clear<N*.68){
  const nearby=g.spots.find(s=>!s.gone&&s.coat!==3&&Math.hypot(p.x-s.x,p.y-s.y)<TUNE.sponge);
  if(nearby||g.clear===old&&g.grid[Math.min(ROWS-1,Math.floor(p.y/C))*COLS+Math.min(COLS-1,Math.floor(p.x/C))]===0){
   hintUntil=age+1.15;
   hint(nearby?nearby.coat&SOAP?t('새똥에 물도 뿌려요','Add water to the droppings.'):t('새똥에 비누를 뿌려요','Spray soap on the droppings.'):t('마른 곳은 물로 먼저 적셔요','Wet dry areas with water first.'));
  }
 }
 guide=finalGuide(g);marks=guide?.marks||[];percent(progress(g));
 if(g.won)win();
 else if(initial||events.length>0||g.clear!==old)updateHint();
}
function position(e){
 const r=canvas.getBoundingClientRect();
 return {x:clamp((e.clientX-r.left)*W/r.width,W),y:clamp((e.clientY-r.top)*H/r.height,H)};
}
canvas.onpointerdown=e=>{
 if(!ready||g.won||!e.isPrimary||e.button!==0||active!==null)return;
 hasInput=true;keyCursor=holding=false;active=e.pointerId;canvas.setPointerCapture(active);
 canvas.classList.add('hover');apply(position(e),true);
};
canvas.onpointermove=e=>{
 if(!e.isPrimary||!ready||g.won||!$('#replay').hidden)return;
 if(active===e.pointerId)apply(position(e),false);
 else if(active===null&&e.pointerType==='mouse'&&!intro&&!e.buttons){
  point=position(e);redraw=true;keyCursor=holding=false;canvas.classList.add('hover');
 }
};
canvas.onpointerup=e=>{
 if(e.pointerId!==active)return;
 const to=position(e);
 if(point&&(point.x!==to.x||point.y!==to.y))apply(to,false);
 end();
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(active===e.pointerId)end()};
canvas.onpointerleave=()=>{if(active===null&&!keyCursor)end()};
window.addEventListener('blur',end);window.addEventListener('resize',end);
document.addEventListener('visibilitychange',end);
reduced.addEventListener('change',()=>{
 if(reduced.matches&&ready&&intro)skip();
 effects.length=0;redraw=true;
});
canvas.oncontextmenu=e=>e.preventDefault();
function toggleReset(open){
 end();
 $('#replay').hidden=!open;
 for(const selector of ['nav','header','#tools','#glass'])$(selector).inert=open;
 $(open?'#cancel':'#reset').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||info.open)return;
 hasInput=true;
 switch(b.id){
 case 'mute':
  muted=!muted;
  for(const a of dropAudio)if(muted)a.pause();
  $('#mute').setAttribute('aria-pressed',String(muted));
  try {localStorage.setItem(soundKey,String(muted))} catch { /* Session only. */ }
  break;
 case 'help':end();info.showModal();info.scrollTop=0;break;
 case 'retry':loadScene();break;
 case 'reset':
  if(!ready)return;
  if(changed&&!g.won)toggleReset(true);
  else start(g.round);
  break;
 case 'yes':toggleReset(false);start(g.round);break;
 case 'cancel':toggleReset(false);break;
 case 'skip':skip();break;
 case 'next':start(g.round+1);canvas.focus({preventScroll:true});break;
 case 'compare':
  before=!before;percent(before?0:100);redraw=true;$('#compare').setAttribute('aria-pressed',String(before));
  $('#compare').textContent=before?t('청소 후 보기','Show after'):t('청소 전 보기','Show before');updateHint();break;
 default:if(b.dataset.tool!==undefined)select(Number(b.dataset.tool));
 }
 play();
});
document.addEventListener('keydown',e=>{
 if(!ready||info.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(!$('#replay').hidden){
  if(e.key==='Escape')toggleReset(false);
  if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('#yes')?$('#cancel'):$('#yes')).focus({preventScroll:true})}
  return;
 }
 if(g.won){
  // WebKit can skip buttons when tabbing. Keep a way through the result with either keyboard setting.
  if(document.activeElement===$('#compare')&&e.key==='Tab'&&!e.shiftKey){
   e.preventDefault();$('#next').focus({preventScroll:true});
  }else if(document.activeElement===$('#next')&&e.key==='Tab'&&e.shiftKey){
   e.preventDefault();$('#compare').focus({preventScroll:true});
  }
  return;
 }
 if(active!==null)return;
 if(e.key==='Escape'&&intro){skip();return}
 const nav={ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]};
 if(!nav[e.key]&&!['1','2','3',' '].includes(e.key))return;
 if(e.key===' '&&(e.repeat||document.activeElement?.tagName==='BUTTON'))return;
 e.preventDefault();hasInput=true;redraw=true;
 if(/^[1-3]$/.test(e.key)){select(Number(e.key)-1);play()}
 if(intro)skip();
 if(!keyCursor){keyCursor=true;point={...keyPoint};canvas.focus({preventScroll:true})}
 if(nav[e.key]){
  const [x,y]=nav[e.key];keyPoint.x=clamp(keyPoint.x+x,W);keyPoint.y=clamp(keyPoint.y+y,H);
  if(holding)apply({...keyPoint},false);else point={...keyPoint};
 }else if(e.key===' '&&!holding){holding=true;apply({...keyPoint},true)}
});
document.addEventListener('keyup',e=>{if(e.key===' ')holding=false});
canvas.onblur=()=>{if(keyCursor)end()};

$('#privacy').append(box);
$('#license').onclick=async()=>{
 const out=$('#terms');
 if(out.textContent){out.hidden=!out.hidden;return}
 try {
  const r=await fetch(asset('OFL.txt'));
  if(!r.ok)throw Error();
  out.textContent=await r.text();out.hidden=false;
 }catch{
  out.textContent=t('글꼴 이용 조건을 열지 못했어요.','Could not open the font license.');
  out.hidden=false;
 }
};
function translate(){
 for(const [selector,label] of [
  ['#help',t('도움말과 설정','Help and settings')],
  ['#mute',t('음소거','Mute')],
  ['#reset',t('처음부터','Restart')],
  ['.meter',t('깨끗한 정도','Cleanliness')],
  ['#tools',t('청소 도구','Cleaning tools')],
  ['#glass',t('창문. 도구를 고르고 누르거나 문질러요. 숫자 1, 2, 3과 방향키, 스페이스로도 닦을 수 있어요.',
    'Window. Choose a tool and tap or drag. You can also use 1, 2, 3, arrow keys and Space.')]
 ]){
  $(selector).setAttribute('aria-label',label);
  if($(selector).tagName==='BUTTON')$(selector).title=label;
 }
 if(!ready){
  hint($('#retry').hidden?t('항구를 불러와요…','Loading the harbor…'):t('풍경을 열지 못했어요. 다시 열어 주세요.','Could not load the harbor. Please retry.'));
  return;
 }
 $('#compare').textContent=before?t('청소 후 보기','Show after'):t('청소 전 보기','Show before');
 hintUntil=0;updateHint();
}
let attempt=0;
function loadScene(){
 $('#retry').hidden=true;
 translate();
 // WebKit can reuse a failed request for the same image URL.
 const url=asset('morning.webp');
 art.src=attempt ? url+'?retry='+attempt : url;
 attempt++;
}
art.onerror=()=>{$('#retry').hidden=false;translate()};
art.onload=()=>{
 makeDust();ready=true;start(0);last=performance.now();requestAnimationFrame(tick);
};
language(translate);
loadScene();
