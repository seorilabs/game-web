import {BODIES} from './rules.mjs'
const pi=Math.PI,tau=pi*2;
const ink="#181540";
const palette=[
 ["#fffbea","#bbc6ef"],["#e4adf3","#9055c6"],["#ff965b","#f24852"],["#ffe371","#fa941e"],
 ["#59dcff","#2853da"],["#7b9dff","#453bc5"],["#73ffdf","#0eacb4"],["#ffc095","#f05f82"],
 ["#ffdca2","#b84c25"],["#fff46b","#ff7808"],["#301958","#090729"]
];
function makeCanvas(w,h=w) {
  const el=document.createElement("canvas");
  el.width=w;el.height=h;
  return el;
}
function brush(c,color,x,y,r,ry=r,angle=0) {
  c.beginPath();c.ellipse(x,y,r,ry,angle,0,tau);c.fillStyle=color;c.fill();
}
function ring(c,color,w,x,y,r) {
  c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function path(c,color,d,width=0) {
  const p=new Path2D(d);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p);}
  else {c.fillStyle=color;c.fill(p)}
}
function gleam(c,x,y,size,color) {
  c.save();c.translate(x,y);c.scale(size,size);
  path(c,color,"M0 -1 Q.04 -.1 .8 0 Q.04 .08 0 1 Q-.12 .12 -.8 0 Q-.1 -.12 0 -1");c.restore();
}
function generator(s) {
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}
function clouds(c,color,y,h,a,slope=0){
  c.beginPath();
  for(let x=-110;x<=110;x+=3) {
    const v=y+slope*x+a*(Math.sin(x/31+y*.08)+.45*Math.cos(x/13));
    if(x===-110)c.moveTo(x,v);else c.lineTo(x,v);
  }
  for(let x=110;x>=-110;x-=3)c.lineTo(x,h+y+slope*x+a*(Math.sin(x/31+y*.08)+.38*Math.cos(x/12)));
  c.closePath();c.fillStyle=color;c.fill();
}
function makeOrb(k) {
  const el=makeCanvas(400),c=el.getContext("2d"),rng=generator(k*95+23);
  c.translate(200,200);c.scale(1.5,1.5);
  const [hi,lo]=palette[k];
  if(k===9){
    for(let i=0;i<24;i++) {
      c.rotate(tau/24);
      path(c,i%2?"#ffb02d":"#ff7730","M-16 -90 Q-6 -97 3 -122 Q21 -109 16 -86Z");
    }
  }
  if(k===7||k===10){
    c.save();c.rotate(-.28);brush(c,ink,0,0,132,37);
    brush(c,k===7?"#ffe89b":"#ff7441",0,0,127,31);
    brush(c,ink,0,0,115,23);c.restore();
  }
  brush(c,ink,0,0,100);
  c.save();
  c.beginPath();c.arc(0,0,95,0,tau);c.clip();
  const grad=c.createRadialGradient(-36,-51,4,2,4,124);
  grad.addColorStop(0,hi);grad.addColorStop(.56,hi);grad.addColorStop(1,lo);
  brush(c,grad,0,0,98);
  c.save(); c.rotate([.2,-.4,.28,-.45,-.2,-.18,.5,-.28,.19,.2,-.28][k]);
  if(k<3) {
    if(k===2) {
      path(c,lo,"M-120 32Q-86 -10 -48 21T3 42T50 39T130 66V110H-120Z");
      clouds(c,"#ffe2bc",-89,18,5);
      clouds(c,"#ce3651",-56,7,6,.1);
    }
    for(const [x,y,r] of [[-64,-34,15],[18,-71,12],[51,-58,5],[57,49,19],[-22,67,9],[-62,39,7],[5,-48,5]]) {
      brush(c,"#ffffff77",x,y+4,r);brush(c,lo,x,y,r);
      brush(c,"#3b2b5c38",x-2,y-2,r*.8);
    }
    if(k===1) {
      path(c,"#fff1cdad","M52 -73L46 -38L59 -39L38 -11L45 -33L31 -31Z");
      clouds(c,"#71467966",51,11,9,.18);
    }
  }
  if(k===3||k===5||k===6||k===7||k===8) {
    const shades={
      3:[lo,"#fff8ab","#e5791e","#fff5a3"],5:["#2738a6","#94dafa","#5051df","#3c3094"],
      6:["#cffff8",lo,"#bffff0","#3abeae"],7:["#ff8660","#ffe0a0",lo,"#ffdfa5"],
      8:["#b65a38","#fff0c3","#db825b","#fff0c5"]
    }[k];
    let j=0;
    for(let y=-96;y<=88;y+=k===8?16:26){
      clouds(c,shades[(j++)%4],y,k===8?10:14,k===3?9:k===6?4:2);
    }
    if(k===8) {
      brush(c,"#fff2cb",36,45,35,18,-.16);
      brush(c,"#dc482d",38,46,27,13,-.16);
      brush(c,"#ff8b52",34,46,17,7,-.16);
    }
    if(k===5) {
      brush(c,"#212e90",32,35,31,12);clouds(c,"#c2e6fc",21,4,2);
      clouds(c,"#bbdfff",-51,5,3);
    }
    if(k===6) {
      path(c,"#ecfff4","M-94 6C-52 58 47 70 109 -14",5);
    }
  }
  if(k===4) {
    const land="#7fe574";
    path(c,land,"M-96 -53L-52 -83L-14 -75L-9 -55L-28 -46L-9 -29L-21 -16L-34 -11L-41 9L-17 16L-2 39L-24 64L-31 88L-48 72L-46 48L-63 33L-56 11L-72 4L-82 -24Z");
    path(c,land,"M27 -65L60 -70L96 -35L82 -14L97 -4L70 4L68 30L55 47L39 30L38 12L15 -3L28 -27L18 -37Z");
    brush(c,land,58,65,16,9,-.5);
    for(const [x,y,r] of [[-34,-54,29],[52,-36,35],[10,44,21],[-70,18,20]]){
      brush(c,"#fffce4",x,y,r,6);brush(c,"#fffce4",x-3,y-4,r*.47,7);
    }
  }
  if(k===9) {
    for(let j=0;j<20;j++){
      c.rotate(.32);
      brush(c,j%2?"#ff7d0d88":"#fff9ae88",0,-64-rng()*20,4+rng()*9,3+rng()*6);
    }
  }
  if(k===10) {
    ring(c,"#ff8838",16,0,0,72);ring(c,"#fff7ac",6,0,0,66);brush(c,"#100f22",0,0,63);
    path(c,"#fff7e4","M-92 5C-36 -8 35 -12 97 -4",8);
  }
  c.restore();
  if(k!==10) {
    const depth=c.createRadialGradient(-22,-25,48,0,0,112);
    depth.addColorStop(0,"#ffffff00");depth.addColorStop(.59,"#29206b33");
    depth.addColorStop(.85,"#1f104966");depth.addColorStop(1,"#fffefe85");
    brush(c,depth,0,0,99);
    path(c,"#ffffffa8","M-73 -32Q-58 -71 -22 -76",8);
    brush(c,"#fffef6", -51,-56,11,7,-.72);
    brush(c,"#fffef6", -26,-66,4);
  }
  c.restore();
  if(k===7||k===10) {
    c.save();c.rotate(-.28);
    const d="M-126 0C-126 43 126 43 126 0";
    path(c,ink,d,20);path(c,k===7?"#ffb557":"#f57126",d,13);path(c,"#fff2a7",d,6);c.restore();
  }
  if(k!==10){
    c.save();c.translate(0,k===7?-13:k===8?-6:7);
    const face="#231b42";
    for(const x of [-32,32]){
      brush(c,"#ff8494ad",x*1.55,14,14,7);
      if(k===6||k===9)path(c,face,"M"+(x-10)+" 3q10 -19 20 0",7);
      else {
        brush(c,face,x,-4,9,14);
        brush(c,"#fffbea",x-2,-9,3.6);
      }
    }
    c.lineCap="round";
    if(k===2||k===4||k===9){
      path(c,face,"M-13 6H13C12 34 -12 34 -13 6Z");
      brush(c,"#ff968b",0,20,7,3);
    }else path(c,face,"M-10 8 Q0 22 10 8",5);
    c.restore();
  }
  ring(c,"#fff6ea99",2,0,0,98);
  return el;
}
const sprites=BODIES.map((_,k)=>makeOrb(k));
function orb(c,k,x,y,r,a=0) {
  c.save();c.translate(x,y);c.rotate(Math.sin(a)*.22);
  const s=r*4/3;
  c.drawImage(sprites[k],-s,-s,s*2,s*2);c.restore();
}
function backdrop(){
  const el=makeCanvas(720,980),c=el.getContext("2d"),rng=generator(1138);
  c.scale(2,2);
  const sky=c.createLinearGradient(0,0,0,490);
  ["#171837","#202560","#60479b","#f6a88d"].forEach((v,i)=>sky.addColorStop([0,.55,.84,1][i],v));
  c.fillStyle=sky;c.fillRect(0,0,360,490);
  for(let i=0;i<54;i++){
      const x=400-rng()*490,y=255-.42*x+rng()*100,r=20+rng()*98;
      const haze=c.createRadialGradient(x,y,0,x,y,r);
      haze.addColorStop(0,i%2?"#6fcaff13":"#bf5fff12");haze.addColorStop(1,"#7344c000");
      brush(c,haze,x,y,r);
  }
  for(let i=0;i<247;i++){
    const x=rng()*360,y=rng()*480,r=rng();
    if(r>.96)gleam(c,x,y,2+rng()*4,"#ffeebd");
    else brush(c,"#eeeeff77",x,y,.3+r*.75);
  }
  c.save();c.translate(168,330);c.rotate(-.43);
  for(const r of [215,260,320,395]){
    c.beginPath();c.ellipse(0,0,r*1.72,r,0,0,tau);c.lineWidth=.75;c.strokeStyle="#b7deff23";c.stroke();
  }
  c.restore();
  for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(0,490);
    for(let x=0;x<=360;x+=6)c.lineTo(x,391+i*32+18*Math.sin(.05*x+i)+rng()*14+Math.sin(.023*x)*21);
    c.lineTo(360,490);c.closePath();
    c.fillStyle=(["#6b569d","#483b7f","#272355"])[i];c.fill();
  }
  return el;
}
const bg=backdrop();

export {makeCanvas,orb,brush,ring,gleam,path,bg,tau}
