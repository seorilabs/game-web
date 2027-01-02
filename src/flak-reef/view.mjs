// Draws a run on a 2D canvas from pictures baked by scripts/flak_reef_art. Rules never depend on this file.
import {W,H,FOES,KINDS,TURRETS,world,canPlace} from './rules.mjs'
const LEAN=Math.sin(Math.PI/3),RISE=.5 // The pictures look down at 60 degrees.
const AREA={ray:[96,1.2],needle:[88,1.1],jelly:[104,1.3],polyp:[72,1.3],shell:[96,1.15],squid:[96,1.15],eel:[96,1.25],lantern:[104,1.3],whale:[208,2.9]}
const BEAT={ray:1.3,needle:3,jelly:1,polyp:1.5,shell:1.1,squid:1.4,eel:1.7,lantern:1.3,whale:.45}
export const TINT={gun:'#ffb02e',pulse:'#b98aff',missile:'#ff7a4d',cryo:'#7be4ff',radar:'#74f7a4',rail:'#7fb4ff'}
const BLOOD={ray:'#ff7d95',needle:'#ffc14d',jelly:'#d98cff',polyp:'#ff9fd8',shell:'#ffcf9a',squid:'#9aa6ff',eel:'#d8ff6a',lantern:'#ff8a6a',whale:'#9fdcff'}
const TAU=Math.PI*2
const load=name=>new Promise((done,fail)=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>fail(Error(name));i.src=new URL(`../../assets/flak-reef/${name}.webp`,import.meta.url)})

export function makeView(canvas){
  const c=canvas.getContext('2d'),art={},decks={}
  let cw=0,ch=0,dpr=1,turned=false,sized=false,tile=10,ox=0,oy=0,time=0,drift=0,shake=0,alarm=0,fx=[],smoke=[]
  const aim=new Map() // Shown turret angles ease towards the real ones.
  async function ready(){
    const names=['base','robot','missile','clouds',...KINDS.map(k=>'head-'+k),...Object.keys(FOES).map(k=>'foe-'+k)]
    await Promise.all(names.map(async n=>{art[n]=await load(n)}))
  }
  function deckOf(map){ // Only the deck being played is downloaded, in the direction it is shown.
    const name=`deck-${map}-${turned?'tall':'wide'}`,now=performance.now()
    if(!decks[name]||decks[name].again<now){const d=decks[name]={};load(name).then(i=>d.image=i,()=>{d.again=now+6000})}
    return decks[name].image
  }
  // The deck at the size of the screen, kept until either changes. Plain plates stand in for a picture that is missing.
  let floor=null
  function floorOf(map){
    const image=deckOf(map),key=[map,Boolean(image),turned,tile,dpr].join()
    if(floor?.key===key)return floor
    const cols=turned?H:W,rows=turned?W:H,w=(cols+1)*tile,h=((rows+1)*LEAN+.9)*tile,x=ox+(cols-1)/2*tile-w/2,y=oy+((rows-1)/2*LEAN+.06)*tile-h/2
    const sheet=document.createElement('canvas'),d=sheet.getContext('2d');sheet.width=Math.max(1,Math.round(w*dpr));sheet.height=Math.max(1,Math.round(h*dpr))
    d.imageSmoothingQuality='high'
    if(image)d.drawImage(image,0,0,sheet.width,sheet.height)
    else{
      d.scale(dpr,dpr);d.translate(-x,-y);d.strokeStyle='#22323d'
      world(map).grid.forEach((row,j)=>row.forEach((kind,i)=>{if(kind==='lane')return;d.fillStyle={deck:'#4a5a66',rock:'#33424d',core:'#8a6a2c'}[kind];const px=X(i,j)-tile/2,py=Y(i,j)-tile*LEAN/2;d.fillRect(px,py,tile,tile*LEAN);d.strokeRect(px,py,tile,tile*LEAN)}))
    }
    return floor={key,sheet,x,y,w,h}
  }
  // Clouds are soft, so they are mixed on a small sheet and stretched over the screen once.
  const sky=document.createElement('canvas'),k2=sky.getContext('2d')
  function clouds(){
    const q=Math.min(1,480/Math.max(cw,ch)),w=Math.ceil(cw*q),h=Math.ceil(ch*q),wide=Math.max(520,tile*13)*q
    if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
    for(const [size,k,alpha] of [[wide,1,1],[wide*1.7,1.9,.34]]){
      k2.globalAlpha=alpha;const mx=-((drift*q*k)%size),my=-((drift*q*k*.35)%size)
      for(let x=mx;x<w;x+=size)for(let y=my;y<h;y+=size)k2.drawImage(art.clouds,x,y,size+1,size+1)
    }
    k2.globalAlpha=1;k2.fillStyle='#06182238';k2.fillRect(0,0,w,h)
    c.drawImage(sky,0,0,cw,ch)
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2.5,devicePixelRatio||1,Math.max(1,Math.sqrt(6e6/(w*h||1)))) // Large screens stay under six million pixels.
    if(w===cw&&h===ch&&d===dpr)return
    cw=w;ch=h;dpr=d;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    const fit=(cols,rows)=>Math.min(w/(cols+.3),h/((rows+.35)*LEAN+.3))
    // A small change, such as the address bar going away, must not turn the deck around.
    const tall=fit(H,W),flat=fit(W,H);turned=turned?tall*1.12>flat:tall>flat*(sized?1.12:1);sized=true
    const cols=turned?H:W,rows=turned?W:H
    tile=fit(cols,rows);ox=w/2-(cols-1)/2*tile;oy=h/2-((rows-1)/2*LEAN+.04)*tile
  }
  const X=(x,y)=>ox+(turned?y:x)*tile,Y=(x,y,up=0)=>oy+(turned?x:y)*tile*LEAN-up*tile*RISE
  const spin=a=>turned?Math.atan2(Math.cos(a),Math.sin(a)):a
  const frame=(a,n)=>((Math.round(spin(a)/TAU*n)%n)+n)%n
  function pointAt(px,py){const u=(px-ox)/tile,v=(py-oy)/tile/LEAN;return turned?{x:v,y:u}:{x:u,y:v}}
  function tileAt(px,py){
    const p=pointAt(px,py),x=Math.round(p.x),y=Math.round(p.y)
    return x>=0&&y>=0&&x<W&&y<H?{x,y}:null
  }
  const at=(img,sx,sy,s,x,y,size)=>c.drawImage(img,sx*s,sy*s,s,s,x-size/2,y-size/2,size,size)
  function ring(x,y,r,up=0){c.beginPath();c.ellipse(X(x,y),Y(x,y,up),r*tile,r*tile*LEAN,0,0,TAU)}
  function square(x,y,grow=0){const r=(.5+grow)*tile;c.beginPath();c.roundRect(X(x,y)-r,Y(x,y)-r*LEAN,r*2,r*2*LEAN,tile*.08)}
  function sprite(kind,level,x,y,a){
    const row=level>3?2:level>1?1:0,px=X(x,y),py=Y(x,y,.3),size=1.6*tile
    at(art.base,row,0,128,px,py,size);at(art['head-'+kind],kind==='pulse'?0:frame(a,24),row,128,px,py,size)
  }

  function effect(e,reduced){
    const keep=(ttl,more={})=>{if(fx.length<260)fx.push({...e,t:0,ttl,...more})}
    if(e.type==='gun')keep(.07,{side:Math.random()-.5})
    if(e.type==='cryo')keep(.16)
    if(e.type==='rail')keep(.34)
    if(e.type==='pulse')keep(.38)
    if(e.type==='fog')keep(.5)
    if(e.type==='burst'){keep(.36);puff(e.x,e.y,5,'#d8c3a4',.5)}
    if(e.type==='kill'){keep(e.kind==='whale'?1.1:.42,{bits:Array.from({length:e.kind==='whale'?34:7},()=>[Math.random()*TAU,.25+Math.random()*(e.kind==='whale'?2.1:.6),.03+Math.random()*.06])});if(e.kind==='whale'&&!reduced)shake=.5}
    if(e.type==='zap')keep(.4)
    if(e.type==='heal')keep(.5)
    if(e.type==='call')keep(.6)
    if(e.type==='done')keep(.5)
    if(e.type==='order')keep(.3)
    if(e.type==='sell')keep(.9)
    if(e.type==='leak'){keep(.7);alarm=1;if(!reduced)shake=Math.max(shake,.25)}
  }
  function puff(x,y,n,tint,size){for(let i=0;i<n&&smoke.length<240;i++)smoke.push({x:x+(Math.random()-.5)*.2,y:y+(Math.random()-.5)*.2,u:(Math.random()-.5)*.5,v:(Math.random()-.5)*.5,t:0,ttl:.35+Math.random()*.4,tint,size:size*(.5+Math.random()*.6)})}
  function clear(){fx=[];smoke=[];aim.clear();shake=alarm=0}

  function bolt(x0,y0,x1,y1,n,wild){
    c.beginPath();c.moveTo(x0,y0)
    for(let i=1;i<n;i++)c.lineTo(x0+(x1-x0)*i/n+(Math.random()-.5)*wild,y0+(y1-y0)*i/n+(Math.random()-.5)*wild)
    c.lineTo(x1,y1);c.stroke()
  }
  function paint(e){
    const k=e.t/e.ttl,fade=1-k,x=X(e.x,e.y),y=Y(e.x,e.y,.45)
    c.globalAlpha=fade
    if(e.type==='gun'||e.type==='cryo'||e.type==='zap'){
      const u=X(e.u,e.v),v=Y(e.u,e.v,.3),d=Math.hypot(u-x,v-y)||1,q=Math.min(.45*tile/d,.8),mx=x+(u-x)*q,my=y+(v-y)*q
      c.globalCompositeOperation='lighter';c.lineCap='round'
      if(e.type==='gun'){
        const s=.15+k*.5;c.strokeStyle=e.spec==='pierce'?'#ffe9c9':'#ffbf4a';c.lineWidth=tile*(e.spec?.05:.035);c.beginPath();c.moveTo(mx+(u-mx)*s,my+(v-my)*s);c.lineTo(mx+(u-mx)*Math.min(1,s+.45),my+(v-my)*Math.min(1,s+.45));c.stroke()
        c.fillStyle='#ffdf90';c.beginPath();c.arc(mx,my,tile*.075,0,TAU);c.fill();c.beginPath();c.arc(u+e.side*tile*.2,v,tile*.05,0,TAU);c.fill()
      }else if(e.type==='cryo'){
        c.strokeStyle='#5fd4ff';c.lineWidth=tile*.1*fade;c.beginPath();c.moveTo(mx,my);c.lineTo(u,v);c.stroke()
        c.strokeStyle='#e6fbff';c.lineWidth=tile*.035;c.stroke()
      }else{c.strokeStyle='#eaff5a';c.lineWidth=tile*.06;bolt(x,y,u,v,7,tile*.3);c.strokeStyle='#fff';c.lineWidth=tile*.025;bolt(x,y,u,v,7,tile*.25)}
    }
    if(e.type==='rail'){
      const u=X(e.x+Math.cos(e.a)*e.r,e.y+Math.sin(e.a)*e.r),v=Y(e.x+Math.cos(e.a)*e.r,e.y+Math.sin(e.a)*e.r,.35)
      c.globalCompositeOperation='lighter';c.lineCap='round'
      for(const [w,tint] of [[.3,'#1f4fc0'],[.13,'#6aa8ff'],[.045,'#fff']]){c.strokeStyle=tint;c.lineWidth=tile*w*fade;c.beginPath();c.moveTo(x+(u-x)*.1,y+(v-y)*.1);c.lineTo(u,v);c.stroke()}
    }
    if(e.type==='pulse'||e.type==='fog'||e.type==='heal'||e.type==='call'){
      const ice=e.type==='fog',tint={pulse:e.spec==='resonance'?'#ff8ae0':'#b98aff',fog:'#9be9ff',heal:'#8dffc0',call:'#ff9fb0'}[e.type],r=e.r??(e.type==='heal'?1.7:1.3)
      c.globalCompositeOperation='lighter'
      if(ice){ring(e.x,e.y,r,.2);c.globalAlpha=.13*Math.sin(Math.PI*k);c.fillStyle=tint;c.fill()}
      else{ring(e.x,e.y,r*(1-(1-k)**2.2),.2);c.globalAlpha=fade*.16;c.fillStyle=tint;c.fill();c.globalAlpha=fade*.9;c.strokeStyle=tint;c.lineWidth=tile*.07*fade+.5;c.stroke()}
    }
    if(e.type==='burst'){
      c.globalCompositeOperation='lighter'
      const r=tile*(e.r*.7+.12)*(.5+k*.7),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff6d8');g.addColorStop(.35,'#ff9d3d');g.addColorStop(1,'#ff4a1000')
      c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
    }
    if(e.type==='kill'){
      c.fillStyle=BLOOD[e.kind]
      for(const [a,d,s] of e.bits){const q=d*(1-(1-k)**2),px=X(e.x+Math.cos(a)*q,e.y+Math.sin(a)*q),py=Y(e.x+Math.cos(a)*q,e.y+Math.sin(a)*q,.3+Math.sin(k*Math.PI)*.4);c.beginPath();c.arc(px,py,s*tile*fade+.4,0,TAU);c.fill()}
      c.strokeStyle=BLOOD[e.kind];c.lineWidth=tile*.05*fade;ring(e.x,e.y,(FOES[e.kind].r+.1)*(.6+k*.8),.3);c.stroke()
    }
    if(e.type==='done'||e.type==='order'){c.strokeStyle=e.type==='done'?'#ffd67a':'#9fe8ff';c.lineWidth=2*fade+.5;square(e.x,e.y,k*.25);c.stroke()}
    if(e.type==='leak'){c.strokeStyle='#ff5a4a';c.lineWidth=tile*.12*fade;ring(e.x,e.y,.4+k*1.2,.3);c.stroke()}
    if(e.type==='sell'||e.type==='leak'){
      const text=e.type==='sell'?'+'+e.n:'-'+e.n;c.font=`800 ${Math.max(12,tile*.34)}px system-ui,sans-serif`;c.textAlign='center';c.lineWidth=3;c.strokeStyle='#07131b';c.fillStyle=e.type==='sell'?'#8fe6ff':'#ff8375'
      c.strokeText(text,x,y-tile*(.3+k*.6));c.fillText(text,x,y-tile*(.3+k*.6))
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
  }

  // look: {tool, cursor, good, picked, blend, paused, reduced}
  function draw(s,look,dt){
    resize();if(!cw||!ch)return
    const moving=look.paused?0:dt*(look.speed??1);time+=moving;if(!look.reduced)drift+=dt*7
    for(const e of fx)e.t+=moving;fx=fx.filter(e=>e.t<e.ttl)
    for(const p of smoke){p.t+=moving;p.x+=p.u*moving;p.y+=p.v*moving}smoke=smoke.filter(p=>p.t<p.ttl)
    shake=Math.max(0,shake-dt);alarm=Math.max(0,alarm-dt*1.6)
    c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.imageSmoothingQuality='low';clouds();c.imageSmoothingQuality='high'
    if(shake)c.translate(Math.sin(time*71)*shake*tile*.16,Math.cos(time*83)*shake*tile*.16)
    const deck=floorOf(s.map);c.drawImage(deck.sheet,deck.x,deck.y,deck.w,deck.h)
    // Where the creatures come from.
    for(const track of world(s).tracks){
      const p=track[6],a=spin(track[0].a),x=X(p.x,p.y),y=Y(p.x,p.y)
      c.save();c.translate(x,y);c.scale(1,LEAN);c.rotate(a);c.strokeStyle='#ffcf7a'
      for(let i=0;i<3;i++){c.globalAlpha=.3+.5*Math.max(0,Math.sin(time*3-i*.8));c.lineWidth=tile*.055;c.beginPath();const q=(i-.2)*tile*.24;c.moveTo(q,-tile*.17);c.lineTo(q+tile*.13,0);c.lineTo(q,tile*.17);c.stroke()}
      c.restore()
    }
    const {core}=world(s),beat=.5+.5*Math.sin(time*2.2)
    c.globalCompositeOperation='lighter';{const x=X(...core),y=Y(...core,1.1),r=tile*(.55+beat*.1),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffb34a66');g.addColorStop(1,'#ffb34a00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}c.globalCompositeOperation='source-over'

    if(look.tool){
      c.lineWidth=1;c.strokeStyle='#a5ecff66'
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(canPlace(s,x,y)){square(x,y,-.09);c.stroke()}
    }
    const reach=(x,y,r,tint)=>{ring(x,y,r);c.fillStyle=tint+'1f';c.fill();c.setLineDash([tile*.16,tile*.1]);c.lineDashOffset=look.reduced?0:-time*tile*.25;c.strokeStyle=tint;c.lineWidth=1.6;c.stroke();c.setLineDash([])}
    if(look.picked){
      const t=look.picked;reach(t.x,t.y,t.st.range,TINT[t.kind]);c.strokeStyle='#fff';c.lineWidth=2;square(t.x,t.y,-.02);c.stroke()
    }
    if(look.cursor){
      const {x,y}=look.cursor
      c.lineWidth=2;c.strokeStyle=!look.tool?'#ffffffb0':look.good?'#8dffb4':'#ff7a6a';c.fillStyle=!look.tool?'#ffffff14':look.good?'#8dffb433':'#ff7a6a33';square(x,y,-.03);c.fill();c.stroke()
      if(look.tool&&look.good)reach(x,y,TURRETS[look.tool].range[0],TINT[look.tool])
    }

    const blend=look.blend??1,px=o=>o.px===undefined?o.x:o.px+(o.x-o.px)*blend,py=o=>o.py===undefined?o.y:o.py+(o.y-o.py)*blend
    const depth=(a,b)=>turned?a.x-b.x:a.y-b.y
    for(const t of s.turrets.toSorted(depth)){
      const job=s.jobs.find(j=>j.id===t.id&&j.by)??s.jobs.find(j=>j.id===t.id),x=X(t.x,t.y),y=Y(t.x,t.y)
      let a=aim.get(t.id)??t.a
      if(t.kind==='radar'){if(t.ready&&t.off<=0)a+=moving*(t.spec?1.9:1.2)}
      else{let d=t.a-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;a+=d*Math.min(1,dt*14)}
      aim.set(t.id,a)
      c.globalAlpha=!t.ready?.42:t.off>0?.55:1
      sprite(t.kind,t.level,t.x,t.y,a);c.globalAlpha=1
      if(!t.ready){c.strokeStyle='#8fe3ff';c.lineWidth=1.4;c.setLineDash([4,3]);square(t.x,t.y,-.06);c.stroke();c.setLineDash([])}
      if(t.ready)for(let i=0;i<Math.min(3,t.level);i++){c.fillStyle=t.level>3?'#ffd25a':'#9fe8ff';c.strokeStyle='#07131b';c.lineWidth=1;c.beginPath();c.arc(x+(i-(Math.min(3,t.level)-1)/2)*tile*.15,y+tile*.37,Math.max(1.6,tile*.045),0,TAU);c.fill();c.stroke()}
      if(t.off>0){c.globalCompositeOperation='lighter';c.strokeStyle='#eaff5a';c.lineWidth=tile*.035;for(let i=0;i<2;i++)if(Math.random()<.5)bolt(x+(Math.random()-.5)*tile*.7,y-tile*.4,x+(Math.random()-.5)*tile*.7,y+tile*.2,4,tile*.25);c.globalCompositeOperation='source-over'}
      if(job){
        const done=1-job.left/job.total,yy=y-tile*.62;c.lineWidth=Math.max(2.4,tile*.07);c.strokeStyle='#07131bcc';c.beginPath();c.arc(x,yy,tile*.15,0,TAU);c.stroke()
        c.strokeStyle=job.act==='fix'?'#eaff5a':'#8fe3ff';c.beginPath();c.arc(x,yy,tile*.15,-Math.PI/2,-Math.PI/2+TAU*done);c.stroke()
      }
    }
    const foes=s.foes.toSorted((a,b)=>FOES[a.kind].r-FOES[b.kind].r||depth(a,b)).reverse()
    c.fillStyle='#03121a';for(const f of foes){c.globalAlpha=f.seen?.24:.05;c.beginPath();const r=FOES[f.kind].r*tile;c.ellipse(X(px(f),py(f))+r*.25,Y(px(f),py(f),-.3),r*.95,r*.6,0,0,TAU);c.fill()}
    for(const f of foes){
      const [size,area]=AREA[f.kind],still=f.frozen>0,beatNow=((time*(still?0:BEAT[f.kind])+f.id*.37)%1+1)%1,x=X(px(f),py(f)),y=Y(px(f),py(f),.3)
      c.globalAlpha=f.seen?(FOES[f.kind].hidden?.86:1):.13+.05*Math.sin(time*5+f.id)
      at(art['foe-'+f.kind],Math.floor(beatNow*6),frame(f.a,16),size,x,y,area*tile*1.08)
      if(f.seen&&(f.slow>0||still)){c.globalCompositeOperation='lighter';c.globalAlpha=still?.55:.26;c.fillStyle='#6fd8ff';c.beginPath();c.arc(x,y,FOES[f.kind].r*tile*.85,0,TAU);c.fill();c.globalCompositeOperation='source-over'}
      if(f.weak>0){c.globalAlpha=.8;c.strokeStyle='#ff8ae0';c.lineWidth=1.4;c.beginPath();c.arc(x,y,FOES[f.kind].r*tile*1.05,0,TAU);c.stroke()}
      c.globalAlpha=1
      if(f.hp<f.max&&f.seen){
        const boss=FOES[f.kind].boss,w=tile*(boss?1.5:.56),h=Math.max(3,tile*(boss?.11:.07)),q=f.hp/f.max,yy=y-tile*(FOES[f.kind].r*.9+.22)
        c.fillStyle='#07131bd9';c.fillRect(x-w/2-1,yy-1,w+2,h+2);c.fillStyle=q>.5?'#7df0a0':q>.25?'#ffcf5a':'#ff6e5c';c.fillRect(x-w/2,yy,w*q,h)
      }
    }
    for(const r of s.robots){
      const x=X(px(r),py(r)),y=Y(px(r),py(r),.75+Math.sin(time*3+r.home[1])*.04)
      c.globalAlpha=.25;c.fillStyle='#03121a';c.beginPath();c.ellipse(x,Y(px(r),py(r)),tile*.15,tile*.09,0,0,TAU);c.fill();c.globalAlpha=1
      at(art.robot,frame(r.a,16),r.busy?1:0,72,x,y,.9*tile)
      if(r.busy&&!look.paused){c.globalCompositeOperation='lighter';c.fillStyle='#bff3ff';const a=spin(r.a);for(let i=0;i<3;i++){c.beginPath();c.arc(x+Math.cos(a)*tile*.3+(Math.random()-.5)*tile*.16,y+Math.sin(a)*tile*.26+(Math.random()-.2)*tile*.2,Math.random()*tile*.05+.5,0,TAU);c.fill()}c.globalCompositeOperation='source-over'}
    }
    for(const m of s.shots){at(art.missile,frame(m.a,24),0,48,X(px(m),py(m)),Y(px(m),py(m),.45),.66*tile);if(moving&&Math.random()<.7)puff(m.x-Math.cos(m.a)*.14,m.y-Math.sin(m.a)*.14,1,'#e9e2d6',.24)}
    for(const p of smoke){c.globalAlpha=.34*(1-p.t/p.ttl);c.fillStyle=p.tint;c.beginPath();c.arc(X(p.x,p.y),Y(p.x,p.y,.45),tile*p.size*(.25+p.t/p.ttl*.5),0,TAU);c.fill()}
    c.globalAlpha=1;for(const e of fx)paint(e)
    if(alarm&&!look.reduced){c.setTransform(dpr,0,0,dpr,0,0);const g=c.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.35,cw/2,ch/2,Math.max(cw,ch)*.7);g.addColorStop(0,'#ff3a2a00');g.addColorStop(1,'#ff3a2a');c.globalAlpha=alarm*.4;c.fillStyle=g;c.fillRect(0,0,cw,ch);c.globalAlpha=1}
  }
  return {ready,draw,effect,clear,tileAt,pointAt,resize,get turned(){return turned},get tile(){return tile},spot:(x,y)=>({x:X(x,y),y:Y(x,y)})}
}
