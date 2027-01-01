import assert from 'node:assert/strict'
import {readFileSync} from "node:fs";
const core=readFileSync(new URL('./solar_merge_proto_270101_01.html',import.meta.url),'utf8').split('/*CORE_START*/')[1].split('/*CORE_END*/')[0];
const {makeGame,aim,drop,advance,exchange,landing,R,TUNE}=new Function(core+';return {makeGame,aim,drop,advance,exchange,landing,R,TUNE}')();
for(const [key,score,phase,chain] of [
  ["sun",3925,"play",[1,2,3,4,5]],
  ["dark",7625,"won",[1,2,3,1,2,3]]
]){
  const g=makeGame(42,key)
  assert.ok(drop(g))
  for(let tick=0;tick<180;tick++)advance(g)
  assert.deepEqual(g.events.map(e=>e.chain),chain)
  assert.equal(g.score,score)
  assert.equal(g.phase,phase)
}
function move(g,mode,rand){
  if(mode===0){aim(g,rand()*360);return;}
  const k=g.up[0];
  const options=[k];
  if(mode===2&&g.swap)options.push(g.up[1]);
  let best=-Infinity;
  let choice;
  for (const item of options) {
    for (let x=R[item];x<=360-R[item];x+=6) {
      const y=landing(g,item,x);
      if(y<40)continue;
      const match=g.p.find(b=>b.k===item && Math.hypot(b.x-x,b.y-y)<2*R[item]+.5);
      const value=y+(match?500:0)-Math.abs(x-(item*65+28))*(mode===2?.55:.05)+rand()*3;
      if(value>best){choice=[item,x];best=value}
    }
  }
  if(!choice)return;
  if(choice[0]!==k) exchange(g);
  aim(g,choice[1]+(rand()-.5)*(mode===1?30:5))
}
for(const mode of [0,1,2]){
 const results=[];
 for(let s=1;s<=Number(process.argv[2]||12);s++){
   let z=s*1759;
   const rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
   const g=makeGame(s); const m={}; let placed=0;
   for(let n=0;n<300&&g.phase==="play";n++){
     move(g,mode,rand);
     const level=g.up[0];
     if(drop(g))placed+=2**level;
     for(let i=0;i<92;i++)advance(g);
     for(const e of g.events) if(!m[e.k])m[e.k]=g.turn;
     g.events.length=0;
     if(!g.p.every(b=>[b.x,b.y,b.vx,b.vy].every(Number.isFinite)))throw Error('NaN');
     const mass=g.p.reduce((v,b)=>v+2**b.k,0);
     if(mass!==placed)throw Error('lost mass');
   }
   results.push([g.turn,g.best+1,g.phase,m[4]||0,m[9]||0,m[10]||0])
 }
 console.log(mode,JSON.stringify(results));
}
