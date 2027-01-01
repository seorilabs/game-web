import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {TUNE,BODIES,makeGame,advance,drop,canDrop,exchange,aim,piece,R} from '../src/solar-merge/rules.mjs'
import {readGame,writeGame,KEY} from '../src/solar-merge/save.mjs'

function run(g,ticks) {
  for(let i=0;i<ticks;i++)advance(g)
}
function pair(k) {
  const g=makeGame(87)
  g.p=[piece(k,180-R[k],340),piece(k,180+R[k],340)]
  return g
}
test('홈에서 두 언어 페이지로 이어지고 전용 공유 그림이 있다',()=>{
  const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
  assert.match(read('index.html'),/href="play\/solar-merge\/"/)
  assert.match(read('play/solar-merge/index.html'),/data-en="Solar Merge/)
  assert.ok(JSON.parse(read('docs/qa/feature-inventory.json')).features.some(f=>f.id==='solar-merge'))
})
test('AC-001 달 두 개부터 다섯 수를 같은 자리에 놓으면 지구와 교환권이 생긴다',()=>{
  const g=makeGame(90)
  assert.deepEqual(g.up,[0,0,1,2,3])
  for(let i=0;i<5;i++) {
    assert.ok(drop(g))
    assert.equal(drop(g),false)
    run(g,140)
    assert.deepEqual(g.p.map(p=>p.k),[i])
  }
  assert.equal(g.score,86)
  assert.equal(g.swap,true)
  assert.deepEqual(g.up.slice().sort(),[0,1,2,3,4])
})
test('AC-001 11단계 지름, 한 번의 소비, 연쇄 보너스와 충돌 경계',()=>{
  assert.deepEqual(BODIES.map(b=>b[0]),'달 수성 화성 금성 지구 해왕성 천왕성 토성 목성 태양 블랙홀'.split(' '))
  assert.equal(R.length,11)
  for(let k=0;k<10;k++){
    assert.ok(R[k]<R[k+1])
    const g=pair(k)
    advance(g)
    assert.deepEqual(g.p.map(p=>p.k),[k+1])
    assert.equal(g.score,TUNE.points[k+1])
    assert.equal(g.swap,k===3)
  }
  const g=pair(0)
  g.p.push(piece(0,180+R[0]*3,340))
  advance(g)
  assert.deepEqual(g.p.map(b=>b.k),[1,0])
  g.p=[piece(1,40,450),piece(1,70,450)]
  advance(g)
  assert.equal(g.score,5+12+5)
  assert.equal(g.chain,2)
  run(g,100)
  g.p=[piece(1,40,450),piece(1,70,450)]
  advance(g)
  assert.equal(g.chain,1)
})
test('AC-002 지구를 그냥 떨어뜨리면 충전되지 않고 같은 조각 교환은 무료로 취소된다',()=>{
 const g=makeGame(1)
 g.up=[4,0,0,3]
 drop(g);run(g,140)
 assert.equal(g.best,4)
 assert.equal(g.swap,false)
 assert.equal(exchange(g),false)
 g.swap=true
 assert.equal(exchange(g),false)
 assert.ok(g.swap)
 g.up=[0,4,3]
 aim(g,-20)
 assert.ok(exchange(g))
 assert.deepEqual(g.up,[4,0,3])
 assert.equal(g.aim,R[4])
 assert.equal(exchange(g),false)
 const h=pair(3)
 h.swap=true; h.up=[1,3]; advance(h)
 assert.ok(exchange(h))
 assert.ok(!exchange(h))
})
test('AC-003 태양은 유지되고 블랙홀은 종료한다',()=>{
 const g=pair(8)
 advance(g)
 assert.equal(g.phase,'play')
 assert.equal(g.best,9)
 const h=pair(9)
 h.swap=true;h.up=[2,3]
 advance(h)
 assert.equal(h.phase,'won')
 const state=structuredClone(h)
 run(h,50)
 assert.equal(drop(h),false)
 assert.equal(exchange(h),false)
 assert.deepEqual(h,state)
})
test('AC-004 첫 낙하, 경고 취소와 2초 경계, 종료 뒤 중복 투입 금지',()=>{
 const g=makeGame(1)
 drop(g);run(g,8)
 assert.equal(g.danger,0)
 g.p=[{...piece(4,180,90),touched:true}]
 g.danger=100
 advance(g)
 assert.equal(g.danger,101)
 g.p[0].y=250;advance(g)
 assert.equal(g.danger,0)
 g.p=[{...piece(4,180,90),touched:true}]
 g.danger=TUNE.limit-2
 advance(g)
 assert.equal(g.phase,'play')
 advance(g)
 assert.equal(g.phase,'lost')
 assert.equal(canDrop(g),false)
})
test('AC-005 낙하 도중 저장한 상태는 같은 틱에서 같은 결과로 진행한다',()=>{
 let data
 const store={setItem(k,v){assert.equal(k,KEY);data=v},getItem(){return data}}
 const game=makeGame(3)
 aim(game,33);drop(game);run(game,10)
 game.swap=true
 const profile={game,record:222,sound:false,reduced:true}
 assert.ok(writeGame(store,profile))
 const second=readGame(store)
 assert.deepEqual(second,profile)
 run(game,220);run(second.game,220)
 assert.deepEqual(second.game,game)
 for(const bad of [null,'broken','{}',JSON.stringify({...JSON.parse(data),game:{...game,p:[{...game.p[0],k:33}]}})]) {
   data=bad
   assert.equal(readGame(store).game,null)
 }
 const locked={getItem(){throw Error()},setItem(){throw Error()}}
 assert.equal(readGame(locked).game,null)
 assert.equal(writeGame(locked,profile),false)
})
test('AC-005 일시적 효과를 저장하지 않고 종료한 판의 기록과 설정만 남긴다',()=>{
 let raw
 const store={getItem:()=>raw,setItem(k,v){raw=v}}
 const game=pair(3);advance(game)
 const profile={game,record:500,sound:true,reduced:false}
 writeGame(store,profile)
 assert.equal(readGame(store).game.events.length,0)
 game.phase='lost'
 writeGame(store,profile)
 assert.deepEqual(readGame(store),{...profile,game:null})
})
test('고정 시드 무작위 입력에서 모든 투입량이 보존되고 판 경계가 유지된다',()=>{
 for(let seed=1;seed<=4;seed++){
   const g=makeGame(seed)
   let mass=0
   for(let turn=0;turn<200&&g.phase==='play';turn++){
     aim(g,Math.sin(turn*7+seed)*200+180)
     if(turn%4===0)exchange(g)
     const k=g.up[0]
     if(drop(g))mass+=2**k
     run(g,55)
     assert.equal(g.p.reduce((n,b)=>n+2**b.k,0),mass)
     assert.ok(g.p.every(b=>b.x>=R[b.k]&&b.x<=360-R[b.k]&&b.y<=490-R[b.k]))
     g.events.length=0
   }
 }
})
