import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('./clear_skies_proto_270101_01.html',import.meta.url),'utf8');
const data=html.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0];
const {create,stamp,stroke,progress,TUNE,DBG_SNAPS,finalGuide}=vm.runInNewContext(data+';({create,stamp,stroke,progress,TUNE,DBG_SNAPS,finalGuide})');
for(const snap of DBG_SNAPS){
  const g=create(snap.round);
  for(const args of snap.actions) stamp(g,...args);
  assert.equal(g.won,false);
  if(!snap.actions.length) assert.equal(progress(g),0);
  else if(snap.round===0) assert.equal(g.spots[0].coat,3);
  else assert(g.leaves[1].gone);
}
for(const order of [[0,1,2],[1,0,2],[2,1,2,0,2]]) {
  for(let round=0;round<3;round++){
    const g=create(round);
    let prev=0,strokes=0;
    for(const t of order){
      const gap=t===2?90:140;
      for(let x=gap/2;x<480+gap/2;x+=gap){
        const px=Math.min(x,480);
        stroke(g,t,{x:px,y:0},{x:px,y:600});
        strokes++;
        assert(progress(g)>=prev);
        prev=progress(g);
        if(g.won) break;
      }
      if(g.won)break;
    }
    assert(g.won);
    assert.equal(progress(g),100);
    assert.equal(stamp(g,2,139,212).length,0);
    console.log('도구 순서',order.join(' '),'배치',round+1,'세로 획',strokes,'완료',progress(g));
  }
}
for(const tool of [0,1,2]){
 const g=create(0);
 for(const t of [0,1,2].filter(x=>x!==tool)){
   for(let x=0;x<=480;x+=48)stroke(g,t,{x,y:0},{x,y:600});
 }
 assert.equal(g.won,false);
 if(tool===1)assert.equal(g.leaves.some(v=>v.gone),false);
 if(tool===2)assert.equal(g.clear,0);
}
const g=create(0);
stroke(g,2,{x:10,y:10},{x:470,y:10});
assert.equal(g.clear,0);
for(const t of [0,1,2])stroke(g,t,{x:10,y:10},{x:470,y:10});
assert.equal(g.grid[55],4);
assert.equal(g.grid[g.grid.length-1],0);
assert.equal(g.won,false);
console.log('도구 생략, 마른 창, 빠른 이동, 국소성, 중복 완료 검증 통과');

// 92%에서 마른 곳과 젖은 곳이 같이 남아도 표시를 따라가면 끝나야 한다.
const almost=create(0);
for(const s of almost.spots)stamp(almost,0,s.x,s.y);
for(const y of [70,218,366,407])stroke(almost,1,{x:1,y},{x:479,y});
for(const y of [50,146,242,338,434])stroke(almost,2,{x:1,y},{x:479,y});
assert.equal(progress(almost),92);
assert.equal(finalGuide(almost).step,'wet');
for(let i=0;i<32&&!almost.won;i++){
  const {step,marks}=finalGuide(almost);
  const {x,y}=marks[0];
  const previous=almost.grid.slice();
  stamp(almost,step==='wet'?1:2,x,y);
  assert.notDeepEqual(almost.grid,previous);
  console.log(step,progress(almost));
}
assert(almost.won);
