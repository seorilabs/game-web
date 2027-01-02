import {t} from '../../assets/language.mjs'
// Every list is read at the moment it is shown, so that the language button also changes a run in progress.
export const turretNames=()=>({gun:t('기총 포탑','Autogun'),pulse:t('파동 포탑','Pulse Coil'),missile:t('미사일 포탑','Missile Rack'),
  cryo:t('냉각 포탑','Cryo Jet'),radar:t('레이더','Radar'),rail:t('레일건','Railgun')})
// The shop has room for one short word.
export const shortNames=()=>({gun:t('기총','Gun'),pulse:t('파동','Pulse'),missile:t('미사일','Missile'),cryo:t('냉각','Cryo'),radar:t('레이더','Radar'),rail:t('레일건','Rail')})
export const turretNotes=()=>({
  gun:t('빠르게 쏘는 기본 포탑이에요. 크기는 가리지 않지만 장갑에는 약해요.','Fast and cheap. Hits every size alike, but armor blunts it.'),
  pulse:t('둘레의 적을 한꺼번에 때려요. 소형에 강하고 대형에 약해요.','Hits everything around it. Strong against small, weak against large.'),
  missile:t('멀리 날아가는 유도탄이에요. 대형에 강하고 소형에 약해요.','Long-range homing missiles. Strong against large, weak against small.'),
  cryo:t('맞은 적을 느리게 만들어요. 길목에 하나씩 두세요.','Slows what it hits. Put one at every choke point.'),
  radar:t('숨은 적을 드러내고 둘레 포탑의 공격력을 올려요.','Reveals hidden creatures and boosts the turrets around it.'),
  rail:t('한 줄로 선 적을 꿰뚫어요. 뒤로 갈수록 약해지니 긴 직선 길을 겨누세요.','Pierces a line of creatures, a little weaker each time. Aim it down a long straight.')})
export const specNames=()=>({twin:t('연장 기총','Twin Vulcan'),pierce:t('철갑탄','Armor Piercer'),wide:t('광역 파동','Wide Pulse'),resonance:t('공명 파동','Resonance'),
  salvo:t('삼연장','Triple Salvo'),warhead:t('고폭 탄두','Warhead'),freeze:t('급속 냉동','Flash Freeze'),fog:t('서리 안개','Frost Fog'),
  control:t('사격 통제','Fire Control'),watch:t('전역 감시','Overwatch'),overdrive:t('관통 가속','Overdrive'),harpoon:t('고래잡이','Harpoon')})
export const specNotes=()=>({twin:t('발사 속도 +55%','Fires 55% faster'),pierce:t('장갑 무시, 공격력 +22%','Ignores armor, +22% damage'),
  wide:t('사거리 크게 증가','Much wider reach'),resonance:t('맞은 적이 받는 피해 +25%','Targets take 25% more damage'),
  salvo:t('적 셋에게 한꺼번에 발사','Three missiles, three targets'),warhead:t('둘레까지 터지는 폭발','Blasts everything nearby'),
  freeze:t('네 번째 발마다 둘레까지 얼리기','Every 4th shot freezes an area'),fog:t('사거리 안 모두 50% 느리게','Slows all in range by 50%'),
  control:t('둘레 포탑 발사 속도 +22%','Nearby turrets fire 22% faster'),watch:t('갑판 전체의 은신 감지','Reveals the whole deck'),
  overdrive:t('꿰뚫을수록 강해짐','Gains force as it pierces'),harpoon:t('대형에 피해 +75%, 사거리 증가','+75% to large, longer reach')})
export const ammoNames=()=>({shot:t('실탄','Bullets'),blast:t('폭약','Explosives'),wave:t('파동','Waves')})
export const ammoUsers=()=>({shot:t('기총·냉각·레일','Gun, cryo, rail'),blast:t('미사일','Missile'),wave:t('파동','Pulse')})
export const sizeNames=()=>[t('소형','Small'),t('중형','Medium'),t('대형','Large')]
export const sizeMarks=()=>[t('소','S'),t('중','M'),t('대','L')]
export const modeNames=()=>({first:t('맨 앞','First'),strong:t('튼튼한 적','Strongest'),near:t('가까운 적','Nearest')})
export const foeNames=()=>({ray:t('꼬마가오리','Skyray'),needle:t('바늘치','Needlefin'),jelly:t('달해파리','Moon Jelly'),polyp:t('새끼해파리','Polyp'),
  shell:t('철갑앵무','Ironshell'),squid:t('유령오징어','Ghost Squid'),eel:t('번개장어','Volt Eel'),lantern:t('초롱아귀','Lanternfish'),whale:t('하늘고래','Sky Whale')})
export const foeTraits=()=>({ray:'',needle:t('빠름','Fast'),jelly:t('분열','Splits'),polyp:'',shell:t('장갑','Armor'),squid:t('은신','Hidden'),
  eel:t('방전','Shocks'),lantern:t('치유','Heals'),whale:t('보스','Boss')})
export const foeNotes=()=>({
  ray:t('떼로 몰려오는 작은 가오리예요.','Small rays that come in shoals.'),
  needle:t('아주 빨라요. 소형이라 파동 포탑이 잘 들어요.','Very fast, but small. Pulse coils work best.'),
  jelly:t('터지면 새끼 두 마리로 나뉘어요.','Bursts into two polyps.'),
  polyp:t('달해파리에서 갈라져 나온 새끼예요.','What is left of a moon jelly.'),
  shell:t('장갑이 두꺼운 대형이에요. 미사일이 잘 들어요.','Large and armored. Missiles work best.'),
  squid:t('레이더 범위 안에서만 맞힐 수 있어요.','Can only be hit inside a radar’s range.'),
  eel:t('포탑을 감전시켜 멈춰요. 로봇이 가서 고쳐요.','Shocks turrets until a robot repairs them.'),
  lantern:t('둘레의 적을 치유해요. 먼저 떨어뜨리세요.','Heals the creatures around it. Take it down first.'),
  whale:t('아주 튼튼하고, 다칠 때마다 가오리 떼를 풀어요.','Huge. Lets out a shoal each time it is hurt.')})
export const mapNames=()=>({dawn:t('새벽 갑판','Dawn Deck'),spiral:t('소용돌이 도크','Spiral Dock'),twin:t('쌍둥이 관문','Twin Gates')})
export const mapNotes=()=>({dawn:t('긴 직선 세 줄. 처음이라면 여기부터','Three long straights. Start here'),
  spiral:t('안으로 감기는 길. 가운데가 명당','The route coils inward around one sweet spot'),
  twin:t('두 곳에서 오는 떼가 한길에서 엇갈려요','Two shoals meet and part again')})
export const levelNames=()=>({easy:t('쉬움','Easy'),normal:t('보통','Normal'),hard:t('어려움','Hard')})
