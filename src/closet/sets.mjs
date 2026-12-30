// Ready-made outfits and the daily debut concepts.
import {TABS} from './menu.mjs'
import {family} from './color.mjs'
import {TOPS,BOTTOMS,layers} from './wear.mjs'
import {OUTFIT,LOOK} from './look.mjs'

// ---------- outfits ----------
// Only what differs from a plain base is listed; the face, hair, pose and accessories stay the player's own.
const bare={tuck:1,top:1,sleeve:2,collar:0,deco:0,topP:0,bottom:0,bottomP:0,outer:0,outerP:0,sock:0,shoe:1}
const W = (ko,en,o,...c) => ({name:[ko,en],look:{...Object.fromEntries(OUTFIT.map(k=>[k,LOOK[k][1]])),...bare,...o,...paint(c)}})
const paint = ([topA,topB,bottomA=topA,bottomB=topB,outerA=topA,outerB=topB,shoeA='#24202c',shoeB='#ffffff',sockA='#ffffff',sockB=topB,decoColor=topB]) => ({topA,topB,bottomA,bottomB,outerA,outerB,shoeA,shoeB,sockA,sockB,decoColor})
export const OUTFITS = [
  W('청량 세일러','Fresh sailor',{top:7,sleeve:2,collar:9,bottom:1,sock:3,shoe:4},'#ffffff','#2358c8','#2358c8','#ffffff'),
  W('첫 무대 교복','First stage uniform',{top:7,sleeve:7,collar:11,bottom:2,bottomP:5,outer:2,sock:3,shoe:6},'#ffffff','#e0245e','#b3123c','#f7efe4','#17307d','#ffffff'),
  W('딸기 우유 원피스','Strawberry milk dress',{top:20,sleeve:4,collar:8,deco:3,topP:4,sock:11,shoe:4},'#ff9fbe','#ffffff','#ff9fbe','#ffffff','#ffffff','#ff9fbe','#e0245e'),
  W('블랙 스테이지','Black stage',{top:5,sleeve:0,collar:13,bottom:24,outer:5,shoe:10,deco:14},'#24202c','#d9d5de','#24202c','#d9d5de','#24202c','#d9d5de'),
  W('반짝 피날레','Glitter finale',{top:21,sleeve:12,collar:4,deco:16,topP:15,shoe:12},'#b9a2ff','#ffffff','#b9a2ff','#ffffff','#b9a2ff','#ffffff','#e2d8ff'),
  W('치어리더','Cheerleader',{top:31,sleeve:0,collar:2,deco:19,sock:15,shoe:1},'#e0245e','#ffffff','#e0245e','#ffffff','#e0245e','#ffffff','#ffffff','#e0245e','#ffffff','#e0245e','#ffc21f'),
  W('제복 퍼레이드','Parade uniform',{top:7,collar:6,sleeve:7,bottom:1,outer:12,sock:0,shoe:8},'#ffffff','#ffc21f','#ffffff','#101d4a','#17307d','#ffc21f','#ffffff','#ffc21f'),
  W('한복 나들이','Hanbok outing',{top:28,sleeve:18,collar:16,shoe:20,sock:1},'#ff9fbe','#7fdcd8','#7fdcd8','#ffffff','#ffffff','#ffffff','#e0245e','#ffc21f'),
  W('모던 쾌자','Modern kwaeja',{top:14,sleeve:18,collar:16,bottom:18,outer:14,shoe:7},'#ffffff','#24202c','#24202c','#565062','#5f35bf','#ffc21f'),
  W('로리타 티타임','Lolita tea time',{top:27,sleeve:4,collar:8,deco:12,sock:11,shoe:13},'#8fc1ff','#ffffff','#8fc1ff','#ffffff','#8fc1ff','#ffffff','#ffffff','#8fc1ff'),
  W('공주님 무도회','Princess ball',{top:25,sleeve:4,collar:4,deco:16,shoe:12},'#ffdf6b','#ffffff','#ffdf6b','#ffffff','#ffdf6b','#ffffff','#ffc21f'),
  W('인어 전설','Mermaid tale',{top:33,sleeve:12,collar:4,shoe:0},'#2fb7c4','#b9a2ff'),
  W('힙합 크루','Hip hop crew',{top:3,sleeve:3,deco:7,bottom:21,shoe:3,tuck:0,sock:15},'#ffc21f','#24202c','#565062','#24202c','#ffc21f','#24202c','#ffffff','#ffc21f'),
  W('농구 연습','Court practice',{top:15,sleeve:2,collar:2,deco:7,bottom:16,sock:15,shoe:2,tuck:0},'#e8501f','#ffffff','#e8501f','#ffffff','#e8501f','#ffffff','#24202c','#e8501f'),
  W('데님 온 데님','Denim on denim',{top:2,sleeve:2,bottom:25,outer:3,shoe:1},'#ffffff','#4a90f0','#4a90f0','#cfe6ff','#4a90f0','#cfe6ff','#ffffff','#4a90f0'),
  W('겨울 니트','Winter knit',{top:8,sleeve:7,collar:5,bottom:3,bottomP:5,outer:20,sock:5,shoe:18},'#f7efe4','#e0245e','#b3123c','#f7efe4','#a9762f','#f7efe4','#a9762f','#f7efe4','#6f4a26'),
  W('공항 패션','Airport look',{top:3,sleeve:8,bottom:20,outer:15,shoe:3,tuck:0},'#ffffff','#9a94a6','#9a94a6','#ffffff','#24202c','#d9d5de','#ffffff','#9a94a6'),
  W('비 오는 날','Rainy day',{top:1,sleeve:2,topP:1,bottom:15,outer:16,sock:2,shoe:17},'#ffffff','#2358c8','#4a90f0','#ffffff','#ffdf6b','#ffffff','#ffc21f','#ffffff'),
  W('피크닉','Picnic',{top:12,sleeve:4,collar:3,topP:4,bottom:3,sock:1,shoe:14},'#9fdf8a','#ffffff','#ffffff','#9fdf8a','#9fdf8a','#ffffff','#a9762f','#f7efe4'),
  W('록 밴드','Rock band',{top:1,sleeve:1,deco:19,bottom:19,outer:5,shoe:10,tuck:0},'#ffffff','#24202c','#24202c','#e0245e','#24202c','#d9d5de','#24202c','#e0245e','#ffffff','#24202c','#e0245e'),
  W('디스코 나이트','Disco night',{top:6,sleeve:12,topP:15,bottom:22,bottomP:15,shoe:13},'#ffc21f','#ffffff','#a83ec9','#ffffff','#a83ec9','#ffc21f','#ffc21f','#ffffff'),
  W('턱시도','Tuxedo',{top:7,sleeve:7,collar:17,deco:1,bottom:17,outer:19,shoe:6},'#ffffff','#24202c','#24202c','#565062','#24202c','#ffffff'),
  W('마법소녀','Magical girl',{top:27,sleeve:11,collar:9,deco:3,shoe:8,sock:0},'#ffffff','#ff5f94','#ff9fbe','#ffffff','#ff9fbe','#ffffff','#ff5f94','#ffffff'),
  W('포근 잠옷','Cozy pajamas',{top:7,sleeve:8,collar:8,topP:18,deco:1,bottom:18,bottomP:18,shoe:15,tuck:0},'#cfe6ff','#ffffff','#cfe6ff','#ffffff','#cfe6ff','#ffffff','#ffffff','#ffd9e4'),
  W('정원 요정','Garden fairy',{top:13,sleeve:13,collar:4,topP:10,deco:20,bottom:28,shoe:16},'#d9f5c9','#ff9fbe','#9fdf8a','#ffffff','#9fdf8a','#ffffff','#9fdf8a','#ffffff'),
  W('카페 알바','Cafe shift',{top:23,sleeve:14,collar:10,sock:4,shoe:6},'#6f4a26','#ffffff','#6f4a26','#f7efe4','#6f4a26','#f7efe4','#24202c','#ffffff'),
  W('저녁 정원사','Dusk gardener',{top:7,sleeve:20,collar:18,bottom:29,topP:25,shoe:22,sock:11},'#fff5eb','#6ab48e','#6ab48e','#ff9fbe','#ffffff','#fff5eb','#46785b','#ffa3be'),
  W('달꽃 왈츠','Moonflower waltz',{top:34,topP:24,sleeve:20,collar:18,deco:23,shoe:22},'#b9a2ff','#fff1cf','#ffffff','#ffc21f','#ffffff','#ffffff','#855cc2','#ffcfa1'),
  W('장미 연주자','Rose recital',{top:8,collar:12,outer:21,bottom:17,shoe:12,outerP:25},'#fff0e5','#e493b1','#38284c','#fff1cf','#923961','#ffadc9'),
  W('스피드 스타','Speed star',{top:35,sleeve:21,collar:19,bottom:30,shoe:23},'#24202c','#7fdcd8','#412665','#ff5f94','#ff5f94','#ffffff','#af30ad','#70ffdc'),
  W('비트 믹서','Beat mixer',{top:3,tuck:0,sleeve:3,deco:24,bottom:21,bottomP:26,shoe:3},'#ff8c42','#24202c','#363566','#6f68c0','#f4f0ff','#7fdcd8','#fff1de','#6836c7'),
  W('네온 크루','Neon crew',{top:1,outer:22,bottom:1,bottomP:27,sock:10,shoe:23},'#ffffff','#226bff','#24202c','#5178bf','#2358c8','#ffdf6b','#1861a4','#ffdf6b'),
  W('첫 비행','Maiden flight',{top:36,sleeve:22,collar:20,deco:25,bottom:31,shoe:24},'#3a6596','#fff6db','#314669','#ffc450','#ffffff','#f7efe4','#905635','#ffcb64'),
  W('속달 우편','Express mail',{top:22,topP:28,sleeve:14,collar:20,shoe:6,sock:3},'#fff7ed','#f46a51','#ffffff','#88cfe1','#ffffff','#ffffff','#bf4741','#ffd68d'),
  W('구름 정비사','Sky mechanic',{top:1,topP:29,outer:23,bottom:18,shoe:24},'#ffffff','#3278b9','#694733','#f7efe4','#bd6045','#ffc66a','#694733','#ffd9b2'),
  W('파도 지휘자','Wave conductor',{top:7,collar:21,outer:24,bottom:17,shoe:8},'#ecfffa','#30b2bd','#0f4866','#8fc1ff','#18729c','#8bf3e3','#133c70','#82eedf'),
  W('진주 독창회','Pearl aria',{top:37,sleeve:23,collar:21,deco:26,topP:31,shoe:25},'#ff9fbe','#fff7ea','#ffffff','#b9a2ff','#ffffff','#ffffff','#9c6994','#ffdfb9'),
  W('심해 무용수','Deep sea dancer',{top:13,sleeve:23,collar:21,bottom:32,bottomP:30,shoe:25},'#d9fbff','#59ccd2','#6343ac','#9aa6fc','#ffffff','#ffffff','#87cddb','#d7ffff')
]
// The four illustrated collections: three outfits each, after the first 26.
OUTFITS.forEach((o,k)=>{ if (k>25) o.theme=Math.floor((k-26)/3) })

// ---------- concepts ----------
// A wish knows how to check itself, where to find its parts, and one way to meet it (used by tests and hints).
// Where the menu keeps each slot, so a wish can always take the player there.
const slotPath={...Object.fromEntries(TABS.flatMap(t=>t.items.flatMap(i=>[[i.key,`${t.id}/${i.key}`],...(i.pattern?[[i.pattern,`${t.id}/${i.key}`]]:[])]))),item:'extra/itemR',pattern:'wear/top'}
const any = (ko,en,...pairs) => ({text:[ko,en],go:slotPath[pairs[0][0]],
  test:(l,s)=>pairs.some(([k,...ids])=>(k==='item'?[l.itemR,l.itemL]:k==='pattern'?[l.top?l.topP:0,l.bottom?l.bottomP:0,l.outer?l.outerP:0]:[k in s?s[k]:l[k]]).some(v=>ids.includes(v))),
  fix:pairs[0][0]==='item'?{itemR:pairs[0][1]}:pairs[0][0]==='pattern'?{topP:pairs[0][1]}:{[pairs[0][0]]:pairs[0][1]}})
const item = (ko,en,...ids) => any(ko,en,['item',...ids])
const print = (ko,en,...ids) => any(ko,en,['pattern',...ids])
// The colors a person sees: main colors of the clothes that are actually worn.
export const worn = l => [l.top&&'topA',l.bottom&&(!TOPS[l.top].dress||layers(l.top,l.bottom))&&'bottomA',l.outer&&'outerA',l.shoe&&'shoeA'].filter(Boolean).map(k=>family(l[k]))
const NAMES={white:['흰색','white'],black:['검은색','black'],pink:['분홍','pink'],red:['빨강','red'],blue:['파랑','blue'],green:['초록','green'],purple:['보라','purple'],yellow:['노랑','yellow'],brown:['갈색','brown'],orange:['주황','orange']}
const HUES={white:'#ffffff',black:'#24202c',pink:'#ff9fbe',red:'#e0245e',blue:'#4a90f0',green:'#4fbf6b',purple:'#8a63f0',yellow:'#ffdf6b',brown:'#6f4a26',orange:'#ff7a45'}
const tone = (...f) => ({text:[`${f.map(k=>NAMES[k][0]).join('·')} 옷이나 신발 2개`,`2 clothes or shoes in ${f.map(k=>NAMES[k][1]).join(' or ')}`],go:'wear/color',test:l=>worn(l).filter(k=>f.includes(k)).length>1,fix:{topA:HUES[f[0]],shoeA:HUES[f.at(-1)],bottomA:HUES[f[0]]}})
const where = (ko,en,...ids) => any(ko,en,['scene',...ids])
const K = (id,ko,en,story,storyEn,...wishes) => ({id,name:[ko,en],story:[story,storyEn],wishes})

export const CONCEPTS = [
  K('cool-summer','청량 여름','Cool summer','파도처럼 시원한 여름 데뷔 무대!','A summer debut as fresh as the waves!',tone('blue','white'),any('짧은 치마나 반바지','A short skirt or shorts',['bottom',1,2,3,4,5,6,7,8,9,14,15,16]),any('입을 벌려 활짝 웃기','A wide open smile',['mouth',1,2,13]),where('바다·옥상·하늘 배경','Beach, rooftop or sky backdrop',11,8,13)),
  K('dark-star','다크 카리스마','Dark charisma','조명이 꺼지면 시작되는 강렬한 무대.','The show starts when the lights go out.',tone('black'),any('목이 긴 부츠나 워커','Tall boots or combat boots',['shoe',10,8,9,11]),any('초커나 굵은 체인','A choker or heavy chain',['neck',1,8,2,4,3,16]),any('또렷한 눈화장','Bold eye make-up',['shadow',2,3,5,6])),
  K('cheer-up','하이틴 응원단','High-teen cheer','경기장을 들썩이게 할 응원 무대!','A cheer stage that shakes the gym!',any('치어리더 옷이나 테니스 스커트','Cheer dress or tennis skirt',['top',31],['bottom',1,2]),any('높게 묶은 머리','Hair tied up high',['back',12,9,10,21]),item('응원 도구 들기','Hold something to cheer with',23,16,18,20,15,3,4,5),any('운동화','Sneakers',['shoe',1,2,3,21])),
  K('hanbok-fusion','퓨전 한복','Hanbok fusion','전통과 무대가 만난 우아한 컨셉.','Tradition meets the stage.',any('한복 옷 입기','Wear a hanbok piece',['top',28,14],['outer',14],['bottom',13]),any('갓·족두리·비녀·노리개','Gat, jokduri, binyeo or norigae',['hat',20,21],['pin',15],['belt',8]),item('접는 부채 들기','Hold a folding fan',27),where('한옥 마당 배경','Hanok courtyard backdrop',16)),
  K('forest-fairy','숲의 요정','Forest fairy','꽃잎 사이로 날아온 요정이에요.','A fairy who flew in on the petals.',any('나비나 요정 날개','Butterfly or fairy wings',['wing',5,4]),any('꽃이나 새싹 머리 장식','Flowers or a sprout in the hair',['hat',22],['pin',11,12],['ears',14]),tone('green','yellow'),where('꽃밭이나 벚꽃길 배경','Flower field or blossom backdrop',20,10)),
  K('star-voyage','우주 여행','Star voyage','별과 별 사이를 여행하는 무대.','A show between the stars.',where('우주나 별빛 무대','Outer space or starlight stage',14,3),tone('purple','blue'),any('별 모양 장신구','Something star-shaped to wear',['pin',7,21],['earring',3,10],['neck',7],['glasses',6]),any('은하수나 별 눈동자','Galaxy or star eyes',['iris',7,2])),
  K('school-stage','학교 축제','School festival','축제 무대에 처음 오르는 날!','First time on the festival stage!',any('넥타이나 리본 카라','A tie or ribbon collar',['collar',11,10,17,9]),any('블레이저·카디건·니트 조끼','Blazer, cardigan or knit vest',['outer',2,1],['top',16]),print('체크무늬 옷','Something checked',5,4,11),where('교실이나 옥상 배경','Classroom or rooftop backdrop',7,8)),
  K('winter-carol','겨울 캐럴','Winter carol','첫눈 오는 밤의 따뜻한 노래.','A warm song on the first snowy night.',any('비니나 산타 모자','A beanie or Santa hat',['hat',5,4,24]),any('목도리나 쁘띠 스카프','A scarf',['neck',9,10]),tone('red','white'),any('눈 오는 배경이나 효과','Snow around you',['scene',12],['effect',5])),
  K('royal-ball','왕궁 무도회','Royal ball','왕궁 문이 열리면 모두가 돌아봐요.','Every head turns when the doors open.',any('긴 드레스','A long gown',['top',25,24,26]),any('왕관이나 티아라','A crown or tiara',['hat',13,14],['pin',6]),any('긴 장갑','Long gloves',['glove',3,2]),where('궁전 배경','Palace backdrop',15)),
  K('rock-band','록 밴드','Rock band','기타 소리가 심장을 울려요.','The guitar goes straight to the heart.',any('전자 기타나 기타 케이스','An electric guitar or its case',['item',28],['bag',7]),any('라이더 재킷이나 청재킷','A biker or denim jacket',['outer',5,3]),any('스키니·가죽·찢어진 바지','Skinny, leather or ripped pants',['bottom',19,24,25]),any('볼에 번개나 별 붙이기','Lightning or a star on the cheek',['mark',11,5,9])),
  K('retro-disco','레트로 디스코','Retro disco','미러볼 아래에서 빙글빙글!','Spin under the mirror ball!',any('나팔바지나 플랫폼 구두','Flares or platform shoes',['bottom',22],['shoe',13]),print('반짝이는 옷감','Glittery fabric',15,16),any('뽀글머리나 바깥 말림 머리','Big curls or flipped ends',['back',19,2,6]),where('오락실이나 콘서트 무대','Arcade or concert stage',19,2)),
  K('magical-hero','마법소녀','Magical hero','변신! 반짝이는 힘으로 무대를 지켜요.','Transform! Guard the stage with sparkles.',item('요술봉 들기','Hold a magic wand',17),any('큰 리본 달기','A big ribbon',['deco',3],['pin',1,3],['wing',8]),any('프릴이나 튀튀 치마','Frills or a tutu',['bottom',5,6],['top',21,27]),any('반짝이나 별 가루 효과','Sparkle or star effect',['effect',3,7])),
  K('cat-cafe','고양이 카페','Cat café','오늘의 추천 메뉴는 애교예요.','Today’s special is charm.',any('고양이 귀','Cat ears',['ears',1],['hat',19]),any('고양이 꼬리나 방울 초커','A cat tail or bell choker',['tail',1],['neck',3]),any('고양이 수염이나 고양이 눈','Whiskers or cat eyes',['mark',8],['eye',2]),where('카페 배경','Café backdrop',17)),
  K('sports-day','체육 대회','Sports day','땀방울까지 반짝이는 에이스!','The ace who sparkles even in a sweat!',any('저지나 브라톱','A jersey or sports top',['top',15,18]),any('편한 운동 하의','Sporty bottoms',['bottom',16,20,26,15]),any('농구공이나 메달','A basketball or medal',['item',26],['neck',13]),any('운동화','Sneakers',['shoe',1,2,3,21])),
  K('airport','공항 패션','Airport look','비행기를 놓쳐도 스타일은 놓치지 않아요.','You may miss the flight, never the look.',any('마스크나 선글라스','A mask or sunglasses',['glasses',13,4,5,6]),any('편한 바지','Comfortable pants',['bottom',18,20,21,17,26]),any('가방 메기','Carry a bag',['bag',1,5,9,2,3,4,6,7,8,10,11]),any('모자나 헤드셋','A cap, hat or headphones',['hat',1,2,3,4,5,6,7,15,18,19])),
  K('spring-letter','봄날의 고백','Spring letter','벚꽃 아래에서 건네는 첫 노래.','A first song under the blossoms.',where('벚꽃길 배경','Blossom path backdrop',10),item('꽃이나 편지 들기','Hold flowers or a letter',6,7,25),tone('pink','white'),any('발그레한 볼','Rosy cheeks',['cheek',0,2,3,4,5])),
  K('little-devil','꼬마 악마','Little devil','장난은 딱 한 번만 칠게요!','Just one little prank!',any('악마 뿔','Devil horns',['ears',8]),any('악마 날개나 꼬리','Devil wings or tail',['wing',3],['tail',5]),tone('red','black'),any('송곳니나 메롱 입','Fangs or tongue out',['mouth',2,11,14])),
  K('candy-pop','캔디 팝','Candy pop','한 입에 달콤해지는 무대!','A stage as sweet as candy!',any('달콤한 간식','Something sweet to eat',['item',10,21,11],['mouth',16]),any('양갈래나 만두머리','Pigtails or buns',['back',9,8,10,11,15,16,21]),print('물방울이나 하트 무늬','Dots or hearts',6,7,8,23),{text:['옷과 신발을 서로 다른 색 3가지로','3 different colors of clothes and shoes'],go:'wear/color',test:l=>new Set(worn(l)).size>2,fix:{topA:'#ff9fbe',bottomA:'#ffdf6b',shoeA:'#4a90f0'}}),
  K('parade','제복 퍼레이드','Grand parade','북소리에 맞춰 척척!','March to the drums!',any('제복 재킷이나 금줄 장식','A marching jacket or gold braid',['outer',12],['deco',10]),any('제복 모자나 해군 모자','A uniform or sailor cap',['hat',12,11]),any('롱부츠','Tall boots',['shoe',8,9,17]),any('뒷짐이나 만세 자세','Hands behind back or raised',['arm',13,11])),
  K('mermaid','인어 전설','Mermaid tale','바닷속에서 들려온 목소리.','A voice from under the sea.',any('인어 드레스','A mermaid gown',['top',33,26]),any('진주 장신구','Pearls',['neck',5],['earring',1],['pin',16]),{...tone('blue','green'),text:['파랑이나 초록 옷','Blue or green clothes'],test:l=>worn(l).some(k=>k==='blue'||k==='green'),fix:{topA:'#4a90f0'}},any('바닷가 배경이나 비눗방울','Beach backdrop or bubbles',['scene',11],['effect',6])),
  K('hiphop','힙합 크루','Hip hop crew','비트가 나오면 몸이 먼저 움직여요.','The beat drops and you move.',any('야구 모자나 버킷햇','A cap or bucket hat',['hat',2,1,3]),any('굵은 체인','A heavy chain',['neck',8],['belt',3]),any('카고나 와이드 팬츠','Cargo or wide pants',['bottom',21,18,20]),any('춤추거나 손 뻗는 자세','A dancing or reaching pose',['arm',16,10,14])),
  K('tea-party','인형의 티파티','Doll tea party','인형의 집에 초대받았어요.','You are invited to the doll house.',any('로리타나 공주 드레스','A lolita or princess dress',['top',27,25]),any('리본이나 레이스 머리 장식','A ribbon or lace headpiece',['pin',5,22,1,3]),any('프릴 양말이나 긴 양말','Frilly or long socks',['sock',11,14,4]),any('풍성한 인형 속눈썹','Full doll lashes',['lash',4,2,5])),
  K('witch-night','마녀의 밤','Witch’s night','보름달 아래에서 주문을 외워요.','Cast a spell under the full moon.',any('마녀 모자','A witch hat',['hat',8]),tone('purple','black'),any('밤하늘 배경','A night sky backdrop',['scene',9,3,14]),any('달이나 별 장식','A moon or star accent',['mark',14,5],['earring',10],['pin',21])),
  K('berry-bunny','딸기 토끼','Berry bunny','깡충 뛰어나온 새콤달콤 토끼.','A sweet and sour bunny hops out.',any('토끼 귀나 토끼 후드','Bunny ears or hood',['ears',2,3],['hat',16]),any('딸기나 체리 넣기','Something with berries or cherries',['bag',10],['mouth',17],['earring',11],['pin',14]),tone('pink','red','white'),any('토끼 꼬리나 토끼 배낭','A bunny tail or backpack',['tail',4],['bag',6])),
  K('first-live','첫 생방송','First live show','빨간 불이 켜지면, 큐!','When the red light goes on: cue!',where('방송국 세트 배경','Broadcast set backdrop',22),any('마이크 준비','A microphone ready',['item',1,2],['pin',17]),any('명찰이나 사원증','A name tag or staff pass',['deco',21],['neck',14]),any('노래하거나 웃는 입','A singing or smiling mouth',['mouth',10,1,2,13])),
  K('rainy-song','비 오는 날의 노래','Rainy day song','빗방울이 박자를 맞춰 줘요.','Raindrops keep the beat.',any('비옷이나 트렌치코트','A raincoat or trench coat',['outer',16,6]),item('우산 들기','Hold an umbrella',19),any('장화','Rain boots',['shoe',17]),any('비 내리는 효과','Rain effect',['effect',11])),
  K('picnic','무지개 소풍','Rainbow picnic','도시락보다 노래를 먼저 챙겼어요.','We packed a song before the lunch.',any('밀짚모자나 버킷햇','A straw or bucket hat',['hat',15,3]),print('깅엄이나 꽃무늬','Gingham or flowers',4,10,17),any('샌들이나 운동화','Sandals or sneakers',['shoe',14,1,2,3,15,21]),where('무지개나 꽃밭 배경','Rainbow or flower field backdrop',21,20)),
  K('grand-prize','대상 시상식','Grand prize night','올해의 신인상은 바로…!','And the rookie of the year is…!',item('트로피 들기','Hold the trophy',22),any('드레스나 연미복','A gown or tailcoat',['top',24,25,26,32,33,21],['outer',19]),any('귀걸이','Earrings',['earring',1,2,3,4,5,6,7,8,9,10,11,12,13]),where('레드카펫 배경','Red carpet backdrop',23)),
  K('moon-waltz','달꽃이 피면','Moonflower ball','꽃봉오리가 피는 순간에 맞춰 춤춰요.','Dance as the moonflowers open.',where('달빛 온실','Moon garden',28),any('겹꽃 드레스','Double bloom gown',['top',34]),any('튤립 소매','Tulip sleeves',['sleeve',20]),any('은방울꽃 귀걸이','Lily bells',['earring',15])),
  K('firefly-walk','반딧불 산책','Firefly stroll','작은 등불로 정원 길을 밝혀요.','Light a path through the garden.',item('유리 등불','Glass lantern',29),any('정원 보닛','Garden bonnet',['hat',26]),any('반딧불 효과','Fireflies',['effect',13]),any('장미 플랫','Rose flats',['shoe',22])),
  K('night-race','야간 레이스','Night race','빛이 지나간 자리에 별이 남아요.','Leave a trail of stars.',where('네온 롤러장','Neon rink',29),any('레이싱 재킷','Racing jacket',['outer',22]),any('별 옆선 바지','Star track pants',['bottom',30]),any('스케이트','Skates',['shoe',23,19])),
  K('first-dj','첫 디제잉','First DJ set','첫 곡에 맞춰 미러볼이 돌아가요.','Spin the disco ball on the first beat.',any('카세트 가방','Cassette bag',['bag',13]),any('지그재그 뱅','Zigzag crop',['bangs',19]),item('미러볼 응원봉','Disco wand',30),any('빛의 궤적','Laser trails',['effect',14])),
  K('sky-post','하늘 우편','Sky delivery','구름 너머로 첫 팬레터를 배달해요.','Deliver fan mail across the clouds.',where('구름 우체국','Sky post',30),any('비행사 모자','Pilot cap',['hat',28]),any('날개 우편 가방','Winged satchel',['bag',14]),any('파일럿 부츠','Pilot boots',['shoe',24])),
  K('paper-flight','종이비행기','Paper flight','편지를 접어 날려 봐요.','Send a note on a paper plane.',item('날개 편지','Winged letter',31),any('우표 배지','Postage badge',['deco',25]),any('종이비행기 핀','Plane clip',['pin',26]),any('항공 우표 테두리','Air mail frame',['frame',15])),
  K('shell-choir','조개 합창단','Shell choir','파도가 밀려오면 함께 노래해요.','Sing together as the tide comes in.',where('산호 극장','Coral theater',31),item('조개 마이크','Shell mic',32),any('물결 치마','Tide skirt',['bottom',32]),any('산호 왕관','Coral crown',['hat',29])),
  K('jelly-ball','해파리 무도회','Jellyfish ball','바닷속 빛을 따라 천천히 돌아요.','Twirl in the underwater glow.',any('진주 무대복','Pearl tunic',['top',37]),any('해파리 소매','Jelly bells',['sleeve',23]),any('진주 샌들','Pearl sandals',['shoe',25]),any('바다 햇살','Sea light',['effect',16]))
]
export {dayNumber} from '../studio/looks.mjs'
export const conceptOf = day => CONCEPTS[((day*11)%CONCEPTS.length+CONCEPTS.length)%CONCEPTS.length]
export const met = (concept,look,set) => concept.wishes.map(w=>!!w.test(look,set))
