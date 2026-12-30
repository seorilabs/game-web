// Ready-made outfits and the daily orders.
import {TABS} from './menu.mjs'
import {family} from './color.mjs'
import {TOPS} from './wear.mjs'
import {TAILS} from './body.mjs'
import {OUTFIT,LOOK,choose} from './look.mjs'

// ---------- outfits ----------
// Only what differs from a bare cat is listed; the coat, face, pose and other extras stay the player's own.
const bare={top:0,sleeve:2,collar:0,deco:0,topP:0,bottom:0,bottomP:0,outer:0,outerP:0,sock:0,shoe:0,hat:0,neck:0}
const paint = ([topA='#ffffff',topB='#ff9fbe',bottomA=topA,bottomB=topB,outerA=topA,outerB=topB,shoeA='#6f4a26',shoeB='#ffffff',sockA='#ffffff',sockB=topB,decoColor=topB]) => ({topA,topB,bottomA,bottomB,outerA,outerB,shoeA,shoeB,sockA,sockB,decoColor})
// hat and neck come with the colors people expect of them; an outfit may give its own as "#main #second".
const W = (theme,ko,en,o,...c) => {
  const {hatC,neckC,...parts}=o, own=k=>{ const l=choose(choose({...DEFAULTS,[k]:0},k,0),k,parts[k]??0), given=(k==='hat'?hatC:neckC)?.split(' '); return {[k+'A']:given?.[0]??l[k+'A'],[k+'B']:given?.[1]??l[k+'B']} }
  return {name:[ko,en],theme,look:{...Object.fromEntries(OUTFIT.map(k=>[k,LOOK[k][1]])),...bare,...parts,...paint(c),...own('hat'),...own('neck')}}
}
const DEFAULTS=Object.fromEntries(Object.entries(LOOK).map(([k,[,d]])=>[k,d]))
export const THEMES = ['일상|Everyday','일하는 냥|At work','동화 속|Storybook','계절과 명절|Seasons','변장 놀이|Dress-up'].map(s=>({name:s.split('|')}))
export const OUTFITS = [
  W(0,'동네 산책','Neighborhood walk',{top:6,sleeve:7,deco:5,bottom:4,shoe:1},'#ffdf6b','#ffffff','#4a90f0','#cfe6ff','#ffdf6b','#ffffff','#ffffff','#4a90f0','#ffffff','#ffdf6b','#ff7a45'),
  W(0,'낮잠 잠옷','Nap pajamas',{top:13,sleeve:7,collar:4,topP:18,shoe:9,hat:43,hatC:'#cfe6ff #ffffff'},'#cfe6ff','#ffffff','#cfe6ff','#ffffff','#cfe6ff','#ffffff','#ffffff','#ff9fbe'),
  W(0,'학교 가는 길','On the way to school',{top:42,sleeve:7,collar:8,bottom:2,bottomP:5,sock:3,shoe:11},'#17307d','#ffffff','#b3123c','#f7efe4','#17307d','#ffffff','#5e2f1e','#ffffff','#ffffff','#17307d'),
  W(0,'세일러 소풍','Sailor picnic',{top:17,sleeve:2,collar:5,deco:8,sock:2,shoe:2,hat:4,hatC:'#f0d293 #2358c8'},'#ffffff','#2358c8','#ffffff','#2358c8','#ffffff','#2358c8','#2358c8','#ffffff','#ffffff','#2358c8','#e0245e'),
  W(0,'멜빵 데이트','Dungaree date',{top:11,topP:0,sleeve:2,deco:2,shoe:1,neck:9,neckC:'#e0245e #ffffff'},'#4a90f0','#ffdf6b','#4a90f0','#ffffff','#4a90f0','#ffffff','#e0245e','#ffffff','#ffffff','#4a90f0','#ff5f94'),
  W(0,'가을 카디건','Autumn cardigan',{top:8,sleeve:7,bottom:5,bottomP:5,outer:1,sock:7,shoe:11,hat:5,hatC:'#a9662f #6f4a26'},'#f7efe4','#a9762f','#a9662f','#ffc21f','#d99a4e','#f7efe4','#5e2f1e','#ffffff','#f7efe4','#a9762f'),
  W(0,'동네 축구왕','Alley striker',{top:23,sleeve:2,collar:1,deco:7,bottom:1,sock:5,shoe:13},'#e0245e','#ffffff','#ffffff','#e0245e','#e0245e','#ffffff','#24202c','#ffffff','#ffffff','#e0245e','#ffffff'),
  W(0,'힙한 골목대장','Alley boss',{top:3,sleeve:3,topP:33,bottom:10,outer:13,shoe:17,hat:1,neck:19,hatC:'#24202c #ffc21f'},'#ffffff','#24202c','#5f6b34','#ffffff','#24202c','#ffc21f','#a9762f','#ffffff'),
  W(0,'티타임 원피스','Tea time dress',{top:18,sleeve:4,collar:10,deco:9,sock:6,shoe:2,neck:10},'#b9a2ff','#ffffff','#b9a2ff','#ffffff','#b9a2ff','#ffffff','#8a63f0','#ffffff','#ffffff','#b9a2ff','#8a63f0'),
  W(1,'꼬마 요리사','Little chef',{top:5,sleeve:7,collar:11,bottom:3,bottomP:4,shoe:11,hat:11},'#ffffff','#e0245e','#24202c','#ffffff','#ffffff','#e0245e','#24202c','#ffffff'),
  W(1,'야옹 의사 선생님','Doctor Meow',{top:5,sleeve:7,collar:8,bottom:3,outer:14,shoe:11,neck:16},'#cfe6ff','#2358c8','#565062','#ffffff','#ffffff','#d9d5de','#24202c','#ffffff'),
  W(1,'순찰 대장','Patrol captain',{top:5,sleeve:6,collar:8,bottom:3,outer:25,shoe:17,hat:12,hatC:'#2358c8 #17307d',neck:17},'#cfe6ff','#17307d','#17307d','#ffffff','#2358c8','#ffc21f','#24202c','#d9d5de'),
  W(1,'우체부','Mail carrier',{top:5,sleeve:7,collar:9,bottom:1,sock:3,shoe:11,outer:11,hat:12,hatC:'#c9303e #24202c'},'#ffffff','#c9303e','#17307d','#ffffff','#c9303e','#ffdf6b','#5e2f1e','#ffffff'),
  W(1,'우주 비행사','Astronaut',{top:26,sleeve:7,shoe:21,hat:34},'#f4f4f8','#ff7a45','#f4f4f8','#ff7a45','#f4f4f8','#ff7a45','#d9d5de','#ff7a45'),
  W(1,'소방대원','Fire crew',{top:12,sleeve:7,collar:12,deco:14,shoe:3,hat:14,hatC:'#e0245e #ffc21f'},'#e0452e','#ffdf6b','#e0452e','#ffdf6b','#e0452e','#ffdf6b','#24202c','#ffdf6b'),
  W(1,'카페 직원','Barista',{top:21,sleeve:4,collar:7,sock:2,shoe:2,hat:5,hatC:'#5e2f1e #ffffff'},'#6f4a26','#ffffff','#6f4a26','#ffffff','#6f4a26','#ffffff','#24202c','#ffffff'),
  W(1,'바다의 선장','Sea captain',{top:7,sleeve:7,topP:1,bottom:3,outer:3,shoe:11,hat:12},'#ffffff','#17307d','#ffffff','#17307d','#17307d','#ffc21f','#5e2f1e','#ffffff'),
  W(1,'화가의 오후','Afternoon painter',{top:3,sleeve:8,collar:11,deco:25,bottom:4,shoe:11,hat:5},'#fff6e8','#e0245e','#2358c8','#ffffff','#fff6e8','#e0245e','#6f4a26','#ffffff','#ffffff','#ff9fbe','#7fdcd8'),
  W(2,'공주님 무도회','Princess ball',{top:19,sleeve:4,collar:6,deco:8,shoe:12,hat:9,neck:11,neckC:'#ffc21f #ff9fbe'},'#ff9fbe','#ffffff','#ff9fbe','#ffffff','#ff9fbe','#ffffff','#ffffff','#ff9fbe','#ffffff','#ff9fbe','#ff5f94'),
  W(2,'장화 신은 고양이','Puss in boots',{top:34,sleeve:8,collar:6,bottom:7,outer:8,shoe:15,hat:3,hatC:'#6d1230 #ffc21f'},'#ffffff','#ffffff','#a9762f','#ffffff','#b3123c','#ffc21f','#6f4a26','#ffc21f'),
  W(2,'꼬마 마녀','Little witch',{top:43,sleeve:9,collar:17,outer:0,sock:4,shoe:16,hat:6,neck:0},'#5f35bf','#371f7a','#5f35bf','#371f7a','#371f7a','#ff7a45','#371f7a','#ffc21f','#ff7a45','#371f7a'),
  W(2,'숲의 요정','Forest fairy',{top:43,sleeve:15,collar:15,deco:12,shoe:6,hat:44},'#9fdf8a','#fff2b8','#9fdf8a','#ffffff','#9fdf8a','#ffffff','#5fb35a','#fff2b8','#ffffff','#9fdf8a','#ff9fbe'),
  W(2,'인어 노래','Mermaid song',{top:35,sleeve:16,collar:18,shoe:0,hat:9,hatC:'#7fdcd8 #ff9fbe',neck:10},'#7fdcd8','#b9a2ff'),
  W(2,'별밤 마법사','Starry wizard',{top:3,sleeve:13,topP:24,outer:15,outerP:9,shoe:16,hat:6,hatC:'#17307d #ffdf6b'},'#b9a2ff','#ffffff','#17307d','#ffffff','#17307d','#ffdf6b','#17307d','#ffdf6b'),
  W(2,'왕의 행차','The king arrives',{top:37,sleeve:7,collar:6,bottom:7,outer:9,sock:14,shoe:2,hat:8},'#ffffff','#ffc21f','#b3123c','#ffc21f','#b3123c','#ffffff','#24202c','#ffc21f'),
  W(2,'해적 선장','Pirate captain',{top:34,sleeve:8,bottom:19,outer:20,shoe:17,hat:16},'#ffffff','#e0245e','#565062','#ffffff','#b3123c','#ffc21f','#24202c','#ffc21f'),
  W(2,'앨리스의 오후','Curious afternoon',{top:21,sleeve:4,collar:4,sock:4,shoe:2,neck:5,neckC:'#24202c #ffffff'},'#8fc1ff','#ffffff','#8fc1ff','#ffffff','#8fc1ff','#ffffff','#24202c','#ffffff','#ffffff','#24202c'),
  W(3,'설날 한복','New Year hanbok',{top:15,sleeve:12,bottom:13,shoe:6,hat:18,neck:4},'#ffdf6b','#e0245e','#e0245e','#ffffff','#ffffff','#ffffff','#e0245e','#ffffff','#ffffff','#ffffff'),
  W(3,'선비의 산책','Scholar’s stroll',{top:15,sleeve:7,bottom:3,outer:18,shoe:6,hat:17,neck:0},'#ffffff','#8fc1ff','#ffffff','#d9d5de','#cfe6ff','#2358c8','#ffffff','#24202c'),
  W(3,'여름 축제 유카타','Summer festival yukata',{top:14,topP:38,sleeve:13,shoe:20,neck:0},'#2358c8','#ffffff','#2358c8','#ffffff','#2358c8','#e0245e','#a9762f','#e0245e'),
  W(3,'바캉스 첫날','First day of vacation',{top:32,sleeve:2,bottom:25,shoe:7,hat:4,neck:13},'#ff7a45','#ffdf6b','#2fb7c4','#ffffff','#ff7a45','#ffdf6b','#a9762f','#ffdf6b'),
  W(3,'장마철 노란 비옷','Yellow raincoat',{top:1,topP:1,sleeve:2,bottom:1,outer:12,shoe:3},'#ffffff','#2358c8','#4a90f0','#ffffff','#ffdf6b','#ffffff','#ffc21f','#ffffff'),
  W(3,'호박 파티','Pumpkin party',{top:30,sleeve:12,collar:14,sock:4,shoe:16,hat:6,hatC:'#24202c #ff7a45'},'#ff9f43','#24202c','#ff9f43','#24202c','#ff9f43','#24202c','#24202c','#ff9f43','#24202c','#ff9f43'),
  W(3,'산타의 조수','Santa’s helper',{top:36,sleeve:14,collar:13,sock:14,shoe:4,hat:15,neck:1,neckC:'#1f8f58 #ffc21f'},'#e0245e','#ffffff','#e0245e','#ffffff','#e0245e','#ffffff','#5e2f1e','#ffffff','#ffffff','#e0245e'),
  W(3,'첫눈 오는 날','First snow',{top:40,sleeve:7,bottom:3,outer:10,sock:0,shoe:4,hat:2,neck:7},'#f7efe4','#1f8f58','#565062','#ffffff','#8fc1ff','#ffffff','#a9762f','#ffffff'),
  W(3,'벚꽃 원피스','Blossom dress',{top:18,topP:10,sleeve:10,collar:15,shoe:5,hat:4,hatC:'#f7efe4 #ff9fbe',neck:0},'#ffd9e4','#ff9fbe','#ffd9e4','#ff9fbe','#ffd9e4','#ff9fbe','#ff9fbe','#ffffff'),
  W(4,'꿀벌','Bumblebee',{top:31,sleeve:12,collar:13,shoe:18,hat:31,hatC:'#24202c #24202c',neck:0},'#ffd34d','#24202c','#ffd34d','#24202c','#ffd34d','#24202c','#24202c','#ffd34d'),
  W(4,'초록 공룡','Green dinosaur',{top:28,sleeve:6,shoe:9,hat:23},'#6fbf7a','#fff2b8','#6fbf7a','#fff2b8','#6fbf7a','#fff2b8','#6fbf7a','#fff2b8'),
  W(4,'아기 상어','Baby shark',{top:27,sleeve:6,shoe:10,hat:22},'#7f9cc4','#ffffff','#7f9cc4','#ffffff','#7f9cc4','#ffffff','#5a7aa8','#ffffff'),
  W(4,'새콤한 딸기','Tangy strawberry',{top:29,sleeve:4,collar:15,shoe:2,hat:29,neck:0},'#ff5a6e','#ffe27a','#ff5a6e','#ffffff','#ff5a6e','#ffffff','#1f8f58','#ffffff'),
  W(4,'갓 쪄낸 만두','Fresh dumpling',{top:44,sleeve:4,shoe:18,hat:32,neck:0},'#fff6e8','#ff9f7a','#fff6e8','#ff9f7a','#fff6e8','#ff9f7a','#ffffff','#d9d5de'),
  W(4,'생일 케이크','Birthday cake',{top:41,sleeve:10,shoe:19,hat:10,neck:0},'#ffd9e4','#ffffff','#ffd9e4','#ffffff','#ffd9e4','#ffffff','#ff5f94','#ffdf6b'),
  W(4,'붕대 미라','Wrapped mummy',{top:38,sleeve:6,shoe:0,hat:0,neck:0},'#f7efe4','#c9b99a'),
  W(4,'백조의 호수','Swan lake',{top:22,sleeve:0,collar:15,sock:14,shoe:5,hat:9,neck:0},'#ffffff','#cfe6ff','#ffffff','#cfe6ff','#ffffff','#cfe6ff','#ffffff','#cfe6ff','#ffffff','#cfe6ff')
]

// ---------- orders ----------
// A wish knows how to check itself, where to find its parts, and one way to meet it (used by tests and hints).
// Where the menu keeps each slot, so a wish can always take the player there.
const slotPath={...Object.fromEntries(TABS.flatMap(t=>t.items.flatMap(i=>[[i.key,`${t.id}/${i.key}`],...(i.pattern?[[i.pattern,`${t.id}/${i.key}`]]:[])]))),item:'extra/itemR',pattern:'wear/top'}
// A collar without a top or a charm without a tail is chosen but not seen, so it does not count.
const seen = (l,k) => k==='collar'||k==='deco'?l.top:k==='charm'?TAILS[l.tail].p:true
const any = (ko,en,...pairs) => ({text:[ko,en],go:slotPath[pairs[0][0]],
  test:(l,s)=>pairs.some(([k,...ids])=>seen(l,k)&&(k==='item'?[l.itemR,l.itemL]:k==='pattern'?[l.top?l.topP:0,l.bottom?l.bottomP:0,l.outer?l.outerP:0]:[k in s?s[k]:l[k]]).some(v=>ids.includes(v))),
  fix:pairs[0][0]==='item'?{itemR:pairs[0][1]}:pairs[0][0]==='collar'?{top:1,collar:pairs[0][1]}:pairs[0][0]==='pattern'?{top:3,topP:pairs[0][1]}:{[pairs[0][0]]:pairs[0][1]}})
const item = (ko,en,...ids) => any(ko,en,['item',...ids])
const print = (ko,en,...ids) => any(ko,en,['pattern',...ids])
// The colors a person sees: main colors of what is actually worn, the hat included.
export const worn = l => [l.top&&'topA',l.bottom&&!TOPS[l.top].dress&&!TOPS[l.top].suit&&'bottomA',l.outer&&'outerA',l.shoe&&'shoeA',l.hat&&'hatA'].filter(Boolean).map(k=>family(l[k]))
const NAMES={white:['흰색','white'],black:['검은색','black'],pink:['분홍','pink'],red:['빨강','red'],blue:['파랑','blue'],green:['초록','green'],purple:['보라','purple'],yellow:['노랑','yellow'],brown:['갈색','brown'],orange:['주황','orange']}
const HUES={white:'#ffffff',black:'#24202c',pink:'#ff9fbe',red:'#e0245e',blue:'#4a90f0',green:'#4fbf6b',purple:'#8a63f0',yellow:'#ffdf6b',brown:'#6f4a26',orange:'#ff7a45'}
const tone = (...f) => ({text:[`${f.map(k=>NAMES[k][0]).join('·')} 옷·모자·신발 2개`,`Clothes, hat or shoes: 2 in ${f.map(k=>NAMES[k][1]).join(', ').replace(/, ([^,]*)$/,' or $1')}`],go:'wear/color',test:l=>worn(l).filter(k=>f.includes(k)).length>1,fix:{shoe:1,topA:HUES[f[0]],shoeA:HUES[f.at(-1)],bottomA:HUES[f[0]],hatA:HUES[f[0]],outerA:HUES[f[0]]}})
// For an order that names no garment of its own.
const dressed = wish => ({...wish,fix:{top:1,...wish.fix}})
const where = (ko,en,...ids) => any(ko,en,['scene',...ids])
const K = (id,ko,en,story,storyEn,...wishes) => ({id,name:[ko,en],story:[story,storyEn],wishes})

export const CONCEPTS = [
  K('fish-market','생선 가게 단골','Fish market regular','오늘 들어온 생선은 제가 먼저 볼게요.','I get first look at today’s catch.',where('생선 가게','The fish market',8),item('생선 들기','Hold a fish',1,27),any('장바구니나 생선 가방','A basket or fish bag',['bag',5,1]),any('메이드복이나 멜빵 달린 옷','A maid dress or something with straps',['top',21,11,20],['bottom',18])),
  K('moon-roof','달밤의 지붕 모임','Rooftop meeting','보름달이 뜨면 지붕에서 만나요.','Meet me on the roof at full moon.',where('달밤의 지붕','The moonlit roof',7),any('잠자리 모자나 별·달 장식','A nightcap or stars and moons',['hat',43],['pattern',9,16,24],['collar',16],['outer',24],['deco',3,22],['pin',19,7],['sock',15],['shoe',19],['mark',2,3,9],['cheek',5],['charm',5],['glasses',4],['seat',9],['item',35]),any('별이나 은하수를 담은 눈','Eyes with stars or a galaxy in them',['iris',8,5],['eye',2,14,19]),tone('blue','purple','black')),
  K('witch-errand','마녀의 심부름','Errand for a witch','물약 한 병만 전해 줄래요?','Would you deliver just one potion?',any('마녀 모자','A witch hat',['hat',6]),item('물약이나 빗자루','A potion or a broom',24,17),any('마녀 로브나 뾰족한 신발','A robe or pointy shoes',['outer',15],['shoe',16]),where('마법 공방이나 호박밭','Potion workshop or pumpkin patch',23,24)),
  K('puss-boots','장화 신은 고양이','Puss in boots','장화 한 켤레면 왕도 만날 수 있어요.','With one pair of boots I could meet the king.',any('장화나 부츠','Boots',['shoe',15,17,3,4,16,21,22,23]),any('챙 있는 모자','A hat with a brim',['hat',3,1,4,6,7,12,16,17,19]),any('망토 두르기','A cape or cloak',['outer',8,9,21],['collar',17]),any('앞발을 허리에 척','Paws on hips',['arm',6,5])),
  K('box-lover','상자는 못 참지','If it fits, I sit','비싼 옷보다 상자가 더 좋아요.','I like the box more than the gift.',any('상자에 들어가기','Get in a box',['seat',2,8]),any('통통하거나 뚱뚱한 체형','A chubby or round build',['build',2,3]),any('졸리거나 웃는 눈','Sleepy or smiling eyes',['eye',3,8,9]),item('장난감이나 털실','A toy or some yarn',5,3,4,13,21,33)),
  K('winter-cabin','겨울 오두막','Winter cabin','난로 앞자리는 제 거예요.','The spot by the fire is mine.',any('목도리나 스누드','A scarf or snood',['neck',7,8,6],['collar',11]),any('니트나 패딩','A knit or a puffer',['top',7,8,9,39,40],['outer',1,10,11]),where('눈 오는 오두막이나 크리스마스 거실','Snowy cabin or Christmas room',17,25),any('폭신한 신발','Fluffy shoes',['shoe',4,9,18])),
  K('spring-picnic','봄 소풍','Spring picnic','도시락에는 붕어빵 두 개!','Two fish buns in my lunch box!',where('꽃밭이나 벚꽃길','Flower field or blossom lane',11,12),any('꽃 장식','Something with flowers',['hat',44,28],['pin',4,5,6],['neck',13],['deco',12],['collar',15],['charm',4],['item',28],['mouth',16],['cheek',8],['wing',9],['pattern',10]),item('간식 들기','Hold a snack',10,2,6,7,8,11,25,26,31,32,38),any('꽃무늬나 체크무늬','Flowers or checks',['pattern',10,4,5,13],['sock',9])),
  K('sea-captain','바다의 선장','Sea captain','저 등대까지 전속력으로!','Full speed to the lighthouse!',any('선장이나 세일러 모자','A captain or sailor hat',['hat',12,13]),where('부두나 바닷가','The pier or the seaside',14,13),any('세일러 카라나 닻 장식','A sailor collar or an anchor',['collar',5],['deco',23],['top',17]),tone('blue','white')),
  K('pirate-treasure','보물찾기 해적','Treasure pirate','보물 지도에 참치캔 표시가 있어요!','The map marks a can of tuna!',any('해적 모자나 두건','A pirate hat or bandana',['hat',16],['pin',14]),any('안대 쓰기','An eye patch',['glasses',10]),item('금화나 깃발','A gold coin or a flag',12,37),any('송곳니나 씨익 웃는 입','Fangs or a grin',['mouth',4,10])),
  K('cat-cafe','고양이 카페 첫 출근','First day at the café','손님이 저를 주문하시면 어쩌죠?','What if a guest orders me?',where('고양이 카페','The cat café',10),any('메이드복이나 메이드 머리띠','A maid dress or band',['top',21],['pin',13]),any('이름표나 사원증','A name tag or staff pass',['deco',15],['neck',2,24]),item('마실 것이나 도넛','A drink or a doughnut',7,32,11)),
  K('new-year','설날 세배','New Year greetings','새해 복 많이 받으라냥!','Happy New Year, meow!',any('한복 입기','Wear hanbok',['top',15],['bottom',13],['outer',17,18]),any('갓이나 족두리, 비녀','A gat, jokduri or binyeo',['hat',17,18],['pin',16]),any('고무신','Gomusin shoes',['shoe',6]),where('한옥 대청마루','The hanok porch',5)),
  K('lucky-cat','복을 부르는 고양이','Lucky cat','왼쪽 오른쪽, 복이 들어와요.','Left, right, here comes the luck.',any('복 부르는 앞발','The lucky paw pose',['arm',1]),item('금화 들기','Hold the lucky coin',12),any('방울 목걸이','A bell collar',['neck',1,18]),dressed(tone('red','yellow','white'))),
  K('space-cat','우주 정거장 고양이','Space station cat','중력이 없으니 낮잠이 더 좋아요.','Naps are better without gravity.',any('우주복','A space suit',['top',26]),any('우주 헬멧이나 어항 모자, 로켓 배낭','A space or fishbowl helmet, or a jet pack',['hat',34,35],['wing',10]),where('우주 정거장','Outer space',20),any('비행기 자세나 우주선 타기','Fly like a plane or ride a saucer',['arm',13],['seat',15])),
  K('rain-day','비 오는 날','Rainy day','물웅덩이는 피해서 걸어요.','Walk around the puddles, please.',any('비옷이나 트렌치코트','A raincoat or trench coat',['outer',12,6]),any('장화','Rain boots',['shoe',3,23]),item('우산 들기','Hold an umbrella',36),any('비 내리는 풍경','Rain around you',['effect',10],['scene',28])),
  K('yarn-party','털실 파티','Yarn party','누가 풀었는지는 비밀이에요.','Who unraveled it is a secret.',item('털실 뭉치','A ball of yarn',4),any('털실로 꾸미기','Something with yarn',['neck',22],['deco',24],['pattern',36],['frame',17]),any('니트 옷','Something knitted',['top',7,8,9,39,40],['outer',1]),where('털실 나라','Yarn land',22)),
  K('library-cat','도서관 고양이','Library cat','책 위에 앉는 게 제 일이에요.','My job is to sit on the books.',where('도서관','The library',9),any('안경 쓰기','Wear glasses',['glasses',1,2,3,4,5,8,14,15]),item('책 들기','Hold a storybook',20),any('카디건이나 조끼','A cardigan or a vest',['outer',1,11,17,23],['top',9,39,42])),
  K('beach-holiday','고양이 바캉스','Cat holiday','물은 싫지만 바다는 좋아요.','I hate water but I love the sea.',where('바닷가','The seaside',13),any('튜브 끼기','A swim ring',['bag',11,12]),any('선글라스나 물안경','Sunglasses or goggles',['glasses',6,7,9,16]),any('하와이안 셔츠나 수영복','An aloha shirt or swimwear',['top',32,27],['bottom',25,21])),
  K('grand-ball','궁전 무도회','Grand ball','열두 시가 되면 우다다 뛸 거예요.','At midnight I will zoom around.',any('드레스나 연미복','A gown or tailcoat',['top',19,18,35,41,43],['outer',20]),any('왕관 쓰기','A crown',['hat',8,9,44]),any('보석이나 진주 목걸이','Jewels or pearls',['neck',11,10],['collar',18]),any('레이스나 긴 장갑','Lace cuffs or long gloves',['glove',4,9])),
  K('doctor-visit','동물 병원 견학','Clinic visit','오늘은 제가 선생님이에요.','Today I am the doctor.',any('실험 가운','A white lab coat',['outer',14]),any('청진기나 넥카라','A stethoscope or a cone',['neck',16,15]),any('반창고나 붕대','A plaster or bandage',['mark',6,8],['charm',9],['glove',13],['top',38]),tone('white','blue')),
  K('bee-garden','꿀벌 정원','Bumblebee garden','꽃가루가 수염에 묻었어요.','There is pollen on my whiskers.',any('꿀벌 옷','A bee suit',['top',31]),any('벌이나 나비 날개','Bee or butterfly wings',['wing',6,4]),where('꽃밭','The flower field',11),tone('yellow','black')),
  K('dino-roar','크앙, 공룡이다','Roar, a dinosaur','무섭죠? 사실 저 고양이예요.','Scary? I am a cat, really.',any('공룡 후드나 공룡 잠옷','A dinosaur hood or suit',['hat',23],['top',28]),any('야옹 하고 크게 외치기','A big open mouth',['mouth',5,9]),any('냥펀치나 만세','A cat punch or hooray',['arm',8,2]),{text:['초록 털이나 초록 옷','Something green'],go:'wear/color',test:l=>[family(l.furA),...worn(l)].includes('green'),fix:{top:1,topA:'#4fbf6b'}}),
  K('mermaid-song','인어 고양이의 노래','Mermaid cat song','물고기 친구는 먹지 않기로 했어요.','I promised not to eat my friends.',any('인어 옷','A mermaid outfit',['top',35],['bottom',24]),where('수족관이나 바닷가','The aquarium or the seaside',30,13),any('진주 장식','Pearls',['neck',10],['pin',23],['collar',18]),any('비눗방울이나 물고기 비','Bubbles or a fish shower',['effect',6,15])),
  K('halloween','할로윈 간식 원정','Trick or treat','간식 안 주면 털을 묻힐 거예요.','Treats, or I leave fur on you.',any('호박이나 미라, 유령 분장','A pumpkin, mummy or ghost',['top',30,38],['pal',9],['bottom',7]),where('호박밭','The pumpkin patch',24),tone('orange','black','purple'),any('사탕이나 간식 주머니','Candy or a treat pouch',['bag',14],['mouth',13],['pin',27],['item',38,2])),
  K('santa-helper','산타의 조수','Santa’s helper','선물 상자는 제가 먼저 뜯어 볼게요.','Let me test the boxes first.',any('산타 모자나 사슴뿔','A Santa hat or antlers',['hat',15,38]),any('선물 상자','A gift box',['item',39],['seat',8]),tone('red','white','green'),any('눈이 내리는 풍경','Snow around you',['effect',5],['scene',17])),
  K('idol-debut','냥이돌 데뷔','Meow idol debut','팬클럽 이름은 “젤리”예요.','My fan club is called “Beans”.',item('마이크 들기','Hold a microphone',43),where('런웨이나 하트 조명','The runway or heart lights',31,32),any('반짝이는 옷감','Glittery cloth',['pattern',15,16]),any('윙크나 하트 눈','A wink or heart eyes',['eye',10,20,13],['iris',4])),
  K('chef-special','주방장 특선','Chef’s special','맛은 제가 다 봤어요. 정말 다요.','I tasted it all. Really, all.',any('요리사 모자','A chef hat',['hat',11]),item('국자나 고봉밥','A ladle or heaped bowl',16,8),any('밥풀이나 냠냠 입','Rice on the cheek or a full mouth',['mark',7],['mouth',20,18]),any('오븐 장갑이나 고무장갑','Oven mitts or rubber gloves',['glove',8,7])),
  K('patrol','동네 순찰','Night patrol','수상한 쥐를 발견했다냥!','Suspicious mouse spotted!',any('경찰 재킷','A patrol jacket',['outer',25]),any('호루라기나 선장 모자','A whistle or uniform cap',['neck',17],['hat',12]),any('쥐돌이 발견하기','Find the mouse',['pal',1],['item',5],['mouth',15],['deco',20],['pattern',39]),where('골목이나 지붕','The alley or the roof',6,7)),
  K('mushroom-walk','버섯 숲 산책','Mushroom walk','버섯 우산은 이슬비에 딱이에요.','A mushroom cap is just right for drizzle.',where('버섯 숲','The mushroom forest',15),any('버섯이나 도토리 모자','A mushroom or acorn hat',['hat',30,45]),any('숲속 친구','A forest friend',['pal',6,7,8,17]),tone('brown','green','red')),
  K('autumn-leaves','낙엽 밟기','Crunchy leaves','바스락 소리가 나면 제가 간 거예요.','If it rustles, that was me.',where('낙엽 공원','The autumn park',16),any('낙엽 장식','Something with leaves',['neck',23],['effect',17],['bottom',16]),tone('orange','brown','yellow'),any('베레모나 카디건','A beret or cardigan',['hat',5],['outer',1],['top',39])),
  K('camp-night','캠핑의 밤','Camp night','모닥불 앞에서는 꾹꾹이가 최고예요.','Making biscuits by the campfire.',where('캠핑장','The campsite',18),item('등불 들기','Hold a lantern',18,44),any('탐험 가방이나 물통','An explorer pack or bottle',['bag',15,6,9]),any('체크무늬나 카고 바지','Checks or cargo pants',['pattern',4,5,13],['bottom',10],['sock',9])),
  K('painter','꼬마 화가','Little painter','발자국도 작품이에요.','My paw prints are art too.',any('베레모','A beret',['hat',5]),item('붓이나 팔레트','A brush or palette',15,19),any('얼굴에 묻은 물감이나 발자국','Paint on the face or paw prints',['mark',17,11],['effect',14],['pattern',32],['deco',5],['frame',13]),{text:['옷·모자·신발을 서로 다른 색 3가지로','3 different colors of clothes, hat and shoes'],go:'wear/color',test:l=>new Set(worn(l)).size>2,fix:{top:3,topA:'#ff9fbe',bottom:4,bottomA:'#ffdf6b',shoe:1,shoeA:'#4a90f0'}}),
  K('hot-spring','온천 여행','Hot spring trip','발만 담글게요. 발만.','Just the paws. Only the paws.',where('노천탕','The hot spring',19),any('유카타나 수건 머리띠','A yukata or a towel band',['top',14],['pin',15]),any('욕조에 들어가거나 오리 튜브','A bath or a duck ring',['seat',14],['bag',12]),any('노곤한 눈','Relaxed eyes',['eye',9,8,3,7,18])),
  K('strawberry-day','딸기 디저트의 날','Strawberry day','케이크 위에 앉아도 되나요?','May I sit on the cake?',any('딸기 옷이나 딸기 모자','A strawberry dress or hat',['top',29],['hat',29]),any('케이크에 앉거나 딸기 장식 달기','Sit on a cake or wear a berry',['seat',7],['deco',10]),where('과자 나라','Candy land',21),tone('pink','red','white')),
  K('fairy-forest','숲속 요정','Woodland fairy','날개는 빌린 거라 살살 다뤄요.','The wings are borrowed, so be gentle.',any('요정이나 꽃잎 날개','Fairy or petal wings',['wing',7,9]),any('요정 드레스나 잎사귀 치마','A fairy dress or leaf skirt',['top',43],['bottom',16]),any('반딧불이나 민들레','Fireflies or dandelions',['effect',12,18]),any('화분이나 꽃밭에 서기','Stand in flowers',['seat',5,13],['scene',11])),
  K('circus-day','놀이공원 하루','Day at the park','회전목마는 세 번 탔어요.','I rode the carousel three times.',where('놀이공원','The amusement park',26),any('풍선이나 솜사탕','Balloons or cotton candy',['item',30,29,38],['wing',13],['charm',8]),any('머리띠나 고깔','A headband or party hat',['hat',37,10,31,38],['pin',11,12,13,15]),any('한 발 들기나 폴짝','One foot up or a hop',['leg',3,6])),
  K('laundry-day','햇볕에 빨래하는 날','Laundry day','갓 말린 이불은 제가 데울게요.','I will warm the fresh blanket.',where('옥상 빨래터나 햇살 창가','The rooftop or sunny window',27,3),any('담요 두르기나 방석','A blanket or a cushion',['outer',16],['seat',1]),any('기지개나 세수','A stretch or a face wash',['arm',15,16]),any('메롱이나 하품','Tongue out or a yawn',['mouth',2,3,9]))
]
export {dayNumber} from '../studio/looks.mjs'
export const conceptOf = day => CONCEPTS[((day*11)%CONCEPTS.length+CONCEPTS.length)%CONCEPTS.length]
export const met = (concept,look,set) => concept.wishes.map(w=>!!w.test(look,set))
