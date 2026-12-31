import { TUNE, WAVES, post, booked, xy, count, field, limit } from './rules.mjs'
import { t } from '../../assets/language.mjs'

export const tone=["#57eaf4","#ffaa4c","#ceafff"],letters="ABC"
export async function loadImages(){
  const entries=await Promise.all(['ash','lift','bunker','squad','crew'].map(async name=>{
    const img=new Image()
    img.src=new URL('../../assets/bunker-shift/'+name+'.webp',import.meta.url)
    await img.decode()
    return [name,img]
  }))
  const images=Object.fromEntries(entries)
  // 전투 중에는 화면 전체에 필터를 적용하지 않고 미리 그린 피격과 잔해를 사용한다.
  function variant(image,filter,tint){
    const sprite=document.createElement('canvas')
    sprite.width=image.width
    sprite.height=image.height
    const pen=sprite.getContext('2d')
    if('filter' in pen)pen.filter=filter
    pen.drawImage(image,0,0)
    if(!('filter' in pen)){
      pen.globalCompositeOperation='source-atop'
      pen.fillStyle=tint
      pen.fillRect(0,0,sprite.width,sprite.height)
    }
    return sprite
  }
  images.flash=variant(images.squad,'brightness(180%) saturate(55%)','#fff7')
  images.ruin=variant(images.bunker,'brightness(32%) grayscale(80%)','#101113b8')
  return images
}

export function draw({canvas,radar,images,s,selected,site,hover,fx,drag,shake,tick,reduce,cursor,aspect}){
  const ctx=canvas.getContext("2d"),map=radar.getContext("2d"),tau=Math.PI*2
  const squad=selected.filter(field)
  function circle(x,y,w,h,fill,stroke,line=2){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function path(pts,col,w=2){
    ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  function textAt(msg,x,y,col="#fff",size=16){
    ctx.font="800 "+size+"px ui-monospace, Menlo, monospace";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.lineWidth=3;ctx.strokeStyle="#051012dd";ctx.strokeText(msg,x,y);ctx.fillStyle=col;ctx.fillText(msg,x,y);
  }
  function glow(x,y,r,col){
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,col);gradient.addColorStop(1,col.slice(0,7)+"00");
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function bar(x,y,w,value,c="#70ff93",h=5){
    ctx.fillStyle="#030909de";ctx.fillRect(x-w/2-1,y-1,w+2,h+2);
    ctx.fillStyle=value<.28?"#ff5e49":value<.55?"#ffc658":c;ctx.fillRect(x-w/2,y,w*limit(value,0,1),h);
  }
  function terrain(){
    ctx.drawImage(images.ash,0,0,1280,720);
    ctx.fillStyle="#1a191520";ctx.fillRect(0,0,1280,720);
    for(const [bx,by] of TUNE.sites){
      for(let i=0;i<3;i++){
        const x=bx-7+i*7;
        const pts=[[x,by],[x,by+73],[x+(640-bx)*.32,by+128],[x+(640-bx)*.76,by+128],[640,607+i*6]];
        path(pts,"#0b0b0baa",6);path(pts,i===1?"#91704a":"#515354",3);path(pts,"#b3a49277",1);
      }
    }
    for(let j=-1;j<=1;j+=2){
      path([[640+j*28,609],[640+j*28,720]],"#171819",13);
      path([[640+j*28,609],[640+j*28,720]],"#8a8075",6);
    }
    for(let i=0;i<40&&!reduce;i++){
      const y=(i*117-tick*(.1+.13*(i%4))+72000)%720,x=(i%2?0:1171)+i*91%100+10*Math.sin(i+tick*.025);
      glow(x,y,4+i%6,"#ffbc584d");
    }
    const g=ctx.createRadialGradient(640,333,265,640,340,730);
    g.addColorStop(0,"#02070b00");g.addColorStop(1,"#01060870");ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
  }
  function arrivals(){
    const lanes=WAVES[s.wave].lanes;
    lanes.forEach((a,i)=>{
      const x=TUNE.sites[i][0],y=61;
      const threat=a[3]?t("여왕 ","Q "):a[2]?t("철갑 ","AR "):"";
      const left=count(a);

      const zoom=uiScale();ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom*aspect);ctx.translate(-x,-y);const w=threat?100:54;
      ctx.fillStyle="#1d0d0dd9";ctx.fillRect(x-w/2,y-12,w,24);
      textAt(threat+left,x,y+1,"#ffb3a0",18);
      for(let j=0;j<2;j++){
        const off=y+18+j*9+(reduce?0:Math.sin(tick*.12)*3);
        path([[x-10,off],[x,off+5],[x+10,off]],j===0?"#ff8862":"#ce4832",3);
      }
      ctx.restore();
    });
  }
  function uiScale(){return limit(1024/canvas.clientWidth,1,2.12);}
  function building(b,i){
    const lift=i===3,sel=site===i||hover===b||squad.some(u=>u.to===i);
    const x=b.x,y=b.y,w=lift?166:160,h=w*(lift?.91:.89)*aspect;
    circle(x+5,y+7,w*.53,w*.28*aspect,"#0002");
    circle(x+4,y+6,w*.46,w*.24*aspect,"#08070355");
    if(sel)circle(x,y,101,66*aspect,"#7bff8b22","#92ff8c",3);
    const dh=b.hp?h:h*.55;
    ctx.drawImage(lift?images.lift:b.hp?images.bunker:images.ruin,x-w/2,y-dh*.74,w,dh);
    glow(x+w*.334,y-dh*.56,19,"#ffad36b8");
    if(b.hp<45)for(let j=0;j<6;j++){
      const t=((tick+j*7)%41)/41;
      circle(x-21+18*Math.sin(j)+t*10,y-45-t*80,8+t*23,9+t*30,"rgba(22,20,18,"+(.43-.41*t)+")");
      glow(x-22,y-45,28,"#ff581150");
    }
    if(lift){bar(x,y+43*aspect,110,b.hp/100,"#73eccf",7);return;}
    const occupants=post(s,i),book=booked(s,i),py=y+45*aspect;ctx.save();ctx.translate(x,py);ctx.scale(Math.min(1.55,uiScale()),Math.min(1.55,uiScale())*aspect);ctx.translate(-x,-py);
    ctx.fillStyle="#070c0eef";ctx.fillRect(x-57,py-3,114,26);
    textAt(letters[i],x-42,py+11,sel?"#89ff98":"#ffda89",20);
    bar(x+10,py+1,76,b.hp/100,"#62ee95",6);
    for(let k=0;k<4;k++){
      const u=occupants[k]||book[k-occupants.length];
      ctx.fillStyle=!u?"#485456":k<occupants.length?tone[u.kind]:"#ecfcff";
      ctx.fillRect(x-28+k*20,py+11,16,7);
    }
    ctx.restore();
  }
  function actor(u,enemy){
    const k=enemy?u.kind+3:u.kind,info=enemy?TUNE.foes[u.kind]:TUNE.team[k];
    const sel=!enemy&&selected.includes(u),mark=enemy&&squad.some(ally=>ally.target===u);
    const size=(enemy?55*info.size:96)*(uiScale()*.23+.77),dx=u.x,dy=u.y,baseline=dy+size*(enemy?.11:.16)*aspect;
    const frame=u.walking?1+Math.floor((s.clock+(u.id||u.seed)) / (enemy?2:3))%4:0;
    const dir=(Math.round(u.face*4/Math.PI)+8)%8;
    circle(dx+3,baseline+2,size*.247,size*.108*aspect,"#04060766");
    if(sel||hover===u||mark)circle(dx,baseline,size*.284,size*.16*aspect,sel?"#72ff8e21":null,enemy?"#ff5844":"#7bff86",2.6);
    const bob=u.walking&&frame%2?1.5:0;
    ctx.drawImage(u.flash?images.flash:images.squad,dir*112,(k*5+frame)*112,112,112,dx-size/2,dy-size*.55*aspect-bob,size,size*aspect);
    if(!enemy||u.hp<info.hp||hover===u||u.kind>=2){
      const w=enemy?size*.59:39;
      bar(dx,baseline+size*.19*aspect,w,u.hp/info.hp,enemy?"#f5614f":"#65ff87",enemy?3.6:4.5);
    }
  }

  function tracer(e){
    const {x,y,k,a,r,b,type}=e,t=1-e.t/e.ttl;
    ctx.save();ctx.globalAlpha=1-t;
    if(type==="shot"){
      const dx=Math.cos(a),dy=Math.sin(a),rear=b<0?15:47;
      const x0=x+dx*rear,y0=y+dy*rear-(b<0?6:21);
      ctx.globalCompositeOperation="lighter";
      if(k===1){
        for(let j=0;j<14;j+=reduce?3:1){
          const phi=a+Math.sin(j*23+e.seed)*(.21+.46*t),q=rear+(r-rear)*(j/16*.72+.32*t);
          const xx=x+Math.cos(phi)*q,yy=y+Math.sin(phi)*q-9-t*10;
          glow(xx,yy,13+j*.85,"#ff4d0698");glow(xx,yy,7+j*.65,"#ff9b1a9a");
        }
      }else{
        const x1=x+dx*r,y1=y+dy*r;
        if(k===2)path([[x0,y0],[x1,y1]],"#a444ff85",8);
        path([[x0,y0],[x1,y1]],k===2?"#efa2ff":"#ffc34d",k===2?2:1.4);
        glow(x1,y1,14,"#ffaa48cd");
      }
      glow(x0,y0,k===1?27:19,"#ffbe67e0");
      path([[x0-5,y0],[x0+5,y0]],"#ffeaba",3);
    }else if(type==="enter"||type==="order"||type==="focus"){
      const w=type==="enter"?92:28;
      circle(x,y,w*(1-t*.85),w*.65*(1-t*.85),null,type==="focus"?"#ff4930":"#86ff89",3);
    }else{
      const n=type==="hit"?4:type==="wreck"?33:11;
      const size=type==="wreck"?92:type==="burst"?22*TUNE.foes[k].size:23;
      if(type==="burst")circle(x,y,size*.72,size*.41,"#4d1112bd");
      glow(x,y,size*(1-t),type==="burst"?"#ce302689":"#ff7822df");
      for(let j=0;j<(reduce?Math.floor(n*.4):n);j++){
        const phi=j*2.399+e.seed,q=size*t*(j%3+1)*.7;
        const dx=x+Math.cos(phi)*q,dy=y+Math.sin(phi)*q*.7-11*Math.sin(t*Math.PI);
        ctx.fillStyle=type==="burst"?(j%3?"#7e1617":"#ff905c"):"#ffbd62";ctx.fillRect(dx,dy,3,3);
      }
    }
    ctx.restore();
  }
  function mini(){
    if(!radar.offsetWidth)return;
    map.save();map.scale(352/1280,220/720);
    map.fillStyle="#041513";map.fillRect(0,0,1280,720);
    map.globalAlpha=.36;map.drawImage(images.ash,0,0,1280,720);map.globalAlpha=1;
    for(let i=1;i<8;i++){map.fillStyle="#86dfbf36";map.fillRect(i*160,0,2,720);map.fillRect(0,i*90,1280,2);}
    function blip(u,col,r){map.fillStyle=col;map.fillRect(u.x-r,u.y-r,2*r,2*r);}
    s.bases.forEach((b,i)=>blip(b,b.hp?i===site?"#fff":"#6bbcc3":"#673124",35));
    blip(xy(TUNE.lift),"#ffbe61",38);
    for(const u of s.units.filter(field))blip(u,selected.includes(u)?"#aaff8b":"#50d6b0",20);
    for(const f of s.foes)blip(f,"#ff5341",12+f.kind*4);
    map.restore();
  }

    const scale=limit(canvas.clientWidth*(window.devicePixelRatio||1)/1280,.66,1.5)
    if(canvas.width!==Math.round(1280*scale)){
      canvas.width=Math.round(1280*scale);canvas.height=Math.round(720*scale)
    }
    ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
    ctx.save();
    if(shake&&!reduce)ctx.translate(Math.sin(s.clock*13)*shake,Math.cos(s.clock*9)*shake);
    terrain();

    if(squad.length===1&&!drag){
      const u=squad[0];
      ctx.setLineDash([9,8]);circle(u.x,u.y,TUNE.team[u.kind].range,TUNE.team[u.kind].range,"#66ff9606","#9dffb98c",1.5);ctx.setLineDash([]);
    }
    for(const u of squad)if(u.goal||u.target){
      const end=u.target||s.bases[u.to]||u.goal;
      ctx.setLineDash([5,6]);path([[u.x,u.y],[end.x,end.y]],u.target?"#ff664d":"#85ffc1a8",2);ctx.setLineDash([]);
      circle(end.x,end.y,8,5,null,"#89ff85");
    }
    const stack=s.bases.map((b,i)=>({y:b.y,draw:()=>building(b,i)}));
    stack.push({y:607,draw:()=>building({x:640,y:607,hp:s.lift},3)});
    for(const u of s.units.filter(field))stack.push({y:u.y,draw:()=>actor(u,false)});
    for(const f of s.foes)stack.push({y:f.y,draw:()=>actor(f,true)});
    stack.sort((a,b)=>a.y-b.y).forEach(obj=>obj.draw());
    for(const f of fx)tracer(f);
    if(s.phase==="prep")arrivals();
    if(s.phase==="prep"&&s.wave===0&&squad.length===2&&squad.every(u=>u.kind===1&&u.to<0&&!u.walking)&&post(s,1).length===1){
      ctx.save();ctx.setLineDash([11,5]);circle(640,353,99,61*aspect,null,"#ffd45f",3.5);ctx.restore();
    }
    if(drag?.box){
      const {x,y,end}=drag;
      ctx.fillStyle="#76ff9c23";ctx.fillRect(x,y,end.x-x,end.y-y);
      ctx.lineWidth=1.7;ctx.strokeStyle="#82ff8f";ctx.strokeRect(x,y,end.x-x,end.y-y);
    }
    if(cursor){
      const {x,y}=cursor
      circle(x,y,21,21,null,"#ffc24a",3)
      path([[x-30,y],[x+30,y]],"#fff5bc")
      path([[x,y-30],[x,y+30]],"#fff5bc")
    }
    ctx.restore();mini();
  }
