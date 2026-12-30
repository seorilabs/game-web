// Ready-made outfits and the daily concepts.
import {TABS} from './menu.mjs'
import {wishes,rota} from '../closet/concepts.mjs'
import {family} from '../closet/color.mjs'
import {TOPS,layers} from './wear.mjs'
import {OUTFIT,LOOK} from './look.mjs'
export {dayNumber,met} from '../closet/concepts.mjs'

// ---------- outfits ----------
// Only what differs from a plain base is listed; the animal, its face, pose and accessories stay the player's own.
const bare={tuck:1,top:1,sleeve:2,collar:0,deco:0,topP:0,bottom:0,bottomP:0,outer:0,outerP:0,sock:0,shoe:0}
const W = (ko,en,o,...c) => ({name:[ko,en],look:{...Object.fromEntries(OUTFIT.map(k=>[k,LOOK[k][1]])),...bare,...o,...paint(c)}})
const paint = ([topA,topB,bottomA=topA,bottomB=topB,outerA=topA,outerB=topB,shoeA='#6f4a26',shoeB='#ffffff',sockA='#ffffff',sockB=topB,decoColor=topB]) => ({topA,topB,bottomA,bottomB,outerA,outerB,shoeA,shoeB,sockA,sockB,decoColor})
export const OUTFITS = [
  W('사막 탐험대','Desert explorer',{top:24,sleeve:14,collar:7,bottom:16,outer:23,sock:2,shoe:9},'#f7efe4','#a9762f','#a9762f','#6f4a26','#5f6b34','#f0d293'),
  W('정글 소풍','Jungle picnic',{top:1,topP:34,bottom:23,shoe:14},'#fff2b8','#4fbf6b','#1f8f58','#ffdf6b','#fff2b8','#4fbf6b','#ffc21f'),
  W('연잎 요정','Lily pad fairy',{top:37,sleeve:0,outer:22,shoe:13},'#ffd9e4','#ff9fbe','#ff9fbe','#ffffff','#4fbf6b','#9fdf8a','#ff9fbe'),
  W('꿀벌 농부','Bee keeper',{top:25,sleeve:7,bottom:20,shoe:14},'#ffc21f','#24202c','#6f4a26','#ffc21f','#ffc21f','#24202c','#24202c','#ffc21f'),
  W('비 오는 날','Rainy day',{top:1,sleeve:7,topP:1,bottom:16,outer:16,shoe:14},'#ffffff','#4a90f0','#2358c8','#ffffff','#ffdf6b','#ffffff','#ffc21f','#ffffff'),
  W('훌라 댄서','Hula dancer',{top:6,sleeve:0,collar:13,bottom:11,shoe:0},'#ff7a45','#ffdf6b','#a9c95f','#ff5f94'),
  W('알로하 휴가','Aloha holiday',{top:20,sleeve:2,collar:7,bottom:16,shoe:20,tuck:0},'#2fb7c4','#ffdf6b','#f7efe4','#a9762f','#2fb7c4','#ffdf6b','#ff7a45','#ffdf6b'),
  W('파도 서퍼','Wave rider',{top:44,sleeve:6,shoe:0},'#17307d','#7fdcd8'),
  W('꼬마 공룡','Little dinosaur',{top:41,sleeve:7,shoe:0},'#4fbf6b','#d9f5c9'),
  W('우주 비행사','Astronaut',{top:42,sleeve:22,collar:5,shoe:23},'#ffffff','#ff7a45','#ffffff','#ff7a45','#ffffff','#ff7a45','#d9d5de','#ff7a45'),
  W('꼬마 기사','Little knight',{top:23,sleeve:7,bottom:25,outer:9,shoe:9},'#d9d5de','#ffc21f','#565062','#d9d5de','#e0245e','#ffc21f','#565062','#d9d5de'),
  W('별밤 마법사','Starry wizard',{top:38,sleeve:10,shoe:7},'#371f7a','#ffdf6b','#371f7a','#ffdf6b','#371f7a','#ffdf6b','#24202c','#ffdf6b'),
  W('숲속 정령','Forest spirit',{top:26,sleeve:0,bottom:12,shoe:24},'#4fbf6b','#9fdf8a','#1f8f58','#9fdf8a','#4fbf6b','#9fdf8a','#a9762f','#f7efe4'),
  W('꼬마 요리사','Little chef',{top:22,sleeve:14,bottom:18,bottomP:4,shoe:6},'#ffffff','#e0245e','#565062','#ffffff','#ffffff','#e0245e','#24202c'),
  W('빵집 사장님','Baker',{top:7,sleeve:14,collar:7,topP:2,bottom:28,shoe:12},'#ffffff','#ffa77f','#a9762f','#fff2b8','#ffffff','#ffa77f','#f7efe4','#a9762f'),
  W('학교 가는 길','Off to school',{top:7,sleeve:7,collar:11,bottom:2,bottomP:5,outer:2,sock:3,shoe:6},'#ffffff','#e0245e','#1f8f58','#f7efe4','#17307d','#ffffff','#24202c'),
  W('축구 시간','Soccer time',{top:17,sleeve:2,deco:7,bottom:16,sock:9,shoe:1,tuck:0},'#e0245e','#ffffff','#ffffff','#e0245e','#e0245e','#ffffff','#24202c','#ffffff','#e0245e','#ffffff','#ffffff'),
  W('동네 농구','Street hoops',{top:4,sleeve:0,deco:6,bottom:17,sock:7,shoe:2,tuck:0},'#8a63f0','#ffdf6b','#8a63f0','#ffdf6b','#8a63f0','#ffdf6b','#ffffff','#8a63f0'),
  W('록 스타','Rock star',{top:1,sleeve:2,deco:6,bottom:24,outer:5,shoe:9},'#ffffff','#24202c','#565062','#d9d5de','#24202c','#d9d5de','#24202c','#d9d5de','#ffffff','#24202c','#e0245e'),
  W('설날 한복','New Year hanbok',{top:35,sleeve:18,collar:16,sock:1,shoe:17},'#ffdf6b','#e0245e','#e0245e','#ffffff','#ffffff','#ffffff','#e0245e','#ffc21f'),
  W('선비 나들이','Scholar stroll',{top:16,sleeve:18,collar:16,bottom:19,outer:14,shoe:17},'#ffffff','#17307d','#cfe6ff','#ffffff','#127f9c','#ffffff','#24202c','#ffffff'),
  W('등불 축제','Lantern festival',{top:36,sleeve:1,collar:6,bottom:9,shoe:13},'#e0245e','#ffc21f','#b3123c','#ffc21f','#e0245e','#ffc21f','#b3123c','#ffc21f'),
  W('도장 수련생','Dojo student',{top:21,sleeve:6,collar:16,bottom:19,shoe:0},'#ffffff','#24202c','#ffffff','#24202c'),
  W('왕실 무도회','Royal ball',{top:33,sleeve:4,collar:4,deco:21,shoe:22},'#8fc1ff','#ffffff','#8fc1ff','#ffffff','#8fc1ff','#ffffff','#ffffff','#8fc1ff','#ffffff','#8fc1ff','#ffdf6b'),
  W('장미 티타임','Rose tea time',{top:34,sleeve:4,collar:8,sock:10,shoe:4},'#ff9fbe','#ffffff','#ff9fbe','#ffffff','#ff9fbe','#ffffff','#b3123c','#ffffff'),
  W('발레 발표회','Ballet recital',{top:29,sleeve:0,collar:3,sock:4,shoe:13},'#ffd9e4','#ffffff','#ffd9e4','#ffffff','#ffd9e4','#ffffff','#ff9fbe','#ffffff','#ffffff','#ffffff'),
  W('도마뱀 신사','Gentle-lizard',{top:7,sleeve:7,collar:17,bottom:18,outer:19,shoe:6},'#ffffff','#e0245e','#24202c','#565062','#24202c','#ffffff','#24202c'),
  W('난롯가 니트','Fireside knit',{top:10,sleeve:8,collar:5,bottom:20,sock:7,shoe:12,tuck:0},'#f7efe4','#a9762f','#6f4a26','#f7efe4','#f7efe4','#a9762f','#ffa77f','#ffffff'),
  W('눈밭 썰매','Sledding day',{top:9,sleeve:7,topP:11,bottom:20,outer:11,shoe:15},'#cfe6ff','#17307d','#17307d','#ffffff','#e0245e','#ffffff','#a9762f','#f7efe4'),
  W('산타 배달부','Santa delivery',{top:46,sleeve:8,shoe:15},'#e0245e','#ffffff','#e0245e','#ffffff','#e0245e','#ffffff','#24202c','#ffffff'),
  W('포근한 잠옷','Cozy pajamas',{top:39,sleeve:9,shoe:12},'#b9a2ff','#fff2b8','#b9a2ff','#fff2b8','#b9a2ff','#fff2b8','#e2d8ff','#ffffff'),
  W('갓 태어난 아기','Just hatched',{top:43,sleeve:5,collar:20,sock:1,topP:39},'#fff2b8','#ffa77f','#fff2b8','#ffa77f','#fff2b8','#ffa77f','#ffffff','#ffa77f'),
  W('으쌰 응원단','Cheer squad',{top:45,sleeve:0,collar:2,sock:9,shoe:1},'#4a90f0','#ffdf6b','#4a90f0','#ffdf6b','#4a90f0','#ffdf6b','#ffffff','#4a90f0','#ffffff','#4a90f0'),
  W('롤러장 데이트','Roller rink',{top:2,sleeve:2,topP:27,bottom:16,outer:8,sock:9,shoe:16},'#ffffff','#ff5f94','#ffdf6b','#ff5f94','#ff5f94','#ffffff','#ffffff','#7fdcd8','#ffffff','#ff5f94'),
  W('서부의 보안관','Western sheriff',{top:7,sleeve:7,collar:7,topP:4,bottom:22,outer:17,shoe:10,deco:0},'#ffffff','#e0245e','#4a90f0','#ffffff','#a9762f','#ffd8c2','#a9762f','#ffc21f'),
  W('게코 의사 선생님','Doctor gecko',{top:9,sleeve:7,collar:7,bottom:18,outer:21,shoe:6},'#7fdcd8','#ffffff','#127f9c','#ffffff','#ffffff','#7fdcd8','#ffffff','#7fdcd8'),
  W('숲속 우체부','Forest mail',{top:47,sleeve:2,collar:7,bottom:16,sock:2,shoe:7},'#2358c8','#ffdf6b','#17307d','#ffdf6b','#2358c8','#ffdf6b','#6f4a26'),
  W('정원사','Gardener',{top:1,sleeve:14,topP:4,bottom:23,shoe:14},'#ffffff','#ff7a45','#5f6b34','#ffdf6b','#ffffff','#ff7a45','#e0245e','#ffffff'),
  W('버섯 마을 주민','Mushroom villager',{top:15,sleeve:9,collar:8,bottom:6,bottomP:7,outer:13,shoe:24},'#f7efe4','#a9762f','#e0245e','#ffffff','#a9762f','#f7efe4','#a9762f','#f7efe4'),
  W('인어의 노래','Mermaid song',{top:13,sleeve:23,collar:4,bottom:13,bottomP:31,shoe:19},'#b9a2ff','#7fdcd8','#2fb7c4','#b9a2ff','#b9a2ff','#7fdcd8','#2fb7c4','#7fdcd8'),
  W('선인장 잔치','Cactus fiesta',{top:1,sleeve:7,bottom:19,outer:24,shoe:11},'#ffffff','#ff7a45','#f7efe4','#a9762f','#ff7a45','#7fdcd8','#a9762f','#ffc21f'),
  W('도서관 오후','Library afternoon',{top:9,sleeve:7,collar:8,bottom:3,bottomP:5,outer:1,sock:2,shoe:6},'#ffffff','#a9762f','#5f6b34','#f7efe4','#a9762f','#f7efe4','#6f4a26')
]

// ---------- concepts ----------
// The colors a person sees: main colors of the clothes that are actually worn.
export const worn = l => [l.top&&'topA',l.bottom&&(!TOPS[l.top].dress||layers(l.top,l.bottom))&&'bottomA',l.outer&&'outerA',l.shoe&&'shoeA'].filter(Boolean).map(k=>family(l[k]))
const {any,item,print,tone,where,K} = wishes({TABS,worn,drawn:(l,k)=>l.top||!['sleeve','collar','deco'].includes(k)})

export const CONCEPTS = [
  K('desert-dawn','사막의 새벽','Desert dawn','모래가 뜨거워지기 전에 떠나는 탐험!','An expedition before the sand heats up!',where('사막이나 바위 배경','A desert or basking rock backdrop',23,22,24),any('탐험가 옷 입기','Explorer clothes',['top',24],['outer',23]),any('햇볕 가리는 모자','A hat against the sun',['hat',15,14,16,3,1]),any('사막에 사는 종으로 변신','Be a desert species',['head',4,7])),
  K('rainforest','비 오는 숲의 색','Rainforest colors','나뭇잎 사이로 색을 바꾸며 살금살금.','Change color and slip between the leaves.',where('정글이나 폭포 배경','A jungle or waterfall backdrop',25,26),any('카멜레온 투구나 카멜레온 눈','A chameleon casque or eyes',['head',3],['eye',15]),tone('green','blue'),any('돌돌 말린 꼬리나 잎사귀 꼬리','A curled or leaf tail',['tail',2,3])),
  K('lily-pond','연못 음악회','Pond concert','연잎 위에서 열리는 작은 음악회.','A little concert on the lily pads.',where('연잎 연못 배경','Lily pond backdrop',27),any('연잎 모자나 연잎 망토','A lily pad hat or cape',['hat',25],['outer',22]),any('물가 친구 데려오기','Bring a waterside friend',['buddy',9,10,17]),tone('pink','green')),
  K('dino-park','공룡 시대','Age of dinosaurs','먼 옛날 할아버지의 할아버지 이야기.','A tale of a great-great-grandlizard.',where('고사리 숲이나 화산섬 배경','A fern forest or volcano backdrop',29,30),any('공룡 우주복','The dino onesie',['top',41]),any('스테고 등판이나 등 가시','Stego plates or back spikes',['wing',12,11]),any('가시 꼬리나 용 꼬리','A spiny or dragon tail',['tail',4,8])),
  K('space-gecko','우주로 간 게코','Gecko in space','무중력에서도 벽에 찰싹!','Sticks to walls even without gravity!',where('우주나 별빛 무대','Outer space or starlight stage',10,4),any('우주복이나 우주 부츠','A space suit or space boots',['top',42],['shoe',23]),any('우주 헬멧·안테나·더듬이','A space helmet or antennae',['hat',23],['pin',28],['crest',9]),any('별이나 은하수 눈동자','Star or galaxy pupils',['iris',4,9])),
  K('mushroom-village','버섯 마을 축제','Mushroom village fair','비 온 다음 날에만 열리는 마을.','A village that only opens after the rain.',where('버섯 숲 배경','Mushroom forest backdrop',28),any('버섯 모자·장식·무늬','A mushroom hat, patch or print',['hat',26],['deco',15],['pattern',36]),any('버섯 친구나 달팽이','A mushroom or snail friend',['buddy',13,3]),tone('red','white')),
  K('dragon-castle','용의 성','Dragon castle','사실은 아주 다정한 용이에요.','A very gentle dragon, in fact.',any('꼬마 용으로 변신','Be a little dragon',['head',11]),any('용이나 박쥐 날개','Dragon or bat wings',['wing',3,4]),any('갑옷·투구·왕관','Armor, a helmet or a crown',['top',23],['hat',22,12,13,21]),where('궁전이나 수정 동굴 배경','A palace or crystal cave backdrop',11,31)),
  K('strawberry-picnic','딸기밭 소풍','Strawberry picnic','오늘 간식은 전부 빨간색!','Every snack today is red!',any('딸기 하나 달기','Something with a strawberry',['hat',27],['pin',14],['mark',20],['morph',13]),tone('red','pink'),item('달콤한 간식 들기','Hold a sweet snack',26,6,7,15,41),where('꽃밭이나 벚꽃길 배경','A flower field or blossom backdrop',16,6)),
  K('rainy-day','빗방울 산책','Raindrop walk','도마뱀은 비 오는 날을 제일 좋아해요.','Lizards love a rainy day best.',any('투명 비옷이나 장화','A raincoat or rain boots',['outer',16],['shoe',14]),item('우산 쓰기','Hold an umbrella',27,13),any('비나 물안개 효과','Rain or mist',['effect',11,21]),any('개구리나 달팽이 친구','A frog or snail',['buddy',9,3],['hat',31],['pin',22],['bag',5,7])),
  K('beach-day','야자수 휴가','Palm beach holiday','등은 따뜻하게, 발은 시원하게.','Warm back, cool feet.',where('바닷가나 야자수 배경','A beach or palm backdrop',32,7),any('수영복이나 알로하 셔츠','A swimsuit or aloha shirt',['top',44,20]),any('물놀이 용품 챙기기','Pack something for the water',['belt',12],['wing',20],['glasses',11],['shoe',19]),item('시원한 간식이나 모래 양동이','A cool treat or a sand bucket',33,32,6,34,7,26)),
  K('cactus-fiesta','선인장 잔치','Cactus fiesta','백 년에 한 번 피는 꽃을 축하해요!','A flower that blooms once in a hundred years!',where('선인장 정원 배경','Cactus garden backdrop',24),any('판초 두르기','Wear a poncho',['outer',24]),any('선인장이나 선인장 꽃','A cactus or its flower',['deco',13],['crest',14],['buddy',12],['pattern',35]),any('카우보이 모자나 밀짚모자','A cowboy or straw hat',['hat',16,14])),
  K('snow-gecko','눈송이 게코','Snowflake gecko','따뜻하게 입으면 눈도 무섭지 않아요.','Bundle up and the snow is no trouble.',any('눈 오는 배경이나 눈송이 효과','Snow around you',['scene',8],['effect',5]),any('비니나 산타 모자','A beanie or Santa hat',['hat',5,4,18,31]),any('목도리 두르기','Wear a scarf',['neck',8,9]),any('털부츠나 털 슬리퍼','Furry boots or slippers',['shoe',15,12])),
  K('hanbok-visit','한옥 나들이','Hanok visit','기와지붕 위 도마뱀은 복을 불러와요.','A lizard on the tiles brings good luck.',where('한옥이나 돌담 배경','A hanok or stone lane backdrop',12,34),any('한복 옷 입기','Wear a hanbok piece',['top',35,16],['outer',14],['bottom',10]),any('갓·족두리·노리개','A gat, jokduri or norigae',['hat',33,34],['belt',11]),any('꽃신이나 나막신','Flower shoes or clogs',['shoe',17,21])),
  K('campfire-night','모닥불 이야기','Campfire tales','귀뚜라미 노래를 들으며 이야기 하나.','One more story while the crickets sing.',where('모닥불 캠프 배경','Campfire backdrop',33),item('등불·그림책·망원경','A lantern, picture book or telescope',23,38,46),any('탐험 배낭 메기','Carry a backpack',['bag',9,8,10]),any('반딧불이나 귀뚜라미 악사','Fireflies or the cricket musician',['effect',13],['buddy',8])),
  K('bee-garden','꿀벌 정원','Bee garden','붕붕, 꿀 냄새가 나는 쪽으로!','Buzz toward the smell of honey!',where('꽃밭 배경','Flower field backdrop',16),any('꿀벌 줄무늬나 꿀벌 조끼','Bee stripes or a bee vest',['top',25],['morph',14]),any('투명한 날개나 작은 날개','See-through or tiny wings',['wing',6,2]),tone('yellow','black')),
  K('sea-iguana','바다이구아나','Sea iguana','파도 밑 바위에서 해초 도시락.','Seaweed lunch on a rock under the waves.',any('바다이구아나로 변신','Be a marine iguana',['head',9]),any('물결이나 조가비 무늬','Waves or shells',['pattern',30,31],['morph',17]),any('조개 목걸이나 조개 허리띠','A shell necklace or belt',['neck',7],['belt',8]),where('바닷가나 화산섬 배경','A beach or volcano backdrop',7,30,32)),
  K('rock-band','바위 밴드','Rock on the rocks','진짜 바위 위에서 하는 록 공연.','A rock show on actual rocks.',item('전자 기타나 마이크','An electric guitar or a mic',22,1),any('라이더 재킷이나 청재킷','A biker or denim jacket',['outer',5,3]),any('모히칸이나 가시 볏','A mohawk or spiky crest',['crest',3,2]),where('콘서트 무대나 바위 배경','A concert stage or basking rock',3,22)),
  K('royal-ball','왕궁 무도회','Royal ball','꼬리를 살짝 들고 한 바퀴.','Lift your tail and twirl.',any('긴 드레스나 연미복','A long gown or tailcoat',['top',33,32],['outer',19]),any('왕관이나 티아라','A crown or tiara',['hat',12,13],['pin',15]),any('흰 장갑이나 긴 장갑','White or long gloves',['glove',2,1]),where('궁전 배경','Palace backdrop',11)),
  K('wizard-school','마법 학교','Wizard school','오늘 배운 주문은 색 바꾸기!','Today we learned to change color!',any('마법사 로브나 마녀 모자','A wizard robe or witch hat',['top',38],['hat',8]),item('지팡이나 빗자루 들기','Hold a staff, wand or broom',37,11,44),any('은하수나 별 무늬 피부','A galaxy or star skin',['morph',20,10]),any('별 가루나 반짝이 효과','Stardust or sparkles',['effect',7,3])),
  K('chef-day','오늘은 내가 요리사','Chef for a day','귀뚜라미는 재료가 아니에요!','Crickets are not an ingredient!',any('요리사 옷·모자·앞치마','A chef jacket, hat or apron',['top',22],['hat',17],['bottom',28]),where('카페나 파충류 카페 배경','A cafe or reptile cafe backdrop',36,13),any('혀 날름 내밀기','Tongue out',['mouth',23,8,9,10,11]),item('먹을 것 들기','Hold something to eat',26,32,42,6,24,25,15,41)),
  K('pirate-sea','꼬리 긴 해적','Long-tailed pirate','보물은 야자수에서 꼬리 세 번 거리.','The treasure lies three tails from the palm.',any('해적 모자나 안대','A pirate hat or eye patch',['hat',20],['glasses',10]),item('장난감 칼·지도·망원경','A toy sword, map or telescope',45,35,46),any('줄무늬 옷','Something striped',['pattern',1,2,3],['sleeve',17],['sock',9]),where('바닷가나 섬 배경','A beach or island backdrop',32,7,30)),
  K('circus-day','꼬리 서커스','Tail circus','꼬리로 균형 잡기, 하나 둘 셋!','Balance on your tail, one two three!',any('바람개비·고깔·미니 실크해트','A propeller cap, party hat or mini top hat',['hat',40,19,10]),any('볼에 하트나 별','Hearts or stars on the cheeks',['cheek',4,5],['mark',2,3]),where('놀이공원 배경','Theme park backdrop',14),any('풍선이나 탬버린','Balloons or a tambourine',['item',5,4,12],['wing',19],['tdeco',15])),
  K('forest-spirit','숲의 정령','Forest spirit','가만히 있으면 아무도 못 찾아요.','Stay still and no one will find you.',any('나뭇잎 옷이나 나뭇잎 날개','Leaf clothes or leaf wings',['top',26],['bottom',12],['wing',7],['outer',22],['pattern',34]),any('머리에 새싹이나 깃털','A sprout or feathers on the head',['crest',10,11],['pin',12,26]),any('꽃봉오리나 잎사귀 꼬리','A blossom or leaf tail',['tail',15,3]),where('숲속 배경','A forest backdrop',25,29,28)),
  K('sleepy-nest','포근한 낮잠','Nest nap','온열 램프 아래에서 꾸벅꾸벅.','Dozing under the heat lamp.',any('둥지 배경이나 온열 램프','The nest or a heat lamp',['scene',35],['effect',20]),any('잠옷이나 나이트캡','Pajamas or a nightcap',['top',39],['hat',38]),any('졸린 눈이나 잠든 눈','Sleepy or closed eyes',['eye',11,6,14]),any('하품하기','Yawn',['mouth',14])),
  K('egg-day','알에서 나온 날','Hatching day','처음 본 세상은 아주 밝았어요.','The world was very bright at first.',any('알껍데기 쓰거나 입기','Wear an eggshell',['hat',30],['bottom',14]),any('알에서 나온 아기나 알','A hatchling or an egg',['buddy',2],['item',51]),where('둥지나 테라리움 배경','A nest or terrarium backdrop',35,21),tone('yellow','white')),
  K('disco-tail','꼬리 디스코','Tail disco','꼬리까지 반짝반짝!','Sparkling to the tip of the tail!',any('나팔바지 입기','Wear flares',['bottom',22]),print('반짝이는 옷감','Glittery fabric',15,16),any('춤추기나 만세','Dance or cheer',['arm',11,2,13]),any('꼬마전구나 별 꼬리 장식','Fairy lights or stars on the tail',['tdeco',8,10],['tail',10])),
  K('sports-day','도마뱀 운동회','Lizard sports day','출발 신호가 울리면 두 발로 다다다!','When the whistle blows, run on two legs!',any('운동복 입기','Wear sports clothes',['top',17,45],['bottom',17,20]),any('운동화 신기','Wear sneakers',['shoe',1,2,3,18]),any('이마띠나 메달','A headband or medal',['pin',27],['neck',18]),item('공·깃발·트로피','A ball, flag or trophy',20,14,16)),
  K('melon-summer','수박 여름','Watermelon summer','씨는 삼 미터까지 뱉을 수 있어요.','Can spit a seed three meters.',any('수박 모자나 수박 무늬','A watermelon hat or pattern',['hat',28],['morph',12],['deco',14]),item('수박 들기','Hold a slice of watermelon',32),tone('green','red'),any('조리 샌들이나 맨발','Flip-flops or bare feet',['shoe',20,11,0])),
  K('crystal-cave','수정 동굴 탐사','Crystal cave','동굴 속에서는 내가 제일 반짝여요.','Nothing in the cave shines like me.',where('수정 동굴 배경','Crystal cave backdrop',31),any('수정 뿔이나 보석','A crystal horn or a gem',['crest',17],['neck',5],['mark',5],['iris',12],['deco',21],['shadow',5]),any('안전모 쓰기','Wear a hard hat',['hat',37]),item('등불이나 돋보기','A lantern or magnifier',23,30)),
  K('wall-ninja','벽 타는 닌자','Wall-climbing ninja','발바닥이 끈끈해서 천장도 문제없어요.','Sticky feet, so ceilings are no problem.',any('닌자 이마띠나 도복','A ninja band or dojo jacket',['pin',27],['top',21]),tone('black'),any('살금살금 포즈','A sneaky pose',['arm',12]),any('도마뱀붙이로 변신','Be a gecko',['head',1,0])),
  K('flower-parade','꽃 행진','Flower parade','지나간 자리마다 꽃이 피어요.','Flowers bloom wherever you walk.',any('꽃 화관·꽃 목걸이·꽃 허리띠','A flower crown, lei or belt',['hat',24],['neck',16],['belt',9],['mark',12],['collar',21]),print('꽃무늬 옷','Something floral',10),item('꽃 들기','Hold flowers',2,3,31),any('꽃 볼이나 꽃 눈동자','Flower cheeks or pupils',['cheek',6],['iris',6])),
  K('detective-gecko','명탐정 게코','Detective gecko','발자국이 다섯 갈래라면 범인은…!','If the print has five toes, the culprit is…!',item('돋보기 들기','Hold a magnifier',30),any('트렌치코트 입기','Wear a trench coat',['outer',6]),any('중절모 쓰기','Wear a fedora',['hat',7]),any('외알 안경이나 곁눈질','A monocle or a side glance',['glasses',9],['eye',18])),
  K('jelly-dance','해파리 춤','Jellyfish dance','흔들흔들, 물결이 시키는 대로.','Sway the way the water tells you.',any('해파리 갓이나 해파리 소매','A jellyfish cap or sleeves',['crest',18],['sleeve',23]),any('바다 햇살이나 비눗방울 효과','Sea light or bubbles',['effect',16,6]),tone('blue','purple'),any('물고기나 상어 꼬리','A fish or shark tail',['tail',7,19])),
  K('rainbow-cloud','무지개 구름','Rainbow cloud','비가 그치면 무지개 위를 산책해요.','After the rain, a walk along the rainbow.',where('무지개나 구름 배경','A rainbow or cloud backdrop',17,9),any('유니콘 뿔이나 구름 머리','A unicorn horn or cloud puff',['crest',7,12]),any('무지개 하나 더하기','Add a rainbow',['deco',26],['iris',11],['shadow',6]),any('천사 날개나 작은 날개','Angel or tiny wings',['wing',1,2])),
  K('city-gecko','도시의 게코','City gecko','가로등 아래는 언제나 맛집.','Every street lamp is a good diner.',where('도시 야경이나 오락실','City lights or the arcade',5,15),any('후드티나 편한 점퍼','A hoodie or casual jacket',['top',11],['outer',7,4,8]),any('헤드폰이나 선글라스','Headphones or shades',['hat',36],['glasses',4,5,6,17],['pin',25]),any('꼬리에 전구나 링','Lights or rings on the tail',['tdeco',8,3])),
  K('family-photo','가족사진','Family photo','하나, 둘, 셋, 치즈!','One, two, three, cheese!',where('사진관 배경','Photo studio backdrop',2),any('나비넥타이나 둥근 카라','A bow tie or round collar',['collar',17,8],['neck',12]),any('리본 하나 달기','Wear a ribbon',['pin',1,2,3,16],['tdeco',1,2],['neck',14],['hat',39],['belt',4,5],['deco',3,4],['collar',10],['wing',21],['glove',11],['sock',12],['shoe',5]),any('이가 보이게 웃기','A toothy smile',['mouth',7,17,6]))
]
export const conceptOf = rota(CONCEPTS)

// ---------- themes ----------
// Outfits by the place they belong to, with the parts that finish the picture. The last three are the backdrop, effect and frame.
const theme = (ko,en,outfits,parts) => ({name:[ko,en],outfits,parts:parts.trim().split(/\s+/).map(p=>{ const [k,i]=p.split(':'); return [k,+i] })})
export const COLLECTIONS = [
  theme('숲과 연못','Forest & pond',[1,2,3,4,12,36,37,38],'head:3 morph:12 crest:10 tail:3 top:26 bottom:12 outer:22 shoe:24 deco:15 topP:34 topP:36 hat:25 hat:26 pin:22 neck:17 itemR:27 wing:7 scene:27 effect:17 frame:16'),
  theme('사막과 바위','Desert & rocks',[0,34,40],'head:4 head:7 morph:4 crest:14 tail:4 top:24 bottom:22 outer:24 shoe:10 deco:13 topP:35 topP:33 hat:15 hat:16 neck:11 bag:9 buddy:12 scene:23 effect:20 frame:17'),
  theme('바다와 섬','Sea & island',[5,6,7,39],'head:9 morph:17 crest:18 tail:7 top:44 sleeve:23 bottom:11 shoe:19 topP:31 topP:30 hat:20 glasses:11 neck:7 itemR:33 belt:12 wing:20 buddy:17 scene:32 effect:16 frame:20'),
  theme('옛이야기와 우주','Tales & space',[8,9,10,11,19,20,21,23],'head:11 morph:20 crest:7 tail:8 top:38 top:35 outer:9 shoe:23 deco:21 topP:32 topP:24 hat:22 hat:33 itemR:37 wing:3 tdeco:19 buddy:19 scene:11 effect:7 frame:15'),
  theme('우리 동네','Around town',[13,14,15,16,17,18,22,24,25,26,27,28,29,30,31,32,33,35,41],'head:0 morph:1 crest:16 tail:1 top:9 collar:17 bottom:23 outer:1 shoe:16 deco:9 topP:37 topP:39 hat:5 hat:36 glasses:1 itemR:38 bag:8 scene:36 effect:19 frame:7')
]
